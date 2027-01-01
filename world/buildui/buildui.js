/* BuildUI 4.0 (v4): Site Navigation, Reading-Pace Governor & Domain Map
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Feedback pacing governor (Ashby/Friston) tracking scroll_velocity, dwell_seconds, pointer_entropy,
     and prediction error (regulating --bui-iris-aperture & --bui-reverie visual quietness)
   - Connected Domains Map: dendrochronological contour lines, curved branching filaments,
     and coupled signal pulses across eight disciplines
   - Stratified Historical Time & Growth-Ring Margin (3300 BCE Uruk to 2026)
   - Unified Site Navigation & Command Palette (Ctrl+K / /): 40 pages + 5 platforms + videos + 8 resumes
   - Full keyboard navigation, prefers-reduced-motion, html.plain, and embedded iframe compliance */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");
const IS_EMBED = () => document.documentElement.classList.contains("is-embedded");

const EPISTEMIC_DOMAINS = [
  {
    id: "philosophy",
    label: "Philosophy",
    x: 215, y: 102,
    color: "#e5a93c",
    title: "Philosophy, Epistemology & Civic Accountability",
    thesis: "Epistemology (from Greek episteme, grounded knowledge, and logos, reasoned account) asks how a claim earns standing. Nothing self-warrants: a measurement, a proof, or an institutional record holds weight only when an independent party can check it for less effort than it took to produce.",
    bridges: "Links directly to Playground & Flywheel (separating the model that proposes from the oracle that checks), History & Commons (3300 BCE Uruk accounting tablets to modern Merkle logs), and Ecology & Trees (blameless safety halts on rigging crews).",
    artifacts: "Conferred Existence, The Witnessing Spine, Just Culture, Environment Makes the Organism, Rosetta-Iso Cross-Domain Morphisms (N110).",
    links: [
      { label: "Verification Essays", href: "/essays-verification.html" },
      { label: "Who I Am & Convictions", href: "/person.html" },
      { label: "36 Public Writings", href: "/publications.html" },
    ],
    edges: ["literature", "biocyber", "ecology", "commons", "playground"],
  },
  {
    id: "literature",
    label: "Literature",
    x: 455, y: 88,
    color: "#5eead4",
    title: "Literature, Lived Memory & Low Water",
    thesis: "Good prose names concrete things at human scale rather than hiding behind institutional passive voice. Across 36 signed essays, criticism on magnetic and optical keepsakes, and Low Water, a five-era moral fiction, narrative stakes rest on clear rules and accountable choices.",
    bridges: "Connects to Art & Optics (1988-1991 VHS home-movie light, Sony VX2100 three-CCD keepsakes, and LTJ Bukem's acoustic space), Playground (Low Water rendered in Superframe and RAW DX12), and History & Commons (Articulate local prose checking).",
    artifacts: "Low Water (5 eras, 40/40 combat traces), Current Story, The Second Hearing, Borrowed Ground, Pick the Lock for Everyone.",
    links: [
      { label: "Low Water Exhibit", href: "/low-water.html" },
      { label: "All 36 Writings", href: "/publications.html" },
      { label: "Historical Essays", href: "/essays-history.html" },
    ],
    edges: ["philosophy", "art", "commons", "playground"],
  },
  {
    id: "biocyber",
    label: "Bio & Cybernetics",
    x: 112, y: 242,
    color: "#a3e67a",
    title: "Cybernetics, Physiology, Neurobiology & Robotics",
    thesis: "Cybernetics comes from Greek kybernetes, steersman: how feedback keeps a vessel, organism, or machine within safe bounds under disturbance. We model open-system steady states (Bertalanffy), gap-junction signaling (Levin), multi-timescale physiology (Sapolsky), active inference (Friston), ultrastable regulators (Ashby), and Sim2Real robotics.",
    bridges: "Informs BuildUI's reading-pace governor, pairs with Ecology & Trees on structural damping and injury response, and compiles into verified BuildLang simulation modules (N108 and N110 multi-timescale state-space models).",
    artifacts: "N108 Bio-Cybernetics & Sim2Real Robotics Module, PHY-076 Staged Sensorimotor Control, Gap-Junction Signaling Models, Ashby Ultrastable Regulator, Multi-Timescale Attribution.",
    links: [
      { label: "Platform Architecture", href: "/architecture.html" },
      { label: "Models & Rosetta-Iso", href: "/models.html" },
      { label: "Research Hub", href: "/research.html" },
    ],
    edges: ["philosophy", "ecology", "silicon", "art"],
  },
  {
    id: "ecology",
    label: "Ecology & Trees",
    x: 158, y: 406,
    color: "#4ade80",
    title: "Arboriculture, Forest Ecology & Dendrochronology",
    thesis: "Grounded in eleven years of commercial tree-care and rigging work. Arboriculture (from Latin arbor, tree, and colere, to tend) studies how woody plants lay down reaction wood along wind load (thigmomorphogenesis), wall off decay in four stages (Shigo's CODIT model), and record seasonal climate in annual growth rings.",
    bridges: "Shapes our engineering safety culture (anyone on the crew can call an immediate halt), motivates preregistered boreal tree-ring Granger-causation tests (161 chronologies, including published null findings), and informs damped mechanical motion models.",
    artifacts: "S1b Boreal Tree-Ring Granger Causation (161 chronologies), F63 & F675 Preregistered Ring Studies, Wind-Load Damping Models, CODIT Compartmentalization, Bounded-Envelope Context Routing.",
    links: [
      { label: "Empirical Findings", href: "/findings/" },
      { label: "Studies & Plates", href: "/studies/" },
      { label: "Research Ledger", href: "/research.html" },
    ],
    edges: ["philosophy", "biocyber", "silicon", "commons"],
  },
  {
    id: "art",
    label: "Art & Optics",
    x: 648, y: 176,
    color: "#fda4af",
    title: "Physical Optics, Colorimetry, Cinema & Acoustics",
    thesis: "Optics and acoustics bridge physical measurement and human perception: visible-spectrum refraction (380nm to 780nm), three-CCD dichroic prism color separation, soft highlight rolloff on magnetic tape, unhurried documentary pacing, and finite-difference physical modeling of strings and plates.",
    bridges: "Connects to Playground & Flywheel (16x-SSAA reference plates, 60fps 4-act engine reel, and 86s Wave 2 physical-model DAW score) and BuildLang & RTL (N107 DCT-II, OKLab, and signed-distance-field image reconstruction).",
    artifacts: "Superframe Spectral & 3CCD Passes, 16x-SSAA Reference Plates, N107 Procedural Reconstruction (28.80 dB PSNR, 27.42x compression), Wave 2 DAW (254/254 tests), Accession Variable Typeface.",
    links: [
      { label: "Optical Bench", href: "#exhibit-hall" },
      { label: "Superframe & RAW", href: "/superframe.html" },
      { label: "Explainer Films", href: "/explainers.html" },
    ],
    edges: ["literature", "biocyber", "playground", "silicon"],
  },
  {
    id: "commons",
    label: "History & Commons",
    x: 442, y: 458,
    color: "#93c5fd",
    title: "Archival Provenance, CMMNS & Articulate",
    thesis: "Provenance (from French provenir, to come forth from a source) predates computing by five millennia, from 3300 BCE Uruk clay bullae and 1540 paper volvelles to C2PA Content Credentials and RFC 6962 Merkle trees: public records arranged so a reader can trace where a claim came from.",
    bridges: "Connects Philosophy (independent verification), Literature (preserving distinct human prose without rewriting the author's facts), and Playground & Flywheel (offline SHA-256 receipts and a 465,147-record corpus).",
    artifacts: "CMMNS 3.15.0 (178K+ verified corpus, 32 MIT WASM modules), Articulate 0.19.1 (27,606 docs/s native BuildLang core, 2,096 tests), Uruk-to-Merkle Provenance Studies.",
    links: [
      { label: "The Commons (CMMNS)", href: "/cmmns.html" },
      { label: "Articulate", href: "/articulate.html" },
      { label: "Historical Essays", href: "/essays-history.html" },
    ],
    edges: ["philosophy", "literature", "ecology", "playground"],
  },
  {
    id: "silicon",
    label: "BuildLang & RTL",
    x: 332, y: 318,
    color: "#c4b5fd",
    title: "Compilers, Silicon RTL, BuildOS & Isomorphisms",
    thesis: "Isomorphism (from Greek isos, equal, and morphe, form) appears whenever two domains obey the same structure: an electrical RC network, a mechanical damper, and a discrete filter share one differential operator. BuildLang 2.11.2 is a self-hosted 5-ISA compiler (GAPS=0) where function types declare side effects.",
    bridges: "Compiles Ring -1 Verilog RTL, Ring 0 BuildOS, 5-backend GPU shaders, all 40 pages of this site, N108 control kernels, N109 digital and analog BuildSDK targets, and N110 Rosetta-Iso structure-preserving models.",
    artifacts: "BuildLang 2.11.2 (N105 15-category 0-ULP suite), N106 Unified Shader IR (3.88M inv/s VM), N97 Ozaki-II (8.29x FP64), N104 HyperSym-SDM (1.799 BPB CPU), Debuild (192K fn/s), BuildSDK (N109).",
    links: [
      { label: "BuildLang 2.11.2", href: "/buildlang.html" },
      { label: "Migration & Guides", href: "/guides.html#getting-started" },
      { label: "Verified Benchmarks", href: "/benchmarks.html" },
    ],
    edges: ["biocyber", "ecology", "art", "playground"],
  },
  {
    id: "playground",
    label: "Playground & Flywheel",
    x: 598, y: 356,
    color: "#f5b95b",
    title: "The Playground, RAW DX12 & Flywheel 2.5.0 Oracles",
    thesis: "Models propose; independent external checks dispose. Deterministic hybrid voxel and polygon rendering and 600/600 GPU shaders are checked against CPU ray-traced references, paired with 31 Flywheel packages that seal offline SHA-256 verification receipts.",
    bridges: "Joins Art & Optics (real-time DX12/WebGPU rendering and physical-model audio), BuildLang & RTL (single-source GPU kernels and Data Forge at 283.7K rows/s), and Philosophy (115/115 Three-Plate Oracle fault recall).",
    artifacts: "Superframe 40/40, RAW DX12 (583/583 raw-rt9 checks, N99 70.17% impostor cut), Flywheel 2.5.0 (31 packages, 115/115 Three-Plate Oracle), 34-Engine Studio.",
    links: [
      { label: "Superframe & RAW", href: "/superframe.html" },
      { label: "The Flywheel 2.5.0", href: "/flywheel.html" },
      { label: "34-Engine Studio", href: "/studio.html" },
    ],
    edges: ["philosophy", "literature", "art", "silicon", "commons"],
  },
];

const PLATFORMS = [
  { t: "BuildLang 2.11.2 & BuildSDK (BLDLNG)", u: "/buildlang.html", c: "platforms", k: "Platform", s: "Self-hosted Stage-2 zero-C 5-ISA compiler (GAPS=0), beats gcc/rustc, N88-N110, 112 MIT WASM modules.", q: "buildlang buildc buildsdk compiler n88 n97 n104 n105 n106 n107 n108 n109 n110 ozaki debuild" },
  { t: "The Flywheel 2.5.0 & Articulate", u: "/flywheel.html", c: "platforms", k: "Platform", s: "Self-hosted AI workstation, 31 packages, 465,147 multimodal ontology records, Three-Plate Oracle (115/115).", q: "flywheel articulate oracle receipts rowan crucible forum gather index" },
  { t: "The Playground, Superframe & RAW DX12", u: "/superframe.html", c: "platforms", k: "Platform", s: "Deterministic multi-medium engine, 600/600 GPU shaders, N102 watertight core, Wave 2 DAW (254/254), raw-rt9 (583/583).", q: "superframe raw dx12 playground studio low water shaders daw reel" },
  { t: "The Commons (CMMNS 3.15.0)", u: "/cmmns.html", c: "platforms", k: "Platform", s: "Local-first browser extension surfacing source provenance & C2PA Content Credentials across 9 platforms.", q: "cmmns commons extension c2pa provenance radar daylight" },
  { t: "Security, Research & Defensive Assurance", u: "/security.html", c: "platforms", k: "Platform", s: "N86 ML-KEM NTT & LLL/Babai PQC, N100 83.8M ticks/s anti-cheat, MIR verifiers, phantom, emet, RFC 9421.", q: "security research findings papers pqc ml-kem emet phantom accountable surface" },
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
  { t: "Home (Overview & Optical Bench)", u: "/", c: "pages", k: "Page", s: "Connected domains map, optical bench, 16x-SSAA reference plates, 60fps engine reel, and five-platform doors." },
  { t: "Platform Architecture", u: "/architecture.html", c: "pages", k: "Page", s: "How all 5 platforms, six-generation engineering lineage, and 8 verification pipelines fit together." },
  { t: "Engineering Portfolio (41 Upstream PRs)", u: "/portfolio.html", c: "pages", k: "Page", s: "41 merged external PRs across 34 repos plus owned flagship systems." },
  { t: "Who I Am (Biography & Craft)", u: "/person.html", c: "pages", k: "Page", s: "Zain Dana Harper: personal background, visual identity, and engineering convictions." },
  { t: "BuildLang 2.11.2", u: "/buildlang.html", c: "pages", k: "Page", s: "Effect-typed systems compiler beating gcc/rustc, N88-N110 breakthroughs, and live WASM verifier." },
  { t: "The Flywheel 2.5.0", u: "/flywheel.html", c: "pages", k: "Page", s: "Self-hosted AI workstation, cryptographic receipts, and Three-Plate Oracle." },
  { t: "Superframe & RAW DX12 Exhibit", u: "/superframe.html", c: "pages", k: "Page", s: "Interactive optical split, playable 1080p engine films, and 16x-SSAA plates." },
  { t: "The Commons (CMMNS)", u: "/cmmns.html", c: "pages", k: "Page", s: "In-browser text & C2PA Content Credentials checker and CLI provenance verifier." },
  { t: "Articulate (ARTIQL8)", u: "/articulate.html", c: "pages", k: "Page", s: "Local prose checker (27,606 docs/s native BuildLang core, 2,096 tests)." },
  { t: "The Playground (Unified Field)", u: "/playground/", c: "pages", k: "Page", s: "Estuary lantern, native renderer, Type Forge, shaders, and sound workbench." },
  { t: "Multimedia Studio (34 Engines)", u: "/studio.html", c: "pages", k: "Page", s: "Browser-native 34-engine creative workbench and WASM runtime." },
  { t: "OmniStudio Workbench", u: "/playground/omnistudio/", c: "pages", k: "Page", s: "Standalone multi-engine creative studio surface." },
  { t: "Low Water (3D Narrative Game)", u: "/low-water.html", c: "pages", k: "Page", s: "Five-era narrative game powered by deterministic BuildLang rules." },
  { t: "Security & Purple-Team Hierarchy", u: "/security.html", c: "pages", k: "Page", s: "Capability-public security posture, N86 PQC, N100 anti-cheat, and published advisories." },
  { t: "Benchmarks & Live WASM Bench", u: "/benchmarks.html", c: "pages", k: "Page", s: "15-category peer-comparison matrix, 0-ULP parity, and live WASM benchmarks." },
  { t: "Research Hub", u: "/research.html", c: "pages", k: "Page", s: "Preregistered investigations, G9 SHA-256 receipt ledger, and open datasets." },
  { t: "Empirical Findings (36 Studies)", u: "/findings/", c: "pages", k: "Page", s: "Interactive charts and 12 explicit null results kept public." },
  { t: "Papers & Preprints (13 DOIs)", u: "/papers.html", c: "pages", k: "Page", s: "Zenodo DOIs on verifiable trust, capability effects, and bounded verification." },
  { t: "Publications & Writing", u: "/publications.html", c: "pages", k: "Page", s: "36 signed essays, optical/magnetic memory studies, and public research library." },
  { t: "Essays: Verification & AI", u: "/essays-verification.html", c: "pages", k: "Page", s: "Long-form essays on receipts, external checks, and AI accountability." },
  { t: "Essays: History & Systems", u: "/essays-history.html", c: "pages", k: "Page", s: "Historical case studies and institutional memory essays." },
  { t: "Explainer Films & Pass 2 Suite", u: "/explainers.html", c: "pages", k: "Page", s: "Captioned 1080p explainers on verification cost, receipts, optical memory, and rendering." },
  { t: "Night School (9 Narrated Films)", u: "/night-school.html", c: "pages", k: "Page", s: "Foundations of ML: vectors, matrices, gradients, backprop, tokens, attention." },
  { t: "Studies & Reference Plates", u: "/studies/", c: "pages", k: "Page", s: "Optical, colour, dendrochronological, and architectural reference studies." },
  { t: "Models, HyperSym-SDM & Rosetta-Iso", u: "/models.html", c: "pages", k: "Page", s: "HyperSym-SDM Pass 4 (1.799 BPB CPU), N110 specialist architectures, and JFC3P-14B-Oracle v5." },
  { t: "Tools & 159 Repositories", u: "/tools.html", c: "pages", k: "Page", s: "Complete repository catalog, BuildSDK porting tools, installers, and release versions." },
  { t: "Elements & Swatch Table", u: "/elements.html", c: "pages", k: "Page", s: "Accession typeface, Distill, swatches, and shader element table." },
  { t: "Guides, Onboarding & Migration", u: "/guides.html", c: "pages", k: "Page", s: "Getting started walkthroughs, 12-language buildc port & debuild migration guides, and Tallow/Pylon/Rerun." },
  { t: "Systems Architecture Ledger", u: "/systems.html", c: "pages", k: "Page", s: "Core subsystems and cross-repo architecture specs." },
  { t: "Analytics & Benchmark Records", u: "/analytics.html", c: "pages", k: "Page", s: "Offline benchmark records and cross-harness measurements." },
  { t: "Plugins & MCP Servers", u: "/plugins.html", c: "pages", k: "Page", s: "Daybreak Universal MCP and verified plugin manifests." },
  { t: "Isomorph (Classifier Stability)", u: "/isomorph.html", c: "pages", k: "Page", s: "Model refusal and classifier-stability boundary research." },
  { t: "Sofer (Private-Line Orchestration)", u: "/sofer.html", c: "pages", k: "Page", s: "Authorized assessment orchestration architecture." },
  { t: "Everything (Floor Index)", u: "/floor.html", c: "pages", k: "Page", s: "Every piece of work, current and past, with verified status." },
  { t: "Work With Me & Resumes", u: "/hire.html", c: "pages", k: "Page", s: "Interactive 8-track resume switcher and cover letters." },
  { t: "Full Curriculum Vitae", u: "/cv.html", c: "pages", k: "Page", s: "Full CV in HTML, PDF, DOCX, and Markdown." },
  { t: "Credits & Third-Party Licenses", u: "/credits.html", c: "pages", k: "Page", s: "Archival credits, SIL OFL 1.1 Accession license, and removal contact." },
  { t: "40-Page Canonical Site Index", u: "/site-index.html", c: "pages", k: "Page", s: "Complete directory of all 40 BuildLang-compiled pages." },
  { t: "Universe Map (Interactive)", u: "/world/universe/proto/index.html", c: "pages", k: "Page", s: "Interactive spatial map of the entire ecosystem." },
  { t: "404 Wayfinder", u: "/404.html", c: "pages", k: "Page", s: "Nearest-address recovery page." },
];

const VIDEOS = [
  { t: "2026-12 60fps 4-Act RTX 4090 Hero Engine Reel", u: "/superframe.html#engine-films", c: "videos", k: "Video 60fps", s: "18.87 MB 4-act 1080p reel with volumetric shafts, water, caustics & 48 kHz DAW score." },
  { t: "Pass 2 Ecosystem & Sovereign Stack Explainer (1080p)", u: "/explainers.html#shorts", c: "videos", k: "Pass 2 Film", s: "Tools Are Philosophy from Ring -1 RTL to BuildLang, Playground, Flywheel, and Commons." },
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

/* --- 1. Cybernetic Iris & Cognitive-Load Homeostat (Ashby / Bertalanffy / Friston) --- */
function initCyberneticHomeostat() {
  const root = document.documentElement;
  const state = {
    state: "balanced",
    aperture: 0.72,
    reverie: 0.28,
    scrollVelocity: 0,
    dwellSeconds: 0,
    pointerEntropy: 0.18,
    freeEnergy: 0.12,
    horizonTransit: false,
  };
  window.__buiHomeostat = state;

  if (REDUCED() || IS_PLAIN() || IS_EMBED()) {
    root.style.setProperty("--bui-iris-aperture", "0.68");
    root.style.setProperty("--bui-reverie", "0.32");
    root.dataset.buiState = "steady";
    return state;
  }

  let lastScrollY = window.scrollY || 0;
  let lastScrollT = performance.now();
  let lastActiveT = lastScrollT;
  let lastPx = 0.5, lastPy = 0.5, lastAngle = 0;

  window.addEventListener("scroll", () => {
    const now = performance.now();
    const dt = Math.max(0.016, (now - lastScrollT) / 1000);
    const dy = Math.abs((window.scrollY || 0) - lastScrollY) / Math.max(360, window.innerHeight);
    const instVel = Math.min(4.0, dy / dt);
    state.scrollVelocity = state.scrollVelocity * 0.62 + instVel * 0.38;
    if (instVel > 0.22) lastActiveT = now;
    lastScrollY = window.scrollY || 0;
    lastScrollT = now;
  }, { passive: true });

  window.addEventListener("pointermove", (ev) => {
    const now = performance.now();
    const nx = ev.clientX / Math.max(1, window.innerWidth);
    const ny = ev.clientY / Math.max(1, window.innerHeight);
    const dx = nx - lastPx, dy = ny - lastPy;
    const dist = Math.hypot(dx, dy);
    if (dist > 0.004) {
      const ang = Math.atan2(dy, dx);
      const dAng = Math.abs(Math.atan2(Math.sin(ang - lastAngle), Math.cos(ang - lastAngle))) / Math.PI;
      lastAngle = ang;
      const impulse = Math.min(1, dist * 5.5 + dAng * 0.45);
      state.pointerEntropy = Math.min(1, state.pointerEntropy * 0.78 + impulse * 0.34);
      if (dist > 0.025) lastActiveT = now;
      lastPx = nx;
      lastPy = ny;
    }
  }, { passive: true });

  window.addEventListener("bui:horizon-transit", (ev) => {
    state.horizonTransit = Boolean(ev.detail?.active);
    if (state.horizonTransit) lastActiveT = performance.now();
  });

  // Homeostatic sensory-active update at gentle 120ms cadence (zero main-thread overhead)
  setInterval(() => {
    if (document.hidden || REDUCED() || IS_PLAIN()) return;
    const now = performance.now();
    state.scrollVelocity *= 0.78;
    state.pointerEntropy *= 0.86;
    state.dwellSeconds = Math.min(60, (now - lastActiveT) / 1000);

    // Friston Markov Blanket sensory prediction error & Variational Free Energy F
    const transitBoost = state.horizonTransit ? 0.38 : 0;
    const exploreDrive = Math.max(
      0,
      Math.min(1, 0.48 * Math.min(1, state.scrollVelocity * 0.65) + 0.56 * state.pointerEntropy + transitBoost)
    );
    const calmDwell = Math.min(1, Math.max(0, (state.dwellSeconds - 2.2) / 6.5));

    // Ashby ultrastable setpoint: dilates pupil during transit/exploration, contracts gently in deep reading
    const targetAperture = Math.max(0.34, Math.min(0.96, 0.66 + exploreDrive * 0.32 - calmDwell * 0.30));
    const epsS = targetAperture - state.aperture;
    const piS = 2.4;
    state.freeEnergy = Number((0.5 * piS * epsS * epsS + 0.08 * exploreDrive).toFixed(4));

    state.aperture = Number((state.aperture + epsS * 0.22).toFixed(3));
    state.reverie = Number((1 - state.aperture).toFixed(3));

    const nextMode = state.horizonTransit || state.aperture > 0.76
      ? "transit"
      : state.dwellSeconds > 3.5 && state.aperture < 0.52
        ? "reverie"
        : "balanced";

    if (state.state !== nextMode) {
      state.state = nextMode;
      root.dataset.buiState = nextMode;
    }
    root.style.setProperty("--bui-iris-aperture", String(state.aperture));
    root.style.setProperty("--bui-reverie", String(state.reverie));
  }, 120);

  return state;
}

/* --- 2. Stratified Historical Time & Growth-Ring Margin --- */
function initGrowthRingStrataMargin() {
  if (IS_EMBED()) return;
  const aside = document.createElement("aside");
  aside.className = "bui-strata-margin";
  aside.setAttribute("aria-hidden", "true");

  // 21 non-uniform dendrochronological rings (modeled on boreal earlywood/latewood strata)
  // across 5 deep-time epochs: 3300 BCE Uruk -> 1462 Astrolabe -> 1760 Piranesi/Olivetti -> 1988 VHS/3CCD -> 2026 Stack
  const ringPositions = [
    { p: 0, epoch: true },
    { p: 5.5, epoch: false }, { p: 11.2, epoch: false }, { p: 17.8, epoch: false },
    { p: 24.0, epoch: true },
    { p: 29.4, epoch: false }, { p: 34.1, epoch: false }, { p: 39.8, epoch: false }, { p: 45.2, epoch: false },
    { p: 51.0, epoch: true },
    { p: 56.6, epoch: false }, { p: 61.4, epoch: false }, { p: 66.9, epoch: false }, { p: 71.8, epoch: false },
    { p: 77.0, epoch: true },
    { p: 82.3, epoch: false }, { p: 87.1, epoch: false }, { p: 91.8, epoch: false }, { p: 96.0, epoch: false },
    { p: 100, epoch: true },
  ];

  const ringsHtml = ringPositions
    .map((r) => `<i class="bui-strata-ring ${r.epoch ? "is-epoch" : "is-grain"}" style="top:${r.p}%"></i>`)
    .join("");

  aside.innerHTML = `<div class="bui-strata-spine">${ringsHtml}<i class="bui-strata-fill"></i><i class="bui-strata-bead"></i></div>`;
  document.body.appendChild(aside);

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
  window.addEventListener("resize", sync, { passive: true });
  sync();
}

/* --- 3. Estuary Marbling & Spectral Lamp-Cone Atmosphere (O-15) --- */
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
    const aperture = window.__buiHomeostat?.aperture ?? 0.72;
    t += 0.0035 * (0.55 + 0.65 * aperture);
    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.dataset.theme === "light";
    const alphaMain = (isLight ? 0.07 : 0.13) * (0.68 + 0.42 * aperture);
    const alphaSec = (isLight ? 0.045 : 0.085) * (0.68 + 0.42 * aperture);

    const cx = w * (0.25 + mx * 0.5 + Math.sin(t) * 0.06);
    const cy = h * (0.18 + my * 0.45 + Math.cos(t * 0.8) * 0.05);
    const g1 = ctx.createRadialGradient(cx, cy, 10, cx, cy, Math.max(w, h) * 0.62);
    g1.addColorStop(0, `rgba(${tint.r}, ${tint.g}, ${tint.b}, ${alphaMain.toFixed(3)})`);
    g1.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g1;
    ctx.fillRect(0, 0, w, h);

    const cx2 = w * (0.76 - mx * 0.28 + Math.cos(t * 0.7) * 0.08);
    const cy2 = h * (0.72 - my * 0.22 + Math.sin(t * 0.6) * 0.07);
    const g2 = ctx.createRadialGradient(cx2, cy2, 10, cx2, cy2, Math.max(w, h) * 0.55);
    g2.addColorStop(0, `rgba(64, 168, 196, ${alphaSec.toFixed(3)})`);
    g2.addColorStop(1, "rgba(0,0,0,0)");
    ctx.fillStyle = g2;
    ctx.fillRect(0, 0, w, h);

    requestAnimationFrame(draw);
  };
  requestAnimationFrame(draw);
}

/* --- 4. Bioelectric & Mycelial Living Epistemics Constellation --- */
function buildOrganicRingPath(cx, cy, baseR, seed) {
  const steps = 64;
  let d = "";
  for (let i = 0; i <= steps; i++) {
    const th = (i / steps) * Math.PI * 2;
    const dr =
      Math.sin(th * 3 + seed * 1.3) * (baseR * 0.028) +
      Math.cos(th * 5 - seed * 0.9) * (baseR * 0.016) +
      Math.sin(th * 8 + seed * 2.1) * (baseR * 0.008);
    const r = baseR + dr;
    const x = cx + Math.cos(th) * r;
    const y = cy + Math.sin(th) * r * 0.88;
    d += `${i === 0 ? "M" : "L"}${x.toFixed(1)} ${y.toFixed(1)} `;
  }
  return `${d}Z`;
}

function buildHyphalCurves(a, b, idx) {
  const mx = (a.x + b.x) * 0.5;
  const my = (a.y + b.y) * 0.5;
  const dx = b.x - a.x;
  const dy = b.y - a.y;
  const len = Math.max(1, Math.hypot(dx, dy));
  const nx = -dy / len;
  const ny = dx / len;

  // Natural organic curvature pulled gently around the ocular/forest center (380, 272)
  const sign = idx % 2 === 0 ? 1 : -1;
  const bend = Math.min(46, len * 0.16) * sign;
  const c1x = a.x + dx * 0.32 + nx * bend;
  const c1y = a.y + dy * 0.32 + ny * bend;
  const c2x = a.x + dx * 0.68 + nx * (bend * 0.62);
  const c2y = a.y + dy * 0.68 + ny * (bend * 0.62);

  // Braided collateral hypha (anastomosis strand that weaves across the primary filament)
  const altBend = -bend * 0.58;
  const h1x = a.x + dx * 0.28 + nx * altBend;
  const h1y = a.y + dy * 0.28 + ny * altBend;
  const h2x = mx + nx * (bend * 0.48);
  const h2y = my + ny * (bend * 0.48);

  return {
    primary: `M ${a.x} ${a.y} C ${c1x.toFixed(1)} ${c1y.toFixed(1)}, ${c2x.toFixed(1)} ${c2y.toFixed(1)}, ${b.x} ${b.y}`,
    collateral: `M ${a.x} ${a.y} C ${h1x.toFixed(1)} ${h1y.toFixed(1)}, ${h2x.toFixed(1)} ${h2y.toFixed(1)}, ${b.x} ${b.y}`,
  };
}

function initEpistemicsConstellation() {
  const root = document.querySelector("[data-bui-constellation]");
  if (!root) return;

  const svg = root.querySelector(".bui-const-svg");
  const pillsWrap = root.querySelector("[data-const-pills]");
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

  // 1. Organic dendrochronological annual growth rings & ocular iris contours
  const ringRadii = [68, 128, 192, 256, 316];
  ringRadii.forEach((r, idx) => {
    svg.appendChild(el("path", {
      class: "bui-const-ring",
      d: buildOrganicRingPath(380, 272, r, idx + 1.7),
    }));
  });

  // 2. Fine dendritic mycelial rootlets radiating subtly from each soma
  const tendrilEls = [];
  EPISTEMIC_DOMAINS.forEach((d, idx) => {
    for (let k = 0; k < 3; k++) {
      const ang = ((idx * 2.1 + k * 2.09) % (Math.PI * 2));
      const r1 = 28 + k * 9;
      const cx = d.x + Math.cos(ang + 0.35) * (r1 * 0.55);
      const cy = d.y + Math.sin(ang + 0.35) * (r1 * 0.55);
      const ex = d.x + Math.cos(ang) * r1;
      const ey = d.y + Math.sin(ang) * r1;
      const tendril = el("path", {
        class: "bui-const-tendril",
        d: `M ${d.x} ${d.y} Q ${cx.toFixed(1)} ${cy.toFixed(1)} ${ex.toFixed(1)} ${ey.toFixed(1)}`,
        "data-owner": d.id,
      });
      svg.appendChild(tendril);
      tendrilEls.push(tendril);
    }
  });

  // 3. Curved primary bioelectric hyphae + braided collateral anastomoses + V_mem pulse packets
  const filaments = [];
  const seen = new Set();
  let edgeIdx = 0;
  for (const d of EPISTEMIC_DOMAINS) {
    for (const targetId of d.edges) {
      const key = [d.id, targetId].sort().join("--");
      if (seen.has(key)) continue;
      seen.add(key);
      const t = byId.get(targetId);
      if (!t) continue;

      const curves = buildHyphalCurves(d, t, edgeIdx++);
      const hypha = el("path", {
        class: "bui-const-hypha",
        d: curves.collateral,
        "data-a": d.id,
        "data-b": t.id,
      });
      const primary = el("path", {
        class: "bui-const-edge",
        d: curves.primary,
        "data-a": d.id,
        "data-b": t.id,
      });
      const pulseHalo = el("circle", {
        class: "bui-vmem-halo",
        r: 7.5,
        cx: d.x,
        cy: d.y,
        fill: d.color,
      });
      const pulse = el("circle", {
        class: "bui-vmem-pulse",
        r: 2.9,
        cx: d.x,
        cy: d.y,
        fill: "#fffaf0",
      });

      svg.appendChild(hypha);
      svg.appendChild(primary);
      svg.appendChild(pulseHalo);
      svg.appendChild(pulse);

      filaments.push({
        a: d.id,
        b: t.id,
        colorA: d.color,
        colorB: t.color,
        primary,
        hypha,
        pulse,
        pulseHalo,
        phase: (edgeIdx * 0.27) % 1,
        speed: 0.22 + (edgeIdx % 4) * 0.035,
        len: 0,
      });
    }
  }

  // 4. Cellular soma / ocular lens nodes with haloed high-contrast labels
  const nodeEls = new Map();
  const vMem = new Map(EPISTEMIC_DOMAINS.map((d) => [d.id, -0.65])); // Resting potential -65mV scaled

  for (const d of EPISTEMIC_DOMAINS) {
    const g = el("g", {
      class: "bui-const-node",
      tabindex: "0",
      role: "button",
      style: `--node-color:${d.color}`,
      "aria-label": `${d.label}: ${d.title}`,
      "data-domain": d.id,
    });
    g.appendChild(el("circle", { class: "bui-node-membrane", cx: d.x, cy: d.y, r: 21 }));
    g.appendChild(el("circle", { class: "bui-node-halo", cx: d.x, cy: d.y, r: 16.5 }));
    g.appendChild(el("circle", { class: "bui-node-dot", cx: d.x, cy: d.y, r: 10.5 }));
    g.appendChild(el("circle", { class: "bui-node-nucleus", cx: d.x, cy: d.y, r: 3.8 }));
    const labelY = d.y > 395 ? d.y + 32 : d.y - 22;
    const txt = el("text", { x: d.x, y: labelY, "text-anchor": "middle" });
    txt.textContent = d.label;
    g.appendChild(txt);
    svg.appendChild(g);
    nodeEls.set(d.id, g);
  }

  if (pillsWrap) {
    pillsWrap.innerHTML = EPISTEMIC_DOMAINS
      .map((d, i) => `<button type="button" class="bui-const-pill" style="--pill-color:${esc(d.color)}" data-domain-btn="${esc(d.id)}" aria-pressed="${i === 0 ? "true" : "false"}">${esc(d.label)}</button>`)
      .join("");
  }

  let activeId = EPISTEMIC_DOMAINS[0].id;

  const selectDomain = (id) => {
    const d = byId.get(id) || EPISTEMIC_DOMAINS[0];
    if (!d) return;
    activeId = d.id;
    root.style.setProperty("--bui-const-active", d.color);

    // Depolarize active soma V_mem (-10mV) to trigger Levin gap-junction propagation
    vMem.set(d.id, -0.10);

    filaments.forEach((f) => {
      const lit = f.a === d.id || f.b === d.id;
      f.primary.classList.toggle("is-lit", lit);
      f.hypha.classList.toggle("is-lit", lit);
      f.pulse.classList.toggle("is-lit", lit && !REDUCED() && !IS_PLAIN());
      f.pulseHalo.classList.toggle("is-lit", lit && !REDUCED() && !IS_PLAIN());
      if (lit) {
        f.pulseHalo.setAttribute("fill", d.color);
      }
    });

    tendrilEls.forEach((tEl) => {
      const owner = tEl.getAttribute("data-owner");
      tEl.classList.toggle("is-lit", owner === d.id || d.edges.includes(owner));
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
    g.addEventListener("mouseenter", () => {
      selectDomain(id);
      window.dispatchEvent(new CustomEvent("bui:horizon-transit", { detail: { active: true } }));
    });
    g.addEventListener("mouseleave", () => {
      window.dispatchEvent(new CustomEvent("bui:horizon-transit", { detail: { active: false } }));
    });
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

  selectDomain("philosophy");

  // 5. Michael Levin V_mem Gap-Junction Signal Propagation Loop
  if (!REDUCED() && !IS_PLAIN()) {
    let visible = true;
    new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 }).observe(svg);

    let prev = performance.now();
    const stepVmem = (now) => {
      if (REDUCED() || IS_PLAIN()) return;
      const dt = Math.min(0.05, Math.max(0.001, (now - prev) / 1000));
      prev = now;

      if (visible && !document.hidden) {
        // Voltage-gated gap junction current: I_gj = G_ij*(V_i - V_j)/(1 + exp((|V_i - V_j| - V0)/Vw))
        for (const f of filaments) {
          const va = vMem.get(f.a) ?? -0.65;
          const vb = vMem.get(f.b) ?? -0.65;
          const dv = va - vb;
          const gate = 1 / (1 + Math.exp((Math.abs(dv) - 0.35) / 0.12));
          const igj = 1.8 * dv * gate;
          vMem.set(f.a, va - igj * dt);
          vMem.set(f.b, vb + igj * dt);
        }
        for (const d of EPISTEMIC_DOMAINS) {
          const v = vMem.get(d.id) ?? -0.65;
          const rest = d.id === activeId ? -0.14 : -0.65;
          vMem.set(d.id, v + (rest - v) * dt * 1.4);
        }

        for (const f of filaments) {
          if (f.a !== activeId && f.b !== activeId) continue;
          if (!f.len) {
            try { f.len = f.primary.getTotalLength(); } catch { f.len = 0; }
          }
          if (!f.len) continue;
          const forward = f.a === activeId;
          f.phase = (f.phase + dt * f.speed) % 1;
          const u = forward ? f.phase : 1 - f.phase;
          const pt = f.primary.getPointAtLength(u * f.len);
          f.pulse.setAttribute("cx", pt.x.toFixed(1));
          f.pulse.setAttribute("cy", pt.y.toFixed(1));
          f.pulseHalo.setAttribute("cx", pt.x.toFixed(1));
          f.pulseHalo.setAttribute("cy", pt.y.toFixed(1));
        }
      }
      requestAnimationFrame(stepVmem);
    };
    requestAnimationFrame(stepVmem);
  }
}

/* --- 5. Unified Command Palette (Ctrl+K / /) --- */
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
      <span>BuildUI 4.0 &middot; Zero-Dependency Site Navigator</span>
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
  let prevDockY = window.scrollY || 0;
  let hideDockTimer = null;
  const syncDock = () => {
    const sy = window.scrollY || 0;
    const dy = sy - prevDockY;
    prevDockY = sy;
    if (sy > 320 && dy < -10) {
      dock.classList.add("is-shown");
      if (hideDockTimer) clearTimeout(hideDockTimer);
      hideDockTimer = setTimeout(() => {
        if (!dock.matches(":hover, :focus-within")) dock.classList.remove("is-shown");
      }, 2400);
    } else if (sy <= 220 || dy > 8) {
      if (!dock.matches(":hover, :focus-within")) dock.classList.remove("is-shown");
    }
  };
  window.addEventListener("scroll", syncDock, { passive: true });

  window.BuildUI = {
    version: "4.0.0-biocyber",
    openPalette,
    closePalette,
    indexedCount: ALL_ITEMS.length,
    homeostat: window.__buiHomeostat,
  };
}

function bootBuildUI() {
  initCyberneticHomeostat();
  initGrowthRingStrataMargin();
  initEstuaryCanvas();
  initEpistemicsConstellation();
  initCommandPalette();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootBuildUI, { once: true });
} else {
  bootBuildUI();
}
