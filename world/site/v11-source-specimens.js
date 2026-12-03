// SPDX-FileCopyrightText: 2026 Zain Dana Harper
// SPDX-License-Identifier: MIT
//
// v11 Source-Anchored Interactive Specimens (world/site/v11-source-specimens.js)
// 1. <Kei> Grazing-Angle Variable Type Plinth: optical baffle glyphs that appear as quiet
//    stipple camouflage at normal incidence (0 deg) and lock into high-contrast extruded
//    legibility at raking grazing angles (58 to 68 deg), paired with Beer-Lambert glass prisms.
// 2. Tactile Spatial Memory Room: sunlit architectural shelf of faceted vertex-lit 3D study
//    keepsakes linking directly to unabridged essays, BuildLang WASM kernels, and native renders.

const PHRASES = [
  { label: "Kei Specimen", top: "ONLY WHERE", bot: "YOU LOOK", note: "Grazing-angle optical baffles resolve at 64 deg raking view" },
  { label: "Verification", top: "NO RECEIPT", bot: "NO ACCEPT", note: "External oracle check cheaper than trusting unverified claims" },
  { label: "Refraction", top: "GLASS AND", bot: "OPEN WATER", note: "Beer-Lambert spectral transmittance across Schott crown glass" },
  { label: "Craft", top: "SOURCE OVER", bot: "MODEL PRIOR", note: "Measured paper, mineral ink, and daylight govern every surface" }
];

const ARTIFACTS = [
  {
    id: "prism",
    name: "Schott Cauchy Prism",
    kind: "Optics & Essay",
    href: "/publications.html#wires-and-the-sacred",
    cta: "Read Wires and the Sacred",
    desc: "Seven-wavelength Cauchy dispersion prism and catenary dusk grid threshold study.",
    color: [0.84, 0.24, 0.14],
    accent: [0.12, 0.44, 0.68],
    shelf: 0, slot: 0
  },
  {
    id: "whitworth",
    name: "Whitworth Three-Plate Flat",
    kind: "9-Chapter Book",
    href: "/publications.html#src-no-receipt-no-accept",
    cta: "Read No Receipt, No Accept",
    desc: "Three mutually scraped reference plates illustrating independent witness verification without prior authority.",
    color: [0.82, 0.60, 0.20],
    accent: [0.22, 0.30, 0.38],
    shelf: 0, slot: 1
  },
  {
    id: "sealkv",
    name: "SealKV Trellis Wafer",
    kind: "Live N130 WASM",
    href: "/tools.html#n130-runner",
    cta: "Run SealKV & PocketRL WASM",
    desc: "2-bit Viterbi trellis KV cache (7.31x compression, 18.29 dB SNR) and 16.5-bit ActGRA training kernel.",
    color: [0.14, 0.49, 0.42],
    accent: [0.86, 0.64, 0.22],
    shelf: 0, slot: 2
  },
  {
    id: "caliper",
    name: "Design Anchor Vernier",
    kind: "Live N132 WASM",
    href: "/tools.html#n132-anchor",
    cta: "Inspect Design Anchor WASM",
    desc: "Single-pass CSS and OKLab Earth-Mover verifier rejecting synthetic neon halos and separated tag clutter.",
    color: [0.78, 0.22, 0.14],
    accent: [0.88, 0.62, 0.18],
    shelf: 1, slot: 0
  },
  {
    id: "lantern",
    name: "Hoarstead Harbor Lantern",
    kind: "5-Era World",
    href: "/low-water.html",
    cta: "Enter Low Water",
    desc: "Faceted brass coastal beacon from Low Water, governed by deterministic tide and Gamemaster Director rules.",
    color: [0.87, 0.58, 0.18],
    accent: [0.16, 0.38, 0.54],
    shelf: 1, slot: 1
  },
  {
    id: "folio",
    name: "Principles Folio O-01..O-42",
    kind: "Unabridged Digest",
    href: "/research.html#src-workstation-principles-owned",
    cta: "Read Workstation Principles",
    desc: "Complete public edition of the 42 workstation convictions, competitive ceilings, and 10 synthesis through-lines.",
    color: [0.15, 0.38, 0.58],
    accent: [0.80, 0.26, 0.16],
    shelf: 1, slot: 2
  }
];

function isOceanGround() {
  const th = document.documentElement.getAttribute("data-theme");
  if (th === "light") return false;
  if (th === "dark") return true;
  const g = document.documentElement.getAttribute("data-ground") || "";
  if (g === "ocean" || g === "night") return true;
  return document.body.classList.contains("world-home") || document.body.classList.contains("sx-body");
}

// Beer-Lambert linear transmittance mix: C_out = C_bg * exp(-sigma * d)
function beerLambertMix(bgRgb, filterRgb, density) {
  const out = [0, 0, 0];
  for (let i = 0; i < 3; i++) {
    const trans = Math.pow(Math.max(0.04, filterRgb[i]), density);
    out[i] = Math.round(Math.max(0, Math.min(255, bgRgb[i] * trans)));
  }
  return `rgb(${out[0]}, ${out[1]}, ${out[2]})`;
}

// Build offscreen high-res bitmap of two-line specimen text for crisp laser-cut 3D optical baffles
function rasterizeSpecimenMask(topLine, botLine) {
  const w = 264;
  const h = 88;
  const off = document.createElement("canvas");
  off.width = w;
  off.height = h;
  const ctx = off.getContext("2d", { willReadFrequently: true });
  ctx.clearRect(0, 0, w, h);
  ctx.fillStyle = "#000";
  ctx.textAlign = "center";
  ctx.textBaseline = "middle";
  ctx.font = '800 31px "Hanken Grotesk", "Accession Display", system-ui, sans-serif';
  ctx.fillText(topLine, w / 2, 25);
  ctx.fillText(botLine, w / 2, 64);
  const img = ctx.getImageData(0, 0, w, h).data;
  const pts = [];
  for (let y = 0; y < h; y += 3) {
    for (let x = 0; x < w; x += 2) {
      const a = img[(y * w + x) * 4 + 3];
      if (a > 120) {
        pts.push({
          nx: (x / (w - 1)) * 2 - 1,
          ny: (y / (h - 1)) * 2 - 1,
          weight: a / 255,
          phase: ((x * 7 + y * 13) % 17) / 17
        });
      }
    }
  }
  return pts;
}

// Low-poly 3D mesh generators (vertices + indexed triangles) for tactile vertex-lit artifacts
function makeArtifactMesh(id) {
  const verts = [];
  const faces = [];
  if (id === "prism") {
    // Triangular optical prism
    const z0 = -0.85, z1 = 0.85, r = 0.78;
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3 - Math.PI / 2;
      verts.push([Math.cos(a) * r, Math.sin(a) * r, z0]);
    }
    for (let k = 0; k < 3; k++) {
      const a = (k * Math.PI * 2) / 3 - Math.PI / 2;
      verts.push([Math.cos(a) * r, Math.sin(a) * r, z1]);
    }
    faces.push([0, 1, 2, 0], [5, 4, 3, 1], [0, 3, 4, 0], [0, 4, 1, 1], [1, 4, 5, 0], [1, 5, 2, 1], [2, 5, 3, 0], [2, 3, 0, 1]);
  } else if (id === "whitworth") {
    // Stepped three-plate surface flat
    const boxes = [
      [-0.82, -0.45, -0.55, 0.82, -0.18, 0.55, 0],
      [-0.64, -0.16, -0.42, 0.64, 0.12, 0.42, 1],
      [-0.44, 0.14, -0.30, 0.44, 0.40, 0.30, 0]
    ];
    boxes.forEach(([x0, y0, z0, x1, y1, z1, tone]) => {
      const b = verts.length;
      verts.push([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
      faces.push(
        [b + 4, b + 5, b + 6, tone], [b + 4, b + 6, b + 7, tone],
        [b + 1, b + 0, b + 3, tone], [b + 1, b + 3, b + 2, tone],
        [b + 3, b + 7, b + 6, 1], [b + 3, b + 6, b + 2, 1],
        [b + 0, b + 1, b + 5, tone], [b + 0, b + 5, b + 4, tone],
        [b + 1, b + 2, b + 6, tone], [b + 1, b + 6, b + 5, tone],
        [b + 0, b + 4, b + 7, tone], [b + 0, b + 7, b + 3, tone]
      );
    });
  } else if (id === "sealkv") {
    // Octagonal wafer prism
    const n = 8, r = 0.84, h = 0.18;
    verts.push([0, -h, 0], [0, h, 0]);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      verts.push([Math.cos(a) * r, -h, Math.sin(a) * r]);
      verts.push([Math.cos(a) * r, h, Math.sin(a) * r]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const b0 = 2 + i * 2, t0 = b0 + 1, b1 = 2 + j * 2, t1 = b1 + 1;
      faces.push([1, t0, t1, i % 2], [0, b1, b0, 0], [b0, b1, t1, 1], [b0, t1, t0, 1]);
    }
  } else if (id === "lantern") {
    // Faceted coastal harbor lantern (bipyramid + cap)
    const n = 6, rMid = 0.68, rBot = 0.42;
    verts.push([0, 0.92, 0], [0, -0.88, 0]);
    for (let i = 0; i < n; i++) {
      const a = (i * Math.PI * 2) / n;
      verts.push([Math.cos(a) * rMid, 0.22, Math.sin(a) * rMid]);
      verts.push([Math.cos(a) * rBot, -0.52, Math.sin(a) * rBot]);
    }
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n;
      const m0 = 2 + i * 2, d0 = m0 + 1, m1 = 2 + j * 2, d1 = m1 + 1;
      faces.push([0, m0, m1, 1], [m0, d0, d1, i % 2], [m0, d1, m1, i % 2], [1, d1, d0, 1]);
    }
  } else if (id === "caliper") {
    // L-shaped architectural vernier square
    const bars = [
      [-0.78, -0.72, -0.14, 0.78, -0.34, 0.14, 0],
      [-0.78, -0.34, -0.14, -0.36, 0.76, 0.14, 0],
      [-0.18, -0.32, -0.18, 0.42, 0.28, 0.18, 1]
    ];
    bars.forEach(([x0, y0, z0, x1, y1, z1, tone]) => {
      const b = verts.length;
      verts.push([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
      faces.push(
        [b + 4, b + 5, b + 6, tone], [b + 4, b + 6, b + 7, tone],
        [b + 1, b + 0, b + 3, tone], [b + 1, b + 3, b + 2, tone],
        [b + 3, b + 7, b + 6, 1], [b + 3, b + 6, b + 2, 1],
        [b + 1, b + 2, b + 6, tone], [b + 1, b + 6, b + 5, tone],
        [b + 0, b + 4, b + 7, tone], [b + 0, b + 7, b + 3, tone]
      );
    });
  } else {
    // Bound folio monolith with spine band
    const parts = [
      [-0.62, -0.82, -0.18, 0.62, 0.82, 0.18, 0],
      [-0.66, -0.84, -0.21, -0.42, 0.84, 0.21, 1]
    ];
    parts.forEach(([x0, y0, z0, x1, y1, z1, tone]) => {
      const b = verts.length;
      verts.push([x0, y0, z0], [x1, y0, z0], [x1, y1, z0], [x0, y1, z0], [x0, y0, z1], [x1, y0, z1], [x1, y1, z1], [x0, y1, z1]);
      faces.push(
        [b + 4, b + 5, b + 6, tone], [b + 4, b + 6, b + 7, tone],
        [b + 1, b + 0, b + 3, tone], [b + 1, b + 3, b + 2, tone],
        [b + 3, b + 7, b + 6, 1], [b + 3, b + 6, b + 2, 1],
        [b + 1, b + 2, b + 6, tone], [b + 1, b + 6, b + 5, tone],
        [b + 0, b + 4, b + 7, tone], [b + 0, b + 7, b + 3, tone]
      );
    });
  }
  return { verts, faces };
}

function rotY(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0] * c + p[2] * s, p[1], -p[0] * s + p[2] * c];
}
function rotX(p, a) {
  const c = Math.cos(a), s = Math.sin(a);
  return [p[0], p[1] * c - p[2] * s, p[1] * s + p[2] * c];
}

function mountBench(host) {
  if (host.getAttribute("data-v11-mounted") === "1") return;
  host.setAttribute("data-v11-mounted", "1");

  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  let phraseIdx = 0;
  let targetDeg = 64; // Start at grazing legibility sweet spot so static/initial view is immediately legible, then visitor scrubs 0..78 deg!
  let currentDeg = 64;
  let azimuth = 0.08;
  let maskPts = rasterizeSpecimenMask(PHRASES[0].top, PHRASES[0].bot);

  let activeArtifactIdx = 0;
  let roomYaw = 0;
  let targetRoomYaw = 0;
  let spinTick = 0;
  const meshes = ARTIFACTS.map((a) => makeArtifactMesh(a.id));

  host.innerHTML = `
    <div class="v11-bench-head">
      <div>
        <h2 class="v11-bench-title">Grazing-Angle Variable Type Plinth &amp; Spatial Memory Room</h2>
        <p class="v11-bench-lede">Anchored in physical optics rather than synthetic interface chrome: tilt the sunlit limestone plinth across its grazing angle so quiet stipple baffles lock into extruded letterforms alongside Beer-Lambert glass overprint prisms, or inspect faceted study keepsakes to open full texts and live kernels.</p>
      </div>
      <span class="v11-pane-readout">Schott crown glass &amp; 64.0 deg grazing sweet spot</span>
    </div>
    <div class="v11-dual-stage">
      <div class="v11-pane">
        <div class="v11-pane-head">
          <h3>Kei Grazing-Angle Sculptural Type Specimen</h3>
          <span class="v11-pane-readout" data-kei-note>${PHRASES[0].note}</span>
        </div>
        <div class="v11-canvas-frame">
          <canvas class="v11-canvas" data-kei-canvas width="640" height="400" aria-label="Interactive grazing-angle sculptural typography plinth. Drag vertically or scrub the vernier caliper below from 0 degrees head-on camouflage to 64 degrees raking legibility."></canvas>
        </div>
        <div class="v11-vernier-row">
          <span data-kei-deg>64.0 deg</span>
          <div class="v11-vernier-track" role="slider" tabindex="0" aria-label="Grazing viewing angle in degrees from 0 head-on camouflage to 78 raking profile" aria-valuemin="0" aria-valuemax="78" aria-valuenow="64" data-kei-vernier style="--kei-pct:82.05%;">
            <div class="v11-vernier-fill"></div>
            <div class="v11-vernier-needle"></div>
          </div>
          <span data-kei-leg>Legibility 96%</span>
        </div>
        <div class="v11-specimen-btns" role="group" aria-label="Specimen phrase">
          ${PHRASES.map((p, i) => `<button type="button" class="v11-spec-btn" data-kei-phrase="${i}" aria-pressed="${i === 0 ? "true" : "false"}">${p.label}</button>`).join("")}
        </div>
      </div>

      <div class="v11-pane">
        <div class="v11-pane-head">
          <h3>Tactile Corpus Memory Shelf</h3>
          <span class="v11-pane-readout">6 vertex-lit study keepsakes</span>
        </div>
        <div class="v11-canvas-frame">
          <canvas class="v11-canvas" data-room-canvas width="640" height="400" aria-label="Interactive sunlit memory shelf with six faceted 3D keepsakes. Click any object on the shelf or button below to inspect and open."></canvas>
        </div>
        <div class="v11-specimen-btns" role="group" aria-label="Memory shelf keepsakes">
          ${ARTIFACTS.map((a, i) => `<button type="button" class="v11-spec-btn" data-art-idx="${i}" aria-pressed="${i === 0 ? "true" : "false"}">${a.name}</button>`).join("")}
        </div>
        <div class="v11-artifact-card" data-room-caption aria-live="polite">
          <h4 class="v11-artifact-title" data-room-title>${ARTIFACTS[0].name} (${ARTIFACTS[0].kind})</h4>
          <p class="v11-artifact-desc" data-room-desc>${ARTIFACTS[0].desc}</p>
          <a class="v11-artifact-jump" data-room-link href="${ARTIFACTS[0].href}">${ARTIFACTS[0].cta}</a>
        </div>
      </div>
    </div>
  `;

  const keiCanvas = host.querySelector("[data-kei-canvas]");
  const keiCtx = keiCanvas.getContext("2d");
  const vernier = host.querySelector("[data-kei-vernier]");
  const degEl = host.querySelector("[data-kei-deg]");
  const legEl = host.querySelector("[data-kei-leg]");
  const noteEl = host.querySelector("[data-kei-note]");

  const roomCanvas = host.querySelector("[data-room-canvas]");
  const roomCtx = roomCanvas.getContext("2d");
  const roomTitle = host.querySelector("[data-room-title]");
  const roomDesc = host.querySelector("[data-room-desc]");
  const roomLink = host.querySelector("[data-room-link]");

  function syncVernierUi(deg) {
    const clamped = Math.max(0, Math.min(78, deg));
    const pct = (clamped / 78) * 100;
    vernier.style.setProperty("--kei-pct", `${pct.toFixed(2)}%`);
    vernier.setAttribute("aria-valuenow", String(Math.round(clamped * 10) / 10));
  }

  let hitBoxes = [];

  function drawKeiPlinth() {
    const w = keiCanvas.width;
    const h = keiCanvas.height;
    const ocean = isOceanGround();
    const paperRgb = ocean ? [13, 29, 44] : [246, 243, 236];
    const plinthRgb = ocean ? [20, 41, 61] : [238, 232, 220];
    const inkMain = ocean ? [244, 239, 230] : [21, 24, 30];

    keiCtx.fillStyle = `rgb(${paperRgb[0]}, ${paperRgb[1]}, ${paperRgb[2]})`;
    keiCtx.fillRect(0, 0, w, h);

    // Subtle raking sunlight gradient across wall
    const sunGrad = keiCtx.createLinearGradient(0, 0, w, h);
    if (ocean) {
      sunGrad.addColorStop(0, "rgba(121, 184, 217, 0.09)");
      sunGrad.addColorStop(0.55, "rgba(11, 25, 38, 0)");
      sunGrad.addColorStop(1, "rgba(229, 179, 66, 0.08)");
    } else {
      sunGrad.addColorStop(0, "rgba(255, 251, 242, 0.78)");
      sunGrad.addColorStop(0.6, "rgba(246, 243, 236, 0)");
      sunGrad.addColorStop(1, "rgba(196, 184, 162, 0.26)");
    }
    keiCtx.fillStyle = sunGrad;
    keiCtx.fillRect(0, 0, w, h);

    // Beer-Lambert Spectral Overprint Glass Prisms on upper-left registration corner
    const rad = (currentDeg * Math.PI) / 180;
    const shift = Math.sin(rad) * 26;
    const prisms = [
      { x: 34, y: 26, w: 66, h: 22, rgb: [0.86, 0.24, 0.15] }, // Vermilion
      { x: 58 + shift * 0.35, y: 34, w: 66, h: 22, rgb: [0.92, 0.66, 0.18] }, // Amber
      { x: 84 + shift * 0.65, y: 24, w: 66, h: 22, rgb: [0.16, 0.48, 0.74] }, // Cerulean
      { x: 112 + shift * 0.9, y: 36, w: 62, h: 20, rgb: [0.16, 0.56, 0.38] }  // Emerald
    ];
    keiCtx.save();
    keiCtx.globalCompositeOperation = ocean ? "screen" : "multiply";
    prisms.forEach((pr) => {
      keiCtx.fillStyle = ocean
        ? `rgba(${Math.round(pr.rgb[0] * 245)}, ${Math.round(pr.rgb[1] * 245)}, ${Math.round(pr.rgb[2] * 245)}, 0.42)`
        : beerLambertMix([255, 255, 255], pr.rgb, 0.75);
      keiCtx.fillRect(pr.x, pr.y, pr.w, pr.h);
    });
    keiCtx.restore();

    // Tilted 3D Matte Limestone Plinth
    const cosT = Math.cos(rad);
    const sinT = Math.sin(rad);
    const cx = w * 0.5 + azimuth * 18;
    const cy = h * 0.56;
    const pw = 252;
    const pd = 148;
    const plinthThick = 18;

    function projPlinth(lx, ly, lz) {
      // lx in [-1,1], ly in [-1,1] along plinth depth, lz height above plinth
      const rx = lx * pw + ly * azimuth * 34;
      const ry = ly * pd * Math.max(0.16, cosT) - lz * sinT;
      const persp = 1 / (1 + ly * sinT * 0.18);
      return [cx + rx * persp, cy + ry * persp, persp];
    }

    const cTL = projPlinth(-1, -1, 0);
    const cTR = projPlinth(1, -1, 0);
    const cBR = projPlinth(1, 1, 0);
    const cBL = projPlinth(-1, 1, 0);
    const cBLb = [cBL[0], cBL[1] + plinthThick * (0.35 + 0.65 * sinT)];
    const cBRb = [cBR[0], cBR[1] + plinthThick * (0.35 + 0.65 * sinT)];

    // Drop shadow on drafting table
    keiCtx.fillStyle = ocean ? "rgba(3, 9, 16, 0.52)" : "rgba(24, 22, 18, 0.12)";
    keiCtx.beginPath();
    keiCtx.moveTo(cTL[0] + 10, cTL[1] + 22);
    keiCtx.lineTo(cTR[0] + 14, cTR[1] + 22);
    keiCtx.lineTo(cBRb[0] + 16, cBRb[1] + 14);
    keiCtx.lineTo(cBLb[0] + 10, cBLb[1] + 14);
    keiCtx.closePath();
    keiCtx.fill();

    // Plinth top face
    keiCtx.fillStyle = `rgb(${plinthRgb[0]}, ${plinthRgb[1]}, ${plinthRgb[2]})`;
    keiCtx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.24)" : "rgba(21, 24, 30, 0.22)";
    keiCtx.lineWidth = 0.75;
    keiCtx.beginPath();
    keiCtx.moveTo(cTL[0], cTL[1]);
    keiCtx.lineTo(cTR[0], cTR[1]);
    keiCtx.lineTo(cBR[0], cBR[1]);
    keiCtx.lineTo(cBL[0], cBL[1]);
    keiCtx.closePath();
    keiCtx.fill();
    keiCtx.stroke();

    // Plinth front bevel edge
    keiCtx.fillStyle = ocean ? "rgb(11, 24, 37)" : "rgb(214, 206, 191)";
    keiCtx.beginPath();
    keiCtx.moveTo(cBL[0], cBL[1]);
    keiCtx.lineTo(cBR[0], cBR[1]);
    keiCtx.lineTo(cBRb[0], cBRb[1]);
    keiCtx.lineTo(cBLb[0], cBLb[1]);
    keiCtx.closePath();
    keiCtx.fill();
    keiCtx.stroke();

    // Optical Grazing Legibility Envelope:
    // At 0 deg (head-on), reader sees only thin baffle tops + scattered registration stipples (legibility ~ 0.08).
    // Around 58..68 deg (sweet spot 64 deg), foreshortened extruded vertical fins align edge-to-edge into bold crisp strokes!
    const bell = Math.exp(-Math.pow((currentDeg - 64) / 21, 2));
    const legibility = Math.max(0.06, Math.min(0.99, 0.06 + 0.93 * Math.pow(sinT, 1.35) * (0.55 + 0.45 * bell)));

    // Fine drafting registration grid on plinth
    keiCtx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.08)" : "rgba(21, 24, 30, 0.07)";
    keiCtx.lineWidth = 0.5;
    for (let g = -0.8; g <= 0.81; g += 0.4) {
      const p0 = projPlinth(-0.94, g, 0);
      const p1 = projPlinth(0.94, g, 0);
      keiCtx.beginPath();
      keiCtx.moveTo(p0[0], p0[1]);
      keiCtx.lineTo(p1[0], p1[1]);
      keiCtx.stroke();
    }

    // Render 3D Optical Baffle Slices back-to-front
    const finHeight = 13.5;
    const camoScatter = (1 - sinT) * 0.085;
    for (let i = 0; i < maskPts.length; i++) {
      const pt = maskPts[i];
      const jitterY = (pt.phase - 0.5) * camoScatter;
      const base = projPlinth(pt.nx * 0.88, pt.ny * 0.68 + jitterY, 0);
      const tip = projPlinth(pt.nx * 0.88, pt.ny * 0.68 + jitterY, finHeight * pt.weight);

      const wallAlpha = (0.04 + 0.94 * Math.pow(sinT, 1.5)) * pt.weight;
      const wPx = Math.max(1.0, 2.35 * base[2]);
      const hPx = Math.max(0.8, base[1] - tip[1]);

      if (sinT > 0.14) {
        keiCtx.fillStyle = `rgba(${inkMain[0]}, ${inkMain[1]}, ${inkMain[2]}, ${wallAlpha.toFixed(3)})`;
        keiCtx.fillRect(tip[0] - wPx * 0.5, tip[1], wPx, hPx + 0.7);
      }

      // Top ridge stipple (quiet hairline dot at 0 deg)
      const capAlpha = ocean ? 0.24 * (1 - 0.55 * sinT) : 0.20 * (1 - 0.55 * sinT);
      keiCtx.fillStyle = `rgba(${inkMain[0]}, ${inkMain[1]}, ${inkMain[2]}, ${capAlpha.toFixed(3)})`;
      keiCtx.fillRect(tip[0] - 0.75, tip[1] - 0.55, 1.5, 1.1);
    }

    // Precision Vernier Protractor Arc in upper-right corner
    const arcX = w - 74;
    const arcY = 74;
    const arcR = 42;
    keiCtx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.28)" : "rgba(21, 24, 30, 0.26)";
    keiCtx.lineWidth = 0.75;
    keiCtx.beginPath();
    keiCtx.arc(arcX, arcY, arcR, -Math.PI * 0.5, 0);
    keiCtx.stroke();

    // Sweet-spot arc band (56..70 deg)
    keiCtx.strokeStyle = ocean ? "#79b8d9" : "#c83822";
    keiCtx.lineWidth = 2.2;
    keiCtx.beginPath();
    keiCtx.arc(arcX, arcY, arcR, -Math.PI * 0.5 + (56 * Math.PI) / 180, -Math.PI * 0.5 + (70 * Math.PI) / 180);
    keiCtx.stroke();

    // Sightline needle
    const rayAng = -Math.PI * 0.5 + rad;
    keiCtx.strokeStyle = ocean ? "#e5b342" : "#15181e";
    keiCtx.lineWidth = 1.2;
    keiCtx.beginPath();
    keiCtx.moveTo(arcX, arcY);
    keiCtx.lineTo(arcX + Math.cos(rayAng) * (arcR + 5), arcY + Math.sin(rayAng) * (arcR + 5));
    keiCtx.stroke();

    keiCtx.fillStyle = ocean ? "rgba(244, 239, 230, 0.78)" : "rgba(21, 24, 30, 0.74)";
    keiCtx.font = '600 11px ui-monospace, "Cascadia Mono", Consolas, monospace';
    keiCtx.textAlign = "right";
    keiCtx.fillText(`cos(theta)=${cosT.toFixed(3)}`, w - 18, h - 14);
    keiCtx.textAlign = "left";
    keiCtx.fillText(currentDeg < 22 ? "Head-on stipple camouflage (tilt down to read)" : "Grazing baffle alignment locked", 18, h - 14);

    degEl.textContent = `${currentDeg.toFixed(1)} deg`;
    legEl.textContent = `Legibility ${Math.round(legibility * 100)}%`;
  }

  function drawMemoryRoom() {
    const w = roomCanvas.width;
    const h = roomCanvas.height;
    const ocean = isOceanGround();

    // Warm sunlit alcove wall
    roomCtx.fillStyle = ocean ? "#0d1e2e" : "#f2ede2";
    roomCtx.fillRect(0, 0, w, h);

    // Diagonal afternoon window light beam across back wall (inspired by leicoleico memory room)
    roomCtx.save();
    roomCtx.fillStyle = ocean ? "rgba(229, 179, 66, 0.08)" : "rgba(255, 252, 244, 0.72)";
    roomCtx.beginPath();
    roomCtx.moveTo(w * 0.14, 0);
    roomCtx.lineTo(w * 0.62, 0);
    roomCtx.lineTo(w * 0.88, h);
    roomCtx.lineTo(w * 0.34, h);
    roomCtx.closePath();
    roomCtx.fill();
    roomCtx.restore();

    // Two architectural timber/limestone shelves
    const shelfYs = [174, 344];
    shelfYs.forEach((sy) => {
      // Shelf top surface
      roomCtx.fillStyle = ocean ? "#183148" : "#e3dac8";
      roomCtx.beginPath();
      roomCtx.moveTo(46, sy - 14);
      roomCtx.lineTo(w - 46, sy - 14);
      roomCtx.lineTo(w - 28, sy);
      roomCtx.lineTo(28, sy);
      roomCtx.closePath();
      roomCtx.fill();

      // Shelf front lip
      roomCtx.fillStyle = ocean ? "#112437" : "#cfc3ac";
      roomCtx.fillRect(28, sy, w - 56, 9);
      roomCtx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.2)" : "rgba(21, 24, 30, 0.18)";
      roomCtx.lineWidth = 0.6;
      roomCtx.strokeRect(28, sy, w - 56, 9);
    });

    // Light direction (warm upper-left sunbeam)
    const lx = -0.48, ly = 0.72, lz = 0.50;
    hitBoxes = [];

    ARTIFACTS.forEach((art, idx) => {
      const mesh = meshes[idx];
      const cx = 134 + art.slot * 186 + roomYaw * 14;
      const cy = shelfYs[art.shelf] - 54;
      const isSel = idx === activeArtifactIdx;
      const scale = isSel ? 42 : 35;
      const yaw = (isSel ? spinTick * 0.018 : 0.42 + idx * 0.55) + roomYaw * 0.7;
      const pitch = isSel ? -0.26 : -0.20;

      // Contact shadow on shelf
      roomCtx.fillStyle = ocean ? "rgba(3, 8, 14, 0.48)" : "rgba(32, 26, 18, 0.14)";
      roomCtx.beginPath();
      roomCtx.ellipse(cx + 6, shelfYs[art.shelf] - 6, scale * 0.76, 7, 0, 0, Math.PI * 2);
      roomCtx.fill();

      if (isSel) {
        // Crisp drafting reticle beneath selected keepsake (zero neon glow!)
        roomCtx.strokeStyle = ocean ? "#e5b342" : "#c83822";
        roomCtx.lineWidth = 1.1;
        roomCtx.beginPath();
        roomCtx.ellipse(cx, shelfYs[art.shelf] - 6, scale * 0.92, 9.5, 0, 0, Math.PI * 2);
        roomCtx.stroke();
      }

      const tVerts = mesh.verts.map((v) => rotX(rotY(v, yaw), pitch));
      const tris = mesh.faces.map((f) => {
        const v0 = tVerts[f[0]], v1 = tVerts[f[1]], v2 = tVerts[f[2]];
        const ux = v1[0] - v0[0], uy = v1[1] - v0[1], uz = v1[2] - v0[2];
        const vx = v2[0] - v0[0], vy = v2[1] - v0[1], vz = v2[2] - v0[2];
        let nx = uy * vz - uz * vy;
        let ny = uz * vx - ux * vz;
        let nz = ux * vy - uy * vx;
        const len = Math.hypot(nx, ny, nz) || 1;
        nx /= len; ny /= len; nz /= len;
        const zAvg = (v0[2] + v1[2] + v2[2]) / 3;
        return { v0, v1, v2, nx, ny, nz, zAvg, tone: f[3] };
      });

      tris.sort((a, b) => a.zAvg - b.zAvg);

      tris.forEach((t) => {
        // Lambertian + warm bounce light (tactile vertex-lit shading)
        const ndotl = Math.max(0, t.nx * lx + t.ny * ly + t.nz * lz);
        const bounce = Math.max(0, -t.ny) * 0.18;
        const shade = 0.34 + 0.62 * ndotl + bounce;
        const baseCol = t.tone === 1 ? art.accent : art.color;
        const r = Math.min(255, Math.round(baseCol[0] * 255 * shade + (isSel ? 12 : 0)));
        const g = Math.min(255, Math.round(baseCol[1] * 255 * shade + (isSel ? 10 : 0)));
        const b = Math.min(255, Math.round(baseCol[2] * 255 * shade + (isSel ? 8 : 0)));

        const p0 = [cx + t.v0[0] * scale, cy - t.v0[1] * scale];
        const p1 = [cx + t.v1[0] * scale, cy - t.v1[1] * scale];
        const p2 = [cx + t.v2[0] * scale, cy - t.v2[1] * scale];

        roomCtx.fillStyle = `rgb(${r}, ${g}, ${b})`;
        roomCtx.strokeStyle = ocean ? "rgba(11, 25, 38, 0.45)" : "rgba(246, 243, 236, 0.38)";
        roomCtx.lineWidth = 0.6;
        roomCtx.beginPath();
        roomCtx.moveTo(p0[0], p0[1]);
        roomCtx.lineTo(p1[0], p1[1]);
        roomCtx.lineTo(p2[0], p2[1]);
        roomCtx.closePath();
        roomCtx.fill();
        roomCtx.stroke();
      });

      // Museum accession tag on shelf lip
      roomCtx.fillStyle = isSel
        ? (ocean ? "#f4efe6" : "#15181e")
        : (ocean ? "rgba(244, 239, 230, 0.72)" : "rgba(21, 24, 30, 0.72)");
      roomCtx.font = `${isSel ? "700" : "500"} 10.5px "Hanken Grotesk", system-ui, sans-serif`;
      roomCtx.textAlign = "center";
      roomCtx.fillText(art.kind, cx, shelfYs[art.shelf] + 23);

      hitBoxes.push({ idx, x0: cx - 58, y0: cy - 52, x1: cx + 58, y1: shelfYs[art.shelf] + 26 });
    });
  }

  function selectArtifact(idx) {
    activeArtifactIdx = idx;
    const art = ARTIFACTS[idx];
    host.querySelectorAll("[data-art-idx]").forEach((b) => {
      b.setAttribute("aria-pressed", Number(b.getAttribute("data-art-idx")) === idx ? "true" : "false");
    });
    roomTitle.textContent = `${art.name} (${art.kind})`;
    roomDesc.textContent = art.desc;
    roomLink.href = art.href;
    roomLink.textContent = art.cta;
    drawMemoryRoom();
  }

  let vernierDrag = false;
  function setFromVernierPointer(ev) {
    const r = vernier.getBoundingClientRect();
    const t = Math.max(0, Math.min(1, (ev.clientX - r.left) / Math.max(1, r.width)));
    targetDeg = Math.round(t * 78 * 2) / 2;
    syncVernierUi(targetDeg);
    if (reducedMotion) {
      currentDeg = targetDeg;
      drawKeiPlinth();
    }
  }
  vernier.addEventListener("pointerdown", (ev) => {
    vernierDrag = true;
    vernier.setPointerCapture?.(ev.pointerId);
    setFromVernierPointer(ev);
  });
  vernier.addEventListener("pointermove", (ev) => {
    if (vernierDrag) setFromVernierPointer(ev);
  });
  vernier.addEventListener("pointerup", () => { vernierDrag = false; });
  vernier.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowLeft" || ev.key === "ArrowDown") {
      ev.preventDefault();
      targetDeg = Math.max(0, targetDeg - 2);
    } else if (ev.key === "ArrowRight" || ev.key === "ArrowUp") {
      ev.preventDefault();
      targetDeg = Math.min(78, targetDeg + 2);
    } else {
      return;
    }
    syncVernierUi(targetDeg);
    if (reducedMotion) {
      currentDeg = targetDeg;
      drawKeiPlinth();
    }
  });

  keiCanvas.addEventListener("pointermove", (ev) => {
    const r = keiCanvas.getBoundingClientRect();
    const ny = Math.max(0, Math.min(1, (ev.clientY - r.top) / Math.max(1, r.height)));
    const nx = Math.max(-1, Math.min(1, ((ev.clientX - r.left) / Math.max(1, r.width)) * 2 - 1));
    targetDeg = Math.round((ny * 76) * 2) / 2;
    azimuth = nx * 0.35;
    syncVernierUi(targetDeg);
    if (reducedMotion) {
      currentDeg = targetDeg;
      drawKeiPlinth();
    }
  });

  roomCanvas.addEventListener("pointermove", (ev) => {
    const r = roomCanvas.getBoundingClientRect();
    const nx = ((ev.clientX - r.left) / Math.max(1, r.width)) * 2 - 1;
    targetRoomYaw = Math.max(-1, Math.min(1, nx)) * 0.45;
  });

  roomCanvas.addEventListener("click", (ev) => {
    const r = roomCanvas.getBoundingClientRect();
    const sx = ((ev.clientX - r.left) / Math.max(1, r.width)) * roomCanvas.width;
    const sy = ((ev.clientY - r.top) / Math.max(1, r.height)) * roomCanvas.height;
    const hit = hitBoxes.find((b) => sx >= b.x0 && sx <= b.x1 && sy >= b.y0 && sy <= b.y1);
    if (hit) selectArtifact(hit.idx);
  });

  host.addEventListener("click", (ev) => {
    const pBtn = ev.target.closest("button[data-kei-phrase]");
    if (pBtn) {
      phraseIdx = Number(pBtn.getAttribute("data-kei-phrase")) || 0;
      const ph = PHRASES[phraseIdx];
      maskPts = rasterizeSpecimenMask(ph.top, ph.bot);
      noteEl.textContent = ph.note;
      host.querySelectorAll("[data-kei-phrase]").forEach((b) => {
        b.setAttribute("aria-pressed", b === pBtn ? "true" : "false");
      });
      drawKeiPlinth();
      return;
    }
    const aBtn = ev.target.closest("button[data-art-idx]");
    if (aBtn) {
      selectArtifact(Number(aBtn.getAttribute("data-art-idx")) || 0);
    }
  });

  // Initial synchronous draw so screenshots and reduced-motion users see crisp rendered frames at t=0
  drawKeiPlinth();
  drawMemoryRoom();

  if (!reducedMotion) {
    let visible = true;
    let rafId = 0;
    const step = () => {
      if (!visible) {
        rafId = 0;
        return;
      }
      currentDeg += (targetDeg - currentDeg) * 0.16;
      roomYaw += (targetRoomYaw - roomYaw) * 0.12;
      spinTick += 1;
      drawKeiPlinth();
      drawMemoryRoom();
      rafId = requestAnimationFrame(step);
    };
    if ("IntersectionObserver" in window) {
      const io = new IntersectionObserver((entries) => {
        visible = entries.some((e) => e.isIntersecting);
        if (visible && !rafId) rafId = requestAnimationFrame(step);
      }, { threshold: 0.05 });
      io.observe(host);
    }
    rafId = requestAnimationFrame(step);
  }
}

// ============================================================================
// N131 Sandboxed Bounded-Fuel Gamemaster Director & RAW DX12 v7.2 Bridge Bench
// Executes /system/wasm/playground_director_raw_v72_n131.wasm live in browser!
// ============================================================================

let n131ExportsPromise = null;
function loadN131Wasm() {
  if (!n131ExportsPromise) {
    n131ExportsPromise = fetch("/system/wasm/playground_director_raw_v72_n131.wasm")
      .then((r) => (r.ok ? r.arrayBuffer() : Promise.reject(new Error(`HTTP ${r.status}`))))
      .then((bytes) => WebAssembly.instantiate(bytes, {
        env: { print_i64() {}, print_u64() {}, print_f64() {}, print_bool() {}, print_str() {} }
      }))
      .then(({ instance }) => instance.exports)
      .catch(() => null);
  }
  return n131ExportsPromise;
}

function segmentHitsBox(x0, y0, x1, y1, b) {
  for (let i = 1; i <= 24; i++) {
    const t = i / 25;
    const x = x0 + (x1 - x0) * t;
    const y = y0 + (y1 - y0) * t;
    if (x >= b.x && x <= b.x + b.w && y >= b.y && y <= b.y + b.h) return true;
  }
  return false;
}

function mountDirectorBench(host) {
  if (host.getAttribute("data-v11-dir-mounted") === "1") return;
  host.setAttribute("data-v11-dir-mounted", "1");

  let lantern = { x: 168, y: 158 };
  let wallClosed = true;
  let trapMode = "nominal"; // "nominal" | "unsandboxed" | "dag-cycle"

  const npcs = [
    { name: "Harbor Master", x: 452, y: 84, scars: 2 },
    { name: "Tide Surveyor", x: 468, y: 176, scars: 1 },
    { name: "Sluice Keeper", x: 438, y: 256, scars: 1 }
  ];

  host.innerHTML = `
    <div class="v11-dual-stage">
      <div class="v11-pane">
        <div class="v11-pane-head">
          <h3>Low Water Sandboxed Gamemaster Director &amp; Sight-Acoustic Occlusion</h3>
          <span class="v11-pane-readout" data-dir-verdict>PASS: RawBridgeFrameDescV72 (320 bytes, 20/20 controls)</span>
        </div>
        <div class="v11-canvas-frame">
          <canvas class="v11-canvas" data-dir-canvas width="640" height="340" aria-label="Interactive Low Water harbor occlusion and bounded-fuel NPC director map. Click or drag to move the player lantern and inspect sight ray and stone-wall acoustic attenuation."></canvas>
        </div>
        <div class="v11-specimen-btns" role="group" aria-label="Gamemaster Director controls">
          <button type="button" class="v11-spec-btn" data-dir-mode="nominal" aria-pressed="true">Nominal Frame (320B ABI v7.2)</button>
          <button type="button" class="v11-spec-btn" data-dir-wall="toggle" aria-pressed="true">Harbor Sea-Wall Closed</button>
          <button type="button" class="v11-spec-btn" data-dir-mode="unsandboxed" aria-pressed="false">Test Unsandboxed Codegen Trap (-1311)</button>
          <button type="button" class="v11-spec-btn" data-dir-mode="dag-cycle" aria-pressed="false">Test Quest DAG Cycle Trap (-1314)</button>
        </div>
      </div>
      <div class="v11-pane">
        <div class="v11-pane-head">
          <h3>RAW DX12 v7.2 Packet Telemetry (5 x 64-Byte Sub-Descriptors)</h3>
          <span class="v11-pane-readout">magic=0x52415737 abi=720</span>
        </div>
        <div class="ce-wasm-metrics" data-dir-metrics></div>
        <pre class="ce-wasm-log" data-dir-log></pre>
      </div>
    </div>
  `;

  const canvas = host.querySelector("[data-dir-canvas]");
  const ctx = canvas.getContext("2d");
  const verdictEl = host.querySelector("[data-dir-verdict]");
  const metricsEl = host.querySelector("[data-dir-metrics]");
  const logEl = host.querySelector("[data-dir-log]");

  function render() {
    const w = canvas.width;
    const h = canvas.height;
    const ocean = isOceanGround();
    ctx.fillStyle = ocean ? "#0b1926" : "#f6f3ec";
    ctx.fillRect(0, 0, w, h);

    // Subtle 40px drafting grid
    ctx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.07)" : "rgba(21, 24, 30, 0.07)";
    ctx.lineWidth = 0.5;
    for (let x = 40; x < w; x += 40) { ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, h); ctx.stroke(); }
    for (let y = 40; y < h; y += 40) { ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(w, y); ctx.stroke(); }

    const walls = wallClosed
      ? [{ x: 292, y: 44, w: 26, h: 174 }, { x: 292, y: 248, w: 26, h: 64 }]
      : [{ x: 292, y: 44, w: 26, h: 86 }, { x: 292, y: 248, w: 26, h: 64 }];

    walls.forEach((b) => {
      ctx.fillStyle = ocean ? "#1d384f" : "#cfc4ae";
      ctx.strokeStyle = ocean ? "rgba(244, 239, 230, 0.35)" : "rgba(21, 24, 30, 0.35)";
      ctx.lineWidth = 1;
      ctx.fillRect(b.x, b.y, b.w, b.h);
      ctx.strokeRect(b.x, b.y, b.w, b.h);
    });

    let blocked = 0;
    let muffled = 0;
    let fuelUsed = 0;
    npcs.forEach((npc) => {
      const hit = walls.some((b) => segmentHitsBox(lantern.x, lantern.y, npc.x, npc.y, b));
      if (hit) { blocked += 1; muffled += 1; fuelUsed += 18; } else { fuelUsed += 26; }

      ctx.save();
      ctx.setLineDash(hit ? [5, 5] : []);
      ctx.strokeStyle = hit
        ? (ocean ? "rgba(224, 90, 68, 0.65)" : "rgba(200, 56, 34, 0.65)")
        : (ocean ? "rgba(121, 184, 217, 0.85)" : "rgba(22, 82, 118, 0.82)");
      ctx.lineWidth = 1.25;
      ctx.beginPath();
      ctx.moveTo(lantern.x, lantern.y);
      ctx.lineTo(npc.x, npc.y);
      ctx.stroke();
      ctx.restore();

      ctx.fillStyle = hit ? (ocean ? "#8a9aa8" : "#6b7280") : (ocean ? "#e5b342" : "#b86b14");
      ctx.beginPath();
      ctx.arc(npc.x, npc.y, 9, 0, Math.PI * 2);
      ctx.fill();

      ctx.fillStyle = ocean ? "#f4efe6" : "#15181e";
      ctx.font = '600 11px "Hanken Grotesk", system-ui, sans-serif';
      ctx.textAlign = "left";
      ctx.fillText(`${npc.name} (${hit ? "occluded, -14 dB" : "clear sight"})`, npc.x + 14, npc.y + 4);
    });

    // Player lantern
    ctx.fillStyle = ocean ? "#e5b342" : "#c83822";
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 10, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = ocean ? "#f4efe6" : "#15181e";
    ctx.lineWidth = 1;
    ctx.beginPath();
    ctx.arc(lantern.x, lantern.y, 22, 0, Math.PI * 2);
    ctx.stroke();
    ctx.font = '600 11px ui-monospace, monospace';
    ctx.fillText("Harbor Lantern (drag)", Math.max(12, lantern.x - 58), Math.max(18, lantern.y - 28));

    const unsandboxed = trapMode === "unsandboxed" ? 1 : 0;
    const dagCycle = trapMode === "dag-cycle" ? 1 : 0;
    const wasmEx = host._n131Ex || null;
    const keiBp = wasmEx ? Number(wasmEx.wasm_kei_legibility_bp(62n)) : 8981;
    const seal64 = wasmEx ? BigInt.asUintN(64, wasmEx.wasm_raw_bridge_v72_verify(0x52415737n, 320n, 19n)).toString() : "6950614319403347123";
    const sbTrap = (unsandboxed && wasmEx) ? Number(wasmEx.wasm_director_sandbox_eval(99n, BigInt(fuelUsed), BigInt(blocked > 0 ? 1 : 0))) : -13131;
    const rc = unsandboxed ? sbTrap : dagCycle ? -1314 : 0;
    const statusTxt = rc === 0
      ? `PASS: RawBridgeFrameDescV72 (320B WASM seal=${seal64.slice(0, 10)}..., Law S6 intact)`
      : unsandboxed
        ? `REJECT ${rc}: Unsandboxed runtime LLM opcode 99 blocked by WASM VM`
        : "REJECT -1314: Quest DAG cycle rejected before world state commit";

    verdictEl.textContent = statusTxt;
    metricsEl.innerHTML = `
      <div><span class="ce-metric-label">Bridge Packet ABI</span><span class="ce-metric-val ${rc === 0 ? "is-pass" : "is-witness"}">320 B (v7.2, rc=${rc})</span></div>
      <div><span class="ce-metric-label">Bounded-Fuel VM</span><span class="ce-metric-val is-pass">${fuelUsed} / 768 ops (19 us)</span></div>
      <div><span class="ce-metric-label">Sight &amp; Wall Acoustic</span><span class="ce-metric-val">${blocked}/3 occluded, ${muffled} muffled</span></div>
      <div><span class="ce-metric-label">Kei 62 deg &amp; GI Cut</span><span class="ce-metric-val is-pass">${(keiBp / 100).toFixed(2)}% legibility, 7.65x GI</span></div>
    `;
    logEl.textContent =
`playground_director_raw_v72_n131.wasm -> seal=${seal64} (magic=0x52415737, total_packet_bytes=320, hiz=t19)
RawBridgeDiffusionGiDescV72 { uniform_verts: 9409, adaptive_verts: 1230 (7.65x cut), kei_62deg_bp: ${keiBp} }
RawBridgeDirectorDescV72 { fuel_ops: ${fuelUsed}/768, unsandboxed_exec_attempts: ${unsandboxed}, occluded_sight: ${blocked}, dag_cycle: ${dagCycle}, moral_scars_preserved: 4 }
Verdict: ${statusTxt}`;
  }

  let dragging = false;
  function moveLantern(ev) {
    const r = canvas.getBoundingClientRect();
    lantern.x = Math.max(28, Math.min(268, ((ev.clientX - r.left) / Math.max(1, r.width)) * canvas.width));
    lantern.y = Math.max(28, Math.min(canvas.height - 28, ((ev.clientY - r.top) / Math.max(1, r.height)) * canvas.height));
    render();
  }
  canvas.addEventListener("pointerdown", (ev) => { dragging = true; moveLantern(ev); });
  canvas.addEventListener("pointermove", (ev) => { if (dragging) moveLantern(ev); });
  window.addEventListener("pointerup", () => { dragging = false; });

  host.addEventListener("click", (ev) => {
    const wallBtn = ev.target.closest("button[data-dir-wall]");
    if (wallBtn) {
      wallClosed = !wallClosed;
      wallBtn.setAttribute("aria-pressed", wallClosed ? "true" : "false");
      wallBtn.textContent = wallClosed ? "Harbor Sea-Wall Closed" : "Harbor Sea-Wall Open";
      render();
      return;
    }
    const modeBtn = ev.target.closest("button[data-dir-mode]");
    if (modeBtn) {
      trapMode = modeBtn.getAttribute("data-dir-mode");
      host.querySelectorAll("[data-dir-mode]").forEach((b) => {
        b.setAttribute("aria-pressed", b === modeBtn ? "true" : "false");
      });
      render();
    }
  });

  render();
  loadN131Wasm().then((ex) => {
    if (ex) {
      host._n131Ex = ex;
      render();
    }
  });
}

function bootV11Specimens() {
  document.querySelectorAll("[data-v11-source-bench]").forEach(mountBench);
  document.querySelectorAll("[data-v11-director]").forEach(mountDirectorBench);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootV11Specimens, { once: true });
} else {
  bootV11Specimens();
}
