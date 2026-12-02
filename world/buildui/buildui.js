/* BuildUI (N103): Zero-Dependency Award-Grade UI & Interaction Engine
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Unified Exhibit Navigation & Command Palette (Ctrl+K / /):
     40 canonical pages + 5 flagship platforms + 42 playable videos + 8 resume tracks
   - GPU-composited scroll choreography (IntersectionObserver)
   - Spring-damped magnetic micro-interactions + ambient exhibit spotlight
   - Respects prefers-reduced-motion, html.plain, and embedded iframes */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");
const IS_EMBED = () => document.documentElement.classList.contains("is-embedded");
const FINE_PTR = () => window.matchMedia("(pointer: fine)").matches;

const PLATFORMS = [
  { t: "BuildLang 2.0.0 (BLDLNG)", u: "/buildlang.html", c: "platforms", k: "Platform", s: "Self-hosted Stage-2 zero-C 5-ISA compiler (GAPS=0), N88-N99, 112 MIT WASM modules.", q: "buildlang buildc compiler n88 n89 n90 n91 n92 n93 n96 n99 ozaki debuild" },
  { t: "The Flywheel 2.1.0 & Articulate", u: "/flywheel.html", c: "platforms", k: "Platform", s: "Self-hosted AI workstation, 31 packages, 287,847 atlas docs, Three-Plate Oracle (115/115).", q: "flywheel articulate oracle receipts rowan crucible forum gather index" },
  { t: "The Playground, Superframe & RAW DX12", u: "/superframe.html", c: "platforms", k: "Platform", s: "Deterministic multi-medium engine, 600/600 GPU shaders, Wave 2 DAW (254/254), raw-rt9 (583/583).", q: "superframe raw dx12 playground studio low water shaders daw reel" },
  { t: "The Commons (CMMNS 3.11.0)", u: "/cmmns.html", c: "platforms", k: "Platform", s: "Local-first browser extension surfacing source provenance & C2PA Content Credentials across 9 platforms.", q: "cmmns commons extension c2pa provenance radar daylight" },
  { t: "Security, Research & Defensive Assurance", u: "/security.html", c: "platforms", k: "Platform", s: "N86 ML-KEM NTT & LLL/Babai PQC, MIR verifiers, phantom, emet, Accountable Surface RFC 9421.", q: "security research findings papers pqc ml-kem emet phantom accountable surface" },
];

const RESUME_TRACKS = [
  { t: "Systems Director Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-systems-director", c: "resumes", k: "Resume", s: "Independent systems architect and AI/tooling director (PDF, ATS, DOCX, MD).", q: "resume systems director architect hire" },
  { t: "AI Evaluation & Research Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-ai-eval-research", c: "resumes", k: "Resume", s: "AI verification, benchmark design, Three-Plate Oracle, and empirical safety.", q: "resume ai eval evaluation research safety hire" },
  { t: "Graphics & Creative Tech Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-graphics-creative-tech", c: "resumes", k: "Resume", s: "DX12/Vulkan/WebGPU rendering, Superframe, shaders, and audio DSP.", q: "resume graphics shaders rendering creative tech hire" },
  { t: "Government & Policy Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-government-policy", c: "resumes", k: "Resume", s: "Public-interest AI assurance, provenance standards, and civic infrastructure.", q: "resume government policy civic public operations hire" },
  { t: "Academic Fellowship Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-academic-fellowship", c: "resumes", k: "Resume", s: "Preregistered empirical research, 13 DOIs, compiler formal methods.", q: "resume academic fellowship research doi hire" },
  { t: "Urban Forestry & Trades Lead Resume", u: "/hire.html#src-career-v2-zain-dana-harper-resume-forestry-trades-lead", c: "resumes", k: "Resume", s: "Arboriculture, field crew leadership, safety operations, and grounds.", q: "resume forestry arboriculture trades grounds hire" },
  { t: "Support & QA Operations Resume", u: "/hire.html#src-resume-support-operations", c: "resumes", k: "Resume", s: "Quality assurance, deterministic reproduction, and customer engineering.", q: "resume support qa operations hire" },
  { t: "Full Curriculum Vitae (CV)", u: "/cv.html", c: "resumes", k: "Full CV", s: "Complete publication list, 41 merged upstream PRs, and engineering history.", q: "cv curriculum vitae full biography portfolio" },
];

const CANONICAL_PAGES = [
  { t: "Home (Exhibit Front Door)", u: "/", c: "pages", k: "Page", s: "Unified front door, Pass 2 16x-SSAA exhibit hall, 60fps reel, and 86s DAW score." },
  { t: "Platform Architecture", u: "/architecture.html", c: "pages", k: "Page", s: "How all 5 platforms and 8 pipelines interlock into one receipt-backed stack." },
  { t: "Engineering Portfolio (41 Upstream PRs)", u: "/portfolio.html", c: "pages", k: "Page", s: "41 merged external PRs across 34 repos plus owned flagship systems." },
  { t: "Who I Am (Biography & Craft)", u: "/person.html", c: "pages", k: "Page", s: "Zain Dana Harper: personal background, visual identity, and engineering convictions." },
  { t: "BuildLang 2.0.0", u: "/buildlang.html", c: "pages", k: "Page", s: "Effect-typed systems compiler, N88-N99 breakthroughs, and live WASM verifier." },
  { t: "The Flywheel 2.1.0", u: "/flywheel.html", c: "pages", k: "Page", s: "Self-hosted AI workstation, cryptographic receipts, and playable lane demos." },
  { t: "Superframe & RAW DX12 Exhibit", u: "/superframe.html", c: "pages", k: "Page", s: "Interactive optical split, 6 playable 1080p engine films, and 16x-SSAA plates." },
  { t: "The Commons (CMMNS)", u: "/cmmns.html", c: "pages", k: "Page", s: "In-browser text & C2PA Content Credentials checker and CLI provenance verifier." },
  { t: "Articulate (ARTIQL8)", u: "/articulate.html", c: "pages", k: "Page", s: "Local prose checker (27,606 docs/s native BuildLang core, 2,096 tests)." },
  { t: "The Playground (Unified Field)", u: "/playground/", c: "pages", k: "Page", s: "Estuary lantern, native renderer, Type Forge, shaders, and sound workbench." },
  { t: "Multimedia Studio (34 Engines)", u: "/studio.html", c: "pages", k: "Page", s: "Browser-native 34-engine creative workbench and WASM runtime." },
  { t: "OmniStudio Workbench", u: "/playground/omnistudio/", c: "pages", k: "Page", s: "Standalone multi-engine creative studio surface." },
  { t: "Low Water (3D Narrative Game)", u: "/low-water.html", c: "pages", k: "Page", s: "Five-era narrative game powered by deterministic BuildLang rules." },
  { t: "Security & Purple-Team Hierarchy", u: "/security.html", c: "pages", k: "Page", s: "Capability-public security posture, N86 PQC, and published advisories." },
  { t: "Benchmarks & Live WASM Bench", u: "/benchmarks.html", c: "pages", k: "Page", s: "Verified throughput comparisons, 0-ULP parity, and live WASM benchmarks." },
  { t: "Research Hub", u: "/research.html", c: "pages", k: "Page", s: "Preregistered investigations, G9 SHA-256 receipt ledger, and open datasets." },
  { t: "Empirical Findings (30 Studies)", u: "/findings/", c: "pages", k: "Page", s: "Interactive charts and 12 explicit null results kept public." },
  { t: "Papers & Preprints (13 DOIs)", u: "/papers.html", c: "pages", k: "Page", s: "Zenodo DOIs on verifiable trust, capability effects, and bounded verification." },
  { t: "Publications & Writing", u: "/publications.html", c: "pages", k: "Page", s: "Essays, briefings, and public research library." },
  { t: "Essays: Verification & AI", u: "/essays-verification.html", c: "pages", k: "Page", s: "Long-form essays on receipts, external checks, and AI accountability." },
  { t: "Essays: History & Systems", u: "/essays-history.html", c: "pages", k: "Page", s: "Historical case studies and institutional memory essays." },
  { t: "Explainer Films (11 Videos)", u: "/explainers.html", c: "pages", k: "Page", s: "Captioned 1080p explainers on verification cost, receipts, and rendering." },
  { t: "Night School (9 Narrated Films)", u: "/night-school.html", c: "pages", k: "Page", s: "Foundations of ML: vectors, matrices, gradients, backprop, tokens, attention." },
  { t: "Studies & Reference Plates", u: "/studies/", c: "pages", k: "Page", s: "Optical, colour, and architectural reference studies." },
  { t: "Models & Local Forge", u: "/models.html", c: "pages", k: "Page", s: "JFC3P-14B-Oracle v5, HyperSym-SDM, and local model receipts." },
  { t: "Tools & 159 Repositories", u: "/tools.html", c: "pages", k: "Page", s: "Complete repository catalog, installers, and release versions." },
  { t: "Elements & Swatch Table", u: "/elements.html", c: "pages", k: "Page", s: "Accession typeface, Distill, swatches, and shader element table." },
  { t: "Guides & Workshop", u: "/guides.html", c: "pages", k: "Page", s: "Interactive guides for Tallow, Pylon, Rerun, and living type." },
  { t: "Systems Architecture Ledger", u: "/systems.html", c: "pages", k: "Page", s: "Core subsystems and cross-repo architecture specs." },
  { t: "Analytics & Benchmark Records", u: "/analytics.html", c: "pages", k: "Page", s: "Offline benchmark records and cross-harness pilot measurements." },
  { t: "Plugins & MCP Servers", u: "/plugins.html", c: "pages", k: "Page", s: "Daybreak Universal MCP and verified plugin manifests." },
  { t: "Isomorph (Classifier Stability)", u: "/isomorph.html", c: "pages", k: "Page", s: "Model refusal and classifier-stability boundary research." },
  { t: "Sofer (Private-Line Orchestration)", u: "/sofer.html", c: "pages", k: "Page", s: "Authorized assessment orchestration architecture." },
  { t: "Everything (Floor Index)", u: "/floor.html", c: "pages", k: "Page", s: "Every piece of work, current and past, with honest status." },
  { t: "Work With Me & Resumes", u: "/hire.html", c: "pages", k: "Page", s: "Interactive 8-track resume switcher and cover letters." },
  { t: "Full Curriculum Vitae", u: "/cv.html", c: "pages", k: "Page", s: "Full CV in HTML, PDF, DOCX, and Markdown." },
  { t: "Credits & Third-Party Licenses", u: "/credits.html", c: "pages", k: "Page", s: "Archival credits, SIL OFL 1.1 Accession license, and removal contact." },
  { t: "40-Page Canonical Site Index", u: "/site-index.html", c: "pages", k: "Page", s: "Complete directory of all 40 BuildLang-compiled pages." },
  { t: "Universe Map (Interactive)", u: "/world/universe/proto/index.html", c: "pages", k: "Page", s: "Interactive spatial map of the entire ecosystem." },
  { t: "404 Wayfinder", u: "/404.html", c: "pages", k: "Page", s: "Nearest-address recovery page." },
];

const VIDEOS = [
  { t: "2026-12 60fps 4-Act RTX 4090 Hero Engine Reel", u: "/superframe.html#engine-films", c: "videos", k: "Video 60fps", s: "18.87 MB 4-act 1080p reel with volumetric shafts, water, caustics & 48 kHz DAW score." },
  { t: "Cathedral Light Shafts (1080p)", u: "/superframe.html#engine-films", c: "videos", k: "Engine Film", s: "Piranesi-scale vaulted nave with volumetric dust and directional sun rays." },
  { t: "Droste Recursive Geometry (1080p)", u: "/superframe.html#engine-films", c: "videos", k: "Engine Film", s: "Conformal spiral transformation and stepped depth recursion." },
  { t: "Retro Room Path-Traced Dolly (1080p)", u: "/superframe.html#engine-films", c: "videos", k: "Engine Film", s: "Continuous camera track through warm tungsten bounce illumination." },
  { t: "Threads Bloom (1080p)", u: "/superframe.html#engine-films", c: "videos", k: "Engine Film", s: "Spectral filament dispersion and physically calibrated optical bloom." },
  { t: "One Step Motion Study (1080p)", u: "/superframe.html#engine-films", c: "videos", k: "Engine Film", s: "Discrete-cadence motion study on architectural ink and paper ground." },
  { t: "Two-Minute Ecosystem Overview (1080p)", u: "/playground/", c: "videos", k: "Overview", s: "Zain Dana Harper two-minute overview of tools, repositories, and engineering." },
  { t: "Ecosystem Super-Accelerator Solver (1080p)", u: "/playground/", c: "videos", k: "Explainer", s: "Native acceleration and verified solver walkthrough." },
  { t: "Flywheel Output Check Demo (36s)", u: "/flywheel.html#demo", c: "videos", k: "Demo", s: "Flywheel checks a synthetic summary against report-wrong.json." },
  { t: "From Proposed Answer to Kept Receipt (65s)", u: "/flywheel.html#loop", c: "videos", k: "Explainer", s: "How Flywheel external checks write offline-verifiable receipts." },
  { t: "Crucible Verification Workflow (30s & 94s)", u: "/flywheel.html", c: "videos", k: "Lane Demo", s: "Crucible deterministic benchmark and verification workflow." },
  { t: "Forum Multi-Agent Deliberation (Short & Full)", u: "/flywheel.html", c: "videos", k: "Lane Demo", s: "Forum structured multi-agent deliberation demo." },
  { t: "Gather Evidence Ingestion (Short & Full)", u: "/flywheel.html", c: "videos", k: "Lane Demo", s: "Gather lossless document tree ingestion and byte-for-byte rebuild." },
  { t: "Index Verified Workspace Atlas (30s & 118s)", u: "/flywheel.html", c: "videos", k: "Lane Demo", s: "Index verified workspace atlas search and receipt linking." },
  { t: "The Cost to Verify (42s Explainer)", u: "/explainers.html", c: "videos", k: "Explainer", s: "Why cheap verification unlocks safe autonomous work." },
  { t: "A Receipt Is Not a Verdict (43s Explainer)", u: "/explainers.html", c: "videos", k: "Explainer", s: "Distinguishing cryptographic provenance from truth claims." },
  { t: "Checking Cost Explainer", u: "/explainers.html", c: "videos", k: "Explainer", s: "Visual explainer on verification cost asymmetry." },
  { t: "Passing Check Explainer", u: "/explainers.html", c: "videos", k: "Explainer", s: "What a passing external check proves and does not prove." },
  { t: "Rederive Explainer", u: "/explainers.html", c: "videos", k: "Explainer", s: "Re-deriving outputs from sealed inputs and seeds." },
  { t: "Incentives Explainer", u: "/explainers.html", c: "videos", k: "Explainer", s: "How evaluation incentives shape model and system behavior." },
  { t: "Visible Reasoning Explainer", u: "/explainers.html", c: "videos", k: "Explainer", s: "Making every intermediate verification step inspectable." },
  { t: "Flywheel v1.5.1 First Check & Which Source", u: "/explainers.html", c: "videos", k: "Release Film", s: "Two release walk-throughs for Flywheel verification." },
  { t: "RAW Native AO Check & First Run (1080p)", u: "/explainers.html", c: "videos", k: "Release Film", s: "Ray-traced ambient occlusion verification and first run." },
  { t: "Night School F1: Vectors (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on vectors." },
  { t: "Night School F2: Matrices (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on matrix transformations." },
  { t: "Night School F3: Gradients (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on gradients and slopes." },
  { t: "Night School F4: Backpropagation (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on chain-rule credit assignment." },
  { t: "Night School F5: Optimisers (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on SGD, momentum, and Adam." },
  { t: "Night School F6: Held-Out Set (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on generalization and held-out splits." },
  { t: "Night School L7: Tokens (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on subword tokenization." },
  { t: "Night School L8: Embeddings (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on semantic vector spaces." },
  { t: "Night School L10: Attention (Narrated)", u: "/night-school.html", c: "videos", k: "Night School", s: "Narrated visual lesson on query-key-value attention." },
  { t: "Guide Intros: Tallow, Pylon & Rerun (3 Films)", u: "/guides.html", c: "videos", k: "Guide", s: "Three interactive tool guide introductions." },
  { t: "Living Lettering: Accession, Smalti & Nacre", u: "/#p-type", c: "videos", k: "Motion Type", s: "Three procedural lettering motion studies on the front door." },
];

const ALL_ITEMS = [...PLATFORMS, ...CANONICAL_PAGES, ...VIDEOS, ...RESUME_TRACKS];

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

function score(item, tokens, raw) {
  if (!tokens.length) return 10;
  const hay = `${item.t} ${item.k} ${item.s} ${item.q || ""} ${item.u}`.toLowerCase();
  for (const tok of tokens) {
    if (!hay.includes(tok)) return 0;
  }
  const title = item.t.toLowerCase();
  let sc = 10;
  if (title === raw) sc += 200;
  else if (title.startsWith(raw)) sc += 120;
  else if (title.includes(raw)) sc += 70;
  for (const tok of tokens) {
    if (title.includes(tok)) sc += 30;
    if ((item.q || "").toLowerCase().includes(tok)) sc += 15;
    if (item.u.toLowerCase().includes(tok)) sc += 10;
  }
  return sc;
}

function initScrollProgress() {
  if (IS_EMBED()) return;
  const bar = document.createElement("div");
  bar.className = "bui-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

  // Fallback for browsers without CSS scroll-driven animation-timeline
  if (!CSS.supports || !CSS.supports("animation-timeline: scroll()")) {
    let ticking = false;
    const sync = () => {
      ticking = false;
      const max = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      const pct = Math.min(1, Math.max(0, window.scrollY / max));
      document.documentElement.style.setProperty("--bui-scroll", pct.toFixed(4));
    };
    window.addEventListener("scroll", () => {
      if (!ticking) {
        ticking = true;
        requestAnimationFrame(sync);
      }
    }, { passive: true });
    sync();
  }
}

function initScrollReveal() {
  if (REDUCED() || IS_PLAIN() || !("IntersectionObserver" in window)) return;
  const vh = window.innerHeight || 900;
  const targets = document.querySelectorAll("section.ds-sec, section.lp-sec, section.mv, .xh-grid, .xh-grid-3, .xh-metrics");
  const io = new IntersectionObserver((entries) => {
    for (const e of entries) {
      if (e.isIntersecting) {
        e.target.classList.add("is-in");
        io.unobserve(e.target);
      }
    }
  }, { rootMargin: "0px 0px -6% 0px", threshold: 0.04 });

  targets.forEach((el) => {
    const rect = el.getBoundingClientRect();
    // Never hide above-the-fold elements so LCP stays instantaneous
    if (rect.top < vh * 0.92) return;
    el.classList.add("bui-reveal");
    io.observe(el);
  });
}

function initAmbientSpotlight() {
  if (REDUCED() || IS_PLAIN() || !FINE_PTR()) return;
  document.querySelectorAll(".xh-hall").forEach((hall) => {
    const spot = document.createElement("div");
    spot.className = "bui-spotlight";
    spot.setAttribute("aria-hidden", "true");
    hall.prepend(spot);

    let raf = 0;
    let lx = 0;
    let ly = 0;
    hall.addEventListener("pointermove", (ev) => {
      const r = hall.getBoundingClientRect();
      lx = ev.clientX - r.left;
      ly = ev.clientY - r.top;
      if (!raf) {
        raf = requestAnimationFrame(() => {
          raf = 0;
          hall.style.setProperty("--bui-mx", `${lx.toFixed(1)}px`);
          hall.style.setProperty("--bui-my", `${ly.toFixed(1)}px`);
          hall.classList.add("is-lit");
        });
      }
    }, { passive: true });
    hall.addEventListener("pointerleave", () => {
      hall.classList.remove("is-lit");
    }, { passive: true });
  });
}

function initMagnetic() {
  if (REDUCED() || IS_PLAIN() || !FINE_PTR()) return;
  document.querySelectorAll(".xh-btn, .w-try, [data-bui-magnetic]").forEach((el) => {
    el.addEventListener("pointermove", (ev) => {
      const r = el.getBoundingClientRect();
      const dx = ((ev.clientX - (r.left + r.width / 2)) / (r.width || 1)) * 5;
      const dy = ((ev.clientY - (r.top + r.height / 2)) / (r.height || 1)) * 4;
      el.style.transform = `translate3d(${dx.toFixed(2)}px, ${dy.toFixed(2)}px, 0)`;
    }, { passive: true });
    el.addEventListener("pointerleave", () => {
      el.style.transform = "";
    }, { passive: true });
  });
}

function initCommandPalette() {
  if (IS_EMBED()) return;

  const dlg = document.createElement("dialog");
  dlg.id = "bui-palette";
  dlg.className = "bui-palette";
  dlg.setAttribute("aria-label", "BuildUI Exhibit Command Palette");
  dlg.innerHTML = `
    <div class="bui-pal-head">
      <input class="bui-pal-input" type="search" autocomplete="off" spellcheck="false" placeholder="Jump to any of 40 pages, 5 platforms, 42 videos, or 8 resumes..." aria-label="Search ecosystem">
      <button type="button" class="bui-pal-close" data-bui-close>Esc</button>
    </div>
    <div class="bui-pal-tabs" role="group" aria-label="Filter category">
      <button type="button" class="bui-pal-tab" data-bui-cat="all" aria-pressed="true">All</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="platforms" aria-pressed="false">Platforms (5)</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="pages" aria-pressed="false">Pages (40)</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="videos" aria-pressed="false">Videos (42)</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="resumes" aria-pressed="false">Resumes (8)</button>
    </div>
    <p class="bui-pal-status" role="status" aria-live="polite"></p>
    <ul class="bui-pal-list" role="listbox" aria-label="Results"></ul>
    <div class="bui-pal-foot">
      <span>BuildUI N103 &middot; Zero-Dependency Exhibit Navigator</span>
      <span>Up/Down to move &middot; Enter to open &middot; Esc to close</span>
    </div>
  `;
  document.body.appendChild(dlg);

  const input = dlg.querySelector(".bui-pal-input");
  const status = dlg.querySelector(".bui-pal-status");
  const list = dlg.querySelector(".bui-pal-list");
  let activeCat = "all";
  let activeIdx = 0;
  let rendered = [];

  const render = () => {
    const raw = (input.value || "").trim().toLowerCase();
    const tokens = raw ? raw.split(/\s+/).filter(Boolean) : [];
    const pool = activeCat === "all" ? ALL_ITEMS : ALL_ITEMS.filter((it) => it.c === activeCat);
    let matches;
    if (!tokens.length) {
      matches = pool.slice(0, 24);
    } else {
      matches = pool
        .map((it) => ({ it, sc: score(it, tokens, raw) }))
        .filter((x) => x.sc > 0)
        .sort((a, b) => b.sc - a.sc || a.it.t.localeCompare(b.it.t))
        .slice(0, 32)
        .map((x) => x.it);
    }
    rendered = matches;
    activeIdx = 0;
    status.textContent = raw
      ? `${matches.length} result${matches.length === 1 ? "" : "s"} for "${input.value.trim()}"`
      : `Showing ${matches.length} of ${pool.length} routes (${ALL_ITEMS.length} total indexed)`;
    if (!matches.length) {
      list.innerHTML = `<li class="bui-pal-item"><a href="/site-index.html"><span class="bui-pal-title">No direct match</span><span class="bui-pal-kind">Index</span><span class="bui-pal-sub">Open the complete 40-page canonical directory</span></a></li>`;
      return;
    }
    list.innerHTML = matches
      .map((it, idx) => `<li class="bui-pal-item${idx === 0 ? " is-active" : ""}"><a href="${esc(it.u)}"><span class="bui-pal-title">${esc(it.t)}</span><span class="bui-pal-kind">${esc(it.k)}</span><span class="bui-pal-sub">${esc(it.s)}</span></a></li>`)
      .join("");
  };

  const syncActive = () => {
    const rows = list.querySelectorAll(".bui-pal-item");
    rows.forEach((li, i) => {
      li.classList.toggle("is-active", i === activeIdx);
      if (i === activeIdx) li.scrollIntoView({ block: "nearest" });
    });
  };

  const openPalette = () => {
    if (!dlg.open) {
      render();
      dlg.showModal();
    }
    requestAnimationFrame(() => input.focus());
  };

  const closePalette = () => {
    if (dlg.open) dlg.close();
  };

  input.addEventListener("input", render);
  dlg.querySelector("[data-bui-close]").addEventListener("click", closePalette);
  dlg.addEventListener("click", (ev) => {
    if (ev.target === dlg) closePalette();
  });
  dlg.querySelectorAll("[data-bui-cat]").forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.getAttribute("data-bui-cat") || "all";
      dlg.querySelectorAll("[data-bui-cat]").forEach((b) => b.setAttribute("aria-pressed", String(b === btn)));
      render();
      input.focus();
    });
  });

  input.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowDown") {
      ev.preventDefault();
      if (rendered.length) {
        activeIdx = (activeIdx + 1) % rendered.length;
        syncActive();
      }
    } else if (ev.key === "ArrowUp") {
      ev.preventDefault();
      if (rendered.length) {
        activeIdx = (activeIdx - 1 + rendered.length) % rendered.length;
        syncActive();
      }
    } else if (ev.key === "Enter") {
      const target = rendered[activeIdx];
      if (target) {
        ev.preventDefault();
        closePalette();
        window.location.href = target.u;
      }
    }
  });

  // Global Ctrl+K / Cmd+K / "/" shortcut (capture phase so BuildUI handles it cleanly)
  window.addEventListener("keydown", (ev) => {
    const tag = (document.activeElement?.tagName || "").toLowerCase();
    const editing = tag === "input" || tag === "textarea" || tag === "select" || document.activeElement?.isContentEditable;
    if ((ev.ctrlKey || ev.metaKey) && ev.key.toLowerCase() === "k") {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      if (dlg.open) closePalette();
      else openPalette();
    } else if (!editing && !ev.ctrlKey && !ev.metaKey && !ev.altKey && ev.key === "/") {
      ev.preventDefault();
      ev.stopImmediatePropagation();
      openPalette();
    }
  }, true);

  // Wire any [data-qj-open] or [data-bui-open] triggers
  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-qj-open], [data-bui-open]");
    if (!btn) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    openPalette();
  }, true);

  // Floating Exhibit Wayfinder Dock (reveals cleanly once visitor scrolls past hero)
  const dock = document.createElement("nav");
  dock.className = "bui-dock";
  dock.setAttribute("aria-label", "Exhibit quick navigation");
  dock.innerHTML = `
    <button type="button" data-bui-open aria-label="Open BuildUI Exhibit Command Palette">Search <kbd>Ctrl+K</kbd></button>
    <span class="bui-dock-sep" aria-hidden="true"></span>
    <a class="bui-dock-hide-sm" href="/site-index.html">40 Pages</a>
    <span class="bui-dock-sep bui-dock-hide-sm" aria-hidden="true"></span>
    <a href="#main" aria-label="Back to top">Top</a>
  `;
  document.body.appendChild(dock);
  const syncDock = () => dock.classList.toggle("is-shown", window.scrollY > 180);
  window.addEventListener("scroll", syncDock, { passive: true });
  syncDock();

  window.BuildUI = {
    version: "1.0.0-n103",
    openPalette,
    closePalette,
    indexedCount: ALL_ITEMS.length,
  };
}

function bootBuildUI() {
  initScrollProgress();
  initScrollReveal();
  initAmbientSpotlight();
  initMagnetic();
  initCommandPalette();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootBuildUI, { once: true });
} else {
  bootBuildUI();
}
