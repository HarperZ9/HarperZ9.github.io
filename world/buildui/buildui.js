/* BuildUI 2.0 (N103): Accessible Museum-Grade Exhibition & Interaction Engine
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Living Epistemics & Domain Constellation (Byrne-Euclid geometric nodes + cross-domain bridges)
   - Estuary Marbling & Spectral Lamp-Cone Canvas (O-15, respects reduced-motion & plain mode)
   - Superframe Ultra Graphics interactive color-field resonance
   - Unified Exhibit Navigation & Command Palette (Ctrl+K / /):
     40 canonical pages + 5 flagship platforms + 42 playable videos + 8 resume tracks
   - Full keyboard navigation, prefers-reduced-motion, html.plain, and embedded iframe compliance */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");
const IS_EMBED = () => document.documentElement.classList.contains("is-embedded");

const EPISTEMIC_DOMAINS = [
  {
    id: "philosophy",
    label: "Philosophy",
    code: "I · EPISTEMOLOGY",
    x: 220, y: 110,
    color: "#e5a93c",
    shape: "ring",
    title: "Philosophy, Epistemology & Civic Counterculture",
    thesis: "Nothing self-warrants. Existence, standing, and verified meaning are conferred relationally from outside. Making checking cheaper than lying across tooling, science, and institutions.",
    bridges: "Links directly to Flywheel (Three-Plate Oracle, Uruk receipts) and Ecology (Just Culture reseating relief valves modeled on CODIT compartmentalization).",
    artifacts: "Conferred Existence, The Witnessing Spine, Just Culture, Environment Makes the Organism, The Dual-Edge Rope.",
    links: [
      { label: "Verification Essays", href: "/essays-verification.html" },
      { label: "Who I Am & Convictions", href: "/person.html" },
      { label: "36 Public Writings", href: "/publications.html" },
    ],
    edges: ["literature", "flywheel", "commons", "ecology"],
  },
  {
    id: "literature",
    label: "Literature",
    code: "II · FICTION & VOICE",
    x: 430, y: 92,
    color: "#5eead4",
    shape: "diamond",
    title: "Literature, 36 Public Essays & Low Water",
    thesis: "Stories live in people and writing, not counts. First-person everyman observation paired with Low Water, a five-era moral fiction and full-scale deterministic engine demonstration.",
    bridges: "Links to The Playground (Low Water rendered in Superframe/RAW DX12) and BuildLang (40/40 combat traces & world rules compiled natively).",
    artifacts: "Low Water (5 eras), A Bullshitter Knows a Bullshitter, Pick the Lock for Everyone, Who Knew First, Who Kept the Books.",
    links: [
      { label: "Low Water Exhibit", href: "/low-water.html" },
      { label: "All 36 Essays", href: "/publications.html" },
      { label: "Historical Essays", href: "/essays-history.html" },
    ],
    edges: ["philosophy", "art", "playground", "commons"],
  },
  {
    id: "ecology",
    label: "Bio & Robotics",
    code: "III · BIO-CYBERNETICS & ROBOTICS",
    x: 112, y: 268,
    color: "#a3e67a",
    shape: "hex",
    title: "Biology, Behavioral Neurobiology, Psychology, Cybernetics & Robotics",
    thesis: "Living and embodied systems self-regulate without central tyrants: Bertalanffy open-system homeostasis, Levin bioelectric morphogenesis, Sapolsky 4-timescale environment-attribution, Friston active inference, Wiener/Ashby ultrastable cybernetics, CODIT arboriculture, and PHY-076 Sim2Real robotics.",
    bridges: "Links to Philosophy (environment makes the organism, reseating relief valves), Silicon (N108 native BuildLang bio-cyber-robotics engine), and Art (layering across rings, strata, and fields).",
    artifacts: "N108 Unified Bio-Cybernetics & Robotics Engine, PHY-076 Staged Sensorimotor Development, Levin Bioelectric Regeneration, Sapolsky 4-Timescale Neurobiology, Friston Markov Blankets, Ashby Homeostat, CODIT Ecology.",
    links: [
      { label: "Platform Architecture", href: "/architecture.html" },
      { label: "Empirical Studies", href: "/studies/" },
      { label: "Research Hub", href: "/research.html" },
    ],
    edges: ["philosophy", "art", "silicon", "playground"],
  },
  {
    id: "art",
    label: "Art & Acoustics",
    code: "IV · OPTICS & SOUND",
    x: 642, y: 158,
    color: "#fda4af",
    shape: "aperture",
    title: "Supergraphic Brutalism, Cinema, Optics & Physical Acoustics",
    thesis: "One small steady warm light held inside a vast cold dark, counterpointed by hard two-colour Olivetti noon. Every medium (print, film, glass, audio, type) emerges from physical laws.",
    bridges: "Links to The Playground (16x-SSAA RTX 4090 renders, 86s Wave 2 DAW score) and Literature (Tarkovsky pacing, Accession variable typography).",
    artifacts: "Pass 2 16x-SSAA RTX 4090 plates, 60fps 4-Act Engine Reel, 86.0s D Dorian physical-model DAW score (-14.05 LUFS, 0 clips), Accession typeface.",
    links: [
      { label: "Exhibit Hall Stage", href: "#exhibit-hall" },
      { label: "Superframe & RAW", href: "/superframe.html" },
      { label: "Elements & Accession", href: "/elements.html" },
    ],
    edges: ["literature", "ecology", "playground"],
  },
  {
    id: "silicon",
    label: "BuildLang & RTL",
    code: "V · RING -1 TO COMPILER",
    x: 214, y: 422,
    color: "#c4b5fd",
    shape: "ziggurat",
    title: "Silicon RTL, Ring 0 BuildOS & BuildLang 2.0.0",
    thesis: "Stack inception from bare metal to screen: a self-hosted Stage-2 zero-C 5-ISA compiler (GAPS=0) where function types declare what they may touch, compiling Verilog RTL, BuildOS, and all 40 site pages.",
    bridges: "Links to The Playground (600/600 5-backend GPU shaders, 0-ULP C++23 parity) and Flywheel (Data Forge 158.2x native BuildLang core, 192,797 funcs/s Debuild).",
    artifacts: "BuildLang 2.0.0 (GAPS=0), N90 Verilog RTL + BuildOS, N92 Ozaki-II (8.29x RTX 4090 FP64), N89/N98 HyperSym-SDM (2.658 BPB CPU-only), Debuild.",
    links: [
      { label: "BuildLang 2.0.0", href: "/buildlang.html" },
      { label: "Benchmarks & WASM", href: "/benchmarks.html" },
      { label: "Security & Ring 0", href: "/security.html" },
    ],
    edges: ["ecology", "playground", "flywheel"],
  },
  {
    id: "playground",
    label: "The Playground",
    code: "VI · ENGINE & STUDIO",
    x: 618, y: 374,
    color: "#67e8dc",
    shape: "prism",
    title: "The Playground, Superframe 40/40 & RAW DX12",
    thesis: "A deterministic multi-medium rendering engine and 34-engine creative studio. Every real-time GPU frame is verified against a CPU ray-traced reference; one seed becomes paint, weave, type, world, and sound.",
    bridges: "Links to Art (Pass 2 16x-SSAA plates, Wave 2 DAW 254/254 tests), Silicon (BuildLang shaders), and Literature (Low Water world).",
    artifacts: "Superframe 40/40, RAW DX12 (583/583 raw-rt9 checks, 96/96 moving-camera), N99 8-Strip Octahedral Impostors (70.17% cut), 34-Engine Studio.",
    links: [
      { label: "Superframe & RAW Exhibit", href: "/superframe.html" },
      { label: "34-Engine Studio", href: "/studio.html" },
      { label: "The Playground Field", href: "/playground/" },
    ],
    edges: ["art", "literature", "silicon", "flywheel"],
  },
  {
    id: "flywheel",
    label: "Flywheel",
    code: "VII · RECEIPTS & ORACLES",
    x: 392, y: 312,
    color: "#f5b95b",
    shape: "spiral",
    title: "The Flywheel 2.1.0 & Cryptographic Receipts",
    thesis: "Models propose; independent external oracles dispose. A self-hosted AI workstation consolidating 31 packages behind offline-verifiable hash-chained receipts and the Three-Plate Verification Oracle.",
    bridges: "Links to Philosophy (no-aseity, Uruk receipts), Silicon (BuildLang native verification kernels), and The Commons (shared RFC 6962 Merkle proofs).",
    artifacts: "Flywheel 2.1.0, Three-Plate Oracle (115/115 recall, 0 false accepts), Data Forge (283K rows/s), 287,847-doc ecosystem_atlas.sqlite, durable_log_rag.",
    links: [
      { label: "The Flywheel 2.1.0", href: "/flywheel.html" },
      { label: "Platform Architecture", href: "/architecture.html" },
      { label: "Local Models & Forge", href: "/models.html" },
    ],
    edges: ["philosophy", "silicon", "playground", "commons"],
  },
  {
    id: "commons",
    label: "The Commons",
    code: "VIII · PROVENANCE & PROSE",
    x: 422, y: 458,
    color: "#93c5fd",
    shape: "triad",
    title: "The Commons (CMMNS 3.11.0) & Articulate",
    thesis: "Knowledge held in common, inspected at the edge. Local-first browser extension surfacing source ownership, coordination cues, and C2PA Content Credentials across 9 platforms, paired with Articulate deterministic prose linting.",
    bridges: "Links to Philosophy (open knowledge commons, properties over property), Literature (protecting human voice from LLM flattening), and Flywheel (RFC 6962 CIB Merkle).",
    artifacts: "CMMNS 3.11.0 (178K+ verified corpus, 32 MIT WASM modules), Articulate 0.19.1 (27,606 docs/s BuildLang core, 2,096 tests).",
    links: [
      { label: "Try CMMNS Live", href: "/cmmns.html" },
      { label: "Articulate", href: "/articulate.html" },
      { label: "Empirical Findings (30)", href: "/findings/" },
    ],
    edges: ["philosophy", "literature", "flywheel"],
  },
];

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
  { t: "Home (Exhibit Front Door)", u: "/", c: "pages", k: "Page", s: "Superframe Ultra Graphics, Living Epistemics Constellation, Pass 2 16x-SSAA exhibit, 60fps reel, 86s DAW score." },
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
  { t: "The Cost to Verify (42s Explainer)", u: "/explainers.html", c: "videos", k: "Explainer", s: "Why cheap verification unlocks safe autonomous work." },
  { t: "A Receipt Is Not a Verdict (43s Explainer)", u: "/explainers.html", c: "videos", k: "Explainer", s: "Distinguishing cryptographic provenance from truth claims." },
  { t: "Night School: Vectors to Attention (9 Films)", u: "/night-school.html", c: "videos", k: "Night School", s: "Nine narrated visual lessons on ML foundations." },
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

/* --- 1. Estuary Marbling & Spectral Lamp-Cone Atmosphere (O-15) --- */
function initEstuaryCanvas() {
  if (REDUCED() || IS_PLAIN() || IS_EMBED()) return;
  const cv = document.querySelector(".gw-backdrop canvas.gw-live");
  if (!cv) return;
  const ctx = cv.getContext("2d");
  if (!ctx) return;

  let w = 0;
  let h = 0;
  let mx = 0.22;
  let my = 0.24;
  let tint = { r: 229, g: 169, b: 60 };
  let t = 0;

  const resize = () => {
    const dpr = Math.min(window.devicePixelRatio || 1, 1.5);
    w = Math.max(320, Math.floor(window.innerWidth * 0.5));
    h = Math.max(240, Math.floor(window.innerHeight * 0.5));
    cv.width = Math.floor(w * dpr);
    cv.height = Math.floor(h * dpr);
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
  };
  resize();
  window.addEventListener("resize", resize, { passive: true });
  window.addEventListener("pointermove", (ev) => {
    mx = ev.clientX / Math.max(1, window.innerWidth);
    my = ev.clientY / Math.max(1, window.innerHeight);
  }, { passive: true });

  // Allow Superframe Ultra Graphics & Constellation to shift the Estuary spectral tint
  window.addEventListener("bui:estuary-tint", (ev) => {
    const hex = ev.detail?.hex;
    if (!hex || !hex.startsWith("#") || hex.length !== 7) return;
    tint = {
      r: parseInt(hex.slice(1, 3), 16),
      g: parseInt(hex.slice(3, 5), 16),
      b: parseInt(hex.slice(5, 7), 16),
    };
  });

  const draw = () => {
    if (document.hidden || IS_PLAIN()) return;
    t += 0.0045;
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.dataset.theme === "light";
    const alphaMain = isLight ? 0.08 : 0.14;
    const alphaSec = isLight ? 0.05 : 0.09;

    const cx = w * (0.25 + mx * 0.5 + Math.sin(t) * 0.06);
    const cy = h * (0.18 + my * 0.45 + Math.cos(t * 0.8) * 0.05);
    const g1 = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.62);
    g1.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${alphaMain})`);
    g1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const cx2 = w * (0.76 - mx * 0.28 + Math.cos(t * 0.7) * 0.08);
    const cy2 = h * (0.72 - my * 0.22 + Math.sin(t * 0.6) * 0.07);
    const g2 = ctx.createRadialGradient(cx2, cy2, 10, cx2, cy2, Math.max(w, h) * 0.55);
    g2.addColorStop(0, `rgba(64, 168, 196, ${alphaSec})`);
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* --- 2. Living Epistemics & Domain Constellation (Byrne-Euclid Spatial Graph) --- */
function initEpistemicsConstellation() {
  const root = document.querySelector("[data-bui-constellation]");
  if (!root) return;

  const svg = root.querySelector(".bui-const-svg");
  const pillsWrap = root.querySelector("[data-const-pills]");
  const metaEl = root.querySelector("[data-const-meta]");
  const titleEl = root.querySelector("[data-const-title]");
  const thesisEl = root.querySelector("[data-const-thesis]");
  const bridgesEl = root.querySelector("[data-const-bridges]");
  const artifactsEl = root.querySelector("[data-const-artifacts]");
  const linksEl = root.querySelector("[data-const-links]");
  if (!svg || !titleEl) return;

  const byId = new Map(EPISTEMIC_DOMAINS.map((d) => [d.id, d]));
  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}) => {
    const n = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    return n;
  };

  svg.innerHTML = "";
  // Concentric astrolabe / orbital reference rings
  svg.appendChild(el("circle", { class: "bui-const-ring", cx: 380, cy: 275, r: 98 }));
  svg.appendChild(el("circle", { class: "bui-const-ring", cx: 380, cy: 275, r: 196 }));
  svg.appendChild(el("circle", { class: "bui-const-ring", cx: 380, cy: 275, r: 288 }));
  svg.appendChild(el("line", { class: "bui-const-ring", x1: 60, y1: 275, x2: 700, y2: 275 }));
  svg.appendChild(el("line", { class: "bui-const-ring", x1: 380, y1: 30, x2: 380, y2: 520 }));

  const edgeEls = [];
  const seen = new Set();
  for (const d of EPISTEMIC_DOMAINS) {
    for (const targetId of d.edges) {
      const key = [d.id, targetId].sort().join("--");
      if (seen.has(key)) continue;
      seen.add(key);
      const t = byId.get(targetId);
      if (!t) continue;
      const line = el("line", {
        class: "bui-const-edge",
        x1: d.x, y1: d.y, x2: t.x, y2: t.y,
        "data-a": d.id, "data-b": t.id,
      });
      svg.appendChild(line);
      edgeEls.push(line);
    }
  }

  const nodeEls = new Map();
  for (const d of EPISTEMIC_DOMAINS) {
    const g = el("g", {
      class: "bui-const-node",
      tabindex: "0",
      role: "button",
      "aria-label": `${d.label}: ${d.title}`,
      "data-domain": d.id,
    });
    g.appendChild(el("circle", { class: "bui-node-halo", cx: d.x, cy: d.y, r: 22 }));
    g.appendChild(el("circle", { class: "bui-node-dot", cx: d.x, cy: d.y, r: 11, style: `stroke:${d.color}` }));
    const labelY = d.y > 390 ? d.y + 30 : d.y - 20;
    const txt = el("text", { x: d.x, y: labelY, "text-anchor": "middle" });
    txt.textContent = d.label;
    g.appendChild(txt);
    svg.appendChild(g);
    nodeEls.set(d.id, g);
  }

  if (pillsWrap) {
    pillsWrap.innerHTML = EPISTEMIC_DOMAINS
      .map((d, i) => `<button type="button" class="bui-const-pill" data-domain-btn="${esc(d.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(d.label)}</button>`)
      .join("");
  }

  const selectDomain = (id) => {
    const d = byId.get(id) || EPISTEMIC_DOMAINS[0];
    if (!d) return;

    edgeEls.forEach((line) => {
      const lit = line.getAttribute("data-a") === d.id || line.getAttribute("data-b") === d.id;
      line.classList.toggle("is-lit", lit);
    });
    nodeEls.forEach((g, nid) => {
      g.classList.toggle("is-active", nid === d.id);
      g.classList.toggle("is-bridge", d.edges.includes(nid));
    });
    if (pillsWrap) {
      pillsWrap.querySelectorAll("[data-domain-btn]").forEach((btn) => {
        btn.setAttribute("aria-pressed", String(btn.getAttribute("data-domain-btn") === d.id));
      });
    }

    if (metaEl) metaEl.textContent = d.code;
    titleEl.textContent = d.title;
    if (thesisEl) thesisEl.textContent = d.thesis;
    if (bridgesEl) bridgesEl.textContent = d.bridges;
    if (artifactsEl) artifactsEl.textContent = d.artifacts;
    if (linksEl) {
      linksEl.innerHTML = d.links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("");
    }
    window.dispatchEvent(new CustomEvent("bui:estuary-tint", { detail: { hex: d.color } }));
  };

  nodeEls.forEach((g, id) => {
    g.addEventListener("click", () => selectDomain(id));
    g.addEventListener("mouseenter", () => selectDomain(id));
    g.addEventListener("keydown", (ev) => {
      if (ev.key === "Enter" || ev.key === " ") {
        ev.preventDefault();
        selectDomain(id);
      }
    });
  });

  if (pillsWrap) {
    pillsWrap.addEventListener("click", (ev) => {
      const btn = ev.target.closest("[data-domain-btn]");
      if (btn) selectDomain(btn.getAttribute("data-domain-btn"));
    });
  }

  // Superframe Ultra Graphic tiles also resonate with the Estuary canvas
  document.querySelectorAll(".bui-ultra-tile[data-ug-hex]").forEach((tile) => {
    tile.addEventListener("mouseenter", () => {
      const hex = tile.getAttribute("data-ug-hex");
      if (hex) window.dispatchEvent(new CustomEvent("bui:estuary-tint", { detail: { hex } }));
    });
  });

  selectDomain("philosophy");
}

/* --- 3. Scroll Progress Datum --- */
function initScrollProgress() {
  if (IS_EMBED()) return;
  const bar = document.createElement("div");
  bar.className = "bui-progress";
  bar.setAttribute("aria-hidden", "true");
  document.body.prepend(bar);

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

/* --- 4. Unified Command Palette (Ctrl+K / /) --- */
function initCommandPalette() {
  if (IS_EMBED()) return;

  const dlg = document.createElement("dialog");
  dlg.id = "bui-palette";
  dlg.className = "bui-palette";
  dlg.setAttribute("aria-label", "BuildUI Exhibit Command Palette");
  dlg.innerHTML = `
    <div class="bui-pal-head">
      <input class="bui-pal-input" type="search" autocomplete="off" spellcheck="false" placeholder="Jump to any of 40 pages, 5 platforms, videos, or 8 resumes..." aria-label="Search ecosystem">
      <button type="button" class="bui-pal-close" data-bui-close>Esc</button>
    </div>
    <div class="bui-pal-tabs" role="group" aria-label="Filter category">
      <button type="button" class="bui-pal-tab" data-bui-cat="all" aria-pressed="true">All</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="platforms" aria-pressed="false">Platforms (5)</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="pages" aria-pressed="false">Pages (40)</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="videos" aria-pressed="false">Videos</button>
      <button type="button" class="bui-pal-tab" data-bui-cat="resumes" aria-pressed="false">Resumes (8)</button>
    </div>
    <p class="bui-pal-status" role="status" aria-live="polite"></p>
    <ul class="bui-pal-list" role="listbox" aria-label="Results"></ul>
    <div class="bui-pal-foot">
      <span>BuildUI 2.0 (N103) &middot; Accessible Zero-Dependency Navigator</span>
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

  document.addEventListener("click", (ev) => {
    const btn = ev.target.closest("[data-qj-open], [data-bui-open]");
    if (!btn) return;
    ev.preventDefault();
    ev.stopImmediatePropagation();
    openPalette();
  }, true);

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
    version: "2.0.0-n103",
    openPalette,
    closePalette,
    indexedCount: ALL_ITEMS.length,
  };
}

function bootBuildUI() {
  initScrollProgress();
  initEstuaryCanvas();
  initEpistemicsConstellation();
  initCommandPalette();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootBuildUI, { once: true });
} else {
  bootBuildUI();
}
