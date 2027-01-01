/* aperture-estuary.js: Tactile Spatial Instruments for Chambers II through VII
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Chamber II  : Interactive 5-ray Cauchy dispersion inspector (380nm..780nm -> real .bld code)
   - Chamber III : Spring-inertia draggable circular brass optical split loupe (clip-path: circle) + cinema shutter
   - Chamber IV  : Tadao Ando 2100K light-cut Proposer vs Independent Oracle verdict switcher
   - Chamber V   : Low Water 2.39:1 tide-line 5-era interactive scrub (Era I..V)
   - Chamber VI  : Live Chladni eigenmode standing-wave sand simulator across 8 disciplines on #f3efe6 cotton rag
   - Chamber VII : Interactive overhead pluckable catenary wire harp (y = a cosh(x/a)) with damped wave solver */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");

function esc(s) {
  return String(s || "").replace(/[&<>"']/g, (ch) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[ch]));
}

/* ============================================================================
   CHAMBER II: OLIVETTI CAUCHY PRISM (5-RAY SPECTRAL CODE INSPECTOR)
   ============================================================================ */

const PRISM_RAYS = [
  {
    nm: "420 nm",
    color: "#aea6f0",
    meta: "Ring -1 silicon RTL emitted at 420 nm without C or wrapper glue",
    code: `fn alu_step(a: u32, b: u32) -> u32 ~ Clock + Pure {\n  (a ^ b).rotate_left(7)\n} // buildc --emit=verilog -> synthesizable RTL`,
    proof: "Stage-2 self-hosted BuildLang v2.1.0 emits synthesizable Verilog RTL, Ring 0 BuildOS kernels, 122 certified omniverse kernels, and native executables with zero open gaps.",
  },
  {
    nm: "480 nm",
    color: "#79b8d9",
    meta: "Zero-C native codegen at 480 nm across x86-64, ARM64, RISC-V, and WebAssembly",
    code: `fn matvec_ternary(w: &[i8], x: &[f64]) -> f64 ~ Pure {\n  dot_unrolled_avx2(w, x)\n} // 1.02x gcc -O3, 1.03x rustc -O3, 2.03x smaller`,
    proof: "Outperforms gcc -O3 (1.02x) and rustc -O3 (1.03x, 2.03x smaller binaries) on N105 0-ULP deterministic benchmarks, plus 15.44x faster than SQLite3.",
  },
  {
    nm: "535 nm",
    color: "#7cc490",
    meta: "Single-source host and GPU shader IR at 535 nm across five backends",
    code: `shader cauchy_refract(ray: Ray, n_d: f32) -> Spectrum ~ GPU {\n  snell_disperse(ray, n_d, 380.0..780.0)\n} // emits SPIR-V, WGSL, HLSL, GLSL, MSL`,
    proof: "N106 Unified Shader IR enforces static SSA uniformity and cross-ABI layout proofs across SPIR-V, WGSL, HLSL, GLSL, and MSL with zero C header drift.",
  },
  {
    nm: "590 nm",
    color: "#e5b342",
    meta: "Deterministic bounded-fuel VM at 590 nm reaching 3.88M invocations per second",
    code: `fn verify_page(bytes: &[u8]) -> BudgetVerdict ~ Fuel(4096) {\n  check_fnv1a_and_utf8(bytes)\n} // runs live in WASM on all 40 pages`,
    proof: "Executes at 3.88M invocations/s under hard fuel metering with bit-identical results across platforms, compiling and verifying all 40 pages of this site.",
  },
  {
    nm: "655 nm",
    color: "#e0644e",
    meta: "E-graph proof certificates, Polonius borrow checking, and Ozaki-II precision at 655 nm",
    code: `fn solve_rns_crt(a: Mat, b: Mat) -> Cert<Mat> ~ Pure {\n  ozaki_ii_fused(a, b)\n} // 8.29x faster & 120x more accurate than hardware FP64`,
    proof: "Combines Polonius borrow checking, Austral linear ownership, E-graph superoptimization certificates, and N97 Ozaki-II RNS-CRT precision.",
  },
];

function initCauchyPrismBench() {
  const root = document.querySelector("[data-ae-prism]");
  if (!root) return;
  const btns = [...root.querySelectorAll("[data-ray]")];
  const lines = [...root.querySelectorAll("[data-ray-idx]")];
  const metaEl = root.querySelector("[data-ray-meta]");
  const codeEl = root.querySelector("[data-ray-code]");
  const proofEl = root.querySelector("[data-ray-proof]");
  if (!btns.length) return;

  function selectRay(idx) {
    const ray = PRISM_RAYS[idx] || PRISM_RAYS[0];
    root.style.setProperty("--active-ray", ray.color);
    btns.forEach((b, i) => b.setAttribute("aria-selected", i === idx ? "true" : "false"));
    lines.forEach((l, i) => l.classList.toggle("is-lit", i === idx));
    if (metaEl) metaEl.textContent = ray.meta;
    if (codeEl) codeEl.textContent = ray.code;
    if (proofEl) proofEl.textContent = ray.proof;
  }

  btns.forEach((b, idx) => {
    b.addEventListener("click", () => selectRay(idx));
    b.addEventListener("pointerenter", () => selectRay(idx));
    b.addEventListener("focus", () => selectRay(idx));
    b.addEventListener("keydown", (ev) => {
      if (ev.key === "ArrowDown" || ev.key === "ArrowRight") {
        ev.preventDefault();
        const next = (idx + 1) % btns.length;
        btns[next].focus();
        selectRay(next);
      } else if (ev.key === "ArrowUp" || ev.key === "ArrowLeft") {
        ev.preventDefault();
        const prev = (idx - 1 + btns.length) % btns.length;
        btns[prev].focus();
        selectRay(prev);
      }
    });
  });

  selectRay(0);
}

/* ============================================================================
   CHAMBER III: DRAGGABLE CIRCULAR BRASS OPTICAL SPLIT LOUPE + CINEMA SHUTTER
   ============================================================================ */

const LOUPE_PAIRS = {
  hoarstead: {
    base: "/media/showcase-2026-12/dxr-hoarstead-ink-2026-12.webp",
    baseAlt: "D3D12+DXR Hoarstead winter lane rendered in Taiyo Matsumoto ink linework.",
    top: "/media/showcase-2026-12/dxr-hoarstead-oil-2026-12.webp",
    topAlt: "D3D12+DXR Hoarstead winter lane rendered in warm oil impasto inside the circular brass loupe.",
    readout: "Oil over ink",
    caption: "Drag the circular brass loupe across the lane to separate DXR oil impasto from hand-inked linework.",
  },
  superframe: {
    base: "/media/world/superframe/lines-1920.webp",
    baseAlt: "Superframe burin topographic contour engraving generated from one shared relief field.",
    top: "/media/world/superframe/paint-1920.webp",
    topAlt: "Superframe impasto pigment pass from the exact same deterministic relief field inside the circular brass loupe.",
    readout: "Paint over burin",
    caption: "Sweep across Zain's Superframe relief study to separate impasto pigment from exact-aligned burin contour lines.",
  },
  glass: {
    base: "/media/world/glass-water/low-sun-1920.webp",
    baseAlt: "Refractive glass Low Water letters resting on a golden sunset ocean surface.",
    top: "/media/world/glass-water/close-1920.webp",
    topAlt: "Refractive crystal glass letters spelling light over daytime ocean waves inside the circular brass loupe.",
    readout: "Daylight over sunset",
    caption: "Compare daylight Cauchy glass refraction against low-angle sunset water reflections from the same optical solver.",
  },
};

function initOpticalSplitLoupe() {
  const wrap = document.querySelector("[data-ae-loupe]");
  if (!wrap) return;
  const frame = wrap.querySelector(".ae-loupe-frame");
  const reveal = wrap.querySelector("[data-loupe-reveal]");
  const ring = wrap.querySelector("[data-loupe-ring]");
  const baseImg = wrap.querySelector("[data-loupe-base]");
  const topImg = wrap.querySelector("[data-loupe-top]");
  const readoutEl = wrap.querySelector("[data-loupe-readout]");
  const capEl = wrap.querySelector("[data-loupe-caption]");
  const pairBtns = [...wrap.querySelectorAll("[data-pair-id]")];
  if (!frame || !reveal || !ring) return;

  let curX = 0.54, curY = 0.46;
  let tgtX = 0.54, tgtY = 0.46;
  let vx = 0, vy = 0;
  let radiusPx = 132;
  let dragging = false;

  function applyLoupe() {
    const r = frame.getBoundingClientRect();
    const w = Math.max(240, r.width);
    const h = Math.max(140, r.height);
    const effR = Math.min(radiusPx, Math.min(w, h) * 0.36);
    const px = curX * w;
    const py = curY * h;

    reveal.style.clipPath = `circle(${effR.toFixed(1)}px at ${px.toFixed(1)}px ${py.toFixed(1)}px)`;
    ring.style.width = `${(effR * 2).toFixed(1)}px`;
    ring.style.height = `${(effR * 2).toFixed(1)}px`;
    const tilt = Math.max(-18, Math.min(18, vx * 14));
    ring.style.transform = `translate3d(${(px - effR).toFixed(1)}px, ${(py - effR).toFixed(1)}px, 0) rotate(${tilt.toFixed(2)}deg)`;
  }

  function setFromPointer(ev) {
    const r = frame.getBoundingClientRect();
    tgtX = Math.max(0.10, Math.min(0.90, (ev.clientX - r.left) / Math.max(1, r.width)));
    tgtY = Math.max(0.14, Math.min(0.86, (ev.clientY - r.top) / Math.max(1, r.height)));
    if (REDUCED()) {
      curX = tgtX;
      curY = tgtY;
      applyLoupe();
    }
  }

  frame.addEventListener("pointerdown", (ev) => {
    dragging = true;
    frame.classList.add("is-dragging");
    try { frame.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
    setFromPointer(ev);
  });
  frame.addEventListener("pointermove", (ev) => {
    if (dragging) setFromPointer(ev);
  });
  frame.addEventListener("pointerup", () => {
    dragging = false;
    frame.classList.remove("is-dragging");
  });
  frame.addEventListener("pointercancel", () => {
    dragging = false;
    frame.classList.remove("is-dragging");
  });

  frame.addEventListener("keydown", (ev) => {
    const step = 0.05;
    if (ev.key === "ArrowLeft") { ev.preventDefault(); tgtX = Math.max(0.10, tgtX - step); }
    else if (ev.key === "ArrowRight") { ev.preventDefault(); tgtX = Math.min(0.90, tgtX + step); }
    else if (ev.key === "ArrowUp") { ev.preventDefault(); tgtY = Math.max(0.14, tgtY - step); }
    else if (ev.key === "ArrowDown") { ev.preventDefault(); tgtY = Math.min(0.86, tgtY + step); }
    else if (ev.key === "+" || ev.key === "=") { ev.preventDefault(); radiusPx = Math.min(200, radiusPx + 14); }
    else if (ev.key === "-" || ev.key === "_") { ev.preventDefault(); radiusPx = Math.max(76, radiusPx - 14); }
    if (REDUCED()) { curX = tgtX; curY = tgtY; applyLoupe(); }
  });

  pairBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const id = btn.dataset.pairId;
      const spec = LOUPE_PAIRS[id];
      if (!spec) return;
      pairBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      if (baseImg) { baseImg.src = spec.base; baseImg.alt = spec.baseAlt; }
      if (topImg) { topImg.src = spec.top; topImg.alt = spec.topAlt; }
      if (readoutEl) readoutEl.textContent = spec.readout;
      if (capEl) capEl.textContent = spec.caption;
    });
  });

  // Spring-inertia tracking loop (pauses when off-screen)
  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 }).observe(frame);
  let lastT = performance.now();

  function tick(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;
    if (visible && !IS_PLAIN() && !document.hidden) {
      if (REDUCED()) {
        curX = tgtX;
        curY = tgtY;
        vx = 0;
        vy = 0;
      } else {
        const k = 150, c = 18;
        const ax = k * (tgtX - curX) - c * vx;
        const ay = k * (tgtY - curY) - c * vy;
        vx += ax * dt;
        vy += ay * dt;
        curX += vx * dt;
        curY += vy * dt;
      }
      applyLoupe();
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", applyLoupe, { passive: true });
  applyLoupe();
  requestAnimationFrame(tick);

  // Frameless cinema reel optical shutter button
  const reel = document.querySelector("[data-ae-reel]");
  if (reel) {
    const vid = reel.querySelector("video");
    const btn = reel.querySelector("[data-reel-toggle]");
    const lbl = reel.querySelector("[data-reel-lbl]");
    if (vid && btn) {
      const sync = () => {
        const on = !vid.paused && !vid.ended;
        btn.setAttribute("aria-pressed", String(on));
        reel.classList.toggle("is-playing", on);
        if (lbl) lbl.textContent = on ? "Pause Reel" : "Play 60fps Reel";
      };
      btn.addEventListener("click", () => {
        if (vid.paused) {
          vid.controls = true;
          vid.play().catch(() => {});
        } else {
          vid.pause();
        }
        sync();
      });
      vid.addEventListener("play", sync);
      vid.addEventListener("pause", sync);
      vid.addEventListener("ended", sync);
    }
  }
}

/* ============================================================================
   CHAMBER IV: 2100K LIGHT-CUT PROPOSER VS INDEPENDENT ORACLE
   ============================================================================ */

const ORACLE_STATES = {
  match: {
    proposer: "Candidate claim, model output, or patch submitted with declared inputs and deterministic seed.",
    verdict: "Offline SHA-256 verification receipt checked by an uncoupled verifier (115/115 Three-Plate fault recall).",
    readout: "MATCH: receipt envelope agrees with stored SHA-256 digest and C2PA provenance chain; accepted without trusting the proposer.",
  },
  drift: {
    proposer: "Model reports tests passed after editing a shared boundary file without re-running the pinned oracle.",
    verdict: "External verifier recomputes the canonical hash and catches a byte-level divergence across the light-cut.",
    readout: "DRIFT: claim fails independent replay; halted before merge with exact diff and failing line cited.",
  },
  unverifiable: {
    proposer: "Output arrives from a closed remote service with no reproducible environment, seed, or artifact hash.",
    verdict: "Oracle refuses to fabricate certainty: missing inputs stay marked honestly rather than rounded up to pass.",
    readout: "UNVERIFIABLE: honest null preserved; checking stays cheaper than pretending to know.",
  },
};

function initOracleLightCut() {
  const btns = [...document.querySelectorAll("[data-oracle-state]")];
  const propEl = document.querySelector("[data-oracle-proposer]");
  const verdEl = document.querySelector("[data-oracle-verdict]");
  const readEl = document.querySelector("[data-oracle-readout]");
  if (!btns.length) return;

  btns.forEach((btn) => {
    btn.addEventListener("click", () => {
      const key = btn.dataset.oracleState;
      const spec = ORACLE_STATES[key];
      if (!spec) return;
      btns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      if (propEl) propEl.textContent = spec.proposer;
      if (verdEl) verdEl.textContent = spec.verdict;
      if (readEl) readEl.textContent = spec.readout;
    });
  });

  // Chamber IV owned artwork specimen toggle (Intaglio Receipt vs Smalti Mosaic)
  const specWrap = document.querySelector("[data-ae-specimen]");
  if (specWrap) {
    const img = specWrap.querySelector("[data-spec-img]");
    const cap = specWrap.querySelector("[data-spec-cap]");
    const sBtns = [...specWrap.querySelectorAll("[data-spec-id]")];
    const SPECIMENS = {
      intaglio: {
        src: "/media/world/lettering/intaglio-lines-1920.webp",
        alt: "Banknote-style engraved intaglio guilloche plate reading No receipt no accept.",
        cap: "Engraved guilloche lettering study: no receipt, no accept.",
      },
      smalti: {
        src: "/media/world/lettering/mosaic-smalti-poster.webp",
        alt: "Venetian cobalt and gold glass smalti tesserae spelling The Commons.",
        cap: "Venetian cobalt and gold glass smalti tesserae study for The Commons.",
      },
    };
    sBtns.forEach((b) => {
      b.addEventListener("click", () => {
        const s = SPECIMENS[b.dataset.specId];
        if (!s) return;
        sBtns.forEach((o) => o.setAttribute("aria-pressed", o === b ? "true" : "false"));
        if (img) { img.src = s.src; img.alt = s.alt; }
        if (cap) cap.textContent = s.cap;
      });
    });
  }
}

/* ============================================================================
   CHAMBER V: LOW WATER TIDE-LINE 5-ERA SCRUB
   ============================================================================ */

const LOW_WATER_ERAS = [
  {
    datum: "Era I, High Quay (+4.2 m)",
    title: "The High Quay",
    body: "Five eras of moral fiction in one harbour governed by deterministic BuildLang rules: stone locks, shared ledger tallies, and every past decision carried into the tide.",
  },
  {
    datum: "Era II, Slack Tide (+1.8 m)",
    title: "Slack Tide",
    body: "Harbour charters diverge from soundings taken at the quay wall. Who controls the tide gauge decides whose hull clears the sill before dusk.",
  },
  {
    datum: "Era III, The Drawdown (0.0 m)",
    title: "The Drawdown",
    body: "Channels narrow to one lantern-lit lock under cold winter mist. Every passage leaves a deterministic state trace; no faction resets its ledger.",
  },
  {
    datum: "Era IV, Low Water (-1.9 m)",
    title: "Low Water",
    body: "Exposed timber pilings reveal old foundations, buried ballast, and forgotten compacts in dark silt. One 1950K streetlamp holds the whole cold lane.",
  },
  {
    datum: "Era V, Return Current (+0.6 m)",
    title: "The Return Current",
    body: "The sea returns over the structures left standing by earlier eras. Built on RAW DX12 lighting and verified 40/40 combat and world-rule traces.",
  },
];

const LOW_WATER_TIDE_PTS = [
  { x: 14, y: 14 },
  { x: 118, y: 28 },
  { x: 210, y: 39 },
  { x: 314, y: 50 },
  { x: 406, y: 34 },
];

function initLowWaterTideline() {
  const wrap = document.querySelector("[data-ae-tideline]");
  if (!wrap) return;
  const range = wrap.querySelector("[data-tide-range]");
  const btns = [...wrap.querySelectorAll("[data-era]")];
  const datumEl = document.querySelector("[data-era-datum]");
  const titleEl = wrap.querySelector("[data-era-title]");
  const bodyEl = wrap.querySelector("[data-era-body]");
  const marker = wrap.querySelector("[data-tide-marker]");

  function setEra(idx) {
    const clamped = Math.max(0, Math.min(LOW_WATER_ERAS.length - 1, idx));
    const era = LOW_WATER_ERAS[clamped];
    const pt = LOW_WATER_TIDE_PTS[clamped] || LOW_WATER_TIDE_PTS[0];
    if (range) range.value = String(clamped);
    btns.forEach((b, i) => b.setAttribute("aria-pressed", i === clamped ? "true" : "false"));
    if (datumEl) datumEl.textContent = era.datum;
    if (titleEl) titleEl.textContent = era.title;
    if (bodyEl) bodyEl.textContent = era.body;
    if (marker) {
      marker.setAttribute("cx", String(pt.x));
      marker.setAttribute("cy", String(pt.y));
    }
  }

  range?.addEventListener("input", () => setEra(Number.parseInt(range.value, 10) || 0));
  btns.forEach((b, i) => b.addEventListener("click", () => setEra(i)));
  setEra(0);
}

/* ============================================================================
   CHAMBER VI: FULL-BLEED #F3EFE6 COTTON RAG & LIVE CHLADNI EIGENMODES (8 DOMAINS)
   ============================================================================ */

const CHLADNI_DISCIPLINES = [
  {
    id: "philosophy",
    label: "Philosophy",
    n: 3, m: 5,
    nx: 0.50, ny: 0.14,
    root: "Greek episteme and logos, standing mode (3, 5)",
    title: "Philosophy, Epistemology & Civic Accountability",
    thesis: "Epistemology (from Greek episteme, grounded knowledge, and logos, reasoned account) asks how a claim earns standing. Nothing self-warrants: a measurement, a proof, or an institutional record holds weight only when an independent party can check it for less effort than it took to produce.",
    bridges: "Bridges Playground & Flywheel (proposer separated from oracle), History & Commons (3300 BCE Uruk tablets to Merkle logs), and Ecology & Trees (blameless crew safety halts).",
    works: "Conferred Existence, The Witnessing Spine, Just Culture, Rosetta-Iso Morphisms (N110).",
    links: [
      { label: "Verification Essays", href: "/essays-verification.html" },
      { label: "Who I Am", href: "/person.html" },
      { label: "36 Public Writings", href: "/publications.html" },
    ],
  },
  {
    id: "literature",
    label: "Literature",
    n: 2, m: 5,
    nx: 0.78, ny: 0.24,
    root: "Latin littera at human scale, standing mode (2, 5)",
    title: "Literature, Lived Memory & Low Water",
    thesis: "Clear prose names concrete things at human scale rather than hiding behind passive institutional drift. Across 36 signed essays, criticism on magnetic and optical keepsakes, and Low Water, narrative stakes rest on clear rules and accountable choices.",
    bridges: "Connects to Art & Optics (1988-1991 VHS home-movie light, Sony VX2100 three-CCD keepsakes, LTJ Bukem acoustic space) and History & Commons (Articulate local prose checking).",
    works: "Low Water (5 eras, 40/40 traces), Current Story, The Second Hearing, Pick the Lock for Everyone.",
    links: [
      { label: "Low Water Exhibit", href: "/low-water.html" },
      { label: "All 36 Writings", href: "/publications.html" },
      { label: "Historical Essays", href: "/essays-history.html" },
    ],
  },
  {
    id: "biocyber",
    label: "Bio & Cybernetics",
    n: 4, m: 7,
    nx: 0.20, ny: 0.30,
    root: "Greek kybernetes (steersman), standing mode (4, 7)",
    title: "Cybernetics, Physiology, Neurobiology & Robotics",
    thesis: "Cybernetics comes from Greek kybernetes, steersman: how closed-loop feedback holds an organism or machine within safe bounds under disturbance. We model open-system steady states (Bertalanffy), gap-junction signaling (Levin), multi-timescale physiology (Sapolsky), active inference (Friston), and ultrastable regulators (Ashby).",
    bridges: "Informs BuildUI's reading-pace governor, pairs with Ecology & Trees on structural damping, and compiles into verified BuildLang simulation modules (N108 and N110).",
    works: "N108 Bio-Cybernetics & Sim2Real Robotics, PHY-076 Sensorimotor Control, Ashby Regulator.",
    links: [
      { label: "Platform Architecture", href: "/architecture.html" },
      { label: "Models & Rosetta-Iso", href: "/models.html" },
      { label: "Research Hub", href: "/research.html" },
    ],
  },
  {
    id: "ecology",
    label: "Ecology & Trees",
    n: 3, m: 7,
    nx: 0.16, ny: 0.66,
    root: "Latin arbor and colere, CODIT standing mode (3, 7)",
    title: "Arboriculture, Forest Ecology & Dendrochronology",
    thesis: "Grounded in eleven years of commercial tree-care and rigging work. Arboriculture (from Latin arbor, tree, and colere, to tend) studies how woody plants lay down reaction wood along wind load (thigmomorphogenesis), wall off decay in four stages (Shigo's CODIT model), and record climate in annual growth rings.",
    bridges: "Shapes our safety culture (anyone on the crew can call an immediate halt), motivates preregistered boreal tree-ring tests (161 chronologies, including published null findings), and informs damped mechanical motion.",
    works: "S1b Boreal Tree-Ring Granger Causation (161 chronologies), F63 & F675 Ring Studies, CODIT Models.",
    links: [
      { label: "Empirical Findings", href: "/findings/" },
      { label: "Studies & Plates", href: "/studies/" },
      { label: "Research Ledger", href: "/research.html" },
    ],
  },
  {
    id: "art",
    label: "Art & Optics",
    n: 5, m: 8,
    nx: 0.85, ny: 0.52,
    root: "Greek optike across 380nm to 780nm, standing mode (5, 8)",
    title: "Physical Optics, Colorimetry, Cinema & Acoustics",
    thesis: "Optics and acoustics bridge physical measurement and human perception: visible-spectrum Cauchy refraction (380nm to 780nm), three-CCD dichroic color separation, soft highlight rolloff on magnetic tape, unhurried documentary pacing, and FDTD physical modeling of strings and plates.",
    bridges: "Connects to Playground & Flywheel (D3D12+DXR reference plates, 60fps 4-act engine reel, 86s Wave 2 DAW score) and BuildLang (N107 DCT-II, OKLab, and SDF reconstruction).",
    works: "Superframe Spectral & 3-CCD Passes, N107 Reconstruction (28.80 dB PSNR), Wave 2 DAW (254/254), Accession.",
    links: [
      { label: "Optical Loupe Bench", href: "#exhibit-hall" },
      { label: "Superframe & RAW", href: "/superframe.html" },
      { label: "Explainer Films", href: "/explainers.html" },
    ],
  },
  {
    id: "commons",
    label: "History & Commons",
    n: 2, m: 7,
    nx: 0.44, ny: 0.86,
    root: "French provenir from 3300 BCE Uruk, standing mode (2, 7)",
    title: "Archival Provenance, CMMNS & Articulate",
    thesis: "Provenance (from French provenir, to come forth from a source) predates computing by five millennia, from 3300 BCE Uruk clay bullae and 1540 paper volvelles to C2PA Content Credentials and RFC 6962 Merkle trees: public records arranged so a reader can trace where a claim came from.",
    bridges: "Connects Philosophy (independent checks), Literature (preserving human prose without flattening voice), and Flywheel (offline SHA-256 receipts across 465,147 ontology records).",
    works: "CMMNS v3.15.0 (1,800/1,800 tests, 178K+ verified corpus, 32 MIT WASM modules), Daylight (53,000+ local captures), Articulate v0.19.1 (27,606 docs/s).",
    links: [
      { label: "The Commons (CMMNS)", href: "/cmmns.html" },
      { label: "Articulate", href: "/articulate.html" },
      { label: "Historical Essays", href: "/essays-history.html" },
    ],
  },
  {
    id: "silicon",
    label: "BuildLang & RTL",
    n: 4, m: 9,
    nx: 0.48, ny: 0.50,
    root: "Greek isos and morphe, standing mode (4, 9)",
    title: "Compilers, Silicon RTL, BuildOS & Isomorphisms",
    thesis: "Isomorphism (from Greek isos, equal, and morphe, form) appears whenever two domains obey the same structure: an electrical RC network, a mechanical damper, and a discrete filter share one differential operator. BuildLang v2.11.2 is a self-hosted 5-ISA compiler where function types declare side effects.",
    bridges: "Compiles Ring -1 Verilog RTL, Ring 0 BuildOS, 5-backend GPU shaders, all 40 pages of this site, 117 certified omniverse kernels (N108-N117), BuildSDK, and Debuild.",
    works: "BuildLang v2.11.2 (0 open gaps, N105 0-ULP suite), BuildOS, BuildSDK (N109), Debuild, N112 Merkle AST Bus, N104 HyperSym-SDM.",
    links: [
      { label: "BuildLang v2.11.2", href: "/buildlang.html" },
      { label: "Porting Guides", href: "/guides.html#getting-started" },
      { label: "Verified Benchmarks", href: "/benchmarks.html" },
    ],
  },
  {
    id: "playground",
    label: "Playground & Flywheel",
    n: 5, m: 7,
    nx: 0.76, ny: 0.78,
    root: "Catenary curve y = a cosh(x / a), standing mode (5, 7)",
    title: "The Playground v2.4.0, RAW DX12 v7.8.1 & Flywheel v2.5.0",
    thesis: "Models propose; independent external checks dispose. Deterministic hybrid voxel and polygon rendering, N116 multiphysics, and 600/600 GPU shaders are checked against CPU ray-traced references, paired with 33 Flywheel packages that seal offline SHA-256 verification receipts.",
    bridges: "Joins Art & Optics (real-time DX12/WebGPU rendering and physical-model audio), BuildLang & RTL (single-source GPU kernels and Data Forge at 283.7K rows/s), and Philosophy (115/115 oracle recall).",
    works: "Superframe v2.4.0, RAW DX12 v7.8.1 (583/583 checks), Flywheel v2.5.0 (33 packages), N116 Multiphysics, 34-Engine Studio.",
    links: [
      { label: "Superframe & RAW v7.8.1", href: "/superframe.html" },
      { label: "The Flywheel v2.5.0", href: "/flywheel.html" },
      { label: "34-Engine Studio", href: "/studio.html" },
    ],
  },
];

function chladniValue(x, y, n, m) {
  return Math.cos(n * Math.PI * x) * Math.cos(m * Math.PI * y)
       - Math.cos(m * Math.PI * x) * Math.cos(n * Math.PI * y);
}

function initChladniRagField() {
  const sec = document.querySelector("[data-ae-chladni]");
  if (!sec) return;
  const canvas = sec.querySelector("[data-ch-canvas]");
  const nodesWrap = sec.querySelector("[data-ch-nodes]");
  const rootEl = sec.querySelector("[data-ch-root]");
  const titleEl = sec.querySelector("[data-ch-title]");
  const thesisEl = sec.querySelector("[data-ch-thesis]");
  const bridgesEl = sec.querySelector("[data-ch-bridges]");
  const worksEl = sec.querySelector("[data-ch-works]");
  const linksEl = sec.querySelector("[data-ch-links]");
  if (!canvas || !nodesWrap) return;

  // Build unboxed iron-gall typographic coordinate buttons positioned at nodal geometry
  nodesWrap.innerHTML = CHLADNI_DISCIPLINES.map((d, idx) => `
    <button type="button" class="ae-ch-node" data-ch-idx="${idx}" aria-pressed="${idx === 0 ? "true" : "false"}" style="left:${(d.nx * 100).toFixed(1)}%;top:${(d.ny * 100).toFixed(1)}%;">
      <span class="ae-ch-dot" aria-hidden="true"></span>
      <span class="ae-ch-lbl">${esc(d.label)}</span>
      <span class="ae-ch-nm">(${d.n},${d.m})</span>
    </button>
  `).join("");

  const nodeBtns = [...nodesWrap.querySelectorAll("[data-ch-idx]")];

  // 1,600 fine iron-gall sand particles settling onto Chladni nodal curves
  const GRAIN_COUNT = 1600;
  const grains = new Float32Array(GRAIN_COUNT * 2);
  for (let i = 0; i < GRAIN_COUNT; i++) {
    // Deterministic Halton-like seeding inside circular brass plate [-0.95..0.95]
    const a = ((i * 2.39996323) % (Math.PI * 2));
    const r = Math.sqrt((i + 0.5) / GRAIN_COUNT) * 0.94;
    grains[i * 2] = Math.cos(a) * r;
    grains[i * 2 + 1] = Math.sin(a) * r;
  }

  let modeN = CHLADNI_DISCIPLINES[0].n;
  let modeM = CHLADNI_DISCIPLINES[0].m;
  let energy = 1.0;

  function settleInstant() {
    for (let step = 0; step < 34; step++) {
      for (let i = 0; i < GRAIN_COUNT; i++) {
        let gx = grains[i * 2];
        let gy = grains[i * 2 + 1];
        const v = chladniValue(gx, gy, modeN, modeM);
        const eps = 0.008;
        const dx = (chladniValue(gx + eps, gy, modeN, modeM) - v) / eps;
        const dy = (chladniValue(gx, gy + eps, modeN, modeM) - v) / eps;
        const grad = Math.hypot(dx, dy) + 1e-4;
        const pull = Math.max(-0.04, Math.min(0.04, (v / grad) * 0.35));
        gx -= (dx / grad) * pull;
        gy -= (dy / grad) * pull;
        const rad = Math.hypot(gx, gy);
        if (rad > 0.95) {
          gx = (gx / rad) * 0.94;
          gy = (gy / rad) * 0.94;
        }
        grains[i * 2] = gx;
        grains[i * 2 + 1] = gy;
      }
    }
  }

  const ctx = canvas.getContext("2d");

  function drawPlate() {
    if (!ctx) return;
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(280, Math.round((rect.width || 560) * dpr));
    const h = Math.max(280, Math.round((rect.height || 560) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    ctx.clearRect(0, 0, w, h);
    const cx = w * 0.5;
    const cy = h * 0.5;
    const rad = Math.min(w, h) * 0.44;

    // Fine engraved brass/iron-gall plate boundary circle & cardinal crosshairs
    ctx.strokeStyle = "rgba(20, 18, 16, 0.24)";
    ctx.lineWidth = 1 * dpr;
    ctx.beginPath();
    ctx.arc(cx, cy, rad, 0, Math.PI * 2);
    ctx.stroke();

    ctx.strokeStyle = "rgba(20, 18, 16, 0.08)";
    ctx.beginPath();
    ctx.moveTo(cx - rad, cy); ctx.lineTo(cx + rad, cy);
    ctx.moveTo(cx, cy - rad); ctx.lineTo(cx, cy + rad);
    ctx.stroke();

    // Draw iron-gall sand grains concentrated along standing-wave nodal lines
    ctx.fillStyle = "rgba(20, 18, 16, 0.78)";
    const dotSize = Math.max(1.1, 1.35 * dpr);
    for (let i = 0; i < GRAIN_COUNT; i++) {
      const px = cx + grains[i * 2] * rad;
      const py = cy + grains[i * 2 + 1] * rad;
      ctx.fillRect(px, py, dotSize, dotSize);
    }
  }

  function selectDiscipline(idx) {
    const d = CHLADNI_DISCIPLINES[idx] || CHLADNI_DISCIPLINES[0];
    modeN = d.n;
    modeM = d.m;
    energy = 1.0;

    nodeBtns.forEach((b, i) => b.setAttribute("aria-pressed", i === idx ? "true" : "false"));
    if (rootEl) rootEl.textContent = d.root;
    if (titleEl) titleEl.textContent = d.title;
    if (thesisEl) thesisEl.textContent = d.thesis;
    if (bridgesEl) bridgesEl.textContent = d.bridges;
    if (worksEl) worksEl.textContent = d.works;
    if (linksEl) {
      linksEl.innerHTML = d.links.map((l) => `<a href="${esc(l.href)}">${esc(l.label)}</a>`).join("");
    }
    window.__v5Worlds?.setChladniModes?.(d.n, d.m);

    if (REDUCED()) {
      settleInstant();
      drawPlate();
    } else {
      // Gentle physical acoustic impulse shakes grains off prior antinodes
      for (let i = 0; i < GRAIN_COUNT; i++) {
        const jx = (Math.sin(i * 12.9898 + modeN * 3.1) * 0.5) * 0.10;
        const jy = (Math.cos(i * 78.233 + modeM * 2.7) * 0.5) * 0.10;
        grains[i * 2] = Math.max(-0.94, Math.min(0.94, grains[i * 2] + jx));
        grains[i * 2 + 1] = Math.max(-0.94, Math.min(0.94, grains[i * 2 + 1] + jy));
      }
    }
  }

  nodeBtns.forEach((b, idx) => {
    b.addEventListener("click", () => selectDiscipline(idx));
    b.addEventListener("focus", () => selectDiscipline(idx));
  });

  settleInstant();
  selectDiscipline(0);
  drawPlate();

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.05 }).observe(sec);

  function tick() {
    if (visible && !REDUCED() && !IS_PLAIN() && !document.hidden && energy > 0.015) {
      const eps = 0.01;
      for (let i = 0; i < GRAIN_COUNT; i++) {
        let gx = grains[i * 2];
        let gy = grains[i * 2 + 1];
        const v = chladniValue(gx, gy, modeN, modeM);
        const absV = Math.abs(v);
        if (absV > 0.012) {
          const dx = (chladniValue(gx + eps, gy, modeN, modeM) - v) / eps;
          const dy = (chladniValue(gx, gy + eps, modeN, modeM) - v) / eps;
          const grad = Math.hypot(dx, dy) + 1e-4;
          const step = Math.min(0.022, absV * 0.032) * (0.4 + 0.6 * energy);
          const sign = v > 0 ? 1 : -1;
          gx -= (dx / grad) * sign * step + (Math.random() - 0.5) * absV * 0.018 * energy;
          gy -= (dy / grad) * sign * step + (Math.random() - 0.5) * absV * 0.018 * energy;
          const r = Math.hypot(gx, gy);
          if (r > 0.95) {
            gx = (gx / r) * 0.94;
            gy = (gy / r) * 0.94;
          }
          grains[i * 2] = gx;
          grains[i * 2 + 1] = gy;
        }
      }
      energy *= 0.985;
      drawPlate();
    }
    requestAnimationFrame(tick);
  }
  window.addEventListener("resize", drawPlate, { passive: true });
  requestAnimationFrame(tick);
}

/* ============================================================================
   CHAMBER VII: INTERACTIVE OVERHEAD PLUCKABLE CATENARY WIRE HARP (y = a cosh(x/a))
   ============================================================================ */

function initOverheadCatenaryHarp() {
  const wrap = document.querySelector("[data-ae-harp]");
  if (!wrap) return;
  const canvas = wrap.querySelector("[data-harp-canvas]");
  if (!canvas) return;
  const ctx = canvas.getContext("2d");
  if (!ctx) return;

  const SPANS = [
    { y0: 0.16, y1: 0.24, sag: 0.22, freq: 14.5, damp: 2.0, amp: 0, vel: 0, pluckX: 0.5, weight: 1.55 },
    { y0: 0.28, y1: 0.34, sag: 0.27, freq: 17.8, damp: 2.2, amp: 0, vel: 0, pluckX: 0.5, weight: 1.25 },
    { y0: 0.42, y1: 0.46, sag: 0.31, freq: 21.2, damp: 2.5, amp: 0, vel: 0, pluckX: 0.5, weight: 1.15 },
    { y0: 0.55, y1: 0.58, sag: 0.25, freq: 24.6, damp: 2.8, amp: 0, vel: 0, pluckX: 0.5, weight: 1.0 },
  ];

  const kCat = 1.32;
  const denom = Math.cosh(kCat) - 1;

  function wireYAt(sp, t, h) {
    const u = (t * 2 - 1) * kCat;
    const cat = ((Math.cosh(u) - 1) / denom - 1) * sp.sag * h;
    const base = (sp.y0 + (sp.y1 - sp.y0) * t) * h - cat;
    const env = Math.sin(Math.PI * t) * Math.exp(-Math.abs(t - sp.pluckX) * 1.4);
    return base + sp.amp * env;
  }

  let prevPy = null;
  function handleSweep(clientX, clientY) {
    const r = canvas.getBoundingClientRect();
    const xFrac = Math.max(0.04, Math.min(0.96, (clientX - r.left) / Math.max(1, r.width)));
    const yPx = clientY - r.top;
    const h = Math.max(120, r.height);
    for (const sp of SPANS) {
      const wy = wireYAt(sp, xFrac, h);
      const crossed = prevPy !== null && ((prevPy - wy) * (yPx - wy) <= 0);
      if (crossed || Math.abs(yPx - wy) < 12) {
        const dir = prevPy !== null ? Math.sign(yPx - prevPy) || 1 : 1;
        sp.vel += dir * 240;
        sp.pluckX = xFrac;
        window.__v5Worlds?.pluckWire?.(xFrac, 0.85);
        window.__apianusVolvelle?.pluckString?.(0.75, xFrac);
      }
    }
    prevPy = yPx;
  }

  canvas.addEventListener("pointermove", (ev) => handleSweep(ev.clientX, ev.clientY), { passive: true });
  canvas.addEventListener("pointerdown", (ev) => {
    prevPy = null;
    handleSweep(ev.clientX, ev.clientY);
  });
  canvas.addEventListener("pointerleave", () => { prevPy = null; });

  let visible = false;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 }).observe(wrap);
  let lastT = performance.now();

  function draw(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;

    if (visible && !IS_PLAIN() && !document.hidden) {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const w = Math.max(320, Math.round((r.width || window.innerWidth) * dpr));
      const h = Math.max(140, Math.round((r.height || 220) * dpr));
      if (canvas.width !== w || canvas.height !== h) {
        canvas.width = w;
        canvas.height = h;
      }

      ctx.clearRect(0, 0, w, h);
      for (const sp of SPANS) {
        if (!REDUCED()) {
          const acc = -sp.freq * sp.freq * sp.amp - sp.damp * sp.vel;
          sp.vel += acc * dt;
          sp.amp += sp.vel * dt;
          if (Math.abs(sp.amp) < 0.05 && Math.abs(sp.vel) < 0.2) {
            sp.amp = 0;
            sp.vel = 0;
          }
        } else {
          sp.amp = 0;
          sp.vel = 0;
        }

        const energy = Math.min(1, Math.abs(sp.amp) / 18);
        ctx.beginPath();
        const steps = 80;
        for (let i = 0; i <= steps; i++) {
          const t = i / steps;
          const x = t * w;
          const y = wireYAt(sp, t, h);
          if (i === 0) ctx.moveTo(x, y);
          else ctx.lineTo(x, y);
        }
        ctx.strokeStyle = energy > 0.06
          ? `rgba(248, 198, 128, ${(0.55 + energy * 0.42).toFixed(3)})`
          : "rgba(244, 210, 165, 0.22)";
        ctx.lineWidth = (sp.weight + energy * 0.9) * dpr;
        ctx.stroke();
      }
    }
    requestAnimationFrame(draw);
  }
  requestAnimationFrame(draw);
}

const RIVER_NODES = [
  { id: "buildos",    label: "BuildOS",                x: 96,   y: 72,  cat: "systems",  color: "#c4b5fd", note: "Ring -1 UEFI bare-metal kernel feeding native memory, interrupts, and hardware isolation into BuildLang v2.1.0." },
  { id: "buildlang",  label: "BuildLang 2.1.0",        x: 266,  y: 158, cat: "systems",  color: "#a78bfa", note: "Self-hosted effect-typed compiler compiling Debuild, Superframe, RAW DX12, frontier model kernels, and all 40 pages." },
  { id: "debuild",    label: "Debuild N93",            x: 118,  y: 252, cat: "systems",  color: "#d8b4fe", note: "Cleanroom PE64 and ELF64 binary lifter feeding verified intermediate representations back into BuildLang and WARDEN." },
  { id: "superframe", label: "Superframe 2.1.0",       x: 468,  y: 66,  cat: "graphics", color: "#67e8dc", note: "Multi-medium studio uniting one deterministic material recipe across RAW DX12, Wave 2 DAW, and RGBA layer models." },
  { id: "raw",        label: "RAW DX12 7.1.0",         x: 496,  y: 162, cat: "graphics", color: "#38bdf8", note: "583/583 verified D3D12+DXR temporal renderer driving Low Water lighting and deterministic frame oracle checks." },
  { id: "wave2",      label: "Wave 2 DAW & N116",      x: 454,  y: 258, cat: "graphics", color: "#5eead4", note: "Physical-model acoustics and MLS-MPM/VBD multiphysics coupling modal sound into Low Water and Gather/Distill." },
  { id: "lowwater",   label: "Low Water N67",          x: 664,  y: 204, cat: "graphics", color: "#2dd4bf", note: "Five-era deterministic harbour simulation driven by RAW DX12 optics, Wave 2 sound, and ArcTactician game AI." },
  { id: "models",     label: "Frontier Model Lab",     x: 706,  y: 84,  cat: "models",   color: "#f5b95b", note: "HyperSym-SDM, DyLoMo-LayerFlow, ArcTactician, KleeneOracle-3V, and BuildCost-HilbNet verified by Flywheel oracles." },
  { id: "gather",     label: "Gather, Distill & N118", x: 848,  y: 258, cat: "commons",  color: "#a3e67a", note: "Zero-token deterministic full-timeline capture and distillation feeding CMMNS 3.12.0 and local model training." },
  { id: "flywheel",   label: "Flywheel 2.2.0",         x: 904,  y: 126, cat: "commons",  color: "#facc15", note: "33 verification packages sealing offline SHA-256 receipts from compilers, models, and renderers into CMMNS and WARDEN." },
  { id: "cmmns",      label: "CMMNS 3.12.0",           x: 1056, y: 214, cat: "commons",  color: "#86efac", note: "1,800-test local-first archival commons and 53,000+ Daylight captures preserving signed provenance across every tool." },
  { id: "warden",     label: "WARDEN & Phantom",       x: 1046, y: 78,  cat: "security", color: "#fb7185", note: "59-module anti-cheat, N100 Sentinel, and formal binary assurance closing the defensive loop back into BuildLang." },
];

const RIVER_EDGES = [
  ["buildos", "buildlang"],
  ["debuild", "buildlang"],
  ["debuild", "warden"],
  ["buildlang", "superframe"],
  ["buildlang", "raw"],
  ["buildlang", "wave2"],
  ["buildlang", "models"],
  ["buildlang", "flywheel"],
  ["superframe", "raw"],
  ["superframe", "models"],
  ["raw", "lowwater"],
  ["raw", "flywheel"],
  ["wave2", "lowwater"],
  ["wave2", "gather"],
  ["lowwater", "models"],
  ["models", "flywheel"],
  ["models", "gather"],
  ["gather", "cmmns"],
  ["flywheel", "cmmns"],
  ["flywheel", "warden"],
  ["cmmns", "warden"],
];

function initEcosystemDirectory() {
  const root = document.querySelector("[data-ae-ecosystem]");
  if (!root) return;
  const filterBtns = [...root.querySelectorAll("[data-eco-cat]")];
  const streams = [...root.querySelectorAll("[data-eco-group]")];
  const searchInput = root.querySelector("[data-eco-search]");
  const resultsList = root.querySelector("[data-eco-results]");
  const riverSvg = root.querySelector("[data-river-svg]");
  const riverNodesWrap = root.querySelector("[data-river-nodes]");
  const riverReadout = root.querySelector("[data-river-readout]");
  let catalogCache = null;
  let activeCat = "all";
  let focusedStarId = null;

  // Build interactive curved Bezier relational filament river (inspired by Superframe Sankey fiber plate)
  const nodeById = new Map(RIVER_NODES.map((n) => [n.id, n]));
  let edgeEls = [];
  let starEls = [];

  if (riverSvg && riverNodesWrap) {
    const ns = "http://www.w3.org/2000/svg";
    const mk = (tag, attrs = {}) => {
      const el = document.createElementNS(ns, tag);
      for (const [k, v] of Object.entries(attrs)) el.setAttribute(k, String(v));
      return el;
    };
    const defs = mk("defs");
    riverSvg.innerHTML = "";
    riverSvg.appendChild(defs);

    RIVER_EDGES.forEach(([fromId, toId], idx) => {
      const a = nodeById.get(fromId);
      const b = nodeById.get(toId);
      if (!a || !b) return;
      const gid = `ae-rgrad-${idx}`;
      const lg = mk("linearGradient", {
        id: gid,
        gradientUnits: "userSpaceOnUse",
        x1: a.x, y1: a.y, x2: b.x, y2: b.y,
      });
      lg.appendChild(mk("stop", { offset: "0%", "stop-color": a.color, "stop-opacity": "0.92" }));
      lg.appendChild(mk("stop", { offset: "100%", "stop-color": b.color, "stop-opacity": "0.92" }));
      defs.appendChild(lg);

      const dx = Math.abs(b.x - a.x);
      const cOff = Math.max(68, dx * 0.46);
      const bow = ((idx % 3) - 1) * 18;
      const d = `M ${a.x} ${a.y} C ${a.x + cOff} ${a.y + bow}, ${b.x - cOff} ${b.y - bow}, ${b.x} ${b.y}`;
      const path = mk("path", {
        class: "ae-river-filament",
        d,
        stroke: `url(#${gid})`,
        fill: "none",
        "data-from": fromId,
        "data-to": toId,
      });
      riverSvg.appendChild(path);
      edgeEls.push(path);
    });

    riverNodesWrap.innerHTML = RIVER_NODES.map((n) => `
      <button type="button" class="ae-river-star" data-star-id="${n.id}" data-star-cat="${n.cat}" style="left:${((n.x / 1160) * 100).toFixed(2)}%;top:${((n.y / 320) * 100).toFixed(2)}%;--star-hue:${n.color};">
        <span class="ae-star-orb" aria-hidden="true"></span>
        <span class="ae-star-lbl">${esc(n.label)}</span>
      </button>
    `).join("");

    starEls = [...riverNodesWrap.querySelectorAll("[data-star-id]")];
  }

  function syncRiverHighlight() {
    if (!starEls.length) return;
    if (focusedStarId) {
      const connected = new Set([focusedStarId]);
      edgeEls.forEach((p) => {
        const hit = p.dataset.from === focusedStarId || p.dataset.to === focusedStarId;
        p.classList.toggle("is-lit", hit);
        p.classList.toggle("is-dim", !hit);
        if (hit) {
          connected.add(p.dataset.from);
          connected.add(p.dataset.to);
        }
      });
      starEls.forEach((s) => {
        const id = s.dataset.starId;
        s.classList.toggle("is-active", id === focusedStarId);
        s.classList.toggle("is-linked", connected.has(id));
        s.classList.toggle("is-dim", !connected.has(id));
      });
      const node = nodeById.get(focusedStarId);
      if (riverReadout && node) riverReadout.textContent = `${node.label}: ${node.note}`;
      return;
    }

    if (activeCat !== "all") {
      const inCat = new Set(RIVER_NODES.filter((n) => n.cat === activeCat).map((n) => n.id));
      edgeEls.forEach((p) => {
        const hit = inCat.has(p.dataset.from) || inCat.has(p.dataset.to);
        p.classList.toggle("is-lit", hit);
        p.classList.toggle("is-dim", !hit);
      });
      starEls.forEach((s) => {
        const hit = inCat.has(s.dataset.starId);
        s.classList.toggle("is-active", hit);
        s.classList.toggle("is-linked", hit);
        s.classList.toggle("is-dim", !hit);
      });
      return;
    }

    edgeEls.forEach((p) => { p.classList.remove("is-lit", "is-dim"); });
    starEls.forEach((s) => { s.classList.remove("is-active", "is-linked", "is-dim"); });
    if (riverReadout) {
      riverReadout.textContent = "Hover or focus any star along the river to trace how silicon, optics, frontier models, verification, and assurance feed one another.";
    }
  }

  starEls.forEach((star) => {
    const id = star.dataset.starId;
    const enter = () => { focusedStarId = id; syncRiverHighlight(); };
    const leave = () => { if (focusedStarId === id) { focusedStarId = null; syncRiverHighlight(); } };
    star.addEventListener("pointerenter", enter);
    star.addEventListener("focus", enter);
    star.addEventListener("pointerleave", leave);
    star.addEventListener("blur", leave);
    star.addEventListener("click", () => {
      const cat = star.dataset.starCat;
      const targetBtn = filterBtns.find((b) => b.dataset.ecoCat === cat);
      if (targetBtn) targetBtn.click();
      focusedStarId = id;
      syncRiverHighlight();
    });
  });

  filterBtns.forEach((btn) => {
    btn.addEventListener("click", () => {
      activeCat = btn.dataset.ecoCat || "all";
      focusedStarId = null;
      filterBtns.forEach((b) => b.setAttribute("aria-pressed", b === btn ? "true" : "false"));
      streams.forEach((r) => { r.hidden = activeCat !== "all" && r.dataset.ecoGroup !== activeCat; });
      if (searchInput && searchInput.value.trim()) {
        searchInput.value = "";
        if (resultsList) { resultsList.innerHTML = ""; resultsList.hidden = true; }
      }
      syncRiverHighlight();
    });
  });

  async function ensureCatalog() {
    if (catalogCache) return catalogCache;
    try {
      const res = await fetch("/assets/data/unified/all_public_repos_catalog.json");
      if (!res.ok) return [];
      const data = await res.json();
      catalogCache = Array.isArray(data) ? data : (data.repositories || data.repos || []);
    } catch {
      catalogCache = [];
    }
    return catalogCache;
  }

  searchInput?.addEventListener("input", async () => {
    const q = searchInput.value.trim().toLowerCase();
    if (!resultsList) return;
    if (!q) {
      resultsList.hidden = true;
      resultsList.innerHTML = "";
      streams.forEach((r) => { r.hidden = activeCat !== "all" && r.dataset.ecoGroup !== activeCat; });
      syncRiverHighlight();
      return;
    }
    streams.forEach((r) => {
      r.hidden = !r.textContent.toLowerCase().includes(q);
    });
    const matchedStar = RIVER_NODES.find((n) => `${n.label} ${n.note}`.toLowerCase().includes(q));
    focusedStarId = matchedStar ? matchedStar.id : null;
    syncRiverHighlight();

    const repos = await ensureCatalog();
    const matches = repos.filter((item) => {
      const blob = `${item.name || ""} ${item.description || ""} ${item.domain || ""} ${item.category || ""}`.toLowerCase();
      return blob.includes(q);
    }).slice(0, 14);
    if (!matches.length) {
      resultsList.hidden = true;
      resultsList.innerHTML = "";
      return;
    }
    resultsList.innerHTML = matches.map((m) => {
      const href = m.url || m.html_url || `https://github.com/HarperZ9/${encodeURIComponent(m.name || "")}`;
      return `<li><a href="${esc(href)}" rel="noopener">${esc(m.name)}</a><span>${esc(m.description || m.summary || "")}</span></li>`;
    }).join("");
    resultsList.hidden = false;
  });

  syncRiverHighlight();
}

function bootApertureEstuary() {
  if (!document.body.classList.contains("world-home")) return;
  initCauchyPrismBench();
  initOpticalSplitLoupe();
  initOracleLightCut();
  initLowWaterTideline();
  initChladniRagField();
  initOverheadCatenaryHarp();
  initEcosystemDirectory();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApertureEstuary, { once: true });
} else {
  bootApertureEstuary();
}
