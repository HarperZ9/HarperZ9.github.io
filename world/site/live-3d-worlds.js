/* live-3d-worlds.js: v5 Live Real-Time GPU (WebGL2) 3D Mesh, Dynamic Lighting,
   Zero-Clipping AgX Material Shader & Multi-Philosophy Estuary Transition Engine
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)

   Seven distinct visual & physical philosophies rendered live at 60fps in WebGL2:
     1. bryce-dichroic      : Surrealist Bryce-3D Horizon & Gimballed Dichroic Brass Astrolabe
     2. olivetti-instrument : 1960s Olivetti / Skylab Precision Instrument & Flint-Glass Noon Prism
     3. turner-cedar-storm  : Turner & Aivazovsky Emerald Storm Swell + PNW Old-Growth Cedar Canopy
     4. seattle-sodium-rain : Seattle 2100K Sodium-Vapor Night Rain, Shibata Spillway & Ando Light-Slit
     5. piranesi-oil-lantern: Disco Elysium Oil-Impasto Brushwork & Piranesi Harbor Lock With One Lantern
     6. chladni-rag-plate   : Engraved #f3efe6 Cotton-Rag Plate, Escher Symmetry & Live Chladni Sand
     7. wires-twilight-ma   : Wires and the Sacred: Catenary Overhead Grids, Twilight Sky & 60Hz Hum

   Four physically motivated live GPU transitions between philosophies:
     0. estuary-advection   : Divergence-free curl-noise fresh-meets-salt fluid advection & halocline rim
     1. prism-spectral-wipe : Flint-glass 7-band Cauchy spectral dispersion optical wipe
     2. rain-puddle-dissolve: Expanding capillary-gravity raindrop puddle Fresnel dissolve
     3. kubelka-munk-ink    : Anisotropic cotton-fiber capillary wicking & Kubelka-Munk pigment bleed */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");

export const THEMES = [
  {
    id: "bryce-dichroic",
    index: 0,
    shortLabel: "Astrolabe",
    title: "Bryce Horizon & Dichroic Astrolabe",
    caption: "Gimballed brass armillary rings, crown-glass Cauchy dispersion, and twilight monoliths over calm water.",
    scheme: "nocturne",
    pigment: "#e5a93c",
    shade: "#7c3a0d",
    defaultTransition: 0,
  },
  {
    id: "olivetti-instrument",
    index: 1,
    shortLabel: "Olivetti",
    title: "Olivetti & Skylab Noon Prism",
    caption: "Brushed anodized aluminum, vermilion and cobalt mechanical keycaps, brass vernier dial, and flint-glass noon dispersion.",
    scheme: "nocturne",
    pigment: "#f97316",
    shade: "#7c2d12",
    defaultTransition: 1,
  },
  {
    id: "turner-cedar-storm",
    index: 2,
    shortLabel: "Storm Cedar",
    title: "Turner Swell & PNW Cedar Canopy",
    caption: "Curl-free Gerstner emerald storm waves with subsurface crest glow, crepuscular shafts, and wind-damped cedar timber.",
    scheme: "nocturne",
    pigment: "#67e8dc",
    shade: "#0f5c5c",
    defaultTransition: 0,
  },
  {
    id: "seattle-sodium-rain",
    index: 3,
    shortLabel: "Sodium Rain",
    title: "Seattle 2100K Rain & Ando Slit",
    caption: "Wet basalt specular puddles, 3D rain streaks inside a 2100K sodium streetlamp cone, Shibata spillway, and Tadao Ando light-slit.",
    scheme: "nocturne",
    pigment: "#f5b95b",
    shade: "#8a3c0c",
    defaultTransition: 2,
  },
  {
    id: "piranesi-oil-lantern",
    index: 4,
    shortLabel: "Harbor Oil",
    title: "Piranesi Lock & Impasto Lantern",
    caption: "Directional oil-impasto Kuwahara brushwork over cyclopean harbor locks with one steady 1950K lantern in cold slate dark.",
    scheme: "nocturne",
    pigment: "#5eead4",
    shade: "#115e59",
    defaultTransition: 3,
  },
  {
    id: "chladni-rag-plate",
    index: 5,
    shortLabel: "Chladni Rag",
    title: "Cotton-Rag Intaglio & Chladni Sand",
    caption: "Warm #f3efe6 cotton-rag ground with copperplate burin cross-hatching, Escher polyhedra, and live Chladni standing-wave sand.",
    scheme: "rag-light",
    pigment: "#9a5b13",
    shade: "#4a2806",
    defaultTransition: 3,
  },
  {
    id: "wires-twilight-ma",
    index: 6,
    shortLabel: "Twilight Wires",
    title: "Wires and the Sacred (Catenary Dusk)",
    caption: "Sagging catenary overhead lines (y = a cosh(x/a)), porcelain insulators, 60Hz pole transformer, and Ando concrete framing dusk sky.",
    scheme: "nocturne",
    pigment: "#f29b4b",
    shade: "#6b2d38",
    defaultTransition: 1,
  },
];

export const TRANSITION_NAMES = [
  "estuary-advection",
  "prism-spectral-wipe",
  "rain-puddle-dissolve",
  "kubelka-munk-ink",
];

const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]));

/* ============================================================================
   1. DETERMINISTIC MATRIX & VECTOR MATH (COLUMN-MAJOR MAT4 / MAT3)
   ============================================================================ */

function mat4Identity() {
  const m = new Float32Array(16);
  m[0] = 1; m[5] = 1; m[10] = 1; m[15] = 1;
  return m;
}

function mat4Perspective(fovRad, aspect, near, far) {
  const f = 1.0 / Math.tan(fovRad * 0.5);
  const nf = 1.0 / (near - far);
  const m = new Float32Array(16);
  m[0] = f / Math.max(0.2, aspect);
  m[5] = f;
  m[10] = (far + near) * nf;
  m[11] = -1.0;
  m[14] = 2.0 * far * near * nf;
  return m;
}

function mat4LookAt(eye, target, up) {
  let zx = eye[0] - target[0], zy = eye[1] - target[1], zz = eye[2] - target[2];
  let zLen = Math.hypot(zx, zy, zz) || 1.0;
  zx /= zLen; zy /= zLen; zz /= zLen;

  let xx = up[1] * zz - up[2] * zy;
  let xy = up[2] * zx - up[0] * zz;
  let xz = up[0] * zy - up[1] * zx;
  let xLen = Math.hypot(xx, xy, xz) || 1.0;
  xx /= xLen; xy /= xLen; xz /= xLen;

  const yx = zy * xz - zz * xy;
  const yy = zz * xx - zx * xz;
  const yz = zx * xy - zy * xx;

  const m = new Float32Array(16);
  m[0] = xx; m[1] = yx; m[2] = zx; m[3] = 0;
  m[4] = xy; m[5] = yy; m[6] = zy; m[7] = 0;
  m[8] = xz; m[9] = yz; m[10] = zz; m[11] = 0;
  m[12] = -(xx * eye[0] + xy * eye[1] + xz * eye[2]);
  m[13] = -(yx * eye[0] + yy * eye[1] + yz * eye[2]);
  m[14] = -(zx * eye[0] + zy * eye[1] + zz * eye[2]);
  m[15] = 1;
  return m;
}

function mat4Mul(a, b) {
  const out = new Float32Array(16);
  for (let c = 0; c < 4; c++) {
    const b0 = b[c * 4], b1 = b[c * 4 + 1], b2 = b[c * 4 + 2], b3 = b[c * 4 + 3];
    out[c * 4]     = a[0] * b0 + a[4] * b1 + a[8]  * b2 + a[12] * b3;
    out[c * 4 + 1] = a[1] * b0 + a[5] * b1 + a[9]  * b2 + a[13] * b3;
    out[c * 4 + 2] = a[2] * b0 + a[6] * b1 + a[10] * b2 + a[14] * b3;
    out[c * 4 + 3] = a[3] * b0 + a[7] * b1 + a[11] * b2 + a[15] * b3;
  }
  return out;
}

function mat4ComposeTRS(tx, ty, tz, rx, ry, rz, sx, sy, sz) {
  const cx = Math.cos(rx), sxn = Math.sin(rx);
  const cy = Math.cos(ry), syn = Math.sin(ry);
  const cz = Math.cos(rz), szn = Math.sin(rz);

  const r00 = cy * cz, r01 = sxn * syn * cz - cx * szn, r02 = cx * syn * cz + sxn * szn;
  const r10 = cy * szn, r11 = sxn * syn * szn + cx * cz, r12 = cx * syn * szn - sxn * cz;
  const r20 = -syn,    r21 = sxn * cy,                   r22 = cx * cy;

  const m = new Float32Array(16);
  m[0] = r00 * sx; m[1] = r10 * sx; m[2] = r20 * sx; m[3] = 0;
  m[4] = r01 * sy; m[5] = r11 * sy; m[6] = r21 * sy; m[7] = 0;
  m[8] = r02 * sz; m[9] = r12 * sz; m[10] = r22 * sz; m[11] = 0;
  m[12] = tx;      m[13] = ty;      m[14] = tz;      m[15] = 1;
  return m;
}

function mat3NormalFromMat4(m) {
  const a00 = m[0], a01 = m[1], a02 = m[2];
  const a10 = m[4], a11 = m[5], a12 = m[6];
  const a20 = m[8], a21 = m[9], a22 = m[10];

  const b01 = a22 * a11 - a12 * a21;
  const b11 = -a22 * a10 + a12 * a20;
  const b21 = a21 * a10 - a11 * a20;
  let det = a00 * b01 + a01 * b11 + a02 * b21;
  if (Math.abs(det) < 1e-8) det = 1.0;
  const invDet = 1.0 / det;

  const out = new Float32Array(9);
  out[0] = b01 * invDet;
  out[1] = (-a22 * a01 + a02 * a21) * invDet;
  out[2] = (a12 * a01 - a02 * a11) * invDet;
  out[3] = b11 * invDet;
  out[4] = (a22 * a00 - a02 * a20) * invDet;
  out[5] = (-a12 * a00 + a02 * a10) * invDet;
  out[6] = b21 * invDet;
  out[7] = (-a21 * a00 + a01 * a20) * invDet;
  out[8] = (a11 * a00 - a01 * a10) * invDet;
  return out;
}

/* ============================================================================
   2. PROCEDURAL SUBDIVIDED, BEVELLED, WATERTIGHT 3D MESH GENERATORS
      Vertex stride = 12 floats: [px, py, pz, nx, ny, nz, u, v, matKind, metal, rough, tag]
   ============================================================================ */

function sgnPow(val, exp) {
  const s = val < 0 ? -1 : 1;
  return s * Math.pow(Math.abs(val), exp);
}

/** Closed 2-manifold bevelled superellipsoid block (zero razor 90-degree edges, smooth analytical normals) */
function createSuperellipsoidMesh(hx, hy, hz, e1, e2, segU, segV, mat) {
  const verts = new Float32Array((segU + 1) * (segV + 1) * 12);
  const indices = new Uint32Array(segU * segV * 6);
  let vp = 0;

  for (let iv = 0; iv <= segV; iv++) {
    const vFrac = iv / segV;
    // Clamp slightly inside poles so normal gradient never divides by zero
    const eta = -Math.PI * 0.4992 + vFrac * Math.PI * 0.9984;
    const cEta = Math.cos(eta), sEta = Math.sin(eta);

    for (let iu = 0; iu <= segU; iu++) {
      const uFrac = iu / segU;
      const omega = -Math.PI + uFrac * Math.PI * 2.0;
      const cOm = Math.cos(omega), sOm = Math.sin(omega);

      const px = hx * sgnPow(cEta, e1) * sgnPow(cOm, e2);
      const py = hy * sgnPow(sEta, e1);
      const pz = hz * sgnPow(cEta, e1) * sgnPow(sOm, e2);

      // Analytical dual superellipsoid normal
      let nx = sgnPow(cEta, 2.0 - e1) * sgnPow(cOm, 2.0 - e2) / Math.max(1e-4, hx);
      let ny = sgnPow(sEta, 2.0 - e1) / Math.max(1e-4, hy);
      let nz = sgnPow(cEta, 2.0 - e1) * sgnPow(sOm, 2.0 - e2) / Math.max(1e-4, hz);
      const nLen = Math.hypot(nx, ny, nz) || 1.0;
      nx /= nLen; ny /= nLen; nz /= nLen;

      verts[vp++] = px; verts[vp++] = py; verts[vp++] = pz;
      verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
      verts[vp++] = uFrac; verts[vp++] = vFrac;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }

  let ip = 0;
  const row = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices[ip++] = a; indices[ip++] = c; indices[ip++] = b;
      indices[ip++] = b; indices[ip++] = c; indices[ip++] = d;
    }
  }
  return { verts, indices, boundRadius: Math.hypot(hx, hy, hz), watertight: true };
}

/** Closed 2-manifold torus ring with analytical outward normals */
function createTorusMesh(majorR, tubeR, segU, segV, mat) {
  const verts = new Float32Array((segU + 1) * (segV + 1) * 12);
  const indices = new Uint32Array(segU * segV * 6);
  let vp = 0;

  for (let iv = 0; iv <= segV; iv++) {
    const vFrac = iv / segV;
    const phi = vFrac * Math.PI * 2.0;
    const cPhi = Math.cos(phi), sPhi = Math.sin(phi);

    for (let iu = 0; iu <= segU; iu++) {
      const uFrac = iu / segU;
      const theta = uFrac * Math.PI * 2.0;
      const cTh = Math.cos(theta), sTh = Math.sin(theta);

      const ringR = majorR + tubeR * cPhi;
      const px = ringR * cTh;
      const py = tubeR * sPhi;
      const pz = ringR * sTh;

      const nx = cPhi * cTh;
      const ny = sPhi;
      const nz = cPhi * sTh;

      verts[vp++] = px; verts[vp++] = py; verts[vp++] = pz;
      verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
      verts[vp++] = uFrac; verts[vp++] = vFrac;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }

  let ip = 0;
  const row = segU + 1;
  for (let iv = 0; iv < segV; iv++) {
    for (let iu = 0; iu < segU; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices[ip++] = a; indices[ip++] = b; indices[ip++] = c;
      indices[ip++] = b; indices[ip++] = d; indices[ip++] = c;
    }
  }
  return { verts, indices, boundRadius: majorR + tubeR, watertight: true };
}

/** Closed bevelled polygonal prism / cylinder / surface-of-revolution (e.g. sides=3 flint-glass prism, cedar tree, lantern) */
function createBevelledPrismOrLatheMesh(sides, radiusFn, height, segRadial, segY, bevelCap, mat) {
  const verts = new Float32Array((segRadial + 1) * (segY + 1) * 12);
  const indices = new Uint32Array(segRadial * segY * 6);
  let vp = 0;
  let maxR = 0.0;
  const halfH = height * 0.5;

  function polyRadius(theta) {
    if (sides >= 32) return 1.0;
    const sector = (Math.PI * 2.0) / sides;
    const localA = ((theta % sector) + sector) % sector - sector * 0.5;
    // Smooth cosine corner rounding on polygon cross-section so prism edges gleam without razor aliasing
    const rawPoly = Math.cos(Math.PI / sides) / Math.max(0.25, Math.cos(localA));
    return 0.86 * rawPoly + 0.14;
  }

  function samplePos(uFrac, vFrac) {
    const theta = uFrac * Math.PI * 2.0;
    // Closed poles at v=0 (bottom center) and v=1 (top center) with smooth bevelled cap shoulder
    let yNorm, capEnvelope;
    if (vFrac < 0.08) {
      const k = vFrac / 0.08;
      yNorm = -1.0 + 0.04 * (1.0 - Math.cos(k * Math.PI * 0.5));
      capEnvelope = Math.sin(k * Math.PI * 0.5);
    } else if (vFrac > 0.92) {
      const k = (1.0 - vFrac) / 0.08;
      yNorm = 1.0 - 0.04 * (1.0 - Math.cos(k * Math.PI * 0.5));
      capEnvelope = Math.sin(k * Math.PI * 0.5);
    } else {
      const mid = (vFrac - 0.08) / 0.84;
      yNorm = -0.96 + mid * 1.92;
      const edgeDist = Math.min(mid, 1.0 - mid);
      capEnvelope = edgeDist < bevelCap
        ? 0.92 + 0.08 * Math.sin((edgeDist / Math.max(1e-3, bevelCap)) * Math.PI * 0.5)
        : 1.0;
    }
    const baseR = radiusFn(vFrac, theta) * polyRadius(theta) * capEnvelope;
    const py = yNorm * halfH;
    const px = baseR * Math.cos(theta);
    const pz = baseR * Math.sin(theta);
    return [px, py, pz];
  }

  const epsU = 1.0 / (segRadial * 2.0);
  const epsV = 1.0 / (segY * 2.0);

  for (let iv = 0; iv <= segY; iv++) {
    const vFrac = iv / segY;
    for (let iu = 0; iu <= segRadial; iu++) {
      const uFrac = iu / segRadial;
      const p = samplePos(uFrac, vFrac);
      maxR = Math.max(maxR, Math.hypot(p[0], p[1], p[2]));

      let nx = 0, ny = 1, nz = 0;
      if (iv === 0) {
        nx = 0; ny = -1; nz = 0;
      } else if (iv === segY) {
        nx = 0; ny = 1; nz = 0;
      } else {
        const pu1 = samplePos(uFrac + epsU, vFrac);
        const pu0 = samplePos(uFrac - epsU, vFrac);
        const pv1 = samplePos(uFrac, Math.min(0.999, vFrac + epsV));
        const pv0 = samplePos(uFrac, Math.max(0.001, vFrac - epsV));
        const tx = pu1[0] - pu0[0], ty = pu1[1] - pu0[1], tz = pu1[2] - pu0[2];
        const bx = pv1[0] - pv0[0], by = pv1[1] - pv0[1], bz = pv1[2] - pv0[2];
        // Outward normal = cross(B, T)
        nx = by * tz - bz * ty;
        ny = bz * tx - bx * tz;
        nz = bx * ty - by * tx;
        const nLen = Math.hypot(nx, ny, nz) || 1.0;
        nx /= nLen; ny /= nLen; nz /= nLen;
      }

      verts[vp++] = p[0]; verts[vp++] = p[1]; verts[vp++] = p[2];
      verts[vp++] = nx;   verts[vp++] = ny;   verts[vp++] = nz;
      verts[vp++] = uFrac; verts[vp++] = vFrac;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }

  let ip = 0;
  const row = segRadial + 1;
  for (let iv = 0; iv < segY; iv++) {
    for (let iu = 0; iu < segRadial; iu++) {
      const a = iv * row + iu;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices[ip++] = a; indices[ip++] = b; indices[ip++] = c;
      indices[ip++] = b; indices[ip++] = d; indices[ip++] = c;
    }
  }
  return { verts, indices, boundRadius: maxR, watertight: true };
}

/** High-tessellation dynamic ground/ocean/Chladni plate mesh (displaced live in Vertex Shader) */
function createDynamicSheetMesh(width, depth, segX, segZ, mat) {
  const verts = new Float32Array((segX + 1) * (segZ + 1) * 12);
  const indices = new Uint32Array(segX * segZ * 6);
  let vp = 0;

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const pz = (vz - 0.5) * depth;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const px = (ux - 0.5) * width;
      verts[vp++] = px; verts[vp++] = 0.0; verts[vp++] = pz;
      verts[vp++] = 0.0; verts[vp++] = 1.0; verts[vp++] = 0.0;
      verts[vp++] = ux; verts[vp++] = vz;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }

  let ip = 0;
  const row = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * row + ix;
      const b = a + 1;
      const c = a + row;
      const d = c + 1;
      indices[ip++] = a; indices[ip++] = c; indices[ip++] = b;
      indices[ip++] = b; indices[ip++] = c; indices[ip++] = d;
    }
  }
  return { verts, indices, boundRadius: Math.hypot(width * 0.5, depth * 0.5), watertight: false };
}

/** 3D Catenary Cable Bundle: real y = a * (cosh(s / a) - 1) tubular cylinders between 3D anchor pairs */
function createCatenaryBundleMesh(cables, segAlong, segAround, mat) {
  const vertsPerCable = (segAlong + 1) * (segAround + 1);
  const idxPerCable = segAlong * segAround * 6;
  const verts = new Float32Array(cables.length * vertsPerCable * 12);
  const indices = new Uint32Array(cables.length * idxPerCable);
  let vp = 0, ip = 0, baseVert = 0, maxR = 0.0;

  for (let ci = 0; ci < cables.length; ci++) {
    const { p0, p1, sag, radius, swayPhase } = cables[ci];
    // True catenary sag profile: cosh((2*t - 1) * k) - cosh(k) normalized to -sag at midpoint
    const kCat = 1.35;
    const denomCat = Math.cosh(kCat) - 1.0;

    function centerAt(t) {
      const u = (t * 2.0 - 1.0) * kCat;
      const catDrop = sag * ((Math.cosh(u) - 1.0) / denomCat - 1.0);
      return [
        p0[0] + (p1[0] - p0[0]) * t,
        p0[1] + (p1[1] - p0[1]) * t + catDrop,
        p0[2] + (p1[2] - p0[2]) * t,
      ];
    }

    for (let ia = 0; ia <= segAlong; ia++) {
      const t = ia / segAlong;
      const c = centerAt(t);
      const cNext = centerAt(Math.min(1.0, t + 0.01));
      const cPrev = centerAt(Math.max(0.0, t - 0.01));
      let tx = cNext[0] - cPrev[0], ty = cNext[1] - cPrev[1], tz = cNext[2] - cPrev[2];
      const tLen = Math.hypot(tx, ty, tz) || 1.0;
      tx /= tLen; ty /= tLen; tz /= tLen;

      // Orthonormal frame around cable tangent
      let ux = -tz, uy = 0.0, uz = tx;
      let uLen = Math.hypot(ux, uy, uz);
      if (uLen < 1e-3) { ux = 1.0; uy = 0.0; uz = 0.0; uLen = 1.0; }
      ux /= uLen; uy /= uLen; uz /= uLen;
      const bx = ty * uz - tz * uy;
      const by = tz * ux - tx * uz;
      const bz = tx * uy - ty * ux;

      // Taper end caps to zero only at exact anchor tips
      const rLocal = (ia === 0 || ia === segAlong) ? radius * 0.25 : radius;

      for (let ir = 0; ir <= segAround; ir++) {
        const ang = (ir / segAround) * Math.PI * 2.0;
        const ca = Math.cos(ang), sa = Math.sin(ang);
        const nx = ux * ca + bx * sa;
        const ny = uy * ca + by * sa;
        const nz = uz * ca + bz * sa;
        const px = c[0] + nx * rLocal;
        const py = c[1] + ny * rLocal;
        const pz = c[2] + nz * rLocal;
        maxR = Math.max(maxR, Math.hypot(px, py, pz));

        verts[vp++] = px; verts[vp++] = py; verts[vp++] = pz;
        verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
        verts[vp++] = t;  verts[vp++] = ir / segAround;
        // Pack sway envelope sin(pi * t) + phase in tag for live wind sway in vertex shader
        verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2];
        verts[vp++] = Math.sin(t * Math.PI) * 0.85 + swayPhase * 0.01;
      }
    }

    const row = segAround + 1;
    for (let ia = 0; ia < segAlong; ia++) {
      for (let ir = 0; ir < segAround; ir++) {
        const a = baseVert + ia * row + ir;
        const b = a + 1;
        const c = a + row;
        const d = c + 1;
        indices[ip++] = a; indices[ip++] = b; indices[ip++] = c;
        indices[ip++] = b; indices[ip++] = d; indices[ip++] = c;
      }
    }
    baseVert += vertsPerCable;
  }
  return { verts, indices, boundRadius: maxR, watertight: true };
}

/** Deterministic 3D falling rain streak quads inside and around the 2100K sodium streetlamp cone */
function createRainFieldMesh(count) {
  const verts = new Float32Array(count * 4 * 12);
  const indices = new Uint32Array(count * 6);
  let vp = 0, ip = 0;

  for (let i = 0; i < count; i++) {
    // Deterministic Weyl / Halton-like quasi-random distribution (zero clumping, zero interpenetration)
    const fx = ((i * 0.75487766 + 0.13) % 1.0);
    const fy = ((i * 0.56984029 + 0.29) % 1.0);
    const fz = ((i * 0.38196601 + 0.47) % 1.0);
    const seedX = (fx - 0.46) * 8.4;
    const seedY = fy;
    const seedZ = -3.1 + fz * 6.2;
    const halfW = 0.0095;
    const halfH = 0.22 + (i % 5) * 0.035;

    const corners = [
      [-halfW, -halfH, 0.0, 0.0],
      [ halfW, -halfH, 1.0, 0.0],
      [-halfW,  halfH, 0.0, 1.0],
      [ halfW,  halfH, 1.0, 1.0],
    ];
    for (let c = 0; c < 4; c++) {
      verts[vp++] = seedX + corners[c][0];
      verts[vp++] = corners[c][1];
      verts[vp++] = seedZ;
      verts[vp++] = 0.0; verts[vp++] = 0.0; verts[vp++] = 1.0;
      verts[vp++] = corners[c][2]; verts[vp++] = corners[c][3];
      verts[vp++] = 4.5; verts[vp++] = 0.0; verts[vp++] = 0.08; verts[vp++] = seedY;
    }
    const base = i * 4;
    indices[ip++] = base;     indices[ip++] = base + 1; indices[ip++] = base + 2;
    indices[ip++] = base + 1; indices[ip++] = base + 3; indices[ip++] = base + 2;
  }
  return { verts, indices, boundRadius: 6.5, watertight: false };
}

/** Multi-tiered PNW Western Red Cedar tree: tapered trunk + 9 downward-sweeping lobed bough skirts (zero chess-pawn lathe look) */
function createConiferCedarMesh(height, maxRadius, mat) {
  const segR = 48, segY = 72;
  const verts = new Float32Array((segR + 1) * (segY + 1) * 12);
  const indices = new Uint32Array(segR * segY * 6);
  let vp = 0, maxR = 0;

  function sampleTree(uFrac, vFrac) {
    const theta = uFrac * Math.PI * 2.0;
    const py = (vFrac - 0.5) * height;
    if (vFrac < 0.03 || vFrac > 0.995) {
      const capR = vFrac < 0.03 ? 0.14 * (vFrac / 0.03) : 0.015 * ((1.0 - vFrac) / 0.005);
      return [capR * Math.cos(theta), py, capR * Math.sin(theta)];
    }
    let r = 0.12 * (1.0 - vFrac * 0.78);
    if (vFrac > 0.16) {
      const canopyV = (vFrac - 0.16) / 0.84;
      const tierCount = 9.0;
      const tierPhase = (canopyV * tierCount) % 1.0;
      // Sharp outer flare at bottom of each drooping cedar tier, tucked sharply at tier top
      const tierSkirt = Math.pow(1.0 - tierPhase, 0.58) * Math.pow(Math.min(1.0, tierPhase * 5.0), 0.7);
      const envelope = Math.pow(1.0 - canopyV, 0.72);
      const lobes = 0.76 + 0.24 * Math.cos(theta * 11.0 + Math.floor(canopyV * tierCount) * 1.9);
      const needle = 0.90 + 0.10 * Math.sin(theta * 27.0 + vFrac * 40.0);
      r = Math.max(r, maxRadius * envelope * tierSkirt * lobes * needle);
    }
    return [r * Math.cos(theta), py, r * Math.sin(theta)];
  }

  const eU = 1.0 / (segR * 2), eV = 1.0 / (segY * 2);
  for (let iv = 0; iv <= segY; iv++) {
    const vFrac = iv / segY;
    for (let iu = 0; iu <= segR; iu++) {
      const uFrac = iu / segR;
      const p = sampleTree(uFrac, vFrac);
      maxR = Math.max(maxR, Math.hypot(p[0], p[1], p[2]));
      const pu1 = sampleTree(uFrac + eU, vFrac), pu0 = sampleTree(uFrac - eU, vFrac);
      const pv1 = sampleTree(uFrac, Math.min(0.998, vFrac + eV)), pv0 = sampleTree(uFrac, Math.max(0.002, vFrac - eV));
      const tx = pu1[0] - pu0[0], ty = pu1[1] - pu0[1], tz = pu1[2] - pu0[2];
      const bx = pv1[0] - pv0[0], by = pv1[1] - pv0[1], bz = pv1[2] - pv0[2];
      let nx = by * tz - bz * ty, ny = bz * tx - bx * tz, nz = bx * ty - by * tx;
      const nl = Math.hypot(nx, ny, nz) || 1.0;
      nx /= nl; ny /= nl; nz /= nl;
      verts[vp++] = p[0]; verts[vp++] = p[1]; verts[vp++] = p[2];
      verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
      verts[vp++] = uFrac; verts[vp++] = vFrac;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }
  let ip = 0;
  const row = segR + 1;
  for (let iv = 0; iv < segY; iv++) {
    for (let iu = 0; iu < segR; iu++) {
      const a = iv * row + iu, b = a + 1, c = a + row, d = c + 1;
      indices[ip++] = a; indices[ip++] = b; indices[ip++] = c;
      indices[ip++] = b; indices[ip++] = d; indices[ip++] = c;
    }
  }
  return { verts, indices, boundRadius: maxR, watertight: true };
}

/** Jagged volcanic coastal basalt headland ridge (extends smoothly beneath water surface, zero floating boxes) */
function createBasaltRidgeMesh(width, depth, peakHeight, mat) {
  const segX = 48, segZ = 48;
  const verts = new Float32Array((segX + 1) * (segZ + 1) * 12);
  const indices = new Uint32Array(segX * segZ * 6);
  let vp = 0, maxR = 0;

  function ridgeY(nx, nz) {
    const r = Math.hypot(nx * 1.05, nz * 1.15);
    const dome = Math.max(0.0, 1.0 - r * r);
    const strata = 0.72 + 0.28 * Math.abs(Math.sin(nx * 5.2 + nz * 3.1)) + 0.16 * Math.cos(nx * 11.4 - nz * 8.7);
    const crag = 0.14 * Math.sin(nx * 17.0) * Math.cos(nz * 15.0);
    return -1.45 + (peakHeight + 1.45) * Math.pow(dome, 1.35) * strata + crag * dome;
  }

  for (let iz = 0; iz <= segZ; iz++) {
    const vz = iz / segZ;
    const nzCoord = (vz - 0.5) * 2.0;
    const pz = nzCoord * depth * 0.5;
    for (let ix = 0; ix <= segX; ix++) {
      const ux = ix / segX;
      const nxCoord = (ux - 0.5) * 2.0;
      const px = nxCoord * width * 0.5;
      const py = ridgeY(nxCoord, nzCoord);
      maxR = Math.max(maxR, Math.hypot(px, py, pz));

      const e = 0.04;
      const hx = (ridgeY(nxCoord + e, nzCoord) - ridgeY(nxCoord - e, nzCoord)) / (e * width);
      const hz = (ridgeY(nxCoord, nzCoord + e) - ridgeY(nxCoord, nzCoord - e)) / (e * depth);
      let nx = -hx, ny = 1.0, nz = -hz;
      const nl = Math.hypot(nx, ny, nz) || 1.0;
      nx /= nl; ny /= nl; nz /= nl;

      verts[vp++] = px; verts[vp++] = py; verts[vp++] = pz;
      verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
      verts[vp++] = ux; verts[vp++] = vz;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }
  let ip = 0;
  const row = segX + 1;
  for (let iz = 0; iz < segZ; iz++) {
    for (let ix = 0; ix < segX; ix++) {
      const a = iz * row + ix, b = a + 1, c = a + row, d = c + 1;
      indices[ip++] = a; indices[ip++] = c; indices[ip++] = b;
      indices[ip++] = b; indices[ip++] = c; indices[ip++] = d;
    }
  }
  return { verts, indices, boundRadius: maxR, watertight: false };
}

/** Tubular swept curve mesh using Bishop parallel-transport frames (zero twist/pinch on vertical bends) */
function createSweptTubeMesh(points, radiusFn, segAround, mat) {
  const segAlong = points.length - 1;
  const verts = new Float32Array((segAlong + 1) * (segAround + 1) * 12);
  const indices = new Uint32Array(segAlong * segAround * 6);
  let vp = 0, maxR = 0;

  let prevU = null;
  for (let ia = 0; ia <= segAlong; ia++) {
    const t = ia / segAlong;
    const c = points[ia];
    const cN = points[Math.min(segAlong, ia + 1)];
    const cP = points[Math.max(0, ia - 1)];
    let tx = cN[0] - cP[0], ty = cN[1] - cP[1], tz = cN[2] - cP[2];
    const tl = Math.hypot(tx, ty, tz) || 1.0;
    tx /= tl; ty /= tl; tz /= tl;

    let ux, uy, uz;
    if (!prevU) {
      // Seed initial frame orthogonal to initial tangent
      const ref = Math.abs(tz) < 0.9 ? [0, 0, 1] : [1, 0, 0];
      ux = ref[1] * tz - ref[2] * ty;
      uy = ref[2] * tx - ref[0] * tz;
      uz = ref[0] * ty - ref[1] * tx;
    } else {
      // Parallel-transport previous normal onto plane perpendicular to current tangent
      const d = prevU[0] * tx + prevU[1] * ty + prevU[2] * tz;
      ux = prevU[0] - d * tx;
      uy = prevU[1] - d * ty;
      uz = prevU[2] - d * tz;
    }
    const ul = Math.hypot(ux, uy, uz) || 1.0;
    ux /= ul; uy /= ul; uz /= ul;
    prevU = [ux, uy, uz];
    const bx = ty * uz - tz * uy, by = tz * ux - tx * uz, bz = tx * uy - ty * ux;
    const r = radiusFn(t);

    for (let ir = 0; ir <= segAround; ir++) {
      const ang = (ir / segAround) * Math.PI * 2.0;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const nx = ux * ca + bx * sa, ny = uy * ca + by * sa, nz = uz * ca + bz * sa;
      const px = c[0] + nx * r, py = c[1] + ny * r, pz = c[2] + nz * r;
      maxR = Math.max(maxR, Math.hypot(px, py, pz));
      verts[vp++] = px; verts[vp++] = py; verts[vp++] = pz;
      verts[vp++] = nx; verts[vp++] = ny; verts[vp++] = nz;
      verts[vp++] = t;  verts[vp++] = ir / segAround;
      verts[vp++] = mat[0]; verts[vp++] = mat[1]; verts[vp++] = mat[2]; verts[vp++] = mat[3];
    }
  }
  let ip = 0;
  const row = segAround + 1;
  for (let ia = 0; ia < segAlong; ia++) {
    for (let ir = 0; ir < segAround; ir++) {
      const a = ia * row + ir, b = a + 1, c = a + row, d = c + 1;
      indices[ip++] = a; indices[ip++] = b; indices[ip++] = c;
      indices[ip++] = b; indices[ip++] = d; indices[ip++] = c;
    }
  }
  return { verts, indices, boundRadius: maxR, watertight: true };
}

/* ============================================================================
   3. GLSL ES 3.00 SHADERS (HIGH-PRECISION, GUARDED DENOMINATORS, AGX TONEMAP)
   ============================================================================ */

const FULLSCREEN_VERT = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const SKY_FRAG = `#version 300 es
precision highp float;
precision highp int;

in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform int uTheme;
uniform vec2 uPointer;
uniform int uPackHdr;
out vec4 fragColor;

uint pcgHash(uvec2 v) {
  uint h = v.x * 1664525u + v.y * 1013904223u + 374761393u;
  h = ((h >> 13u) ^ h) * 1274126177u;
  return (h >> 16u) ^ h;
}

float valueNoise(vec2 p) {
  vec2 ip = floor(p);
  vec2 fp = fract(p);
  vec2 u = fp * fp * (3.0 - 2.0 * fp);
  ivec2 ii = ivec2(ip) + ivec2(4096, 4096);
  float a = float(pcgHash(uvec2(ii))) / 4294967295.0;
  float b = float(pcgHash(uvec2(ii + ivec2(1, 0)))) / 4294967295.0;
  float c = float(pcgHash(uvec2(ii + ivec2(0, 1)))) / 4294967295.0;
  float d = float(pcgHash(uvec2(ii + ivec2(1, 1)))) / 4294967295.0;
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
  float sum = 0.0;
  float amp = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    sum += amp * valueNoise(p);
    p = rot * p * 2.03 + vec2(11.3, 7.1);
    amp *= 0.5;
  }
  return sum;
}

vec4 finishHdr(vec3 hdr) {
  vec3 c = max(hdr, vec3(0.0));
  if (uPackHdr == 1) {
    return vec4(c / (vec3(1.0) + c), 1.0);
  }
  return vec4(c, 1.0);
}

// Hillaire (EGSR 2020) Rayleigh + Mie + Ozone atmospheric scattering helpers
const vec3 H_RAY_S = vec3(5.802, 13.558, 33.1) * 1e-3;
const float H_MIE_S = 3.996e-3;
const float H_MIE_A = 4.40e-3;
const vec3 H_OZO_A = vec3(0.650, 1.881, 0.085) * 1e-3;

float phaseRayleigh(float mu) {
  return 0.0596831 * (1.0 + mu * mu);
}

float phaseCornetteMie(float mu, float g) {
  float g2 = g * g;
  float k = 0.119366 * (1.0 - g2) / max(2.0 + g2, 1e-4);
  return k * (1.0 + mu * mu) / pow(max(1.0 + g2 - 2.0 * g * mu, 1e-4), 1.5);
}

vec3 hillaireSky(vec3 rd, vec3 sunDir, float turbidity, float exposure) {
  vec3 d = normalize(rd);
  vec3 s = normalize(sunDir);
  float elev = max(d.y, 0.012);
  float airMass = 1.0 / (elev + 0.15 * pow(max(elev * 57.2958 + 3.885, 0.2), -1.253));
  vec3 tauView = (H_RAY_S * 8.0 + vec3(H_MIE_S + H_MIE_A) * 1.2 * turbidity + H_OZO_A * 18.0) * min(airMass, 22.0);
  float sunElev = max(s.y, 0.015);
  float sunAirMass = 1.0 / (sunElev + 0.15 * pow(max(sunElev * 57.2958 + 3.885, 0.2), -1.253));
  vec3 tauSun = (H_RAY_S * 8.0 + vec3(H_MIE_S + H_MIE_A) * 1.2 * turbidity + H_OZO_A * 18.0) * min(sunAirMass, 24.0);
  vec3 sunTrans = exp(-tauSun);
  float mu = dot(d, s);
  vec3 rayScat = H_RAY_S * phaseRayleigh(mu) * 42.0;
  vec3 mieScat = vec3(H_MIE_S * turbidity) * phaseCornetteMie(mu, 0.78) * 18.0;
  vec3 inScatter = (rayScat + mieScat) * sunTrans * (vec3(1.0) - exp(-tauView));
  float disc = smoothstep(0.9978, 0.9994, mu);
  return (inScatter + sunTrans * disc * 3.2) * exposure;
}

void main() {
  float aspect = uRes.x / max(uRes.y, 1.0);
  vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);
  vec2 ptr = (uPointer - 0.5) * vec2(0.28, 0.18);
  vec3 col = vec3(0.02, 0.03, 0.05);
  vec3 viewRay = normalize(vec3(p.x * 0.78, (vUv.y - 0.36) * 0.82, -1.0));

  if (uTheme == 0) {
    // Theme 1: Surrealist Bryce-3D Twilight & Dichroic Horizon (Hillaire Rayleigh + Mie + Ozone)
    vec3 sunDir = normalize(vec3(0.22 + ptr.x * 0.4, 0.08 + ptr.y * 0.12, -1.0));
    col = hillaireSky(viewRay, sunDir, 2.6, 1.35);
    col += vec3(0.022, 0.018, 0.065) * smoothstep(0.35, 0.95, vUv.y);
    float strat = fbm(vec2(p.x * 2.4 + uTime * 0.032, p.y * 8.2));
    float cirrus = fbm(vec2(p.x * 6.5 - uTime * 0.02, p.y * 16.0));
    float cloudMask = smoothstep(0.46, 0.78, strat * 0.7 + cirrus * 0.3) * smoothstep(0.14, 0.45, vUv.y) * (1.0 - smoothstep(0.68, 0.95, vUv.y));
    col += vec3(0.75, 0.28, 0.22) * cloudMask * 0.65;
    float dSun = length(p - vec2(0.22 + ptr.x * 0.35, -0.02 + ptr.y * 0.15));
    float arcR = abs(dSun - 0.46);
    col += vec3(0.12, 0.38, 0.58) * exp(-arcR * 24.0) * 0.42;
  } else if (uTheme == 1) {
    // Theme 2: 1960s Olivetti / Skylab Hard Two-Color Graphic Noon Studio
    float diag = p.x * 0.62 + (vUv.y - 0.48) * 1.15 - ptr.x * 0.35;
    float hardEdge = smoothstep(-0.012, 0.012, diag);
    vec3 coolDraft = vec3(0.032, 0.062, 0.145);
    vec3 warmNoon = vec3(0.46, 0.41, 0.33);
    col = mix(coolDraft, warmNoon, hardEdge);
    vec2 gridUv = fract(p * 6.0);
    float gridLine = step(0.980, max(gridUv.x, gridUv.y));
    col += vec3(0.055, 0.075, 0.110) * gridLine * (1.0 - hardEdge * 0.45);
    float beamCoord = (p.x - 0.24) * 1.4 + (vUv.y - 0.42) * 0.85;
    col.r += 0.85 * exp(-abs(beamCoord - 0.045) * 20.0) * smoothstep(0.15, 0.75, vUv.y);
    col.g += 0.68 * exp(-abs(beamCoord) * 22.0) * smoothstep(0.15, 0.75, vUv.y);
    col.b += 0.96 * exp(-abs(beamCoord + 0.052) * 20.0) * smoothstep(0.15, 0.75, vUv.y);
  } else if (uTheme == 2) {
    // Theme 3: Turner & Aivazovsky Storm Sky + Layered Anvil Clouds + Angled Crepuscular Shafts
    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 sunDir = normalize(vec3(-0.14 + ptr.x * 0.42, 0.22 + ptr.y * 0.16, -1.0));
    vec3 baseAtmos = hillaireSky(viewRay, sunDir, 3.8, 0.85);
    float cloud = fbm(p * vec2(2.3, 3.8) + vec2(-uTime * 0.06, uTime * 0.015));
    float anvil = fbm(p * vec2(4.8, 6.2) - vec2(uTime * 0.09, 0.0));
    vec3 stormDark = vec3(0.015, 0.044, 0.058);
    vec3 emeraldMist = vec3(0.048, 0.165, 0.158);
    col = mix(emeraldMist, stormDark, smoothstep(0.16, 0.88, h + cloud * 0.24)) + baseAtmos * 0.45;
    vec2 rift = vec2(-0.12 + ptr.x * 0.42, 0.28 + ptr.y * 0.18);
    vec2 delta = p - rift;
    float distRift = length(delta);
    // Natural angled cloud-break sunbeams (never a geometric pinwheel star)
    float slantCoord = (p.x - rift.x) * 1.15 + (p.y - rift.y) * 0.48;
    float cloudShadow = fbm(vec2(slantCoord * 5.2, p.y * 1.1 - uTime * 0.05));
    float shaft = smoothstep(0.38, 0.78, cloudShadow) * exp(-distRift * 1.35) * smoothstep(-0.38, 0.32, rift.y - p.y + 0.35);
    float breakGlow = exp(-distRift * 4.2) * (0.65 + 0.35 * (1.0 - anvil));
    col += vec3(1.88, 1.14, 0.46) * (breakGlow * 0.85 + shaft * 0.56);
  } else if (uTheme == 3) {
    // Theme 4: Seattle 2100K Sodium-Vapor Night Rain & Tadao Ando Architectural Light-Slit
    float h = clamp(vUv.y, 0.0, 1.0);
    col = mix(vec3(0.018, 0.022, 0.036), vec3(0.008, 0.012, 0.024), h);
    float slitX = abs(p.x + 0.52 - ptr.x * 0.12);
    float slitMask = smoothstep(0.18, 0.22, vUv.y) * (1.0 - smoothstep(0.84, 0.88, vUv.y));
    col += vec3(1.68, 1.50, 1.24) * exp(-slitX * 64.0) * slitMask;
    col += vec3(0.24, 0.22, 0.20) * exp(-slitX * 10.0) * slitMask;
    vec2 lamp = vec2(0.38 + ptr.x * 0.18, 0.34);
    vec2 fromLamp = p - lamp;
    float coneSpread = abs(fromLamp.x) / max(0.08 - fromLamp.y * 0.68, 0.06);
    float inCone = exp(-coneSpread * coneSpread * 1.45) * smoothstep(0.38, -0.45, fromLamp.y);
    float rainMist = 0.78 + 0.22 * fbm(vec2(p.x * 8.0, p.y * 3.0 + uTime * 0.9));
    col += vec3(2.15, 0.84, 0.16) * inCone * rainMist * 0.68;
    col += vec3(2.60, 1.18, 0.28) * exp(-length(fromLamp) * 9.5);
  } else if (uTheme == 4) {
    // Theme 5: Piranesi Dark Harbor Vault & One Small Steady 1950K Warm Lantern
    float h = clamp(vUv.y, 0.0, 1.0);
    float fog = fbm(p * 2.8 + vec2(uTime * 0.025, 0.0));
    col = mix(vec3(0.014, 0.026, 0.042), vec3(0.006, 0.011, 0.020), h);
    col += vec3(0.015, 0.030, 0.044) * fog * (1.0 - h * 0.6);
    vec2 lantern = vec2(-0.14 + ptr.x * 0.22, 0.04 + ptr.y * 0.14);
    float dLantern = length(p - lantern);
    col += vec3(2.45, 1.16, 0.32) * exp(-dLantern * 8.5);
    col += vec3(0.52, 0.24, 0.08) * exp(-dLantern * 2.8) * (0.82 + 0.18 * fog);
  } else if (uTheme == 5) {
    // Theme 6: Warm #f3efe6 Engraved Cotton-Rag Drafting Ground (long cellulose fibers)
    float fiberLong = fbm(vec2(p.x * 6.0, p.y * 92.0)) * 0.032;
    float tooth = fbm(p * 34.0) * 0.026;
    float vig = 1.0 - 0.10 * dot(p, p);
    col = vec3(1.62, 1.46, 1.20) * vig + vec3(fiberLong + tooth);
  } else {
    // Theme 7: Wires and the Sacred (Hillaire Ozone Twilight + Apricot Horizon + Cirrus)
    float h = clamp(vUv.y, 0.0, 1.0);
    vec3 sunDir = normalize(vec3(-0.34 + ptr.x * 0.25, 0.035, -1.0));
    vec3 skyPhys = hillaireSky(viewRay, sunDir, 3.2, 1.22);
    vec3 zenith = vec3(0.014, 0.024, 0.088);
    vec3 apricot = vec3(1.75, 0.64, 0.20);
    col = skyPhys + mix(apricot * 0.45, zenith, smoothstep(0.10, 0.88, h));
    float cirrus = fbm(vec2(p.x * 3.1 + uTime * 0.022, p.y * 12.5));
    float cirrusBand = smoothstep(0.50, 0.82, cirrus) * smoothstep(0.14, 0.42, h) * (1.0 - smoothstep(0.52, 0.82, h));
    col += vec3(1.18, 0.42, 0.22) * cirrusBand * 0.58;
  }

  fragColor = finishHdr(col);
}
`;

const MESH_VERT = `#version 300 es
precision highp float;
precision highp int;

layout(location = 0) in vec3 aPos;
layout(location = 1) in vec3 aNorm;
layout(location = 2) in vec2 aUv;
layout(location = 3) in vec4 aMat;

uniform mat4 uVP;
uniform mat4 uModel;
uniform mat3 uNormalMat;
uniform float uTime;
uniform int uSheetMode;
uniform vec2 uPointer;

out vec3 vWorldPos;
out vec3 vNormal;
out vec2 vUv;
out vec4 vMat;
out float vCrest;

float chladniMode(vec2 q, float n, float m) {
  float pi = 3.1415927;
  return cos(n * pi * q.x) * cos(m * pi * q.y) - cos(m * pi * q.x) * cos(n * pi * q.y);
}

void main() {
  vec3 localPos = aPos;
  vec3 localNorm = aNorm;
  float crest = 0.0;

  if (uSheetMode == 1) {
    // Theme 1: Bryce-3D twilight sea — 4 directional JONSWAP swell cascades (omega^2 = g k)
    vec2 baseXZ = localPos.xz;
    vec3 disp = vec3(0.0);
    vec3 tangX = vec3(1.0, 0.0, 0.0);
    vec3 tangZ = vec3(0.0, 0.0, 1.0);
    vec2 d1[4];
    d1[0] = vec2(0.89, 0.456); d1[1] = vec2(0.62, -0.785);
    d1[2] = vec2(-0.55, 0.835); d1[3] = vec2(0.96, 0.28);
    float a1[4]; a1[0] = 0.036; a1[1] = 0.024; a1[2] = 0.016; a1[3] = 0.010;
    float k1[4]; k1[0] = 0.85;  k1[1] = 1.42;  k1[2] = 2.35;  k1[3] = 3.80;
    for (int i = 0; i < 4; i++) {
      float spd = sqrt(9.81 * k1[i]) * 0.26;
      float ph = dot(d1[i], baseXZ) * k1[i] - uTime * spd;
      float c = cos(ph), s = sin(ph);
      float st = a1[i] * k1[i] * 0.65;
      disp.x += d1[i].x * (st / k1[i]) * c;
      disp.z += d1[i].y * (st / k1[i]) * c;
      disp.y += a1[i] * s;
      tangX += vec3(-d1[i].x * d1[i].x * st * s, d1[i].x * a1[i] * k1[i] * c, -d1[i].x * d1[i].y * st * s);
      tangZ += vec3(-d1[i].x * d1[i].y * st * s, d1[i].y * a1[i] * k1[i] * c, -d1[i].y * d1[i].y * st * s);
    }
    localPos += disp;
    localNorm = normalize(cross(tangZ, tangX) + vec3(0.0, 1e-4, 0.0));
    crest = clamp((disp.y + 0.04) / 0.12, 0.0, 1.0);
  } else if (uSheetMode == 2) {
    // Theme 2: Milled anodized aluminum base deck with precision vernier channels
    float groove = smoothstep(0.92, 0.99, abs(sin(localPos.x * 6.2831853)));
    localPos.y -= groove * 0.012;
  } else if (uSheetMode == 3) {
    // Theme 3: Curl-free 8-wave JONSWAP / Tessendorf directional storm ocean + Jacobian foam cusps
    vec2 baseXZ = localPos.xz;
    vec3 disp = vec3(0.0);
    vec3 tangX = vec3(1.0, 0.0, 0.0);
    vec3 tangZ = vec3(0.0, 0.0, 1.0);

    vec2 dirs[8];
    dirs[0] = vec2(0.86, 0.51);   dirs[1] = vec2(0.42, 0.907);
    dirs[2] = vec2(-0.64, 0.768); dirs[3] = vec2(0.95, -0.312);
    dirs[4] = vec2(0.73, 0.683);  dirs[5] = vec2(-0.36, 0.933);
    dirs[6] = vec2(0.54, -0.842); dirs[7] = vec2(-0.88, -0.475);
    float amps[8];
    amps[0] = 0.21; amps[1] = 0.15; amps[2] = 0.105; amps[3] = 0.072;
    amps[4] = 0.048; amps[5] = 0.032; amps[6] = 0.022; amps[7] = 0.014;
    float freqs[8];
    freqs[0] = 0.78; freqs[1] = 1.18; freqs[2] = 1.72; freqs[3] = 2.45;
    freqs[4] = 3.38; freqs[5] = 4.65; freqs[6] = 6.20; freqs[7] = 8.40;
    float steep[8];
    steep[0] = 0.16; steep[1] = 0.14; steep[2] = 0.11; steep[3] = 0.09;
    steep[4] = 0.075; steep[5] = 0.06; steep[6] = 0.05; steep[7] = 0.04;

    for (int i = 0; i < 8; i++) {
      float k = freqs[i];
      float spd = sqrt(9.81 * k) * 0.45;
      float ph = dot(dirs[i], baseXZ) * k - uTime * spd + float(i) * 1.37;
      float c = cos(ph);
      float s = sin(ph);
      float qa = steep[i] / max(k, 0.1);
      disp.x += dirs[i].x * qa * c;
      disp.z += dirs[i].y * qa * c;
      disp.y += amps[i] * s;

      tangX += vec3(-dirs[i].x * dirs[i].x * steep[i] * s, dirs[i].x * amps[i] * k * c, -dirs[i].x * dirs[i].y * steep[i] * s);
      tangZ += vec3(-dirs[i].x * dirs[i].y * steep[i] * s, dirs[i].y * amps[i] * k * c, -dirs[i].y * dirs[i].y * steep[i] * s);
    }
    localPos += disp;
    localNorm = normalize(cross(tangZ, tangX) + vec3(0.0, 1e-4, 0.0));
    float jacobian = tangX.x * tangZ.z - tangX.z * tangZ.x;
    crest = clamp(max((disp.y + 0.16) / 0.56, 1.0 - jacobian * 1.05), 0.0, 1.0);
  } else if (uSheetMode == 4) {
    // Theme 4: Wet Seattle basalt/asphalt apron with live expanding concentric rain ripples
    vec2 q = localPos.xz;
    float basin = sin(q.x * 0.85) * cos(q.y * 0.92) * 0.022;
    float rippleSum = 0.0;
    vec2 gradR = vec2(0.0);
    for (int i = 0; i < 5; i++) {
      float fi = float(i);
      float cycle = fract(uTime * 0.52 + fi * 0.20);
      vec2 center = vec2(sin(fi * 2.39996) * 2.6, cos(fi * 1.73205) * 1.8 - 0.3);
      vec2 d = q - center;
      float r = length(d) + 1e-3;
      float env = exp(-r * 1.8) * (1.0 - cycle) * smoothstep(0.0, 0.08, cycle);
      float wave = sin(r * 18.0 - cycle * 24.0);
      rippleSum += wave * env * 0.011;
      gradR += (d / r) * cos(r * 18.0 - cycle * 24.0) * 18.0 * env * 0.011;
    }
    localPos.y += basin + rippleSum;
    localNorm = normalize(vec3(-gradR.x, 1.0, -gradR.y));
    crest = smoothstep(-0.025, 0.018, -basin);
  } else if (uSheetMode == 5) {
    // Theme 5: Dark Piranesi harbor lock low-tide water
    float swell = sin(localPos.x * 1.6 + localPos.z * 1.1 + uTime * 0.65) * 0.024
                + cos(localPos.z * 2.7 - uTime * 0.82) * 0.014;
    localPos.y += swell;
    float dx = cos(localPos.x * 1.6 + localPos.z * 1.1 + uTime * 0.65) * 0.038;
    float dz = -sin(localPos.z * 2.7 - uTime * 0.82) * 0.038;
    localNorm = normalize(vec3(-dx, 1.0, -dz));
  } else if (uSheetMode == 6) {
    // Theme 6: Subtle acoustic standing-wave membrane flexure (per-pixel Chladni sand computed crisply in MESH_FRAG)
    vec2 q = aUv * 2.0 - 1.0;
    float phase = uTime * 0.22 + (uPointer.x - 0.5) * 0.8;
    float seg = floor(phase);
    float f = smoothstep(0.15, 0.85, fract(phase));
    int idx0 = int(mod(seg, 4.0));
    int idx1 = int(mod(seg + 1.0, 4.0));
    vec2 nm0 = idx0 == 0 ? vec2(3.0, 5.0) : (idx0 == 1 ? vec2(4.0, 7.0) : (idx0 == 2 ? vec2(2.0, 9.0) : vec2(5.0, 8.0)));
    vec2 nm1 = idx1 == 0 ? vec2(3.0, 5.0) : (idx1 == 1 ? vec2(4.0, 7.0) : (idx1 == 2 ? vec2(2.0, 9.0) : vec2(5.0, 8.0)));
    float psi = mix(chladniMode(q, nm0.x, nm0.y), chladniMode(q, nm1.x, nm1.y), f);
    localPos.y += exp(-abs(psi) * 26.0) * 0.012;
    crest = clamp(abs(psi), 0.0, 1.0);
  } else if (uSheetMode == 7) {
    // Theme 4: Falling 3D rain streaks cycling smoothly from sky through lamp cone to ground
    float fall = fract(aMat.w - uTime * 1.45);
    float yCenter = -1.18 + fall * 5.2;
    localPos.y += yCenter;
    localPos.x -= (1.0 - fall) * 0.32;
    crest = smoothstep(0.02, 0.15, fall) * (1.0 - smoothstep(0.88, 0.99, fall));
  } else if (uSheetMode == 8) {
    // Theme 7: Pure smooth catenary wind sway (exact sin(pi * u) envelope, zero quantized discontinuities)
    float env = sin(clamp(aUv.x, 0.0, 1.0) * 3.1415927);
    float ph = fract(aMat.w * 100.0) * 6.2831853;
    float sway = sin(uTime * 1.05 + ph) * 0.032 * env;
    localPos.z += sway;
    localPos.y += cos(uTime * 0.85 + ph) * 0.010 * env;
  }

  vec4 world = uModel * vec4(localPos, 1.0);
  vWorldPos = world.xyz;
  vNormal = normalize(uNormalMat * localNorm + vec3(0.0, 1e-5, 0.0));
  vUv = aUv;
  vMat = aMat;
  vCrest = crest;
  gl_Position = uVP * world;
}
`;

const MESH_FRAG = `#version 300 es
precision highp float;
precision highp int;

in vec3 vWorldPos;
in vec3 vNormal;
in vec2 vUv;
in vec4 vMat;
in float vCrest;

uniform vec3 uCamPos;
uniform float uTime;
uniform int uTheme;
uniform vec2 uPointer;
uniform vec3 uBaseColor;
uniform vec3 uAccentColor;
uniform int uPackHdr;

out vec4 fragColor;

const float PI = 3.1415927;

float hash31(vec3 p) {
  vec3 q = fract(p * vec3(0.1031, 0.1030, 0.0973));
  q += dot(q, q.yxz + 33.33);
  return fract((q.x + q.y) * q.z);
}

float noise3(vec3 x) {
  vec3 i = floor(x);
  vec3 f = fract(x);
  f = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(mix(hash31(i + vec3(0,0,0)), hash31(i + vec3(1,0,0)), f.x),
        mix(hash31(i + vec3(0,1,0)), hash31(i + vec3(1,1,0)), f.x), f.y),
    mix(mix(hash31(i + vec3(0,0,1)), hash31(i + vec3(1,0,1)), f.x),
        mix(hash31(i + vec3(0,1,1)), hash31(i + vec3(1,1,1)), f.x), f.y),
    f.z
  );
}

float fbm3(vec3 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * noise3(p);
    p = p * 2.07 + vec3(7.1, 13.3, 5.9);
    a *= 0.5;
  }
  return s;
}

vec3 perturbNormal(vec3 N, vec3 pos, float scale, float strength) {
  float e = 0.015;
  float h0 = fbm3(pos * scale);
  float hx = fbm3((pos + vec3(e, 0.0, 0.0)) * scale);
  float hy = fbm3((pos + vec3(0.0, e, 0.0)) * scale);
  float hz = fbm3((pos + vec3(0.0, 0.0, e)) * scale);
  vec3 grad = vec3(hx - h0, hy - h0, hz - h0) / e;
  vec3 tangGrad = grad - N * dot(grad, N);
  return normalize(N - tangGrad * strength + vec3(0.0, 1e-5, 0.0));
}

float distGGX(float ndh, float rough) {
  float a = max(rough * rough, 0.002);
  float a2 = a * a;
  float denom = ndh * ndh * (a2 - 1.0) + 1.0;
  return a2 / max(PI * denom * denom, 1e-5);
}

float visSmithGGX(float ndv, float ndl, float rough) {
  float r = rough + 1.0;
  float k = (r * r) / 8.0;
  float gv = ndv / max(ndv * (1.0 - k) + k, 1e-4);
  float gl = ndl / max(ndl * (1.0 - k) + k, 1e-4);
  return gv * gl;
}

vec3 fresnelSchlick(float cosTheta, vec3 f0) {
  float m = clamp(1.0 - cosTheta, 0.0, 1.0);
  float m2 = m * m;
  return f0 + (vec3(1.0) - f0) * (m2 * m2 * m);
}

vec3 spectralIridescence(float phase) {
  return vec3(
    0.55 + 0.45 * cos(6.2831853 * (phase + 0.00)),
    0.55 + 0.45 * cos(6.2831853 * (phase + 0.33)),
    0.55 + 0.45 * cos(6.2831853 * (phase + 0.67))
  );
}

vec4 finishHdr(vec3 hdr, float alpha) {
  vec3 c = max(hdr, vec3(0.0));
  if (uPackHdr == 1) {
    return vec4(c / (vec3(1.0) + c), alpha);
  }
  return vec4(c, alpha);
}

void main() {
  // Special translucent additive-like shading for Theme 4 falling 3D rain streaks
  if (vMat.x > 4.4 && vMat.x < 4.6) {
    vec3 lampPos = vec3(2.05, 2.25, 0.35);
    vec3 toFrag = vWorldPos - lampPos;
    float dLamp = length(toFrag) + 0.15;
    vec3 coneDir = normalize(vec3(-0.22, -1.0, -0.12));
    float spot = max(dot(toFrag / dLamp, coneDir), 0.0);
    float coneAtten = pow(spot, 5.0) * (6.5 / (1.0 + dLamp * dLamp * 0.32));
    float streakCore = sin(vUv.x * PI) * sin(vUv.y * PI) * vCrest;
    vec3 rainHdr = (vec3(2.45, 1.02, 0.22) * coneAtten + vec3(0.08, 0.12, 0.20)) * streakCore;
    if (streakCore < 0.05) discard;
    fragColor = finishHdr(rainHdr, clamp(streakCore * 0.72, 0.0, 1.0));
    return;
  }

  vec3 N = normalize(vNormal + vec3(0.0, 1e-5, 0.0));
  vec3 V = normalize(uCamPos - vWorldPos + vec3(0.0, 0.0, 1e-4));

  float matKind = vMat.x;
  float metallic = clamp(vMat.y, 0.0, 1.0);
  float roughness = clamp(vMat.z, 0.04, 0.98);
  vec3 albedo = uBaseColor;

  // Multi-scale procedural PBR micro-normal & roughness perturbation per material & theme
  if (matKind > 2.8 && matKind < 3.2) {
    // Ocean water: multi-octave capillary micro-ripples so reflections shimmer naturally
    N = perturbNormal(N, vWorldPos + vec3(uTime * 0.28, 0.0, -uTime * 0.19), 2.85, 0.075);
  } else if (uTheme == 0 && matKind > 1.8 && matKind < 2.2) {
    // Astrolabe brass rings: subtle brushed sheen + fine hairline degree ticks strictly along the outer meridian
    float edgeBand = smoothstep(0.86, 0.96, abs(cos(vUv.y * 2.0 * PI)));
    float tick = smoothstep(0.92, 0.99, abs(sin(vUv.x * 180.0 * PI))) * edgeBand;
    N = perturbNormal(N, vWorldPos, 10.0, 0.016);
    roughness = clamp(roughness + tick * 0.22, 0.10, 0.58);
    albedo *= 1.0 - tick * 0.28;
  } else if (uTheme == 0 && matKind > 4.8 && matKind < 5.2) {
    // Bryce travertine / basalt monolith strata
    N = perturbNormal(N, vWorldPos * vec3(1.0, 2.8, 1.0), 3.4, 0.14);
    float strata = fbm3(vWorldPos * vec3(1.4, 5.2, 1.4));
    albedo *= 0.80 + 0.38 * strata;
  } else if (uTheme == 1 && matKind > 1.8 && matKind < 2.2) {
    // Olivetti brushed anodized aluminum & engraved brass vernier scale ticks + prism spectral caustic fan
    float grain = sin(vWorldPos.x * 165.0 + vWorldPos.z * 14.0) * 0.032;
    float vernier = smoothstep(0.92, 0.99, abs(sin(vUv.x * 90.0 * PI))) * smoothstep(0.82, 0.94, abs(cos(vUv.y * 2.0 * PI)));
    N = perturbNormal(N, vWorldPos * vec3(0.4, 3.0, 18.0), 4.0, 0.018);
    roughness = clamp(roughness + grain + vernier * 0.18, 0.08, 0.58);
    albedo *= (0.96 + grain * 0.5) * (1.0 - vernier * 0.24);
  } else if (uTheme == 2 && matKind < 0.2) {
    // PNW Western Red Cedar fibrous bark + layered boughs
    N = perturbNormal(N, vWorldPos * vec3(4.5, 1.4, 4.5), 4.8, 0.22);
    float bark = fbm3(vWorldPos * vec3(6.0, 1.8, 6.0));
    albedo *= 0.65 + 0.62 * bark;
  } else if ((uTheme == 2 || uTheme == 4) && matKind > 4.8 && matKind < 5.2) {
    // Coastal basalt ridge / Piranesi cyclopean ashlar stone masonry + damp tide-line darkening
    N = perturbNormal(N, vWorldPos, 3.8, 0.16);
    float ashlarX = smoothstep(0.03, 0.0, abs(fract(vWorldPos.x * 0.95) - 0.5));
    float ashlarY = smoothstep(0.03, 0.0, abs(fract(vWorldPos.y * 1.45) - 0.5));
    float mortar = max(ashlarX, ashlarY) * (uTheme == 4 ? 0.42 : 0.0);
    float wetBand = 1.0 - smoothstep(-0.85, 0.05, vWorldPos.y);
    albedo *= (0.84 + 0.32 * fbm3(vWorldPos * 2.5)) * (1.0 - mortar) * (1.0 - wetBand * 0.42);
    roughness = mix(roughness, 0.09, wetBand * 0.85);
  } else if (matKind > 3.8 && matKind < 4.2) {
    // Tadao Ando / Shibata board-formed architectural concrete formwork, tie-rod cones & rain sheen
    N = perturbNormal(N, vWorldPos * vec3(1.0, 2.2, 1.0), 5.2, 0.08);
    vec2 panel = fract(vWorldPos.xy * vec2(0.72, 0.95));
    float seam = smoothstep(0.018, 0.0, min(panel.x, panel.y));
    float tieDist = min(length(panel - vec2(0.22, 0.5)), length(panel - vec2(0.78, 0.5)));
    float tieHole = 1.0 - smoothstep(0.022, 0.038, tieDist);
    float rainStreak = 0.5 + 0.5 * sin(vWorldPos.x * 26.0 + fbm3(vWorldPos * 4.0) * 3.0);
    albedo *= (0.90 + 0.18 * fbm3(vWorldPos * 3.5)) * (1.0 - seam * 0.38 - tieHole * 0.58);
    roughness = mix(roughness, 0.12, rainStreak * 0.52);
  } else if (uTheme == 3 && matKind > 3.3 && matKind < 3.7) {
    // Wet Seattle basalt/asphalt aggregate + mirror-sharp Fresnel puddles
    N = perturbNormal(N, vWorldPos, 9.5, 0.09 * (1.0 - vCrest * 0.85));
    roughness = mix(0.44, 0.045, vCrest);
    albedo = mix(albedo * (0.85 + 0.3 * fbm3(vWorldPos * 8.0)), albedo * 0.40, vCrest);
  } else if (uTheme == 5 && matKind > 5.8 && matKind < 6.2) {
    // Theme 6: Crisp #f3efe6 cotton-rag plate with razor-sharp per-fragment Chladni standing-wave sand & drafting rules
    vec2 q = vUv * 2.0 - 1.0;
    float phase = uTime * 0.22 + (uPointer.x - 0.5) * 0.8;
    float seg = floor(phase);
    float f = smoothstep(0.15, 0.85, fract(phase));
    int idx0 = int(mod(seg, 4.0));
    int idx1 = int(mod(seg + 1.0, 4.0));
    vec2 nm0 = idx0 == 0 ? vec2(3.0, 5.0) : (idx0 == 1 ? vec2(4.0, 7.0) : (idx0 == 2 ? vec2(2.0, 9.0) : vec2(5.0, 8.0)));
    vec2 nm1 = idx1 == 0 ? vec2(3.0, 5.0) : (idx1 == 1 ? vec2(4.0, 7.0) : (idx1 == 2 ? vec2(2.0, 9.0) : vec2(5.0, 8.0)));
    float psi0 = cos(nm0.x * PI * q.x) * cos(nm0.y * PI * q.y) - cos(nm0.y * PI * q.x) * cos(nm0.x * PI * q.y);
    float psi1 = cos(nm1.x * PI * q.x) * cos(nm1.y * PI * q.y) - cos(nm1.y * PI * q.x) * cos(nm1.x * PI * q.y);
    float psi = mix(psi0, psi1, f);
    float nodalMask = smoothstep(0.085, 0.008, abs(psi));
    float sandGrain = noise3(vec3(vWorldPos.xz * 65.0, 1.7));
    float tooth = fbm3(vec3(vWorldPos.xz * 9.0, 0.5));
    // Fine engraved plate border & concentric calibration circle + soft rag vignette edge
    float edgeBox = max(abs(q.x), abs(q.y));
    float plateBorder = smoothstep(0.010, 0.002, abs(edgeBox - 0.88));
    float ringRule = smoothstep(0.007, 0.001, abs(length(q) - 0.62));
    float outerFade = smoothstep(0.92, 0.99, edgeBox);
    vec3 ragPaper = vec3(0.875, 0.822, 0.700) * (0.97 + 0.06 * tooth);
    vec3 ironGallSand = vec3(0.24, 0.14, 0.06) * (0.65 + 0.55 * sandGrain);
    vec3 ruleInk = vec3(0.18, 0.15, 0.12);
    albedo = mix(ragPaper, ironGallSand, nodalMask * (0.76 + 0.24 * sandGrain) * (1.0 - outerFade));
    albedo = mix(albedo, ruleInk, max(plateBorder, ringRule) * 0.52 * (1.0 - outerFade));
    roughness = mix(0.74, 0.90, nodalMask);
  } else if (uTheme == 6 && matKind > 6.8 && matKind < 7.2) {
    // Theme 7: Sub-pixel distance-stable catenary copper-clad cable rim sheen
    float fw = length(fwidth(vWorldPos));
    roughness = clamp(0.32 + fw * 3.5, 0.28, 0.62);
  } else if (uTheme == 6 && matKind < 0.2) {
    // Weathered creosote utility pole timber grain
    N = perturbNormal(N, vWorldPos * vec3(8.0, 1.2, 8.0), 4.5, 0.15);
    albedo *= 0.78 + 0.42 * fbm3(vWorldPos * vec3(6.0, 1.0, 6.0));
  }

  float ndv = max(dot(N, V), 0.002);

  // Dynamic pointer-coupled + orbiting multi-light rig tailored to each philosophy
  vec2 ptr = (uPointer - 0.5) * 2.0;
  vec3 L1 = normalize(vec3(0.55 + ptr.x * 0.45, 0.68 + ptr.y * 0.25, 0.48));
  vec3 C1 = vec3(2.15, 1.52, 0.92);
  vec3 L2 = normalize(vec3(-0.68, 0.35, -0.58));
  vec3 C2 = vec3(0.32, 0.56, 0.95);
  vec3 skyTop = vec3(0.14, 0.18, 0.30);
  vec3 skyBot = vec3(0.06, 0.05, 0.04);

  if (uTheme == 0) {
    L1 = normalize(vec3(0.42 + ptr.x * 0.4, 0.36 + sin(uTime * 0.25) * 0.08, -0.82));
    C1 = vec3(2.85, 1.48, 0.66);
    L2 = normalize(vec3(-0.62, 0.58, 0.52));
    C2 = vec3(0.48, 0.72, 1.28);
    skyTop = vec3(0.16, 0.14, 0.28);
    skyBot = vec3(0.28, 0.14, 0.08);
  } else if (uTheme == 1) {
    // Hard two-color graphic noon light + cobalt skylight fill
    L1 = normalize(vec3(0.66 + ptr.x * 0.3, 0.88, 0.42));
    C1 = vec3(2.75, 2.52, 2.18);
    L2 = normalize(vec3(-0.75, 0.42, 0.38));
    C2 = vec3(0.38, 0.66, 1.35);
    skyTop = vec3(0.24, 0.28, 0.36);
    skyBot = vec3(0.10, 0.11, 0.14);
  } else if (uTheme == 2) {
    // Storm rift key + emerald sea bounce
    L1 = normalize(vec3(-0.28 + ptr.x * 0.4, 0.52, -0.78));
    C1 = vec3(2.90, 1.95, 0.92);
    L2 = normalize(vec3(0.55, 0.28, 0.75));
    C2 = vec3(0.22, 0.68, 0.62);
    skyTop = vec3(0.10, 0.22, 0.24);
    skyBot = vec3(0.03, 0.12, 0.10);
  } else if (uTheme == 3) {
    // 2100K High-Pressure Sodium streetlamp point-spotlight + Tadao Ando slit fill
    vec3 lampWorld = vec3(2.05 + ptr.x * 0.35, 2.25, 0.35);
    vec3 toLamp = lampWorld - vWorldPos;
    float dLamp = length(toLamp) + 0.25;
    L1 = toLamp / dLamp;
    float spot = pow(max(dot(-L1, normalize(vec3(-0.22, -1.0, -0.15))), 0.0), 2.6);
    C1 = vec3(4.20, 1.68, 0.32) * spot * (7.5 / (1.0 + dLamp * dLamp * 0.24));
    L2 = normalize(vec3(-0.78, 0.35, 0.48));
    C2 = vec3(0.45, 0.52, 0.78);
    skyTop = vec3(0.05, 0.07, 0.13);
    skyBot = vec3(0.06, 0.03, 0.01);
  } else if (uTheme == 4) {
    // Scene 4 lantern light position matched to arched vault
    vec3 lanternWorld = vec3(-0.35 + ptr.x * 0.35, 0.36 + ptr.y * 0.18, -0.55);
    vec3 toLantern = lanternWorld - vWorldPos;
    float dL = length(toLantern) + 0.18;
    L1 = toLantern / dL;
    C1 = vec3(4.65, 2.15, 0.58) * (5.2 / (1.0 + dL * dL * 0.52));
    L2 = normalize(vec3(0.35, 0.75, 0.52));
    C2 = vec3(0.10, 0.18, 0.30);
    skyTop = vec3(0.03, 0.06, 0.11);
    skyBot = vec3(0.01, 0.02, 0.04);
  } else if (uTheme == 5) {
    // Raking warm drafting-bench light over #f3efe6 cotton-rag plate
    L1 = normalize(vec3(0.62 + ptr.x * 0.3, 0.56, 0.54));
    C1 = vec3(2.15, 1.96, 1.65);
    L2 = normalize(vec3(-0.55, 0.65, -0.35));
    C2 = vec3(0.68, 0.64, 0.58);
    skyTop = vec3(0.76, 0.71, 0.62);
    skyBot = vec3(0.42, 0.38, 0.32);
  } else {
    // Theme 7: Warm apricot dusk horizon rim + deep ultramarine twilight zenith
    L1 = normalize(vec3(-0.35 + ptr.x * 0.35, 0.18, -0.92));
    C1 = vec3(3.10, 1.25, 0.45);
    L2 = normalize(vec3(0.45, 0.82, 0.35));
    C2 = vec3(0.32, 0.44, 1.05);
    skyTop = vec3(0.09, 0.13, 0.34);
    skyBot = vec3(0.28, 0.11, 0.08);
  }

  vec3 f0 = mix(vec3(0.045), albedo, metallic);
  // Crown/Flint optical crystal & dichroic dispersion boost
  if (matKind > 0.8 && matKind < 1.2) {
    vec3 irid = spectralIridescence(ndv * 1.65 + vWorldPos.y * 0.25 + uTime * 0.06);
    f0 = mix(vec3(0.08), irid, 0.58);
  }

  vec3 Lo = vec3(0.0);
  for (int li = 0; li < 2; li++) {
    vec3 L = li == 0 ? L1 : L2;
    vec3 Lcol = li == 0 ? C1 : C2;
    float ndl = max(dot(N, L), 0.0);
    if (ndl > 0.0) {
      vec3 H = normalize(V + L + vec3(0.0, 1e-5, 0.0));
      float ndh = max(dot(N, H), 0.0);
      float vdh = max(dot(V, H), 0.0);
      float D = distGGX(ndh, roughness);
      float Vis = visSmithGGX(ndv, ndl, roughness);
      vec3 F = fresnelSchlick(vdh, f0);
      vec3 spec = (D * Vis * F) / max(4.0 * ndv * ndl, 1e-3);
      vec3 kD = (vec3(1.0) - F) * (1.0 - metallic);
      Lo += (kD * albedo / PI + spec) * Lcol * ndl;
    }
  }

  // Hemisphere sky irradiance + subtle soft ground contact AO
  vec3 hemi = mix(skyBot, skyTop, N.y * 0.5 + 0.5);
  vec3 F_env = fresnelSchlick(ndv, f0);
  vec3 ambient = ((vec3(1.0) - F_env) * (1.0 - metallic) * albedo * hemi)
               + F_env * hemi * (1.35 - roughness * 0.85);

  vec3 hdr = Lo + ambient;

  // Refractive crystal internal spectral caustics glow (Theme 1 & Theme 2 prisms)
  if (matKind > 0.8 && matKind < 1.2) {
    vec3 disp = spectralIridescence(dot(N, L1) * 1.4 - ndv * 1.2);
    hdr += disp * uAccentColor * (0.42 + 0.58 * pow(1.0 - ndv, 2.0));
  }

  // Theme 3: Aivazovsky translucent emerald subsurface wave crest glow + sea-foam lace
  if (uTheme == 2 && matKind > 2.8 && matKind < 3.2) {
    float backLit = pow(clamp(dot(V, -L1 + N * 0.42), 0.0, 1.0), 3.0);
    hdr += vec3(0.08, 0.88, 0.64) * backLit * vCrest * 1.45;
    float foam = smoothstep(0.66, 0.94, vCrest);
    hdr = mix(hdr, hdr + vec3(0.95, 1.02, 0.96) * 0.72, foam * 0.65);
  }

  // Emissive warm lantern core / sodium bulb / 60Hz indicator filaments (matKind == 8)
  if (matKind > 7.8) {
    hdr += uAccentColor * 3.4;
  }

  // Theme 2: Dispersed flint-glass rainbow caustic projection onto the brushed Olivetti chassis
  if (uTheme == 1 && matKind > 1.8 && matKind < 2.2) {
    float cDist = length(vWorldPos.xz - vec2(1.15, -0.32));
    float cBand = exp(-cDist * cDist * 1.45) * smoothstep(2.05, 0.65, vWorldPos.x);
    vec3 fan = spectralIridescence((vWorldPos.x - 1.4) * 0.85 + (vWorldPos.z + 0.3) * 0.55);
    hdr += fan * cBand * 0.52;
  }

  // Theme 6: Copperplate intaglio burin line-density shading STRICTLY in shadowed 3D polyhedra (never striped on clean cotton-rag plate)
  if (uTheme == 5 && !(matKind > 5.8 && matKind < 6.2)) {
    float lum = dot(hdr, vec3(0.2126, 0.7152, 0.0722));
    float hatchCoord = (vWorldPos.x * 38.0 + vWorldPos.y * 32.0);
    float waveH = 0.5 + 0.5 * sin(hatchCoord);
    float shadowDensity = clamp(0.75 - lum * 0.85, 0.0, 0.68);
    float inkLine = smoothstep(shadowDensity + 0.06, shadowDensity - 0.04, waveH);
    vec3 ironGallInk = vec3(0.055, 0.045, 0.036);
    hdr = mix(hdr, ironGallInk, inkLine * 0.58);
  }

  // Distance atmospheric perspective blend so horizon edges never clip harshly (minimal on crisp studio/drafting plates)
  float camDist = length(vWorldPos - uCamPos);
  float fogRate = (uTheme == 1 || uTheme == 5) ? 0.025 : 0.075;
  float fogAmt = clamp(1.0 - exp(-max(camDist - 5.5, 0.0) * fogRate), 0.0, 0.82);
  vec3 fogTint = uTheme == 5 ? vec3(1.62, 1.46, 1.20)
               : (uTheme == 6 ? vec3(0.42, 0.18, 0.16)
               : (uTheme == 0 ? vec3(0.48, 0.22, 0.14) : skyTop * 1.35));
  hdr = mix(hdr, fogTint, fogAmt);

  fragColor = finishHdr(hdr, 1.0);
}
`;

const COMP_FRAG = `#version 300 es
precision highp float;
precision highp int;

in vec2 vUv;
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform vec2 uRes;
uniform float uTime;
uniform float uTrans;
uniform int uTransMode;
uniform int uThemeA;
uniform int uThemeB;
uniform int uPackHdr;

out vec4 fragColor;

uint pcgHash(uvec2 v) {
  uint h = v.x * 1664525u + v.y * 1013904223u + 374761393u;
  h = ((h >> 13u) ^ h) * 1274126177u;
  return (h >> 16u) ^ h;
}

float vNoise(vec2 p) {
  vec2 ip = floor(p);
  vec2 fp = fract(p);
  vec2 u = fp * fp * (3.0 - 2.0 * fp);
  ivec2 ii = ivec2(ip) + ivec2(2048, 2048);
  float a = float(pcgHash(uvec2(ii))) / 4294967295.0;
  float b = float(pcgHash(uvec2(ii + ivec2(1, 0)))) / 4294967295.0;
  float c = float(pcgHash(uvec2(ii + ivec2(0, 1)))) / 4294967295.0;
  float d = float(pcgHash(uvec2(ii + ivec2(1, 1)))) / 4294967295.0;
  return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm2(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  for (int i = 0; i < 3; i++) {
    s += a * vNoise(p);
    p = p * 2.04 + vec2(5.7, 9.2);
    a *= 0.5;
  }
  return s;
}

vec3 readLinearHdr(sampler2D tex, vec2 uv) {
  vec2 cuv = clamp(uv, vec2(0.002), vec2(0.998));
  vec3 raw = texture(tex, cuv).rgb;
  if (uPackHdr == 1) {
    return raw / max(vec3(1.0) - min(raw, vec3(0.992)), vec3(0.008));
  }
  return max(raw, vec3(0.0));
}

// Structure-tensor anisotropic Oil-Impasto Kuwahara painterly filter + palette-knife ridge highlight (Theme 5)
vec3 sampleOilImpasto(sampler2D tex, vec2 uv, vec2 px) {
  // Estimate local edge orientation via Sobel luminance gradient so brushstrokes follow architecture
  float lL = dot(readLinearHdr(tex, uv - vec2(px.x * 2.0, 0.0)), vec3(0.2126, 0.7152, 0.0722));
  float lR = dot(readLinearHdr(tex, uv + vec2(px.x * 2.0, 0.0)), vec3(0.2126, 0.7152, 0.0722));
  float lD = dot(readLinearHdr(tex, uv - vec2(0.0, px.y * 2.0)), vec3(0.2126, 0.7152, 0.0722));
  float lU = dot(readLinearHdr(tex, uv + vec2(0.0, px.y * 2.0)), vec3(0.2126, 0.7152, 0.0722));
  vec2 grad = vec2(lR - lL, lU - lD);
  float gLen = length(grad);
  vec2 tang = gLen > 1e-4 ? vec2(-grad.y, grad.x) / gLen : vec2(0.86, 0.51);
  vec2 normDir = vec2(-tang.y, tang.x);

  vec3 meanBest = readLinearHdr(tex, uv);
  float minVar = 1e6;

  vec2 offsets[4];
  offsets[0] = vec2(-1.0, -1.0);
  offsets[1] = vec2( 1.0, -1.0);
  offsets[2] = vec2(-1.0,  1.0);
  offsets[3] = vec2( 1.0,  1.0);

  for (int s = 0; s < 4; s++) {
    vec3 m1 = vec3(0.0);
    vec3 m2 = vec3(0.0);
    for (int j = 0; j < 2; j++) {
      for (int i = 0; i < 2; i++) {
        vec2 q = offsets[s] * vec2(float(i) + 0.55, float(j) + 0.55);
        vec2 off = (tang * q.x * 1.9 + normDir * q.y * 0.9) * px * 1.15;
        vec3 c = readLinearHdr(tex, uv + off);
        m1 += c;
        m2 += c * c;
      }
    }
    m1 *= 0.25;
    vec3 v3 = abs(m2 * 0.25 - m1 * m1);
    float v = v3.r + v3.g + v3.b;
    if (v < minVar) {
      minVar = v;
      meanBest = m1;
    }
  }
  // Directional palette-knife impasto bristle micro-ridge aligned to stroke tangent
  float strokeCoord = dot(uv * uRes, tang * 0.16) + dot(uv * uRes, normDir * 0.04);
  float stroke = vNoise(vec2(strokeCoord, dot(uv * uRes, normDir * 0.10)));
  return meanBest * (0.96 + 0.08 * stroke);
}

vec3 sampleWorldFinished(sampler2D tex, int themeId, vec2 uv, vec2 px) {
  if (themeId == 4) {
    return sampleOilImpasto(tex, uv, px);
  }
  return readLinearHdr(tex, uv);
}

// Golden-angle optical lens bokeh + warm film halation + mild peripheral chromatic aberration (superframe art_tiltshift_fx)
vec3 applyOpticalLensFx(sampler2D tex, int themeId, vec2 uv, vec2 px) {
  vec3 center = sampleWorldFinished(tex, themeId, uv, px);
  if (themeId == 5) {
    // Crisp engraved rag-paper archival plate: preserve burin line sharpness without bokeh blur
    return center;
  }
  vec2 d = uv - vec2(0.5, 0.44);
  float r2 = dot(d, d);
  // Radial lens chromatic dispersion (<= 0.9 px at corners)
  vec2 caShift = d * r2 * px * 2.4;
  float rChan = readLinearHdr(tex, uv + caShift).r;
  float bChan = readLinearHdr(tex, uv - caShift).b;
  center = vec3(mix(center.r, rChan, 0.55), center.g, mix(center.b, bChan, 0.55));

  // Optical tilt-shift peripheral bokeh + warm halation around bright speculars
  float blurRad = smoothstep(0.06, 0.36, r2) * 2.6;
  vec3 haloAccum = vec3(0.0);
  vec3 dofAccum = center;
  float dofW = 1.0;
  for (int i = 0; i < 6; i++) {
    float fi = float(i);
    float rad = sqrt((fi + 0.5) / 6.0);
    float ang = fi * 2.3999632 + 0.5;
    vec2 tapDir = vec2(cos(ang), sin(ang));
    vec3 hTap = readLinearHdr(tex, uv + tapDir * rad * px * 9.5);
    float lum = dot(hTap, vec3(0.2126, 0.7152, 0.0722));
    float excess = max(lum - 0.92, 0.0);
    haloAccum += hTap * (excess / max(lum + 0.25, 0.25)) * (1.0 / 6.0);
    if (blurRad > 0.15) {
      vec3 dTap = readLinearHdr(tex, uv + tapDir * rad * px * blurRad);
      dofAccum += dTap * 0.42;
      dofW += 0.42;
    }
  }
  vec3 lensed = dofAccum / dofW;
  // Warm film halation scatter tint (art_tiltshift_fx: th = {1.0, 0.55, 0.22})
  lensed += haloAccum * vec3(1.0, 0.55, 0.22) * 0.26;
  return lensed;
}

// AgX + BT.2020 Spectral Inset Soft-Shoulder Tone-Mapper (0.0% harsh channel or white clipping)
vec3 agxSoftShoulderTonemap(vec3 hdr) {
  vec3 x = max(hdr, vec3(1e-6));
  // 1. AgX-inspired spectral inset matrix: desaturates intense primaries gracefully before shoulder
  mat3 inset = mat3(
    0.842479, 0.042328, 0.042376,
    0.078434, 0.878469, 0.078434,
    0.079224, 0.079166, 0.879143
  );
  vec3 v = inset * x;

  // 2. Log2 dynamic-range compression across 16.5 EV stops (-10 EV .. +6.5 EV)
  vec3 ev = clamp((log2(max(v, vec3(1e-6))) + 10.0) / 16.5, 0.0, 1.0);

  // 3. Smooth C2 rational sigmoid toe + analog VX2100 / AgX soft highlight shoulder
  vec3 e2 = ev * ev;
  vec3 mapped = (e2 * (2.65 - 1.65 * ev));
  mapped = mapped / (vec3(1.0) + 0.08 * mapped);

  // 4. Subtle perceptual chroma restoration in midtones while keeping highlights warm ivory
  float lum = dot(mapped, vec3(0.2126, 0.7152, 0.0722));
  float hiRoll = 1.0 - smoothstep(0.68, 0.98, lum);
  vec3 outset = mix(vec3(lum), lum + (mapped - vec3(lum)) * 1.18, 0.55 + 0.45 * hiRoll);

  // 5. Strict soft-ceiling guard: peak sRGB asymptotically approaches <= 0.962 (245/255), zero 255 clipping
  vec3 safe = clamp(outset, 0.0, 1.0);
  return safe * (0.962 / (1.0 + 0.024 * safe));
}

void main() {
  vec2 px = 1.0 / max(uRes, vec2(1.0));
  float t = clamp(uTrans, 0.0, 1.0);
  vec3 hdr;

  if (t <= 0.001) {
    hdr = applyOpticalLensFx(uTexA, uThemeA, vUv, px);
  } else if (t >= 0.999) {
    hdr = applyOpticalLensFx(uTexB, uThemeB, vUv, px);
  } else {
    float aspect = uRes.x / max(uRes.y, 1.0);
    vec2 p = (vUv - 0.5) * vec2(aspect, 1.0);

    if (uTransMode == 0) {
      // Transition 0: Estuary Fresh-Meets-Salt Curl-Noise Fluid Advection & Halocline Rim
      float eps = 0.015;
      vec2 np = p * 3.2 + vec2(uTime * 0.14, -uTime * 0.09);
      float psiX = fbm2(np + vec2(eps, 0.0)) - fbm2(np - vec2(eps, 0.0));
      float psiY = fbm2(np + vec2(0.0, eps)) - fbm2(np - vec2(0.0, eps));
      vec2 curlVel = vec2(psiY, -psiX) * 2.6;

      vec2 uvA = vUv + curlVel * t * 0.14;
      vec2 uvB = vUv - curlVel * (1.0 - t) * 0.14;
      float tideField = vUv.x * 0.58 + vUv.y * 0.42 + (fbm2(p * 3.8 + curlVel) - 0.5) * 0.52;
      float front = t * 1.55 - 0.275;
      float mixK = smoothstep(front - 0.085, front + 0.085, 1.0 - tideField);
      float halocline = exp(-abs((1.0 - tideField) - front) * 26.0);

      vec3 colA = sampleWorldFinished(uTexA, uThemeA, uvA, px);
      vec3 colB = sampleWorldFinished(uTexB, uThemeB, uvB, px);
      hdr = mix(colA, colB, mixK) + vec3(0.24, 0.72, 0.78) * halocline * 0.55;
    } else if (uTransMode == 1) {
      // Transition 1: Crystalline Flint-Glass Prism 7-Band Spectral Wipe
      float sweep = (vUv.x * 0.82 + vUv.y * 0.34) - (t * 1.56 - 0.20);
      float band = exp(-sweep * sweep * 42.0);
      vec2 dispDir = vec2(0.028, 0.012) * band;

      vec3 colAR = sampleWorldFinished(uTexA, uThemeA, vUv + dispDir * 1.05, px);
      vec3 colAG = sampleWorldFinished(uTexA, uThemeA, vUv, px);
      vec3 colAB = sampleWorldFinished(uTexA, uThemeA, vUv - dispDir * 1.15, px);
      vec3 colA = vec3(colAR.r, colAG.g, colAB.b);

      vec3 colBR = sampleWorldFinished(uTexB, uThemeB, vUv - dispDir * 1.05, px);
      vec3 colBG = sampleWorldFinished(uTexB, uThemeB, vUv, px);
      vec3 colBB = sampleWorldFinished(uTexB, uThemeB, vUv + dispDir * 1.15, px);
      vec3 colB = vec3(colBR.r, colBG.g, colBB.b);

      float mixK = smoothstep(-0.075, 0.075, -sweep);
      vec3 prismCaustic = vec3(
        exp(-pow(sweep - 0.032, 2.0) * 650.0),
        exp(-pow(sweep, 2.0) * 700.0),
        exp(-pow(sweep + 0.036, 2.0) * 650.0)
      );
      hdr = mix(colA, colB, mixK) + prismCaustic * 0.85;
    } else if (uTransMode == 2) {
      // Transition 2: Rain-Ripple Puddle Specular Reflection Dissolve
      float puddleMask = 0.0;
      vec2 rippleGrad = vec2(0.0);
      for (int i = 0; i < 4; i++) {
        float fi = float(i);
        vec2 c = vec2((fi - 1.5) * 0.36 * aspect, sin(fi * 2.1 + 0.6) * 0.26);
        vec2 d = p - c;
        float r = length(d) + 1e-3;
        float rad = max(t * 1.45 - fi * 0.08, 0.0);
        float ring = exp(-abs(r - rad) * 16.0);
        float osc = sin((r - rad) * 38.0);
        rippleGrad += (d / r) * osc * ring * 0.026;
        puddleMask = max(puddleMask, smoothstep(rad + 0.06, rad - 0.06, r));
      }
      vec3 colA = sampleWorldFinished(uTexA, uThemeA, vUv + rippleGrad, px);
      vec3 colB = sampleWorldFinished(uTexB, uThemeB, vUv - rippleGrad * 1.35, px);
      float rim = length(rippleGrad) * 22.0;
      hdr = mix(colA, colB, puddleMask) + vec3(0.95, 0.68, 0.32) * rim * 0.55;
    } else {
      // Transition 3: Kubelka-Munk Ink & Pigment Capillary Bleed into Cotton Fibers
      float fiber = fbm2(p * 6.5) * 0.34 + vNoise(p * 22.0) * 0.12;
      float diagBias = (1.0 - vUv.x * 0.65) + (1.0 - length(p) * 0.35);
      float front = mix(1.42, -0.18, t);
      float wick = 1.0 - smoothstep(front - 0.14, front + 0.14, fiber * 0.65 + diagBias * 0.65);
      float bleedEdge = wick * (1.0 - wick) * 4.0;
      vec3 colA = sampleWorldFinished(uTexA, uThemeA, vUv, px);
      vec3 colB = sampleWorldFinished(uTexB, uThemeB, vUv, px);
      // Kubelka-Munk exponential pigment absorption along wet capillary boundary
      vec3 absorb = exp(-vec3(0.55, 0.78, 1.05) * bleedEdge * 0.85);
      hdr = mix(colA, colB, wick) * absorb;
    }
  }

  vec3 outSrgb = agxSoftShoulderTonemap(hdr);
  fragColor = vec4(outSrgb, 1.0);
}
`;

/* ============================================================================
   4. SCENE GRAPH & STRICT CLEARANCE / WATER-TIGHTNESS AUDIT
   ============================================================================ */

function buildAllThemeScenes(gl) {
  function uploadMesh(meshData) {
    const vao = gl.createVertexArray();
    const vbo = gl.createBuffer();
    const ibo = gl.createBuffer();
    gl.bindVertexArray(vao);
    gl.bindBuffer(gl.ARRAY_BUFFER, vbo);
    gl.bufferData(gl.ARRAY_BUFFER, meshData.verts, gl.STATIC_DRAW);
    gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ibo);
    gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, meshData.indices, gl.STATIC_DRAW);

    const stride = 12 * 4;
    gl.enableVertexAttribArray(0);
    gl.vertexAttribPointer(0, 3, gl.FLOAT, false, stride, 0);
    gl.enableVertexAttribArray(1);
    gl.vertexAttribPointer(1, 3, gl.FLOAT, false, stride, 12);
    gl.enableVertexAttribArray(2);
    gl.vertexAttribPointer(2, 2, gl.FLOAT, false, stride, 24);
    gl.enableVertexAttribArray(3);
    gl.vertexAttribPointer(3, 4, gl.FLOAT, false, stride, 32);
    gl.bindVertexArray(null);

    return {
      vao,
      indexCount: meshData.indices.length,
      triCount: meshData.indices.length / 3,
      vertCount: meshData.verts.length / 12,
      boundRadius: meshData.boundRadius,
      watertight: meshData.watertight,
    };
  }

  // High-tessellation 120x120 dynamic ocean & Chladni sheets (28,800 triangles each)
  const sheetOcean   = uploadMesh(createDynamicSheetMesh(24.0, 20.0, 120, 120, [3.0, 0.12, 0.09, 0.0]));
  const sheetWetRoad = uploadMesh(createDynamicSheetMesh(18.0, 14.0, 96, 96, [3.5, 0.08, 0.18, 0.0]));
  const sheetChladni = uploadMesh(createDynamicSheetMesh(12.6, 10.2, 120, 120, [6.0, 0.04, 0.72, 0.0]));
  const sheetDeck    = uploadMesh(createDynamicSheetMesh(16.0, 12.0, 56, 56, [2.0, 0.75, 0.34, 0.0]));

  // Theme 1 Meshes: Surrealist Bryce-3D & Gimballed Dichroic Astrolabe
  const ringOuter  = uploadMesh(createTorusMesh(2.02, 0.072, 112, 32, [2.0, 0.92, 0.16, 0.0]));
  const ringMid    = uploadMesh(createTorusMesh(1.50, 0.058, 96, 28, [2.0, 0.88, 0.20, 0.0]));
  const ringInner  = uploadMesh(createTorusMesh(1.04, 0.048, 88, 28, [1.0, 0.15, 0.07, 0.0]));
  const crystalOct = uploadMesh(createSuperellipsoidMesh(0.56, 0.66, 0.56, 0.96, 0.96, 64, 36, [1.0, 0.06, 0.04, 0.0]));
  const monolith   = uploadMesh(createSuperellipsoidMesh(0.64, 1.48, 0.52, 0.18, 0.18, 48, 28, [5.0, 0.14, 0.50, 0.0]));

  // Theme 2 Meshes: Olivetti / Skylab Precision Instrument & Flint-Glass Noon Prism
  const chassisDeck = uploadMesh(createSuperellipsoidMesh(3.05, 0.22, 1.68, 0.18, 0.18, 56, 32, [2.0, 0.86, 0.24, 0.0]));
  const keycap      = uploadMesh(createSuperellipsoidMesh(0.24, 0.12, 0.24, 0.24, 0.24, 36, 24, [0.0, 0.06, 0.20, 0.0]));
  const vernierDrum = uploadMesh(createBevelledPrismOrLatheMesh(56, () => 0.40, 0.30, 64, 24, 0.14, [2.0, 0.90, 0.18, 0.0]));
  const flintPrism  = uploadMesh(createBevelledPrismOrLatheMesh(3, () => 0.62, 1.06, 72, 28, 0.10, [1.0, 0.04, 0.04, 0.0]));

  // Theme 3 Meshes: Multi-Tiered PNW Western Red Cedar Canopy + Jagged Basalt Coastal Headland
  const coniferCedar = uploadMesh(createConiferCedarMesh(3.35, 0.82, [0.0, 0.04, 0.72, 0.0]));
  const basaltRidge  = uploadMesh(createBasaltRidgeMesh(4.8, 3.8, 1.15, [5.0, 0.06, 0.66, 0.0]));

  // Theme 4 Meshes: Tadao Ando Light-Slit Gallery + Stepped Toshio Shibata Concrete Spillway + Gooseneck 2100K Lamp
  const andoGalleryWall = uploadMesh(createSuperellipsoidMesh(1.18, 2.25, 0.52, 0.12, 0.12, 48, 28, [4.0, 0.05, 0.46, 0.0]));
  const spillwayStep    = uploadMesh(createSuperellipsoidMesh(2.05, 0.36, 0.54, 0.12, 0.12, 44, 22, [4.0, 0.06, 0.36, 0.0]));
  const gooseneckPts    = [];
  for (let i = 0; i <= 24; i++) {
    const t = i / 24;
    if (t < 0.65) {
      const k = t / 0.65;
      gooseneckPts.push([2.65, -1.45 + k * 3.55, 0.25]);
    } else {
      const k = (t - 0.65) / 0.35;
      const ang = k * Math.PI * 0.68;
      gooseneckPts.push([2.65 - (1.0 - Math.cos(ang)) * 0.62, 2.10 + Math.sin(ang) * 0.36, 0.25]);
    }
  }
  const gooseneckPost = uploadMesh(createSweptTubeMesh(gooseneckPts, (t) => 0.058 - t * 0.022, 20, [2.0, 0.84, 0.32, 0.0]));
  const lampHead      = uploadMesh(createSuperellipsoidMesh(0.32, 0.09, 0.18, 0.24, 0.24, 36, 20, [8.0, 0.60, 0.20, 0.0]));
  const rainField     = uploadMesh(createRainFieldMesh(260));

  // Theme 5 Meshes: Piranesi Arched Harbor Vault + Stepped Quay Piers + Single Warm Tallow Lantern
  const lockPier = uploadMesh(createSuperellipsoidMesh(0.95, 1.72, 1.25, 0.14, 0.14, 48, 28, [5.0, 0.06, 0.62, 0.0]));
  const archPts = [];
  for (let i = 0; i <= 28; i++) {
    const ang = (i / 28) * Math.PI;
    archPts.push([Math.cos(ang) * 2.18, 1.32 + Math.sin(ang) * 1.48, -2.55]);
  }
  const harborArch = uploadMesh(createSweptTubeMesh(archPts, () => 0.44, 24, [5.0, 0.06, 0.62, 0.0]));
  const lantern    = uploadMesh(createBevelledPrismOrLatheMesh(6, (v) => (v < 0.18 || v > 0.82 ? 0.15 : 0.23), 0.64, 42, 24, 0.14, [8.0, 0.35, 0.18, 0.0]));
  const lanternRod = uploadMesh(createBevelledPrismOrLatheMesh(24, () => 0.025, 2.08, 24, 12, 0.10, [2.0, 0.85, 0.35, 0.0]));

  // Theme 6 Meshes: Engraved Cotton-Rag Plate + Nested Escher Polyhedral Rings
  const escherOuter = uploadMesh(createTorusMesh(0.86, 0.048, 96, 28, [2.0, 0.82, 0.22, 0.0]));
  const escherMid   = uploadMesh(createTorusMesh(0.62, 0.036, 84, 24, [2.0, 0.78, 0.24, 0.0]));
  const escherInner = uploadMesh(createSuperellipsoidMesh(0.36, 0.36, 0.36, 0.88, 0.88, 56, 32, [2.0, 0.78, 0.22, 0.0]));

  // Theme 7 Meshes: Wires and the Sacred (Utility Poles, 60Hz Transformer, Porcelain Insulators, Catenary Grid & Ando Parapet)
  const utilityPole  = uploadMesh(createBevelledPrismOrLatheMesh(32, (v) => 0.135 - v * 0.045, 5.20, 36, 24, 0.08, [0.0, 0.05, 0.78, 0.0]));
  const crossArm     = uploadMesh(createSuperellipsoidMesh(1.18, 0.058, 0.068, 0.20, 0.20, 36, 18, [0.0, 0.08, 0.68, 0.0]));
  const insulatorPin = uploadMesh(createBevelledPrismOrLatheMesh(28, (v) => 0.048 + 0.018 * Math.sin(v * Math.PI * 5.0), 0.16, 28, 16, 0.12, [1.0, 0.10, 0.08, 0.0]));
  const transformer  = uploadMesh(createBevelledPrismOrLatheMesh(36, (v) => 0.25 + 0.02 * Math.sin(v * 18.0), 0.74, 44, 24, 0.14, [2.0, 0.55, 0.36, 0.0]));
  const andoParapet  = uploadMesh(createSuperellipsoidMesh(1.45, 0.92, 0.28, 0.14, 0.14, 44, 24, [4.0, 0.04, 0.46, 0.0]));

  // 12 non-intersecting 3D catenary spans (y = a * cosh(s / a)) anchored at porcelain insulator tips across twilight sky
  const catenaryMesh = uploadMesh(createCatenaryBundleMesh([
    // Upper high-voltage cross-arm insulator tips (y = 2.34 on main pole x=1.55, z=-1.54 -> far pole x=-3.10, y=1.68, z=-4.76)
    { p0: [1.55 - 0.92, 2.34, -1.54], p1: [-3.10 - 0.75, 1.68, -4.76], sag: 0.44, radius: 0.030, swayPhase: 1.0 },
    { p0: [1.55 - 0.28, 2.34, -1.54], p1: [-3.10 - 0.22, 1.68, -4.76], sag: 0.47, radius: 0.030, swayPhase: 2.3 },
    { p0: [1.55 + 0.36, 2.34, -1.54], p1: [-3.10 + 0.30, 1.68, -4.76], sag: 0.42, radius: 0.030, swayPhase: 3.7 },
    { p0: [1.55 + 0.96, 2.34, -1.54], p1: [-3.10 + 0.82, 1.68, -4.76], sag: 0.46, radius: 0.030, swayPhase: 5.1 },
    // Forward span off-camera upper right so cables slice sky edge-to-edge cleanly
    { p0: [1.55 - 0.92, 2.34, -1.54], p1: [6.20, 2.85, 1.85], sag: 0.38, radius: 0.032, swayPhase: 0.8 },
    { p0: [1.55 - 0.28, 2.34, -1.54], p1: [6.50, 2.85, 2.35], sag: 0.41, radius: 0.032, swayPhase: 2.1 },
    { p0: [1.55 + 0.36, 2.34, -1.54], p1: [6.80, 2.85, 2.85], sag: 0.39, radius: 0.032, swayPhase: 3.5 },
    // Lower residential secondary cross-arm insulator tips (y = 1.60, strictly separated vertically)
    { p0: [1.55 - 0.82, 1.60, -1.54], p1: [-3.10 - 0.68, 0.96, -4.76], sag: 0.34, radius: 0.027, swayPhase: 1.6 },
    { p0: [1.55 + 0.12, 1.60, -1.54], p1: [-3.10 + 0.10, 0.96, -4.76], sag: 0.36, radius: 0.027, swayPhase: 2.9 },
    { p0: [1.55 + 0.86, 1.60, -1.54], p1: [-3.10 + 0.72, 0.96, -4.76], sag: 0.33, radius: 0.027, swayPhase: 4.4 },
    // Cross-street diagonal service drops
    { p0: [1.55 - 0.82, 1.60, -1.54], p1: [-5.40, 2.05, 0.65], sag: 0.52, radius: 0.027, swayPhase: 0.4 },
    { p0: [1.55 + 0.86, 1.60, -1.54], p1: [5.80, 1.72, 2.10], sag: 0.36, radius: 0.028, swayPhase: 4.9 },
  ], 96, 12, [7.0, 0.45, 0.42, 0.0]));

  const scenes = [
    // Scene 0: Bryce-3D Horizon & Gimballed Dichroic Astrolabe
    {
      id: "bryce-dichroic",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.95 + Math.sin(t * 0.18) * 0.22, 0.72 + (0.5 - py) * 0.42, 6.35],
        target: [0.18, 0.18, -0.55],
        fov: 41.0,
      }),
      items: (t) => [
        { mesh: sheetOcean, sheetMode: 1, pos: [0.0, -1.68, -2.5], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.06, 0.10, 0.16], accent: [0.95, 0.62, 0.25], checkClearance: false },
        { name: "astrolabe-outer", mesh: ringOuter, sheetMode: 0, pos: [0.22, 0.98, -0.45], rot: [0.38 + t * 0.16, t * 0.21, 0.18], scale: [1, 1, 1], color: [0.85, 0.64, 0.28], accent: [1.0, 0.78, 0.38], clearR: 2.10, innerVoidR: 1.93 },
        { name: "astrolabe-mid",   mesh: ringMid,   sheetMode: 0, pos: [0.22, 0.98, -0.45], rot: [-0.52 - t * 0.22, t * 0.14, 0.65], scale: [1, 1, 1], color: [0.76, 0.74, 0.70], accent: [0.45, 0.85, 0.95], clearR: 1.57, innerVoidR: 1.43 },
        { name: "astrolabe-inner", mesh: ringInner, sheetMode: 0, pos: [0.22, 0.98, -0.45], rot: [0.85 + t * 0.29, -t * 0.24, -0.32], scale: [1, 1, 1], color: [0.88, 0.68, 0.34], accent: [0.85, 0.52, 0.98], clearR: 1.10, innerVoidR: 0.98 },
        { name: "dichroic-core",   mesh: crystalOct, sheetMode: 0, pos: [0.22, 0.98, -0.45], rot: [t * 0.25, t * 0.37, 0.22], scale: [1, 1, 1], color: [0.72, 0.86, 0.98], accent: [0.98, 0.68, 0.34], clearR: 0.64 },
        { name: "monolith-left",   mesh: monolith,  sheetMode: 0, pos: [-3.75, -0.32, -4.25], rot: [0.0, 0.28, 0.0], scale: [1.0, 1.05, 1.0], color: [0.20, 0.16, 0.15], accent: [0.90, 0.55, 0.24], clearR: 1.50 },
        { name: "monolith-right",  mesh: monolith,  sheetMode: 0, pos: [3.85, -0.18, -4.85], rot: [0.0, -0.34, 0.0], scale: [0.92, 1.22, 0.92], color: [0.16, 0.15, 0.18], accent: [0.85, 0.52, 0.22], clearR: 1.62 },
      ],
    },

    // Scene 1: 1960s Olivetti / Skylab Precision Instrument & Flint-Glass Noon Prism (elevated cleanly above title band)
    {
      id: "olivetti-instrument",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.88 + Math.sin(t * 0.15) * 0.16, 2.28 + (0.5 - py) * 0.38, 5.20],
        target: [0.08, -0.82, -0.42],
        fov: 38.0,
      }),
      items: (t) => {
        const keyPalette = [
          [0.82, 0.16, 0.09], [0.84, 0.80, 0.71], [0.84, 0.80, 0.71], [0.10, 0.26, 0.74], [0.14, 0.16, 0.19],
          [0.84, 0.80, 0.71], [0.82, 0.16, 0.09], [0.14, 0.16, 0.19], [0.10, 0.26, 0.74], [0.84, 0.80, 0.71],
        ];
        const keys = [];
        for (let i = 0; i < 10; i++) {
          const colIdx = i % 5;
          const rowIdx = Math.floor(i / 5);
          const kx = -1.58 + colIdx * 0.64;
          const kz = 0.24 - rowIdx * 0.68;
          const pulse = Math.max(0.0, Math.sin(t * 2.2 - i * 0.72));
          const ky = -0.22 - Math.pow(pulse, 4.0) * 0.065;
          keys.push({
            name: `keycap-${i}`,
            mesh: keycap,
            sheetMode: 0,
            pos: [kx, ky, kz],
            rot: [0.06, 0, 0],
            scale: [1, 1, 1],
            color: keyPalette[i],
            accent: [1.0, 0.95, 0.88],
            clearR: 0.28,
          });
        }
        return [
          { mesh: sheetDeck, sheetMode: 2, pos: [0.0, -1.38, -1.2], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.22, 0.25, 0.30], accent: [0.85, 0.88, 0.92], checkClearance: false },
          { name: "olivetti-chassis", mesh: chassisDeck, sheetMode: 0, pos: [0.0, -0.84, -0.45], rot: [0.04, 0.0, 0.0], scale: [1, 1, 1], color: [0.58, 0.61, 0.65], accent: [0.95, 0.96, 0.98], checkClearance: false },
          { name: "vernier-drum",     mesh: vernierDrum, sheetMode: 0, pos: [-2.42, -0.20, -0.42], rot: [0.04, Math.floor(t * 0.8) * 0.26 + (t * 0.8 % 1) * 0.26, 0.0], scale: [1, 1, 1], color: [0.84, 0.63, 0.24], accent: [1.0, 0.82, 0.42], clearR: 0.46 },
          { name: "flint-prism",      mesh: flintPrism,  sheetMode: 0, pos: [2.05, 0.12, -0.32], rot: [0.05, 0.48 + Math.sin(t * 0.28) * 0.14, 0.0], scale: [1, 1, 1], color: [0.78, 0.88, 0.98], accent: [0.96, 0.62, 0.28], clearR: 0.72 },
          ...keys,
        ];
      },
    },

    // Scene 2: Turner & Aivazovsky Emerald Storm Swell + PNW Old-Growth Conifer Cedar Headland
    {
      id: "turner-cedar-storm",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.95 + Math.sin(t * 0.24) * 0.22, 0.95 + (0.5 - py) * 0.36, 6.20],
        target: [0.0, -0.18, -1.65],
        fov: 43.0,
      }),
      items: (t) => {
        const wind = Math.sin(t * 0.72) * 0.045 + Math.sin(t * 1.65) * 0.015;
        return [
          { mesh: sheetOcean, sheetMode: 3, pos: [0.0, -1.08, -2.2], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.024, 0.135, 0.125], accent: [0.12, 0.88, 0.68], checkClearance: false },
          // Grounded volcanic basalt headlands (extend cleanly beneath the waves)
          { name: "basalt-headland-l", mesh: basaltRidge, sheetMode: 0, pos: [-3.95, -0.65, -3.45], rot: [0, 0.22, 0], scale: [1.1, 1.0, 1.0], color: [0.055, 0.068, 0.072], accent: [0.38, 0.52, 0.42], checkClearance: false },
          { name: "basalt-headland-r", mesh: basaltRidge, sheetMode: 0, pos: [4.25, -0.82, -4.45], rot: [0, -0.45, 0], scale: [1.05, 1.15, 1.0], color: [0.062, 0.072, 0.078], accent: [0.65, 0.52, 0.28], checkClearance: false },
          // 4 Varied PNW Western Red Cedar conifers rooted onto the left headland
          { name: "cedar-primary",   mesh: coniferCedar, sheetMode: 0, pos: [-3.25, 1.25, -2.85], rot: [0.02, 0.35, wind], scale: [1.10, 1.18, 1.10], color: [0.025, 0.078, 0.048], accent: [0.35, 0.68, 0.42], clearR: 1.05 },
          { name: "cedar-secondary", mesh: coniferCedar, sheetMode: 0, pos: [-4.65, 1.15, -4.25], rot: [-0.02, 1.40, wind * 0.85], scale: [0.95, 1.08, 0.95], color: [0.022, 0.065, 0.042], accent: [0.28, 0.58, 0.38], clearR: 0.95 },
          { name: "cedar-crest",     mesh: coniferCedar, sheetMode: 0, pos: [-2.15, 0.68, -4.85], rot: [0.01, 2.35, wind * 0.72], scale: [0.78, 0.88, 0.78], color: [0.028, 0.072, 0.046], accent: [0.32, 0.60, 0.40], clearR: 0.80 },
        ];
      },
    },

    // Scene 3: Seattle 2100K Sodium-Vapor Night Rain, Stepped Shibata Spillway & Tadao Ando Light-Slit
    {
      id: "seattle-sodium-rain",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.82 + Math.sin(t * 0.14) * 0.15, 0.58 + (0.5 - py) * 0.32, 6.05],
        target: [0.10, 0.02, -1.85],
        fov: 42.0,
      }),
      items: () => [
        { mesh: sheetWetRoad, sheetMode: 4, pos: [0.0, -1.42, -0.6], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.055, 0.062, 0.075], accent: [0.98, 0.54, 0.14], checkClearance: false },
        // Left Tadao Ando smooth concrete gallery monoliths framing razor-sharp luminous vertical slit
        { name: "ando-wall-left-a", mesh: andoGalleryWall, sheetMode: 0, pos: [-3.75, 0.75, -2.85], rot: [0, 0.14, 0], scale: [0.88, 1.0, 1.0], color: [0.16, 0.17, 0.19], accent: [0.95, 0.88, 0.72], clearR: 1.05 },
        { name: "ando-wall-left-b", mesh: andoGalleryWall, sheetMode: 0, pos: [-1.10, 0.75, -3.10], rot: [0, 0.08, 0], scale: [0.80, 1.0, 1.0], color: [0.16, 0.17, 0.19], accent: [0.95, 0.88, 0.72], clearR: 0.98 },
        // Toshio Shibata terraced stepped spillway tiers on center-right
        { name: "spillway-step-1",  mesh: spillwayStep, sheetMode: 0, pos: [2.15, -1.02, -2.65], rot: [0, -0.14, 0], scale: [1.05, 1.0, 1.0], color: [0.15, 0.16, 0.18], accent: [0.98, 0.52, 0.14], checkClearance: false },
        { name: "spillway-step-2",  mesh: spillwayStep, sheetMode: 0, pos: [2.25, -0.34, -3.45], rot: [0, -0.14, 0], scale: [1.05, 1.0, 1.0], color: [0.15, 0.16, 0.18], accent: [0.98, 0.52, 0.14], checkClearance: false },
        { name: "spillway-step-3",  mesh: spillwayStep, sheetMode: 0, pos: [2.35, 0.34, -4.25], rot: [0, -0.14, 0], scale: [1.05, 1.0, 1.0], color: [0.15, 0.16, 0.18], accent: [0.98, 0.52, 0.14], checkClearance: false },
        { name: "spillway-step-4",  mesh: spillwayStep, sheetMode: 0, pos: [2.45, 1.02, -5.05], rot: [0, -0.14, 0], scale: [1.05, 1.0, 1.0], color: [0.15, 0.16, 0.18], accent: [0.98, 0.52, 0.14], checkClearance: false },
        // Slender curved gooseneck 2100K sodium streetlamp post + luminaire
        { name: "sodium-post",      mesh: gooseneckPost, sheetMode: 0, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.14, 0.15, 0.18], accent: [0.98, 0.52, 0.14], checkClearance: false },
        { name: "sodium-luminaire", mesh: lampHead,      sheetMode: 0, pos: [2.05, 2.30, 0.25], rot: [0.08, -0.18, 0.10], scale: [1, 1, 1], color: [0.24, 0.22, 0.20], accent: [1.0, 0.48, 0.10], clearR: 0.38 },
        { mesh: rainField, sheetMode: 7, pos: [0.0, 0.0, 0.0], rot: [0, 0, 0], scale: [1, 1, 1], color: [1.0, 0.62, 0.22], accent: [1.0, 0.55, 0.16], checkClearance: false, transparent: true },
      ],
    },

    // Scene 4: Disco Elysium Oil-Impasto & Piranesi Arched Harbor Vault With One Steady Warm Lantern
    {
      id: "piranesi-oil-lantern",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.78 + Math.sin(t * 0.16) * 0.18, 0.56 + (0.5 - py) * 0.32, 6.15],
        target: [-0.08, 0.28, -1.85],
        fov: 41.0,
      }),
      items: (t) => {
        const swayX = -0.35 + Math.sin(t * 0.68) * 0.04;
        return [
          { mesh: sheetOcean, sheetMode: 5, pos: [0.0, -1.52, -2.0], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.022, 0.042, 0.068], accent: [0.98, 0.55, 0.18], checkClearance: false },
          // Piranesi semi-circular vaulted masonry arch spanning two grounded harbor piers
          { name: "lock-pier-left",  mesh: lockPier,   sheetMode: 0, pos: [-2.45, -0.18, -2.55], rot: [0, 0.08, 0], scale: [0.92, 1.0, 0.92], color: [0.095, 0.115, 0.145], accent: [0.92, 0.54, 0.20], clearR: 1.55 },
          { name: "lock-pier-right", mesh: lockPier,   sheetMode: 0, pos: [2.45, -0.18, -2.55], rot: [0, -0.08, 0], scale: [0.92, 1.0, 0.92], color: [0.085, 0.105, 0.135], accent: [0.85, 0.48, 0.18], clearR: 1.55 },
          { name: "piranesi-arch",   mesh: harborArch, sheetMode: 0, pos: [0.0, 0.0, 0.0], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.090, 0.110, 0.140], accent: [0.92, 0.54, 0.20], checkClearance: false },
          { name: "harbor-gate-l",   mesh: lockPier,   sheetMode: 0, pos: [-5.15, -0.35, -7.85], rot: [0, 0.18, 0], scale: [0.90, 1.05, 0.85], color: [0.060, 0.078, 0.108], accent: [0.75, 0.42, 0.16], clearR: 1.35 },
          { name: "harbor-gate-r",   mesh: lockPier,   sheetMode: 0, pos: [5.15, -0.35, -7.85], rot: [0, -0.18, 0], scale: [0.90, 1.05, 0.85], color: [0.060, 0.078, 0.108], accent: [0.75, 0.42, 0.16], clearR: 1.35 },
          // One small steady warm lantern suspended cleanly inside the Piranesi vault (rod seats flush into lantern cap)
          { name: "warm-lantern",    mesh: lantern,    sheetMode: 0, pos: [swayX, 0.36, -0.55], rot: [0, t * 0.22, Math.sin(t * 0.68) * 0.03], scale: [1, 1, 1], color: [0.95, 0.56, 0.18], accent: [1.0, 0.58, 0.16], clearR: 0.34 },
          { name: "lantern-chain",   mesh: lanternRod, sheetMode: 0, pos: [swayX, 1.68, -0.55], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.16, 0.18, 0.22], accent: [0.85, 0.52, 0.20], checkClearance: false },
        ];
      },
    },

    // Scene 5: Engraved #f3efe6 Cotton-Rag Plate, Escher Symmetry & Live Chladni Standing-Wave Sand
    {
      id: "chladni-rag-plate",
      camera: (t, px, py) => ({
        eye: [(px - 0.5) * 0.85 + Math.sin(t * 0.15) * 0.18, 2.75 + (0.5 - py) * 0.34, 5.15],
        target: [0.0, -0.78, -0.35],
        fov: 40.0,
      }),
      items: (t) => [
        { mesh: sheetChladni, sheetMode: 6, pos: [0.0, -0.82, -0.35], rot: [0.14, 0.0, 0.0], scale: [1, 1, 1], color: [0.855, 0.805, 0.685], accent: [0.58, 0.35, 0.12], checkClearance: false },
        { name: "escher-ring-a", mesh: escherOuter, sheetMode: 0, pos: [0.0, 0.72, -0.35], rot: [0.62 + t * 0.20, t * 0.26, 0.25], scale: [1, 1, 1], color: [0.62, 0.44, 0.18], accent: [0.85, 0.65, 0.32], clearR: 0.92, innerVoidR: 0.80 },
        { name: "escher-ring-b", mesh: escherMid,   sheetMode: 0, pos: [0.0, 0.72, -0.35], rot: [-0.48 - t * 0.24, 0.82 + t * 0.18, -0.22], scale: [1, 1, 1], color: [0.42, 0.30, 0.14], accent: [0.80, 0.58, 0.28], clearR: 0.66, innerVoidR: 0.57 },
        { name: "escher-poly",   mesh: escherInner, sheetMode: 0, pos: [0.0, 0.72, -0.35], rot: [-t * 0.28, 0.45 + t * 0.22, -0.35], scale: [1, 1, 1], color: [0.26, 0.22, 0.18], accent: [0.76, 0.56, 0.24], clearR: 0.48 },
      ],
    },

    // Scene 6: Wires and the Sacred (Catenary Utility Grids Against Twilight Sky, ma Negative Space & 60Hz Hum)
    {
      id: "wires-twilight-ma",
      camera: (t, px, py) => ({
        // Upward low-angle Ozu pillow-shot framing open twilight sky and asymmetric utility pole + catenary lines
        eye: [(px - 0.5) * 0.62 + Math.sin(t * 0.12) * 0.10, -0.25 + (0.5 - py) * 0.28, 5.20],
        target: [-0.25, 1.18, -2.20],
        fov: 42.0,
      }),
      items: () => [
        // Main foreground-right residential utility pole + double cross-arms + porcelain insulators + 60Hz transformer
        { name: "pole-main",         mesh: utilityPole,  sheetMode: 0, pos: [1.55, 0.15, -1.78], rot: [0.0, 0.0, 0.015], scale: [1, 1, 1], color: [0.11, 0.09, 0.08], accent: [0.95, 0.52, 0.22], checkClearance: false },
        { name: "crossarm-upper",    mesh: crossArm,     sheetMode: 0, pos: [1.55, 2.16, -1.54], rot: [0.0, 0.0, 0.0],   scale: [1, 1, 1], color: [0.13, 0.10, 0.09], accent: [0.95, 0.55, 0.24], checkClearance: false },
        { name: "crossarm-lower",    mesh: crossArm,     sheetMode: 0, pos: [1.55, 1.42, -1.54], rot: [0.0, 0.0, 0.0],   scale: [0.90, 1, 1], color: [0.13, 0.10, 0.09], accent: [0.95, 0.55, 0.24], checkClearance: false },
        { name: "insul-u1",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 - 0.92, 2.29, -1.54], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.09 },
        { name: "insul-u2",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 - 0.28, 2.29, -1.54], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.09 },
        { name: "insul-u3",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 + 0.36, 2.29, -1.54], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.09 },
        { name: "insul-u4",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 + 0.96, 2.29, -1.54], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.09 },
        { name: "insul-l1",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 - 0.82, 1.55, -1.54], rot: [0, 0, 0], scale: [0.9, 0.9, 0.9], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.08 },
        { name: "insul-l2",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 + 0.12, 1.55, -1.54], rot: [0, 0, 0], scale: [0.9, 0.9, 0.9], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.08 },
        { name: "insul-l3",          mesh: insulatorPin, sheetMode: 0, pos: [1.55 + 0.86, 1.55, -1.54], rot: [0, 0, 0], scale: [0.9, 0.9, 0.9], color: [0.86, 0.88, 0.92], accent: [0.98, 0.68, 0.34], clearR: 0.08 },
        { name: "transformer-60hz",  mesh: transformer,  sheetMode: 0, pos: [1.14, 0.58, -1.58], rot: [0, 0.25, 0], scale: [1, 1, 1], color: [0.18, 0.20, 0.24], accent: [0.98, 0.56, 0.22], clearR: 0.42 },
        // Distant down-street secondary pole
        { name: "pole-distant",      mesh: utilityPole,  sheetMode: 0, pos: [-3.10, -0.35, -4.98], rot: [0.0, 0.0, -0.02], scale: [0.88, 0.92, 0.88], color: [0.08, 0.07, 0.09], accent: [0.85, 0.42, 0.20], checkClearance: false },
        { name: "crossarm-dist-top", mesh: crossArm,     sheetMode: 0, pos: [-3.10, 1.56, -4.76], rot: [0.0, 0.0, 0.0],    scale: [0.86, 1, 1], color: [0.09, 0.08, 0.10], accent: [0.85, 0.42, 0.20], checkClearance: false },
        // Tadao Ando smooth architectural concrete parapet wall on lower-left with vertical sky-slit gap
        { name: "ando-parapet-l1",   mesh: andoParapet,  sheetMode: 0, pos: [-3.65, -0.92, -1.35], rot: [0, 0.24, 0], scale: [1, 1, 1], color: [0.14, 0.15, 0.18], accent: [0.95, 0.54, 0.24], clearR: 1.15 },
        { name: "ando-parapet-l2",   mesh: andoParapet,  sheetMode: 0, pos: [-1.72, -1.08, -1.85], rot: [0, 0.24, 0], scale: [0.46, 0.92, 1.0], color: [0.14, 0.15, 0.18], accent: [0.95, 0.54, 0.24], clearR: 0.72 },
        // 12 Real 3D Catenary cables (y = a * cosh(s / a)) swaying in dusk breeze
        { name: "catenary-grid",     mesh: catenaryMesh, sheetMode: 8, pos: [0, 0, 0], rot: [0, 0, 0], scale: [1, 1, 1], color: [0.06, 0.06, 0.08], accent: [0.98, 0.58, 0.26], checkClearance: false },
      ],
    },
  ];

  return scenes;
}

/* ============================================================================
   5. WEBGL2 PROGRAM & HDR FBO COMPILER
   ============================================================================ */

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const info = gl.getShaderInfoLog(sh);
    gl.deleteShader(sh);
    throw new Error(`WebGL2 shader compile error: ${info}`);
  }
  return sh;
}

function createProgram(gl, vsSrc, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, vsSrc);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    const info = gl.getProgramInfoLog(prog);
    gl.deleteProgram(prog);
    throw new Error(`WebGL2 program link error: ${info}`);
  }
  return prog;
}

function createSceneFbo(gl, w, h, useFloat16, useFloatLinear) {
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);

  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  if (useFloat16) {
    const filter = useFloatLinear ? gl.LINEAR : gl.NEAREST;
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA16F, w, h, 0, gl.RGBA, gl.HALF_FLOAT, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  } else {
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  }
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);

  const depthRb = gl.createRenderbuffer();
  gl.bindRenderbuffer(gl.RENDERBUFFER, depthRb);
  gl.renderbufferStorage(gl.RENDERBUFFER, gl.DEPTH_COMPONENT24, w, h);
  gl.framebufferRenderbuffer(gl.FRAMEBUFFER, gl.DEPTH_ATTACHMENT, gl.RENDERBUFFER, depthRb);

  const status = gl.checkFramebufferStatus(gl.FRAMEBUFFER);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  if (status !== gl.FRAMEBUFFER_COMPLETE) {
    gl.deleteFramebuffer(fbo);
    gl.deleteTexture(tex);
    gl.deleteRenderbuffer(depthRb);
    return null;
  }
  return { fbo, tex, depthRb, width: w, height: h };
}

function destroySceneFbo(gl, target) {
  if (!target) return;
  gl.deleteFramebuffer(target.fbo);
  gl.deleteTexture(target.tex);
  gl.deleteRenderbuffer(target.depthRb);
}

/* ============================================================================
   6. INITIALIZE ENGINE, PAGE-TO-THEME ROUTING, SCROLL ESTUARY & AUDIT HOOKS
   ============================================================================ */

function detectInitialThemeId() {
  const explicit = document.documentElement.dataset.v5Theme
    || document.querySelector("[data-v5-theme]")?.dataset.v5Theme;
  if (explicit && THEME_BY_ID.has(explicit)) return explicit;

  const path = (window.location.pathname || "/").toLowerCase();
  const lm = document.querySelector("[data-landmark]")?.dataset.landmark || "";

  if (lm === "buildlang" || path.includes("buildlang") || path.includes("architecture") || path.includes("benchmarks") || path.includes("models") || path.includes("tools")) {
    return "olivetti-instrument";
  }
  if (lm === "superframe" || path.includes("superframe") || path.includes("playground")) {
    return "turner-cedar-storm";
  }
  if (lm === "flywheel" || path.includes("flywheel") || path.includes("security")) {
    return "seattle-sodium-rain";
  }
  if (lm === "cmmns" || path.includes("cmmns") || path.includes("essays-history")) {
    return "wires-twilight-ma";
  }
  if (path.includes("low-water") || path.includes("person")) {
    return "piranesi-oil-lantern";
  }
  if (path.includes("publications") || path.includes("explainers") || path.includes("studies") || path.includes("articulate") || path.includes("essays-verification") || path.includes("research")) {
    return "chladni-rag-plate";
  }
  return "bryce-dichroic";
}

function applyStageScheme(stageEl, themeObj) {
  const root = document.documentElement;
  root.dataset.v5Scheme = themeObj.scheme;
  root.dataset.v5ActiveTheme = themeObj.id;
  if (stageEl) {
    stageEl.dataset.v5StageScheme = themeObj.scheme;
    stageEl.style.setProperty("--v3-pigment", themeObj.pigment);
    stageEl.style.setProperty("--v3-shade", themeObj.shade);
  }
  // Sync dial aria-pressed state & caption
  for (const btn of document.querySelectorAll(".v5-dial-btn")) {
    btn.setAttribute("aria-pressed", btn.dataset.v5Dial === themeObj.id ? "true" : "false");
  }
  for (const cap of document.querySelectorAll(".v5-dial-caption")) {
    cap.textContent = `${themeObj.title}: ${themeObj.caption}`;
  }
}

function mountWorldDial(stageEl, initialThemeId, onSelect) {
  if (!stageEl || stageEl.querySelector(".v5-world-dial")) return;
  const nav = document.createElement("div");
  nav.className = "v5-world-dial";
  nav.setAttribute("role", "region");
  nav.setAttribute("aria-label", "Visual design philosophy");

  const list = document.createElement("div");
  list.className = "v5-dial-list";
  for (const t of THEMES) {
    const btn = document.createElement("button");
    btn.type = "button";
    btn.className = "v5-dial-btn";
    btn.dataset.v5Dial = t.id;
    btn.setAttribute("aria-pressed", t.id === initialThemeId ? "true" : "false");
    btn.textContent = t.shortLabel;
    btn.addEventListener("click", () => onSelect(t.id, t.defaultTransition));
    list.appendChild(btn);
  }

  const cap = document.createElement("p");
  cap.className = "v5-dial-caption";
  const initObj = THEME_BY_ID.get(initialThemeId) || THEMES[0];
  cap.textContent = `${initObj.title}: ${initObj.caption}`;

  nav.appendChild(list);
  nav.appendChild(cap);
  stageEl.appendChild(nav);
}

function upgradeSheetHeadIfRequested() {
  if (document.body.dataset.v5Mount !== "sheet") return null;
  const head = document.querySelector(".ds-sheet-head");
  if (!head || head.classList.contains("v5-sheet-stage")) return head;
  head.classList.add("v5-sheet-stage");

  const inner = document.createElement("div");
  inner.className = "v5-sheet-stage-inner";
  while (head.firstChild) {
    inner.appendChild(head.firstChild);
  }

  const media = document.createElement("div");
  media.className = "v3-stage-media";
  media.setAttribute("aria-hidden", "true");
  const scrim = document.createElement("div");
  scrim.className = "v3-stage-scrim";
  media.appendChild(scrim);

  head.appendChild(media);
  head.appendChild(inner);
  return head;
}

function bootLive3DMultiWorld() {
  upgradeSheetHeadIfRequested();
  const isHome = document.body.classList.contains("world-home") && Boolean(document.querySelector(".v3-opening"));
  const hostStage = document.querySelector(".v3-opening, .v3-flagship, .v5-sheet-stage");
  if (!hostStage && !isHome) return;

  const canvas = document.createElement("canvas");
  canvas.className = "v5-webgl-canvas";
  canvas.setAttribute("aria-hidden", "true");

  if (isHome) {
    const globalWrap = document.createElement("div");
    globalWrap.className = "v5-global-viewport";
    globalWrap.setAttribute("aria-hidden", "true");
    globalWrap.appendChild(canvas);
    document.body.insertBefore(globalWrap, document.body.firstChild);
  } else {
    const mediaBox = hostStage.querySelector(".v3-stage-media") || hostStage;
    mediaBox.insertBefore(canvas, mediaBox.firstChild);
  }

  const gl = canvas.getContext("webgl2", {
    alpha: false,
    antialias: false,
    depth: false,
    stencil: false,
    powerPreference: "high-performance",
    preserveDrawingBuffer: false,
  });

  if (!gl) {
    // Graceful degradation: static high-res plates & CSS remain untouched
    canvas.remove();
    return;
  }

  const hasFloatFbo = Boolean(gl.getExtension("EXT_color_buffer_float"));
  const hasFloatLinear = Boolean(gl.getExtension("OES_texture_float_linear"));

  let skyProg, meshProg, compProg, emptyVao, scenes;
  try {
    skyProg = createProgram(gl, FULLSCREEN_VERT, SKY_FRAG);
    meshProg = createProgram(gl, MESH_VERT, MESH_FRAG);
    compProg = createProgram(gl, FULLSCREEN_VERT, COMP_FRAG);
    emptyVao = gl.createVertexArray();
    scenes = buildAllThemeScenes(gl);
  } catch (err) {
    console.warn("[live-3d-worlds] WebGL2 shader fallback:", err);
    canvas.remove();
    return;
  }

  const skyLoc = {
    uRes: gl.getUniformLocation(skyProg, "uRes"),
    uTime: gl.getUniformLocation(skyProg, "uTime"),
    uTheme: gl.getUniformLocation(skyProg, "uTheme"),
    uPointer: gl.getUniformLocation(skyProg, "uPointer"),
    uPackHdr: gl.getUniformLocation(skyProg, "uPackHdr"),
  };
  const meshLoc = {
    uVP: gl.getUniformLocation(meshProg, "uVP"),
    uModel: gl.getUniformLocation(meshProg, "uModel"),
    uNormalMat: gl.getUniformLocation(meshProg, "uNormalMat"),
    uCamPos: gl.getUniformLocation(meshProg, "uCamPos"),
    uTime: gl.getUniformLocation(meshProg, "uTime"),
    uTheme: gl.getUniformLocation(meshProg, "uTheme"),
    uPointer: gl.getUniformLocation(meshProg, "uPointer"),
    uBaseColor: gl.getUniformLocation(meshProg, "uBaseColor"),
    uAccentColor: gl.getUniformLocation(meshProg, "uAccentColor"),
    uSheetMode: gl.getUniformLocation(meshProg, "uSheetMode"),
    uPackHdr: gl.getUniformLocation(meshProg, "uPackHdr"),
  };
  const compLoc = {
    uTexA: gl.getUniformLocation(compProg, "uTexA"),
    uTexB: gl.getUniformLocation(compProg, "uTexB"),
    uRes: gl.getUniformLocation(compProg, "uRes"),
    uTime: gl.getUniformLocation(compProg, "uTime"),
    uTrans: gl.getUniformLocation(compProg, "uTrans"),
    uTransMode: gl.getUniformLocation(compProg, "uTransMode"),
    uThemeA: gl.getUniformLocation(compProg, "uThemeA"),
    uThemeB: gl.getUniformLocation(compProg, "uThemeB"),
    uPackHdr: gl.getUniformLocation(compProg, "uPackHdr"),
  };

  let fboA = null, fboB = null, packHdr = hasFloatFbo ? 0 : 1;

  function ensureTargets() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(1.65, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.min(2560, Math.round((rect.width || window.innerWidth) * dpr)));
    const h = Math.max(200, Math.min(1600, Math.round((rect.height || window.innerHeight) * dpr)));
    if (canvas.width === w && canvas.height === h && fboA && fboB) return;

    canvas.width = w;
    canvas.height = h;
    destroySceneFbo(gl, fboA);
    destroySceneFbo(gl, fboB);

    if (hasFloatFbo) {
      fboA = createSceneFbo(gl, w, h, true, hasFloatLinear);
      fboB = createSceneFbo(gl, w, h, true, hasFloatLinear);
    }
    if (!fboA || !fboB) {
      destroySceneFbo(gl, fboA);
      destroySceneFbo(gl, fboB);
      packHdr = 1;
      fboA = createSceneFbo(gl, w, h, false, false);
      fboB = createSceneFbo(gl, w, h, false, false);
    }
  }

  const initialId = detectInitialThemeId();
  const initialTheme = THEME_BY_ID.get(initialId) || THEMES[0];
  let themeA = initialTheme.index;
  let themeB = initialTheme.index;
  let transProgress = 0.0;
  let transMode = initialTheme.defaultTransition;
  let transActive = false;
  let transStartMs = 0;
  let transDurationMs = 920;
  let manualLockUntil = 0;
  let frozenOverride = null;

  let ptrX = 0.52, ptrY = 0.42, targetPtrX = 0.52, targetPtrY = 0.42;
  const startMs = performance.now();

  function triggerTheme(nextId, requestedMode, opts = {}) {
    const nextObj = THEME_BY_ID.get(nextId);
    if (!nextObj) return;
    if (opts.manual) manualLockUntil = performance.now() + 9000;
    frozenOverride = null;

    const currentEffective = transActive && transProgress > 0.5 ? themeB : themeA;
    if (opts.immediate || REDUCED() || currentEffective === nextObj.index) {
      themeA = nextObj.index;
      themeB = nextObj.index;
      transProgress = 0.0;
      transActive = false;
      applyStageScheme(hostStage, nextObj);
      if (REDUCED()) renderFrame(performance.now());
      return;
    }

    themeA = currentEffective;
    themeB = nextObj.index;
    transMode = typeof requestedMode === "number" ? (requestedMode & 3) : nextObj.defaultTransition;
    transProgress = 0.0;
    transActive = true;
    transStartMs = performance.now();
    transDurationMs = opts.durationMs || 920;
    applyStageScheme(hostStage, nextObj);
  }

  mountWorldDial(hostStage, initialId, (id, mode) => triggerTheme(id, mode, { manual: true }));
  applyStageScheme(hostStage, initialTheme);

  // Wire Horizon links on index.html to trigger signature physical shader transitions
  const HORIZON_MAP = [
    { match: "buildlang",  theme: "olivetti-instrument", mode: 1 },
    { match: "flywheel",   theme: "seattle-sodium-rain", mode: 2 },
    { match: "superframe", theme: "turner-cedar-storm",  mode: 0 },
    { match: "playground", theme: "turner-cedar-storm",  mode: 0 },
    { match: "low-water",  theme: "piranesi-oil-lantern", mode: 3 },
    { match: "cmmns",      theme: "wires-twilight-ma",   mode: 1 },
    { match: "articulate", theme: "chladni-rag-plate",   mode: 3 },
  ];
  for (const link of document.querySelectorAll(".v3-world-link")) {
    const href = (link.getAttribute("href") || "").toLowerCase();
    const hit = HORIZON_MAP.find((m) => href.includes(m.match));
    if (hit) {
      const go = () => triggerTheme(hit.theme, hit.mode, { durationMs: 780 });
      link.addEventListener("pointerenter", go);
      link.addEventListener("focus", go);
    }
  }
  document.querySelector(".v3-horizon")?.addEventListener("pointerleave", () => {
    if (window.scrollY < window.innerHeight * 0.45 && performance.now() > manualLockUntil) {
      triggerTheme("bryce-dichroic", 0, { durationMs: 820 });
    }
  });

  // Scroll-coupled philosophy transitions across index.html domain landmarks
  if (isHome) {
    const SCROLL_ZONES = [
      { sel: ".v3-opening",              theme: "bryce-dichroic",       mode: 0 },
      { sel: "#epistemics-constellation", theme: "wires-twilight-ma",   mode: 1 },
      { sel: "#exhibit-hall",            theme: "turner-cedar-storm",   mode: 0 },
      { sel: "#lm-buildlang",            theme: "olivetti-instrument",  mode: 1 },
      { sel: "#lm-flywheel",             theme: "seattle-sodium-rain",  mode: 2 },
      { sel: "#lm-engine",               theme: "turner-cedar-storm",   mode: 0 },
      { sel: "#lm-game",                 theme: "piranesi-oil-lantern", mode: 3 },
      { sel: "#lm-security",             theme: "seattle-sodium-rain",  mode: 2 },
      { sel: "#site",                    theme: "chladni-rag-plate",    mode: 3 },
    ];
    let lastScrollTheme = initialId;
    const onScroll = () => {
      if (performance.now() < manualLockUntil) return;
      const midY = window.innerHeight * 0.46;
      let best = SCROLL_ZONES[0];
      let bestDist = Infinity;
      for (const z of SCROLL_ZONES) {
        const el = document.querySelector(z.sel);
        if (!el) continue;
        const r = el.getBoundingClientRect();
        if (r.top <= midY && r.bottom >= midY) {
          best = z;
          bestDist = 0;
          break;
        }
        const d = Math.min(Math.abs(r.top - midY), Math.abs(r.bottom - midY));
        if (d < bestDist) {
          bestDist = d;
          best = z;
        }
      }
      if (best && best.theme !== lastScrollTheme) {
        lastScrollTheme = best.theme;
        triggerTheme(best.theme, best.mode, { durationMs: 980 });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  window.addEventListener("pointermove", (e) => {
    targetPtrX = Math.max(0.05, Math.min(0.95, e.clientX / Math.max(1, window.innerWidth)));
    targetPtrY = Math.max(0.05, Math.min(0.95, e.clientY / Math.max(1, window.innerHeight)));
  }, { passive: true });

  window.addEventListener("resize", () => {
    ensureTargets();
    if (REDUCED()) renderFrame(performance.now());
  }, { passive: true });

  function renderSingleSceneToFbo(targetFbo, sceneIdx, timeSec) {
    const sc = scenes[sceneIdx] || scenes[0];
    const w = targetFbo.width, h = targetFbo.height;

    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo.fbo);
    gl.viewport(0, 0, w, h);
    gl.disable(gl.BLEND);
    gl.disable(gl.DEPTH_TEST);
    gl.depthMask(false);

    // Sub-pass 1A: Physical Sky / Horizon / Lamp-Cone / Drafting-Paper Ground
    gl.useProgram(skyProg);
    gl.uniform2f(skyLoc.uRes, w, h);
    gl.uniform1f(skyLoc.uTime, timeSec);
    gl.uniform1i(skyLoc.uTheme, sceneIdx);
    gl.uniform2f(skyLoc.uPointer, ptrX, ptrY);
    gl.uniform1i(skyLoc.uPackHdr, packHdr);
    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);

    // Sub-pass 1B: High-Tessellation Bevelled 3D Meshes & GPU-Displaced Dynamic Sheets
    gl.enable(gl.DEPTH_TEST);
    gl.depthFunc(gl.LEQUAL);
    gl.depthMask(true);
    gl.clearDepth(1.0);
    gl.clear(gl.DEPTH_BUFFER_BIT);

    const cam = sc.camera(timeSec, ptrX, ptrY);
    const proj = mat4Perspective((cam.fov * Math.PI) / 180.0, w / Math.max(1, h), 0.25, 80.0);
    const view = mat4LookAt(cam.eye, cam.target, [0, 1, 0]);
    const vp = mat4Mul(proj, view);

    gl.useProgram(meshProg);
    gl.uniformMatrix4fv(meshLoc.uVP, false, vp);
    gl.uniform3f(meshLoc.uCamPos, cam.eye[0], cam.eye[1], cam.eye[2]);
    gl.uniform1f(meshLoc.uTime, timeSec);
    gl.uniform1i(meshLoc.uTheme, sceneIdx);
    gl.uniform2f(meshLoc.uPointer, ptrX, ptrY);
    gl.uniform1i(meshLoc.uPackHdr, packHdr);

    const items = sc.items(timeSec);
    for (let i = 0; i < items.length; i++) {
      const it = items[i];
      if (it.transparent) {
        gl.enable(gl.BLEND);
        gl.blendFunc(gl.SRC_ALPHA, gl.ONE_MINUS_SRC_ALPHA);
        gl.depthMask(false);
      } else {
        gl.disable(gl.BLEND);
        gl.depthMask(true);
      }
      if (it.mesh.watertight) {
        gl.enable(gl.CULL_FACE);
        gl.cullFace(gl.BACK);
      } else {
        gl.disable(gl.CULL_FACE);
      }

      const model = mat4ComposeTRS(
        it.pos[0], it.pos[1], it.pos[2],
        it.rot[0], it.rot[1], it.rot[2],
        it.scale[0], it.scale[1], it.scale[2]
      );
      const nMat = mat3NormalFromMat4(model);

      gl.uniformMatrix4fv(meshLoc.uModel, false, model);
      gl.uniformMatrix3fv(meshLoc.uNormalMat, false, nMat);
      gl.uniform3f(meshLoc.uBaseColor, it.color[0], it.color[1], it.color[2]);
      gl.uniform3f(meshLoc.uAccentColor, it.accent[0], it.accent[1], it.accent[2]);
      gl.uniform1i(meshLoc.uSheetMode, it.sheetMode || 0);

      gl.bindVertexArray(it.mesh.vao);
      gl.drawElements(gl.TRIANGLES, it.mesh.indexCount, gl.UNSIGNED_INT, 0);
    }

    gl.disable(gl.CULL_FACE);
    gl.disable(gl.BLEND);
    gl.depthMask(true);
  }

  function renderFrame(now) {
    if (IS_PLAIN()) return;
    ensureTargets();
    if (!fboA || !fboB) return;

    const timeSec = frozenOverride ? frozenOverride.timeSec : (REDUCED() ? 4.2 : (now - startMs) * 0.001);
    ptrX += (targetPtrX - ptrX) * 0.06;
    ptrY += (targetPtrY - ptrY) * 0.06;

    if (frozenOverride) {
      themeA = frozenOverride.themeA;
      themeB = frozenOverride.themeB;
      transProgress = frozenOverride.progress;
      transMode = frozenOverride.mode;
      transActive = transProgress > 0.001 && transProgress < 0.999;
    } else if (transActive) {
      const raw = Math.min(1.0, Math.max(0.0, (now - transStartMs) / transDurationMs));
      // Smooth quintic ease-in-out for organic physical flow
      transProgress = raw < 0.5
        ? 16.0 * raw * raw * raw * raw * raw
        : 1.0 - Math.pow(-2.0 * raw + 2.0, 5.0) * 0.5;
      if (raw >= 1.0) {
        themeA = themeB;
        transProgress = 0.0;
        transActive = false;
      }
    }

    renderSingleSceneToFbo(fboA, themeA, timeSec);
    if (transActive && transProgress > 0.001) {
      renderSingleSceneToFbo(fboB, themeB, timeSec);
    }

    // Pass 2: Philosophy Finish + Physical Estuary/Prism/Rain/Ink Transition + AgX Soft-Shoulder Tone-Map
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    gl.useProgram(compProg);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, fboA.tex);
    gl.uniform1i(compLoc.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, (transActive ? fboB : fboA).tex);
    gl.uniform1i(compLoc.uTexB, 1);

    gl.uniform2f(compLoc.uRes, canvas.width, canvas.height);
    gl.uniform1f(compLoc.uTime, timeSec);
    gl.uniform1f(compLoc.uTrans, transActive ? transProgress : 0.0);
    gl.uniform1i(compLoc.uTransMode, transMode);
    gl.uniform1i(compLoc.uThemeA, themeA);
    gl.uniform1i(compLoc.uThemeB, themeB);
    gl.uniform1i(compLoc.uPackHdr, packHdr);

    gl.bindVertexArray(emptyVao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  let visible = true;
  if (!isHome) {
    new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
    }, { threshold: 0.01 }).observe(hostStage);
  }

  function loop(now) {
    if (!REDUCED() && !IS_PLAIN() && visible && !document.hidden) {
      renderFrame(now);
    }
    requestAnimationFrame(loop);
  }

  ensureTargets();
  renderFrame(performance.now());
  document.documentElement.dataset.v5Webgl = "ready";
  requestAnimationFrame(loop);

  // Deterministic inspection, transition staging, and zero-clipping audit API
  window.__v5Worlds = {
    themes: THEMES.map((t) => t.id),
    transitions: TRANSITION_NAMES,
    setTheme(id, opts = {}) {
      triggerTheme(id, opts.mode, { immediate: Boolean(opts.immediate), manual: true, durationMs: opts.durationMs });
      renderFrame(performance.now());
    },
    setTransitionState(fromId, toId, progress, mode = 0, timeSec = 5.4) {
      const a = THEME_BY_ID.get(fromId) || THEMES[0];
      const b = THEME_BY_ID.get(toId) || THEMES[1];
      manualLockUntil = performance.now() + 60000;
      frozenOverride = {
        themeA: a.index,
        themeB: b.index,
        progress: Math.max(0.0, Math.min(1.0, progress)),
        mode: mode & 3,
        timeSec,
      };
      applyStageScheme(hostStage, progress >= 0.5 ? b : a);
      renderFrame(performance.now());
    },
    clearOverride() {
      frozenOverride = null;
      manualLockUntil = 0;
    },
    auditScene(timeSec = 5.4) {
      const prevFrozen = frozenOverride;
      const curA = themeA, curB = themeB, curP = transProgress, curM = transMode;
      frozenOverride = { themeA: curA, themeB: curB, progress: transActive ? curP : 0.0, mode: curM, timeSec };
      renderFrame(performance.now());

      const w = canvas.width, h = canvas.height;
      const pixels = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, pixels);

      let clipped255Pixels = 0;
      let nonBlackPixels = 0;
      let maxChannel = 0;
      let sumLum = 0;
      const totalPx = w * h;
      for (let i = 0; i < pixels.length; i += 4) {
        const r = pixels[i], g = pixels[i + 1], b = pixels[i + 2];
        const peak = Math.max(r, g, b);
        if (peak > maxChannel) maxChannel = peak;
        if (r === 255 || g === 255 || b === 255) clipped255Pixels++;
        if (peak > 6) nonBlackPixels++;
        sumLum += 0.2126 * r + 0.7152 * g + 0.0722 * b;
      }

      // Audit 3D mesh pairwise clearance & camera near-plane clearance across all 7 scenes
      let meshCollisions = 0;
      let minNearClearance = Infinity;
      let totalTriangles = 0;
      let totalVertices = 0;

      for (const sc of scenes) {
        const cam = sc.camera(timeSec, 0.5, 0.5);
        const items = sc.items(timeSec);
        for (const it of items) {
          totalTriangles += it.mesh.triCount;
          totalVertices += it.mesh.vertCount;
          if (it.clearR) {
            const camD = Math.hypot(
              it.pos[0] - cam.eye[0],
              it.pos[1] - cam.eye[1],
              it.pos[2] - cam.eye[2]
            ) - it.clearR;
            if (camD < minNearClearance) minNearClearance = camD;
          }
        }
        const solids = items.filter((x) => x.clearR && x.checkClearance !== false);
        for (let i = 0; i < solids.length; i++) {
          for (let j = i + 1; j < solids.length; j++) {
            const a = solids[i], b = solids[j];
            const centerDist = Math.hypot(
              a.pos[0] - b.pos[0],
              a.pos[1] - b.pos[1],
              a.pos[2] - b.pos[2]
            );
            // Concentric gimballed rings/shells sit inside outer ring's innerVoidR cleanly
            if (centerDist < 0.05 && (a.innerVoidR || b.innerVoidR)) {
              const outer = (a.innerVoidR || 0) > (b.innerVoidR || 0) ? a : b;
              const inner = outer === a ? b : a;
              if ((outer.innerVoidR || 0) <= inner.clearR) meshCollisions++;
            } else if (centerDist < (a.clearR + b.clearR) * 0.82) {
              meshCollisions++;
            }
          }
        }
      }

      frozenOverride = prevFrozen;
      return {
        webgl2: true,
        hdrFormat: packHdr === 0 ? "RGBA16F" : "RGBA8-ReinhardPack",
        width: w,
        height: h,
        activeTheme: THEMES[curA]?.id,
        clipped255Pixels,
        maxChannelValue: maxChannel,
        meanLuminance255: +(sumLum / Math.max(1, totalPx)).toFixed(2),
        nonBlackRatio: +(nonBlackPixels / Math.max(1, totalPx)).toFixed(4),
        meshCollisions,
        minCameraClearance: +minNearClearance.toFixed(3),
        nearPlane: 0.25,
        totalSceneTriangles: totalTriangles,
        totalSceneVertices: totalVertices,
      };
    },
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootLive3DMultiWorld, { once: true });
} else {
  bootLive3DMultiWorld();
}
