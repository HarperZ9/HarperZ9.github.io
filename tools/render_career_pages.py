"""Render the public career pages and text exports from one reviewed source.

No network access and no private inputs. Run --check in CI to reject drift.
PDF/DOCX generation is handled by build_career_artifacts.py after this step.
"""
from __future__ import annotations

import argparse
from html import escape
import json
import hashlib
from pathlib import Path
import re

ROOT = Path(__file__).resolve().parents[1]
SOURCE = ROOT / 'career' / 'resume-source.json'
ALLOWED_KINDS = {'h1', 'h2', 'h3', 'p', 'li', 'contact', 'subtitle', 'meta', 'pagebreak'}


def expand(blocks: list[dict], groups: dict, stack: tuple[str, ...] = ()) -> list[dict]:
    result = []
    for block in blocks:
        if 'ref' in block:
            key = block['ref']
            if key in stack or key not in groups:
                raise ValueError(f'cyclic or missing career group: {key}')
            result.extend(expand(groups[key], groups, stack + (key,)))
        else:
            if block.get('kind') not in ALLOWED_KINDS or not isinstance(block.get('text'), str):
                raise ValueError('invalid career block')
            result.append(block)
    return result


def linkify(text: str) -> str:
    pattern = r'(?:https?://)?(?:github\.com/|harperz9\.github\.io(?:/|\b)|linkedin\.com/|orcid\.org/|doi\.org/|nexusmods\.com/|learn\.microsoft\.com/|academy\.claude\.com/|credly\.com/|coursera\.org/|trainingportal\.linuxfoundation\.org/|qualys\.com/|skills\.google/|bluedot\.org/)[^\s|]*'
    parts, previous = [], 0
    for match in re.finditer(pattern, text):
        end = match.end()
        label = match.group().rstrip('.,;')
        parts.append(escape(text[previous:match.start()]))
        url = label if label.startswith('http') else 'https://' + label
        parts.append(f'<a href="{escape(url, quote=True)}">{escape(label)}</a>')
        parts.append(escape(text[match.start() + len(label):end]))
        previous = end
    parts.append(escape(text[previous:]))
    return ''.join(parts)


def contacts(text: str) -> str:
    fields = []
    for field in text.split(' | '):
        value = (f'<a href="mailto:{escape(field, quote=True)}">{escape(field)}</a>'
                 if '@' in field else linkify(field))
        fields.append(f'<span>{value}</span>')
    return '<p class="contact contact--fields">' + ''.join(fields) + '</p>'


def fields(tag: str, text: str, cls: str = '', *, links: bool = True) -> str:
    """A line of ' | '-separated fields as segment spans; the page draws the separators.

    The artifact builder reads the same text back: inside a <p> it puts ' | ' between
    spans itself, and inside an <h3> it reads the text as is, so there the bar stays in
    the markup in a visually hidden span. The PDF, DOCX and text exports are unchanged.
    """
    render = linkify if links else escape
    segments = [f'<span>{render(segment)}</span>' for segment in text.split(' | ')]
    joiner = '<span class="career-sep"> | </span>' if tag == 'h3' else ''
    classes = f'{cls} career-fields'.strip()
    return f'<{tag} class="{classes}">' + joiner.join(segments) + f'</{tag}>'


def blocks_html(blocks: list[dict]) -> str:
    out, in_list, in_section = [], False, False
    for block in blocks:
        kind, text = block['kind'], block['text']
        if kind != 'li' and in_list:
            out.append('</ul>')
            in_list = False
        if kind in {'h2', 'pagebreak'} and in_section:
            out.append('</section>')
            in_section = False
        if kind == 'pagebreak':
            out.append('<div class="career-page-break" data-career-break="true" aria-hidden="true"></div>')
        elif kind == 'contact':
            out.append(contacts(text))
        elif kind in {'meta', 'subtitle'} and ' | ' in text:
            out.append(fields('p', text, f'career-{kind}', links=False))
        elif kind in {'p', 'h3'} and ' | ' in text:
            out.append(fields(kind, text))
        elif kind == 'meta':
            out.append(f'<p class="career-meta">{escape(text)}</p>')
        elif kind == 'subtitle':
            out.append(f'<p class="career-subtitle">{escape(text)}</p>')
        elif kind == 'li':
            if not in_list:
                out.append('<ul class="career-bullets">')
                in_list = True
            out.append('<li>' + linkify(text) + '</li>')
        else:
            if kind == 'h2':
                out.append('<section>')
                in_section = True
            out.append(f'<{kind}>' + linkify(text) + f'</{kind}>')
    if in_list:
        out.append('</ul>')
    if in_section:
        out.append('</section>')
    return '\n'.join(out)


def plain(blocks: list[dict], markdown: bool = False) -> str:
    lines = []
    for block in blocks:
        kind, text = block['kind'], block['text']
        if kind == 'pagebreak':
            continue
        prefix = '- ' if kind == 'li' else ''
        if markdown and kind in {'h1', 'h2', 'h3'}:
            prefix = '#' * int(kind[1]) + ' '
        lines += [prefix + text, '']
    return '\n'.join(lines).rstrip() + '\n'


def downloads(doc: dict, include_html: bool = True) -> str:
    links = []
    if include_html:
        links.append(f'<a href="{doc["route"]}">' + ('Read the CV' if doc['route'] == 'cv.html' else 'Read resume') + '</a>')
    for suffix, label in [('pdf', 'PDF'), ('docx', 'DOCX'), ('txt', 'Plain text'), ('md', 'Markdown')]:
        links.append(f'<a href="career/{doc["stem"]}.{suffix}" download>{label}</a>')
        if suffix == 'pdf' and (ROOT / 'career' / 'designed' / f'{doc["stem"]}.pdf').exists():
            # The designed print edition, typeset by BuildLang's BuildTeX with the press finish.
            links.append(f'<a href="career/designed/{doc["stem"]}.pdf" download>Designed PDF</a>')
    return '<div class="career-downloads" aria-label="' + escape(doc['title'], quote=True) + ' formats">' + ''.join(links) + '</div>'


def shell(route: str, title: str, description: str, content: str, *, hire: bool = False) -> str:
    switch = ''.join(f'<a href="{p}"' + (' aria-current="page"' if route == p else '') + f'>{label}</a>' for p, label in [('hire.html','Hire'), ('resume.html','Resume'), ('portfolio.html','Portfolio'), ('cv.html','Full CV')])
    # The hiring page and the resume router add the art family (the pillar plate and the
    # resume cover); the hiring page also adds its own poster layout, after the shared
    # career sheet so hire.css can refine it.
    art_css = ('<link rel="stylesheet" href="system/art.css?v=20260925-human-notebook">\n'
               if route in ('hire.html', 'resume.html') else '')
    hire_css = art_css + ('<link rel="stylesheet" href="system/hire.css?v=20260925-void-plates">\n' if hire else '')
    body = '<body class="doc" data-route-art="off">' if hire else '<body class="doc">'
    return f'''<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{escape(title)}</title>
<meta name="description" content="{escape(description, quote=True)}">
<link rel="canonical" href="https://harperz9.github.io/{route}">
<meta property="og:type" content="website">
<meta property="og:site_name" content="Zain Dana Harper">
<meta property="og:title" content="{escape(title, quote=True)}">
<meta property="og:description" content="{escape(description, quote=True)}">
<meta property="og:url" content="https://harperz9.github.io/{route}">
<meta property="og:image" content="https://harperz9.github.io/img/og/profile.png">
<meta name="twitter:card" content="summary_large_image">
<meta name="twitter:title" content="{escape(title, quote=True)}">
<meta name="twitter:description" content="{escape(description, quote=True)}">
<meta name="twitter:image" content="https://harperz9.github.io/img/og/profile.png">
<link rel="icon" href="favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="system/doc.css?v=20260907-reading-completion">
<link rel="stylesheet" href="system/career.css?v=20260925-void-plates">
{hire_css}</head>
{body}
<a class="skip-link" href="#main">Skip to content</a>
<div id="site-nav" class="site-nav"></div>
<noscript><nav class="site-nav" aria-label="Primary"><a href="index.html">Home</a> <a href="hire.html">Hire</a> <a href="resume.html">Resume</a> <a href="portfolio.html">Portfolio</a> <a href="cv.html">Full CV</a></nav></noscript>
<script type="module" src="system/nav.js?v=20260909-pillar-navigation"></script>
<div class="docnav"><span class="where">Career</span><span class="switch">{switch}</span></div>
<main id="main" class="career-page">
<div data-export-slot></div>
{content}
</main>
</body>
</html>
'''


def source_note(source: dict) -> str:
    dates = ''.join(f'<p><strong>{escape(key.replace("_", " ").title())}:</strong> {escape(value)}</p>' for key, value in source['date_policy'].items())
    return f'''<aside class="career-source-note">
<p>Updated <time datetime="{source['reviewed']}">{source['reviewed']}</time>. All formats share the same reviewed content.</p>
<p><a href="career/source-ledger.md">Source and date notes</a> · <a href="career/resume-source.json">Structured career source</a> · <a href="career/career-build-receipt.json">Build receipt</a></p>
<details><summary>Work-history and evidence notes</summary>{dates}</details>
</aside>'''


# Plates from the aperture art family, with the alt text art/aperture/covers.json records.
# The Work pillar plate sits beside the hiring page's opening copy; the resume router
# carries the contour-map cover under its heading.
COVER_ALT = json.loads((ROOT / 'art' / 'aperture' / 'covers.json').read_text(encoding='utf-8'))['alt']


def art_figure(name: str, kind: str, width: int, height: int) -> str:
    alt = escape(COVER_ALT[name], quote=True)
    return f'<figure class="art art-{kind}">' + ''.join(
        f'<img class="art-{theme}" src="art/aperture/{name}-{theme}.svg" width="{width}" height="{height}" alt="{alt}" decoding="async">'
        for theme in ('light', 'dark')
    ) + '</figure>'


PILLAR_WORK = art_figure('pillar-work', 'pillar', 1200, 900)
RESUME_COVER = art_figure('cover-resume', 'cover', 1600, 800)


def router_body(source: dict, *, hire: bool) -> str:
    docs = {doc['id']: doc for doc in source['documents']}
    identity = source['identity']
    contact = contacts(f"{identity['location']} | {identity['email']} | {identity['website'].removeprefix('https://')}")
    cls = 'hire-sheet' if hire else 'sheet doc-rail'
    cv = expand(docs['page:cv']['blocks'], source['groups'])
    # The hiring page opens with the CV's own headline, summary and results, so the two cannot disagree.
    headline = next(block['text'] for block in cv if block['kind'] == 'subtitle')
    summary = cv[next(i for i, block in enumerate(cv) if block['text'] == 'Summary') + 1]['text']
    first = next(i for i, block in enumerate(cv) if block['text'] == 'Selected Results') + 1
    results = []
    for block in cv[first:]:
        if block['kind'] != 'li':
            break
        results.append(block)
    intro = (summary if hire else 'Choose the resume that matches the work. Each targeted resume is one page and leads with selected results, then experience, projects, education and skills, with the same content in HTML, PDF, DOCX, plain text, and Markdown. The full CV adds the wider project and research record.')
    subtitle = headline if hire else 'Resumes for evaluation and test engineering, graphics and tools, support and QA, and field operations.'
    out = [f'<article class="{cls}">', '<header class="career-mast"><h1>Zain Dana Harper</h1>' + (PILLAR_WORK if hire else ''), (fields('p', subtitle, 'career-subtitle', links=False) if ' | ' in subtitle else f'<p class="career-subtitle">{escape(subtitle)}</p>'), contact, f'<p>{escape(intro)}</p></header>'] + ([] if hire else [RESUME_COVER])
    if hire:
        out[4] = out[4].replace('</header>', f'<p>{escape(source["availability"]["roles"])}</p></header>')
        out += ['<section id="proof"><h2>Proof</h2>', blocks_html(results), '</section>']
        out += [
            '<section id="domain-lenses"><h2>Browse by specialist domain</h2>'
            '<p>Work across non-continuous fields linked by one method: decompose systems into verifiable primitives, check fast approximations against ground truth, and carry receipts across mediums. Pick your domain to inspect its proof and where it connects to the rest of the stack.</p>'
            '<div class="career-cards">'
            '<div class="domain-card"><h3>AI Evaluation and Verification</h3><p>Three-Plate Verification Oracle (115/115 defect recall), local 14B live buildc execution (95.83%, p=4e-6), EMET byte-integrity, FlagshipAgentSDK, and fail-closed workstation control.</p><p><a href="flywheel.html">Flywheel 2.0.0</a> · <a href="crucible.html">Crucible</a> · <a href="emet.html">EMET</a> · <a href="resume-evaluation-tooling.html">1-page resume</a></p></div>'
            '<div class="domain-card"><h3>Graphics, Rendering and Physics</h3><p>C++23 D3D12/Vulkan/WebGPU renderer checked against CPU ray-traced truth, RAW DX12 live Skyrim SE pipeline (96/96 moving-camera pass), spectral material &amp; 64v/126t flora meshlet forge, and SI physai (30,670 steps/s).</p><p><a href="playground/">The Playground</a> · <a href="playground/#native">RAW DX12</a> · <a href="resume-graphics-developer-tools.html">1-page resume</a></p></div>'
            '<div class="domain-card"><h3>Compilers and Systems</h3><p>BuildLang 2.0.0 (self-hosting / Rust bootstrap): typed capability effects, C/HLSL/GLSL/x86-64/WASM targets, BDB v2 SQL (2.89 MB paging, 0/500 silent corruptions), procgen_forge (2,132.3x), aerospace_ai_kernels (1,008.5x), and BuildTeX PDFs.</p><p><a href="buildlang.html">BuildLang 2.0.0</a> · <a href="architecture.html">Five-Platform Architecture</a> · <a href="portfolio.html">41 merged upstream PRs</a></p></div>'
            '<div class="domain-card"><h3>Civic Provenance and Field Science</h3><p>CMMNS 3.10.0 provenance overlay, nine-part AI incident series, 30 reproducible findings (12 nulls), 148 accessible charts, and 11 years of commercial arboriculture and dendrology.</p><p><a href="who-knew-first.html">Who Knew First</a> · <a href="findings/">Findings</a> · <a href="person.html">Who I am</a></p></div>'
            '</div></section>'
            '<section id="intro-video"><h2>Two-minute tools &amp; engines overview</h2>'
            '<p>A 107-second first-person introduction across BuildLang, Flywheel, local GPU verification, and RAW DX12, narrated with a custom voice model trained on my own speech. Starts only on press.</p>'
            '<figure style="margin:14px 0 0"><video controls preload="none" poster="media/overhaul/astera-residency-intro-2min-1080p-poster.webp" width="1920" height="1080" style="display:block;width:100%;max-width:760px;height:auto;border:1px solid var(--rule, rgba(20,24,28,.2));background:#0c1620" aria-label="Zain Dana Harper two-minute tools and engines overview">'
            '<source src="https://github.com/HarperZ9/flywheel/releases/download/astera-residency-intro-2026-11-26/astera-residency-intro-2min-1080p.mp4" type="video/mp4"></video>'
            '<figcaption style="margin-top:8px;font-size:.9rem">107 s, 1080p H.264 · <a href="https://github.com/HarperZ9/flywheel/releases/tag/astera-residency-intro-2026-11-26">Public release &amp; SHA256SUMS</a></figcaption></figure>'
            '<script type="application/ld+json">{"@context":"https://schema.org","@graph":[{"@type":"VideoObject","name":"Zain Dana Harper: Two-Minute Tools & Engines Overview","description":"107-second first-person introduction across BuildLang, Flywheel, local GPU verification, and RAW DX12.","thumbnailUrl":"https://harperz9.github.io/media/overhaul/astera-residency-intro-2min-1080p-poster.webp","contentUrl":"https://github.com/HarperZ9/flywheel/releases/download/astera-residency-intro-2026-11-26/astera-residency-intro-2min-1080p.mp4","uploadDate":"2026-11-26","duration":"PT1M47S","url":"https://harperz9.github.io/hire.html"}]}</script></section>'
        ]
    out += ['<section id="technical-lanes"><h2>Resumes</h2><div class="career-cards">']
    cards = [
        ('support-operations-qa', 'engineering-path', 'Technical support, developer operations, and QA', 'Reproducible troubleshooting, accepted tests and documentation for Free Law Project, Hebbian Robotics, and Voxwire, software delivery, and customer communication.'),
        ('evaluation-python-tools', 'technical-operations-path', 'AI evaluation and test engineering', 'Accepted fixes in DeepEval, Pydantic AI, and Datasette, then Flywheel, release checks scored against planted faults, and a guard test for steered agents. A graphics and tools variant covers renderers, shader presets, and BuildLang.'),
        ('grounds', 'public-service-field-path', 'Arboriculture, field operations, and estimating', 'Eleven years of ground-based tree-care operations, site assessment, estimates, scheduling, client education, and safety coordination. A public-operations variant is also available.'),
    ]
    for key, anchor, title, description in cards:
        doc = docs[key]
        out += [f'<div class="career-card" id="{anchor}"><span id="{key}"></span><h3>{title}</h3><p>{description}</p>', downloads(doc)]
        if key == 'evaluation-python-tools':
            out += ['<p class="career-variant"><a href="resume-graphics-developer-tools.html">Graphics and tools programmer resume</a></p>', downloads(docs['graphics-developer-tools'], include_html=False)]
        if key == 'grounds':
            out += ['<p class="career-variant"><a href="resume-public-operations.html">Public operations and facilities-support variant</a></p>', downloads(docs['public-operations'], include_html=False)]
        out += ['</div>']
    out += ['</div></section>'] + ([
        '<section id="cover-letters"><h2>Cover letters</h2><p>Three role-specific cover letters matching the one-page resumes, available in HTML, PDF, DOCX, plain text, and Markdown, with every figure linked to its source ledger.</p>'
        '<div class="career-downloads" aria-label="General cover letter formats"><a href="cover-letter.html">Read general letter</a><a href="career/Zain-Dana-Harper-Cover-Letter.pdf" download>General PDF</a><a href="career/Zain-Dana-Harper-Cover-Letter.docx" download>General DOCX</a><a href="career/Zain-Dana-Harper-Cover-Letter.txt" download>General TXT</a><a href="career/Zain-Dana-Harper-Cover-Letter.md" download>General MD</a></div>'
        '<div class="career-downloads" aria-label="AI evaluation cover letter formats"><a href="career/Zain-Dana-Harper-Cover-Letter-Evaluation.pdf" download>AI Evaluation PDF</a><a href="career/Zain-Dana-Harper-Cover-Letter-Evaluation.docx" download>AI Evaluation DOCX</a><a href="career/Zain-Dana-Harper-Cover-Letter-Evaluation.txt" download>AI Evaluation TXT</a><a href="career/Zain-Dana-Harper-Cover-Letter-Evaluation.md" download>AI Evaluation MD</a></div>'
        '<div class="career-downloads" aria-label="Graphics and systems cover letter formats"><a href="career/Zain-Dana-Harper-Cover-Letter-Graphics-Systems.pdf" download>Graphics &amp; Systems PDF</a><a href="career/Zain-Dana-Harper-Cover-Letter-Graphics-Systems.docx" download>Graphics &amp; Systems DOCX</a><a href="career/Zain-Dana-Harper-Cover-Letter-Graphics-Systems.txt" download>Graphics &amp; Systems TXT</a><a href="career/Zain-Dana-Harper-Cover-Letter-Graphics-Systems.md" download>Graphics &amp; Systems MD</a></div></section>',
        '<section id="background"><h2>Operational Leadership &amp; Background</h2><p>Eleven years leading commercial tree-care operations, April 25, 2015 to June 2, 2026: scoping projects with clientele, setting deadlines and limitations, adapting to dynamic changes, managing rigging and ground hazards, and serving as a clear bidirectional bridge between leadership, clients, and crew. Before that, Xbox networking support by phone and chat, 2014 to 2015. I have not yet held a paid software role. The software on this site is independent work, done as a sole proprietor since September 2026 and on my own time before that. Read more about my background, craft, and convictions on <a href="person.html">Who I am</a>.</p></section>'
    ] if hire else []) + ['<section><h2>Full CV and portfolio</h2><p>The full CV retains the expanded record separately from the one-page resumes. It leads with selected results, then covers security evaluation, AI evaluation, graphics and rendering, developer tools, technical writing, and independent research.</p>', downloads(docs['page:cv']), '<p><a href="portfolio.html">Explore the portfolio</a> · <a href="flywheel.html">Flywheel platform</a> · <a href="publications.html">Publications</a></p></section>', '<section><h2>Research and contribution record</h2><p>Thirteen independent research records include <a href="https://doi.org/10.5281/zenodo.21230267">EMET</a> and other DOI-indexed papers and manuscripts. These records are not peer reviewed. The <a href="portfolio.html">contribution record</a> distinguishes merged, open, and closed without merge outcomes.</p></section>', '<section><h2>Using the files</h2><p>Use the employer\'s requested format: PDF for layout, DOCX for editing, plain text for forms. Check information filled in automatically after upload.</p></section>', '<section><h2>Contact</h2><p><a href="mailto:zaindharper@gmail.com">zaindharper@gmail.com</a> · <a href="https://www.linkedin.com/in/zaindanaharper/">LinkedIn</a> · <a href="https://github.com/HarperZ9">GitHub</a></p></section>', '</article>', source_note(source)]
    credentials = source.get('credentials', [])
    additions = ['<section><h2>Credentials</h2>',
                 f'<p>{len(credentials)} credentials from 2026, each listed with its verification result: Qualys Certified Specialist in six exams, four Microsoft Applied Skills credentials, Google skill badges including Google DeepMind: Train A Small Language Model, and 17 Linux Foundation course certificates. Coursework topics describe training separately from employment experience.</p>',
                 '<p><a href="published-work.html">Full credential inventory</a> · <a href="career/source-ledger.md">Provider links and completion evidence</a> · <a href="career/standards-reference.md">Standards and frameworks reference index</a></p></section>',
                  '<section><h2>AI accountability and public-interest writing</h2>',
                  '<p>Builds inspectable AI tools and publishes independent analysis of incident disclosure, evaluator independence, human consequences, and evidence limits.</p>',
                  '<p><a href="who-knew-first.html">Who Knew First</a>: incident disclosure and evaluator conflicts. <a href="checking-the-machines.html">An Open Letter on Checking the Machines</a>: contestable AI decisions and accountable responses. <a href="borrowed-ground.html">Borrowed Ground</a>: human interdependence, responsibility, and limits on technical authority.</p>',
                  '<p>Relevant to public-interest and whistleblower-protection work.</p></section>']
    insert_at = next(i for i, fragment in enumerate(out) if fragment.startswith('<section><h2>Using the files'))
    out[insert_at:insert_at] = additions
    return '\n'.join(out)


def render(source: dict) -> dict[str, str]:
    if source.get('schema') != 'harperz9-career-source/v2':
        raise ValueError('unsupported career source schema')
    outputs = {}
    seen = set()
    for doc in source['documents']:
        route, stem = doc['route'], doc['stem']
        if not re.fullmatch(r'(?:resume-[a-z-]+|cv)\.html', route) or not re.fullmatch(r'Zain-Dana-Harper-[A-Za-z-]+', stem) or route in seen:
            raise ValueError('invalid or duplicate career output path')
        seen.add(route)
        blocks = expand(doc['blocks'], source['groups'])
        if not blocks or blocks[0]['kind'] != 'h1':
            raise ValueError('career document must begin with a name heading')
        content = downloads(doc, False) + '\n<article class="sheet doc-rail">\n' + blocks_html(blocks) + '\n</article>\n' + source_note(source)
        if route == 'cv.html':
            content += '<p class="career-source-note">Thirteen independent research records are described in the <a href="publications.html">publication index</a>; these records are not peer reviewed.</p>'
        outputs[route] = shell(route, 'Zain Dana Harper | ' + doc['title'], doc['title'] + ' resume and source-matched downloads. Updated ' + source['reviewed'] + '.', content)
        outputs[f'career/{stem}.txt'] = plain(blocks)
        outputs[f'career/{stem}.md'] = plain(blocks, markdown=True)
        if route == 'cv.html':
            outputs['cv.md'] = plain(blocks, markdown=True)
    inventory = ROOT / 'career' / 'published-work.json'
    if inventory.is_file():
        # The full published-work inventory has its own page; the resumes and CV link to it.
        import importlib.util
        spec = importlib.util.spec_from_file_location('published_work_blocks', ROOT / 'tools' / 'published_work_blocks.py')
        module = importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        inventory_blocks = module.blocks
        rows = inventory_blocks(json.loads(inventory.read_text(encoding='utf-8')))
        page = [{'kind': 'h1', 'text': 'Published work'}] + [dict(r, kind='h2') if r['kind'] == 'h3' else r for r in rows[1:]]
        credentials = ROOT / 'career' / 'credentials.json'
        if credentials.is_file():
            page += module.credential_blocks(json.loads(credentials.read_text(encoding='utf-8')))
        outputs['published-work.html'] = shell('published-work.html', 'Zain Dana Harper | Published work',
            'Every public release, package, paper, essay, briefing and packet by Zain Dana Harper, with dates and links.',
            '<article class="sheet doc-rail">\n' + blocks_html(page) + '\n</article>\n')
    for route, hire in [('hire.html', True), ('resume.html', False)]:
        outputs[route] = shell(route, 'Zain Dana Harper | ' + ('Hire' if hire else 'Resumes'), 'Current resumes for systems engineering, developer operations, and field operations, plus a full CV.', router_body(source, hire=hire), hire=hire)
    lines = ['# Zain Dana Harper: Resumes', '', 'Updated ' + source['reviewed'] + '.', '', 'Four primary families: support/developer operations/QA; AI systems/evaluation/Python tooling; graphics, rendering and developer tools; arboriculture/field operations/estimating. Each targeted resume is one page. A public-operations variant and full CV are also available.', '']
    for doc in source['documents']:
        lines += ['## ' + doc['title'], '', 'https://harperz9.github.io/' + doc['route'], '']
        lines += [f'[{suffix.upper()}](https://harperz9.github.io/career/{doc["stem"]}.{suffix})' for suffix in ('pdf', 'docx', 'txt', 'md')]
        lines += ['']
    lines += ['## Work-history and source notes', ''] + list(source['date_policy'].values()) + ['', 'Detailed source ledger: https://harperz9.github.io/career/source-ledger.md', '']
    outputs['resume.md'] = '\n'.join(lines)
    return outputs


def main() -> int:
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--check', action='store_true')
    args = parser.parse_args()
    source = json.loads(SOURCE.read_text(encoding='utf-8'))
    outputs = render(source)
    receipt = {
        'schema': 'harperz9-career-text-build/v1',
        'reviewed': source['reviewed'],
        'source': {'path': 'career/resume-source.json', 'sha256': hashlib.sha256(SOURCE.read_bytes()).hexdigest()},
        'renderer_sha256': hashlib.sha256(Path(__file__).read_bytes()).hexdigest(),
        'outputs': [{'path': path, 'sha256': hashlib.sha256(text.encode('utf-8')).hexdigest(), 'byte_length': len(text.encode('utf-8'))} for path, text in sorted(outputs.items())],
    }
    outputs['career/text-build-receipt.json'] = json.dumps(receipt, indent=2, sort_keys=True) + '\n'
    drift = []
    for relative, text in outputs.items():
        path = ROOT / relative
        payload = text.encode('utf-8')
        if args.check:
            if not path.is_file() or path.read_bytes() != payload:
                drift.append(relative)
        else:
            path.parent.mkdir(parents=True, exist_ok=True)
            path.write_bytes(payload)
    if drift:
        print('Career source drift: ' + ', '.join(drift))
        return 1
    print(('Checked' if args.check else 'Rendered') + f' {len(outputs)} career pages/text exports.')
    return 0


if __name__ == '__main__':
    raise SystemExit(main())
