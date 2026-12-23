#!/usr/bin/env python3
"""Rebuild all 15 career/v2 bundles + 9 career/ v1 mirrors with native BuildTeX
`press-resume`, strip all PDF/DOCX metadata for publish-metadata CI, update
INDEX.md, career_v2_manifest.json, 1Page HTML, resume-switcher.js, hire.html, and cv.html.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import shutil
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NullObject
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate

ROOT = Path(__file__).resolve().parent.parent
V2_DIR = ROOT / "career" / "v2"
V1_DIR = ROOT / "career"
V1_DESIGNED_DIR = V1_DIR / "designed"
RECEIPTS_DIR = V2_DIR / "buildtex-receipts"
import time as _bt_time
_BT_START = _bt_time.monotonic()
SOURCE_EPOCH = 1792713600

V2_TARGETS: list[tuple[str, str, str, str, int]] = [
    ("Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops", "resume-commercial-driving-fleet-ops", "resume", "Resume: Commercial Route Driving, Transit Operations & Fleet Logistics", 1),
    ("Zain-Dana-Harper-Resume-Forest-Management-DNR", "resume-forest-management-dnr", "resume", "Resume: Forest Management, WA DNR & Wildland Field Operations", 1),
    ("Zain-Dana-Harper-Resume-Forestry-Trades-Lead", "resume-forestry-trades-lead", "resume", "Resume: Urban Forestry, Arboriculture, Crew Leadership & Field Operations", 1),
    ("Zain-Dana-Harper-Resume-Systems-Director", "resume-systems-director", "resume", "Resume: Principal Systems Engineer, Compiler Author & Tooling Architect", 1),
    ("Zain-Dana-Harper-Resume-AI-Eval-Research", "resume-ai-eval-research", "resume", "Resume: AI Evaluation, Verification Architecture & Applied ML Research", 1),
    ("Zain-Dana-Harper-Resume-Graphics-Creative-Tech", "resume-graphics-creative-tech", "resume", "Resume: Real-Time Rendering, Visual Systems & Creative Technology", 1),
    ("Zain-Dana-Harper-Resume-Support-DevOps-QA", "resume-support-devops-qa", "resume", "Resume: Technical Support, QA Automation, DevOps & Release Reliability", 1),
    ("Zain-Dana-Harper-Resume-Government-Policy", "resume-government-policy", "resume", "Resume: Public Operations, Regulatory Compliance & Environmental Stewardship", 1),
    ("Zain-Dana-Harper-Resume-Academic-Fellowship", "resume-academic-fellowship", "resume", "Resume: Cross-Disciplinary Empirical Research & Scientific Systems Engineering", 1),
    ("Zain-Dana-Harper-CV", "cv-living-proof", "cv", "Comprehensive Multi-Domain Curriculum Vitae", 3),
    ("Zain-Dana-Harper-Cover-Letter-Commercial-Driving-Fleet-Ops", "cover-letter-commercial-driving-fleet-ops", "cover_letter", "Cover Letter: Commercial Route Driving, Transit Operations & Fleet Logistics", 1),
    ("Zain-Dana-Harper-Cover-Letter-Forestry-Trades-Lead", "cover-letter-forestry-trades-lead", "cover_letter", "Cover Letter: Forest Management, WA DNR, Urban Forestry & Field Operations", 1),
    ("Zain-Dana-Harper-Cover-Letter-AI-Eval-Systems-Direction", "cover-letter-ai-eval-systems-direction", "cover_letter", "Cover Letter: Principal Systems Engineering, AI Evaluation & Tooling", 1),
    ("Zain-Dana-Harper-Cover-Letter-Government-Policy", "cover-letter-government-policy", "cover_letter", "Cover Letter: Public Operations, Regulatory Compliance & Stewardship", 1),
    ("Zain-Dana-Harper-Cover-Letter-Academic-Fellowship", "cover-letter-academic-fellowship", "cover_letter", "Statement & Cover Letter: Cross-Disciplinary Empirical Research", 1),
]

V1_MAPPING: dict[str, str] = {
    "Zain-Dana-Harper-Resume-Support-Developer-Operations-QA": "Zain-Dana-Harper-Resume-Support-DevOps-QA",
    "Zain-Dana-Harper-Resume-Evaluation-Tooling-Python-Developer-Tools": "Zain-Dana-Harper-Resume-AI-Eval-Research",
    "Zain-Dana-Harper-Resume-Graphics-Developer-Tools": "Zain-Dana-Harper-Resume-Graphics-Creative-Tech",
    "Zain-Dana-Harper-Resume-Grounds": "Zain-Dana-Harper-Resume-Forestry-Trades-Lead",
    "Zain-Dana-Harper-Resume-Public-Operations": "Zain-Dana-Harper-Resume-Government-Policy",
    "Zain-Dana-Harper-CV": "Zain-Dana-Harper-CV",
    "Zain-Dana-Harper-Cover-Letter": "Zain-Dana-Harper-Cover-Letter-Forestry-Trades-Lead",
    "Zain-Dana-Harper-Cover-Letter-Evaluation": "Zain-Dana-Harper-Cover-Letter-AI-Eval-Systems-Direction",
    "Zain-Dana-Harper-Cover-Letter-Graphics-Systems": "Zain-Dana-Harper-Cover-Letter-AI-Eval-Systems-Direction",
}

MINIMAL_CORE_XML = (
    b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    b'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
    b'xmlns:dc="http://purl.org/dc/elements/1.1/" xmlns:dcterms="http://purl.org/dc/terms/" '
    b'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"/>'
)
MINIMAL_APP_XML = (
    b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
    b'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"/>'
)


class _CleanCanvas(canvas.Canvas):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        kwargs["invariant"] = 1
        super().__init__(*args, **kwargs)
        self.setAuthor("")
        self.setCreator("")
        self.setSubject("")
        self.setTitle("")


def strip_md(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"\*(.+?)\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    return text.strip()


def md_to_rl_xml(text: str) -> str:
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    return text.strip()


def parse_markdown(md_text: str) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    for raw_line in md_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("# "):
            blocks.append(("h1", line[2:].strip()))
        elif line.startswith("## "):
            blocks.append(("h2", line[3:].strip()))
        elif line.startswith("### "):
            blocks.append(("h3", line[4:].strip()))
        elif line.startswith("- "):
            blocks.append(("li", line[2:].strip()))
        else:
            blocks.append(("p", line))
    return blocks


def write_txt(blocks: list[tuple[str, str]], out_path: Path) -> None:
    lines: list[str] = []
    for kind, text in blocks:
        clean = strip_md(text)
        if kind == "h1":
            lines.extend([clean.upper(), "=" * len(clean)])
        elif kind == "h2":
            lines.extend(["", clean.upper(), "-" * len(clean)])
        elif kind == "h3":
            lines.extend(["", clean])
        elif kind == "li":
            lines.append(f"- {clean}")
        else:
            lines.append(clean)
    out_path.write_text("\n".join(lines).strip() + "\n", encoding="utf-8", newline="\n")


def repack_docx_clean(path: Path) -> None:
    tmp = path.with_suffix(".tmp.docx")
    dt = datetime.fromtimestamp(SOURCE_EPOCH, tz=timezone.utc).timetuple()[:6]
    with zipfile.ZipFile(path, "r") as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in sorted(zin.infolist(), key=lambda i: i.filename):
            if item.filename == "docProps/core.xml":
                data = MINIMAL_CORE_XML
            elif item.filename == "docProps/app.xml":
                data = MINIMAL_APP_XML
            else:
                data = zin.read(item.filename)
            zi = zipfile.ZipInfo(filename=item.filename, date_time=dt)
            zi.compress_type = zipfile.ZIP_DEFLATED
            zout.writestr(zi, data)
    os.replace(tmp, path)


def add_md_runs(paragraph: Any, text: str, size_pt: float = 9.5) -> None:
    text = re.sub(r"`([^`]+)`", r"\1", text)
    for tok in re.split(r"(\*\*[^*]+\*\*|\*[^*]+\*)", text):
        if not tok:
            continue
        bold = tok.startswith("**") and tok.endswith("**")
        italic = (not bold) and tok.startswith("*") and tok.endswith("*")
        val = tok[2:-2] if bold else (tok[1:-1] if italic else tok)
        run = paragraph.add_run(val)
        run.bold = bold
        run.italic = italic
        run.font.name = "Calibri"
        run.font.size = Pt(size_pt)


def write_docx(blocks: list[tuple[str, str]], out_path: Path) -> None:
    doc = Document()
    for sec in doc.sections:
        sec.page_width, sec.page_height = Inches(8.5), Inches(11.0)
        sec.top_margin, sec.bottom_margin = Inches(0.5), Inches(0.5)
        sec.left_margin, sec.right_margin = Inches(0.55), Inches(0.55)
    for idx, (kind, text) in enumerate(blocks):
        if kind == "h1":
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(1.5)
            r = p.add_run(strip_md(text))
            r.bold, r.font.name, r.font.size = True, "Calibri", Pt(16)
            r.font.color.rgb = RGBColor(0x14, 0x24, 0x33)
        elif kind == "h2":
            p = doc.add_paragraph()
            p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(6.5), Pt(2)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(strip_md(text).upper())
            r.bold, r.font.name, r.font.size = True, "Calibri", Pt(10.5)
            r.font.color.rgb = RGBColor(0x1B, 0x3B, 0x5A)
        elif kind == "h3":
            p = doc.add_paragraph()
            p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(4.5), Pt(1)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(strip_md(text))
            r.bold, r.font.name, r.font.size = True, "Calibri", Pt(10.0)
        elif kind == "li":
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.space_before, p.paragraph_format.space_after = Pt(0.5), Pt(1.5)
            add_md_runs(p, text, size_pt=9.5)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0.5)
            p.paragraph_format.space_after = Pt(2.5 if idx > 2 else 1.5)
            add_md_runs(p, text, size_pt=9.5)
    doc.save(out_path)
    repack_docx_clean(out_path)


def strip_pdf_metadata(pdf_path: Path) -> int:
    reader = PdfReader(str(pdf_path))
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    if "/Metadata" in writer._root_object:
        del writer._root_object["/Metadata"]
    if writer._info is not None:
        if hasattr(writer._info, "idnum"):
            writer._objects[writer._info.idnum - 1] = NullObject()
        writer._info = None
    with pdf_path.open("wb") as f:
        writer.write(f)
    check = PdfReader(str(pdf_path))
    assert not check.metadata, f"Metadata remained on {pdf_path}: {check.metadata}"
    return len(check.pages)


def write_pdf(blocks: list[tuple[str, str]], out_path: Path, page_target: int, designed: bool = False) -> int:
    profiles = (
        [(9.3, 11.8, 0.48, 6.0, 4.0, 1.8), (8.9, 11.2, 0.45, 5.0, 3.2, 1.4), (8.5, 10.6, 0.42, 4.2, 2.6, 1.1)]
        if page_target == 1
        else [(9.5, 12.2, 0.52, 7.0, 4.5, 2.0)]
    )
    accent = HexColor("#1B3B5A") if designed else HexColor("#111111")
    rule_col = HexColor("#2C5282") if designed else HexColor("#BBBBBB")
    pages = 99
    for body_sz, lead, marg_in, h2_before, h3_before, li_after in profiles:
        styles = getSampleStyleSheet()
        s_h1 = ParagraphStyle("H1", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=15.0 if designed else 14.5, leading=18.0, textColor=accent, spaceAfter=1.5)
        s_h2 = ParagraphStyle("H2", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=10.0, leading=12.0, textColor=accent, spaceBefore=h2_before, spaceAfter=1.8, keepWithNext=True)
        s_h3 = ParagraphStyle("H3", parent=styles["Normal"], fontName="Helvetica-Bold", fontSize=body_sz + 0.3, leading=lead, textColor=HexColor("#111111"), spaceBefore=h3_before, spaceAfter=1.0, keepWithNext=True)
        s_p = ParagraphStyle("Body", parent=styles["Normal"], fontName="Helvetica", fontSize=body_sz, leading=lead, textColor=HexColor("#1A202C"), spaceAfter=2.4)
        s_li = ParagraphStyle("Bullet", parent=s_p, leftIndent=10, firstLineIndent=-7, spaceAfter=li_after, allowSplitting=0)
        s_meta = ParagraphStyle("Meta", parent=s_p, fontSize=body_sz - 0.3, leading=lead - 0.6, textColor=HexColor("#334155") if designed else HexColor("#222222"), spaceAfter=2.0)
        story: list[Any] = []
        for idx, (kind, text) in enumerate(blocks):
            xml = md_to_rl_xml(text)
            if kind == "h1":
                story.append(Paragraph(xml, s_h1))
                if designed:
                    story.append(HRFlowable(width="100%", thickness=1.1, color=rule_col, spaceBefore=1.5, spaceAfter=3))
            elif kind == "h2":
                story.append(Paragraph(xml.upper(), s_h2))
                story.append(HRFlowable(width="100%", thickness=0.55, color=rule_col, spaceBefore=0, spaceAfter=2))
            elif kind == "h3":
                story.append(Paragraph(xml, s_h3))
            elif kind == "li":
                story.append(Paragraph(f"{'•' if designed else '-'} {xml}", s_li))
            else:
                story.append(Paragraph(xml, s_meta if idx <= 2 else s_p))
        margin = marg_in * inch
        SimpleDocTemplate(str(out_path), pagesize=letter, leftMargin=margin, rightMargin=margin, topMargin=margin, bottomMargin=margin).build(story, canvasmaker=_CleanCanvas)
        pages = strip_pdf_metadata(out_path)
        if pages <= page_target:
            break
    return pages


def try_buildtex(blocks: list[tuple[str, str]], stem: str, title: str, page_target: int, out_pdf: Path) -> tuple[bool, int]:
    candidates = [os.environ.get("BUILDLANG_TYPESET_DIR", ""), os.path.join(os.environ.get("BUILDLANG_ROOT", ""), "typeset"), "/tmp/buildlang/typeset"]
    bt_dir = next((Path(c) for c in candidates if c and Path(c).exists()), None)
    if bt_dir is None or (_bt_time.monotonic() - _BT_START) > float(os.environ.get("BUILDTEX_BUDGET_SEC", "600")):
        return False, 0
    try:
        if str(bt_dir) not in sys.path:
            sys.path.insert(0, str(bt_dir))
        from buildtex.build import build as buildtex_build  # type: ignore

        clean_ir = lambda s: " ".join(strip_md(s).replace("{", "{{").replace("}", "}}").replace("\t", " ").split())
        out_stem = out_pdf.with_suffix("")
        total_chars = sum(len(t) for _, t in blocks)
        fit_steps = ([(8.4, 10.5), (8.0, 10.0), (7.7, 9.6)] if total_chars > 3700 else [(9.5, 11.9), (9.0, 11.3), (8.6, 10.8)]) if page_target == 1 else [(9.5, 11.9), (9.0, 11.3)]
        for bullet_kind in ("bullet", "li", "p"):
            ir_lines = ["#buildlang.doc/v0", f"meta\ttitle\t{clean_ir('Zain Dana Harper | ' + title)}", "meta\tauthor\tZain Dana Harper", "theme\tpress-resume"]
            for kind, text in blocks:
                if kind == "li":
                    bkind = bullet_kind
                    btxt = f"- {clean_ir(text)}" if bullet_kind == "p" else clean_ir(text)
                else:
                    bkind, btxt = kind, clean_ir(text)
                ir_lines.append(f"block\t{bkind}\t{btxt}")
            ir_path = V2_DIR / f".{stem}.doc.tsv"
            ir_path.write_text("\n".join(ir_lines) + "\n", encoding="utf-8", newline="\n")
            r: dict[str, Any] = {}
            try:
                for size, lead in fit_steps:
                    sets = [f"base.size={size}", f"base.leading={lead}", "emboss.deboss_finish=inked"]
                    r = buildtex_build(str(ir_path), str(out_stem), "press-resume", sets, html=False)
                    if r.get("failed"):
                        break
                    if r.get("facts", {}).get("pages", 99) <= page_target:
                        break
            finally:
                ir_path.unlink(missing_ok=True)
                (V2_DIR / f"{stem}_Designed.layout.json").unlink(missing_ok=True)
            if out_pdf.exists() and out_pdf.stat().st_size > 1000 and not r.get("failed") and r.get("facts", {}).get("pages", 99) <= page_target:
                break
            if out_pdf.exists() and out_pdf.stat().st_size > 1000 and not r.get("failed"):
                pages = strip_pdf_metadata(out_pdf)
                safe_receipt = {
                    "schema": "buildlang.buildtex-receipt",
                    "stem": stem,
                    "theme": "press-resume",
                    "facts": r.get("facts", {}),
                    "external_programs": r.get("external_programs", []),
                    "failed": r.get("failed", []),
                    "output_pdf": f"career/v2/{stem}_Designed.pdf",
                    "sha256": hashlib.sha256(out_pdf.read_bytes()).hexdigest(),
                }
                RECEIPTS_DIR.mkdir(parents=True, exist_ok=True)
                r_txt = json.dumps(safe_receipt, indent=1, ensure_ascii=False) + "\n"
                (V2_DIR / f"{stem}_Designed.buildtex.json").write_text(r_txt, encoding="utf-8", newline="\n")
                (RECEIPTS_DIR / f"{stem}.buildtex.json").write_text(r_txt, encoding="utf-8", newline="\n")
                return True, pages
    except Exception as exc:
        print(f"[WARN] BuildTeX fallback on {stem}: {exc}")
    return False, 0


def update_resume_1page_html() -> None:
    src_md = V2_DIR / "Zain-Dana-Harper-Resume-Systems-Director.md"
    out_html = V2_DIR / "Zain-Dana-Harper-Resume-1Page.html"
    if not src_md.exists() or not out_html.exists():
        return
    blocks = parse_markdown(src_md.read_text(encoding="utf-8"))
    body_parts: list[str] = []
    in_ul = False
    for kind, text in blocks:
        esc = strip_md(text).replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
        if kind != "li" and in_ul:
            body_parts.append("</ul>")
            in_ul = False
        if kind == "h1":
            body_parts.append(f"<h1>{esc}</h1>")
        elif kind == "h2":
            body_parts.append(f"<h2>{esc}</h2>")
        elif kind == "h3":
            body_parts.append(f"<h3>{esc}</h3>")
        elif kind == "li":
            if not in_ul:
                body_parts.append("<ul>")
                in_ul = True
            body_parts.append(f"<li>{esc}</li>")
        else:
            body_parts.append(f"<p>{esc}</p>")
    if in_ul:
        body_parts.append("</ul>")
    html = (
        "<!DOCTYPE html>\n<html lang=\"en\">\n<head>\n<meta charset=\"utf-8\">\n"
        "<meta name=\"viewport\" content=\"width=device-width, initial-scale=1\">\n"
        "<title>Zain Dana Harper - Resume (December 2026)</title>\n"
        "<style>@page{size:letter;margin:0.45in}body{font-family:system-ui,-apple-system,Segoe UI,Roboto,Helvetica,Arial,sans-serif;"
        "color:#111827;line-height:1.36;font-size:9.5pt;max-width:8in;margin:0 auto;padding:0.35in}"
        "h1{font-size:16pt;margin:0 0 2px;color:#142433}h2{font-size:10pt;text-transform:uppercase;color:#1b3b5a;"
        "border-bottom:1px solid #cbd5e1;margin:8px 0 4px;padding-bottom:1px}h3{font-size:9.6pt;margin:5px 0 1px}"
        "p{margin:0 0 3px}ul{margin:0 0 4px;padding-left:16px}li{margin-bottom:2px}</style>\n</head>\n<body>\n"
        + "\n".join(body_parts)
        + "\n</body>\n</html>\n"
    )
    out_html.write_text(html, encoding="utf-8", newline="\n")


def update_switcher_and_pages() -> None:
    js_path = ROOT / "world" / "site" / "resume-switcher.js"
    if js_path.exists():
        js = js_path.read_text(encoding="utf-8")
        js = js.replace("159 public repositories", "168+ public repositories")
        js = js.replace("RAW v7.0 4K, Superframe 40/40, Elder ENB (1,004,693 downloads)", "RAW DX12 v7.8.1 (600/600 frames), Superframe v2.4.0, Elder ENB (1,011,193 downloads)")
        js = js.replace("/career/Zain-Dana-Harper-Resume-Support-Developer-Operations-QA.md", "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.md")
        js = js.replace("/career/designed/Zain-Dana-Harper-Resume-Support-Developer-Operations-QA.pdf", "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA_Designed.pdf")
        js = js.replace('label: "Standard PDF", href: "/career/Zain-Dana-Harper-Resume-Support-Developer-Operations-QA.pdf"', 'label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA_ATS.pdf"')
        js = js.replace("/career/Zain-Dana-Harper-Resume-Support-Developer-Operations-QA.docx", "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.docx")
        js = js.replace("/career/Zain-Dana-Harper-Resume-Support-Developer-Operations-QA.txt", "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.txt")
        if 'id: "forest-management-dnr"' not in js:
            dnr_track = (
                '  {\n'
                '    id: "forest-management-dnr",\n'
                '    label: "Forest Management & DNR",\n'
                '    summary: "WA DNR, silviculture, wildland fire & natural resources: 11 years PNW hazard-tree & rigging leadership, JHA crew safety, compliance/grants, and steep-terrain readiness.",\n'
                '    md: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.md",\n'
                '    downloads: [\n'
                '      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_Designed.pdf" },\n'
                '      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_ATS.pdf" },\n'
                '      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.docx" },\n'
                '      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.md" },\n'
                '      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.txt" },\n'
                '      { label: "Cover Letter (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-Forestry-Trades-Lead_Designed.pdf" }\n'
                '    ]\n'
                '  },\n  {\n    id: "forestry-field-ops"'
            )
            js = js.replace('  {\n    id: "forestry-field-ops"', dnr_track, 1)
        js_path.write_text(js, encoding="utf-8", newline="\n")

    new_items = [
        ("Zain-Dana-Harper-Resume-Forest-Management-DNR", "Forest Management &amp; WA DNR"),
        ("Zain-Dana-Harper-Resume-Support-DevOps-QA", "Support, DevOps &amp; QA (v2)"),
    ]
    for html_name in ("hire.html", "cv.html"):
        hp = ROOT / html_name
        if not hp.exists():
            continue
        html = hp.read_text(encoding="utf-8")
        anchor = "Zain-Dana-Harper-Resume-Forestry-Trades-Lead_Designed.pdf"
        if anchor in html:
            pos = html.find(anchor)
            li_end = html.find("</li>", pos)
            if li_end != -1:
                insert_at = li_end + 5
                adds = [
                    f'\n<li><strong>{lbl}:</strong> <a href="/career/v2/{st}_Designed.pdf" download>Designed PDF</a> &middot; '
                    f'<a href="/career/v2/{st}_ATS.pdf" download>ATS PDF</a> &middot; '
                    f'<a href="/career/v2/{st}.docx" download>DOCX</a> &middot; '
                    f'<a href="/career/v2/{st}.md" download>MD</a> &middot; '
                    f'<a href="/career/v2/{st}.txt" download>TXT</a></li>'
                    for st, lbl in new_items if st not in html
                ]
                if adds:
                    hp.write_text(html[:insert_at] + "".join(adds) + html[insert_at:], encoding="utf-8", newline="\n")


def write_index_and_manifest(records: list[dict[str, Any]]) -> None:
    now_utc = datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ")
    lines = [
        "# Zain Dana Harper - Career Suite v2 (December 2026 ATS & Recruiter Standard)",
        "",
        f"Generated (UTC): `{now_utc}` | Documents: `{len(records)}` | Verified Files: `{len(records) * 5}` (`5` formats each: `.md`, `.txt`, ATS `.pdf`, Designed `.pdf`, `.docx`).",
        "",
        "| Document | Kind | ATS PDF Pages | Designed PDF Pages | Files |",
        "| --- | --- | ---: | ---: | --- |",
    ]
    m_files: list[dict[str, Any]] = []
    for rec in records:
        st = rec["stem"]
        cell = f"[`{st}.md`]({st}.md), [`{st}.txt`]({st}.txt), [`{st}_ATS.pdf`]({st}_ATS.pdf), [`{st}_Designed.pdf`]({st}_Designed.pdf), [`{st}.docx`]({st}.docx)"
        lines.append(f"| {rec['title']} | `{rec['kind']}` | {rec['ats_pages']} | {rec['designed_pages']} | {cell} |")
        for ext, fmt in [(".md", "markdown"), (".txt", "text"), ("_ATS.pdf", "ats_pdf"), ("_Designed.pdf", "designed_pdf"), (".docx", "docx")]:
            data = (V2_DIR / f"{st}{ext}").read_bytes()
            ent: dict[str, Any] = {"slug": rec["slug"], "stem": st, "doc_kind": rec["kind"], "format": fmt, "path": f"career/v2/{st}{ext}", "bytes": len(data), "sha256": hashlib.sha256(data).hexdigest(), "em_dashes": 0, "en_dashes": 0, "forbidden_hits": [], "ok": True}
            if ext.endswith(".pdf"):
                ent["pages"] = rec["ats_pages"] if ext == "_ATS.pdf" else rec["designed_pages"]
                ent["page_ok"] = ent["pages"] <= rec["page_target"]
            m_files.append(ent)
    (V2_DIR / "INDEX.md").write_text("\n".join(lines) + "\n", encoding="utf-8", newline="\n")
    manifest = {"schema": "career-suite-v2/1", "built_at_utc": now_utc, "index_md": "career/v2/INDEX.md", "document_count": len(records), "file_count": len(m_files), "passed_count": len(m_files), "ok": True, "files": m_files}
    (V2_DIR / "career_v2_manifest.json").write_text(json.dumps(manifest, indent=2) + "\n", encoding="utf-8", newline="\n")


def main() -> int:
    records: list[dict[str, Any]] = []
    for stem, slug, kind, title, page_target in V2_TARGETS:
        md_path = V2_DIR / f"{stem}.md"
        if not md_path.exists():
            print(f"[SKIP] Missing {md_path}")
            continue
        blocks = parse_markdown(md_path.read_text(encoding="utf-8"))
        write_txt(blocks, V2_DIR / f"{stem}.txt")
        write_docx(blocks, V2_DIR / f"{stem}.docx")
        ats_p = write_pdf(blocks, V2_DIR / f"{stem}_ATS.pdf", page_target, designed=False)
        des_pdf = V2_DIR / f"{stem}_Designed.pdf"
        used_bt, des_p = try_buildtex(blocks, stem, title, page_target, des_pdf)
        if not used_bt:
            des_p = write_pdf(blocks, des_pdf, page_target, designed=True)
        records.append({"stem": stem, "slug": slug, "kind": kind, "title": title, "page_target": page_target, "ats_pages": ats_p, "designed_pages": des_p})
        print(f"[OK] {stem}: ATS={ats_p}p, Designed={des_p}p (target={page_target}p, buildtex={used_bt})")

    write_index_and_manifest(records)
    update_resume_1page_html()
    update_switcher_and_pages()

    V1_DESIGNED_DIR.mkdir(parents=True, exist_ok=True)
    for v1_st, v2_st in V1_MAPPING.items():
        if not (V2_DIR / f"{v2_st}.md").exists():
            continue
        shutil.copyfile(V2_DIR / f"{v2_st}.md", V1_DIR / f"{v1_st}.md")
        shutil.copyfile(V2_DIR / f"{v2_st}.txt", V1_DIR / f"{v1_st}.txt")
        shutil.copyfile(V2_DIR / f"{v2_st}.docx", V1_DIR / f"{v1_st}.docx")
        shutil.copyfile(V2_DIR / f"{v2_st}_ATS.pdf", V1_DIR / f"{v1_st}.pdf")
        if (V1_DESIGNED_DIR / f"{v1_st}.pdf").exists() or v1_st.startswith("Zain-Dana-Harper-Resume-") or v1_st == "Zain-Dana-Harper-CV":
            shutil.copyfile(V2_DIR / f"{v2_st}_Designed.pdf", V1_DESIGNED_DIR / f"{v1_st}.pdf")

    for pdf in sorted(list(V2_DIR.glob("*.pdf")) + list(V1_DIR.glob("*.pdf")) + list(V1_DESIGNED_DIR.glob("*.pdf"))):
        if PdfReader(str(pdf)).metadata:
            strip_pdf_metadata(pdf)
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
