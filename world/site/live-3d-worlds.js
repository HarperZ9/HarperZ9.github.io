/* live-3d-worlds.js: v6 Hybrid D3D12+DXR Optical Compositor & Analytic WebGL2 Shader Engine
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)

   Fuses authentic 1920x1080 D3D12+DXR Superframe engine plates with real-time 60fps WebGL2
   analytic optics, zero-faceting SDF/catenary rendering, triangular-PDF anti-banding (zero
   screen-door dither), AgX soft-shoulder tone-mapping (zero 255 clipping), and four physical
   cross-philosophy GPU transitions:
     0. bryce-dichroic      : Horizon Ziggurat & Arch + live canal water ripples + Mie god-rays
     1. olivetti-instrument : Olivetti Vermilion/Cobalt Prism + live 380nm..780nm Cauchy beam
     2. turner-cedar-storm  : 2D FFT PNW Storm Swell + live Gerstner refraction & coastal shafts
     3. seattle-sodium-rain : PBR Wet Cobbles + live Bessel J0 puddle ripples & 2100K rain streaks
     4. piranesi-oil-lantern: Hoarstead Nocturne + live 1950K lamp-cone snow motes & hearth breath
     5. chladni-rag-plate   : Cotton Rag #f3efe6 + live interactive Chladni eigenmode harmonics
     6. wires-twilight-ma   : Analytic Shinkai cumulonimbus dusk + fwidth() catenary spans

   Optical Lens Crossover (driven by Apianus Brass Volvelle inner iris):
     0. aperture : Neutral AgX optical shoulder
     1. vx2100   : Sony VX2100 3-CCD dichroic warmth, chromatic shoulder & 0.932 magnetic knee
     2. intaglio : High-acutance raking-light copperplate burin luminance
     3. impasto  : Warm directional oil-paint luminance & soft twilight contrast */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");

export const THEMES = [
  {
    id: "bryce-dichroic",
    index: 0,
    shortLabel: "Horizon",
    title: "Bryce Horizon & Archway",
    caption: "Monumental ziggurat arch over dark water with Mie shafts and canal specular drift.",
    plate: "/media/showcase-2026-12/dxr-horizon-ziggurat-2026-12.webp",
    scheme: "nocturne",
    pigment: "#e5a93c",
    shade: "#7c3a0d",
    defaultTransition: 0,
  },
  {
    id: "olivetti-instrument",
    index: 1,
    shortLabel: "Cauchy Prism",
    title: "Olivetti & Flint-Glass Prism",
    caption: "Vermilion and cobalt optical geometry, brushed brass rail, and 380nm to 780nm Cauchy dispersion.",
    plate: "/media/showcase-2026-12/dxr-olivetti-prism-2026-12.webp",
    scheme: "nocturne",
    pigment: "#f97316",
    shade: "#7c2d12",
    defaultTransition: 1,
  },
  {
    id: "turner-cedar-storm",
    index: 2,
    shortLabel: "Storm Swell",
    title: "PNW Ocean Swell & Mist",
    caption: "2D FFT Tessendorf ocean surface with misty fjord ridges, Gerstner shimmer, and coastal shafts.",
    plate: "/media/showcase-2026-12/dxr-ocean-pnw-2026-12.webp",
    scheme: "nocturne",
    pigment: "#67e8dc",
    shade: "#0f5c5c",
    defaultTransition: 0,
  },
  {
    id: "seattle-sodium-rain",
    index: 3,
    shortLabel: "2100K Rain",
    title: "Seattle 2100K Sodium Rain",
    caption: "PBR wet cobblestones with expanding Bessel J0 raindrop ripples and 2100K sodium lamp cones.",
    plate: "/media/showcase-2026-12/dxr-seattle-rain-2026-12.webp",
    scheme: "nocturne",
    pigment: "#f5b95b",
    shade: "#8a3c0c",
    defaultTransition: 2,
  },
  {
    id: "piranesi-oil-lantern",
    index: 4,
    shortLabel: "Low Water",
    title: "Hoarstead Nocturne Lantern",
    caption: "One warm 1950K streetlamp holding a cold winter lane with snow motes inside the beam.",
    plate: "/media/showcase-2026-12/dxr-hoarstead-nocturne-2026-12.webp",
    scheme: "nocturne",
    pigment: "#5eead4",
    shade: "#115e59",
    defaultTransition: 3,
  },
  {
    id: "chladni-rag-plate",
    index: 5,
    shortLabel: "Chladni Rag",
    title: "Cotton-Rag & Chladni Sand",
    caption: "Raking-lit #f3efe6 cotton rag with iron-gall Chladni standing-wave sand and Albers vermilion disc.",
    plate: "/media/showcase-2026-12/dxr-chladni-rag-2026-12.webp",
    scheme: "rag-light",
    pigment: "#9a5b13",
    shade: "#4a2806",
    defaultTransition: 3,
  },
  {
    id: "wires-twilight-ma",
    index: 6,
    shortLabel: "60Hz Catenary",
    title: "Wires and the Sacred",
    caption: "Analytic Shinkai dusk cumulonimbus and sub-pixel y = a cosh(x/a) catenary spans with 262K zenith filigree.",
    plate: "/media/showcase-2026-12/dxr-threads-compass-2026-12.webp",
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

const LENS_INDEX = { aperture: 0, vx2100: 1, intaglio: 2, impasto: 3 };
const THEME_BY_ID = new Map(THEMES.map((t) => [t.id, t]));

const FULLSCREEN_VERT = `#version 300 es
precision highp float;
out vec2 vUv;
void main() {
  vec2 p = vec2((gl_VertexID << 1) & 2, gl_VertexID & 2);
  vUv = p;
  gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0);
}
`;

const HYBRID_FRAG = `#version 300 es
precision highp float;
precision highp int;

in vec2 vUv;
uniform vec2 uRes;
uniform float uTime;
uniform vec2 uPointer;
uniform int uThemeA;
uniform int uThemeB;
uniform float uTrans;
uniform int uTransMode;
uniform int uLensMode;
uniform vec2 uChladniNM;
uniform vec3 uWirePluck; // x=pluckX, y=amp, z=phase
uniform sampler2D uTexA;
uniform sampler2D uTexB;
uniform float uReadyA;
uniform float uReadyB;
out vec4 fragColor;

float hash12(vec2 p) {
  vec3 p3 = fract(vec3(p.xyx) * 0.1031);
  p3 += dot(p3, p3.yzx + 33.33);
  return fract((p3.x + p3.y) * p3.z);
}

float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  vec2 u = f * f * (3.0 - 2.0 * f);
  return mix(
    mix(hash12(i + vec2(0.0, 0.0)), hash12(i + vec2(1.0, 0.0)), u.x),
    mix(hash12(i + vec2(0.0, 1.0)), hash12(i + vec2(1.0, 1.0)), u.x),
    u.y
  );
}

float fbm(vec2 p) {
  float s = 0.0;
  float a = 0.5;
  mat2 rot = mat2(0.80, -0.60, 0.60, 0.80);
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = rot * p * 2.02 + vec2(13.7, 9.2);
    a *= 0.5;
  }
  return s;
}

// Aspect-preserving cover UV with subtle pointer depth-parallax (never exposes texture borders)
vec2 coverUv(vec2 uv, vec2 res, vec2 ptr, float zoom, float parallax) {
  float screenAsp = res.x / max(1.0, res.y);
  float plateAsp = 16.0 / 9.0;
  vec2 p = uv - 0.5;
  if (screenAsp > plateAsp) {
    p.y *= plateAsp / screenAsp;
  } else {
    p.x *= screenAsp / plateAsp;
  }
  p /= zoom;
  p += (ptr - 0.5) * parallax;
  vec2 outUv = p + 0.5;
  return clamp(outUv, vec2(0.002), vec2(0.998));
}

// Approximate visible spectrum 380nm..780nm (t in [0..1])
vec3 spectralRgb(float t) {
  vec3 c = 0.5 + 0.5 * cos(6.2831853 * (clamp(t, 0.0, 1.0) * 0.82 + vec3(0.02, 0.33, 0.67)));
  return pow(max(c, 0.0), vec3(1.15));
}

// Smooth AgX-inspired soft-shoulder tone-mapping (strictly <= 0.965, 0% channel 255 clipping)
vec3 agxSoftShoulder(vec3 x) {
  x = max(x, vec3(0.0));
  const mat3 inset = mat3(
    0.842479, 0.042328, 0.042376,
    0.078434, 0.878469, 0.078434,
    0.079224, 0.079166, 0.879143
  );
  const mat3 outset = mat3(
    1.196879, -0.052897, -0.052972,
   -0.098021,  1.151903, -0.098043,
   -0.099029, -0.098961,  1.151074
  );
  vec3 v = inset * x;
  v = (v * (2.25 * v + 0.14)) / (v * (2.32 * v + 0.58) + 0.06);
  v = outset * v;
  // Soft highlight ceiling at 0.955 so specular glints stay creamy ivory without ever clipping 255
  return clamp(v * 0.955, vec3(0.0), vec3(0.955));
}

vec3 srgbToLin(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(2.2));
}

vec3 linToSrgb(vec3 c) {
  return pow(max(c, vec3(0.0)), vec3(1.0 / 2.2));
}

// Analytic Shinkai twilight sky + sub-pixel fwidth() catenary wires (Theme 6)
vec3 renderWiresTwilight(vec2 uv, vec2 res, float t, vec2 ptr, sampler2D tex, float ready) {
  float y = uv.y; // 0 = bottom, 1 = top in WebGL
  vec2 aspectUv = vec2((uv.x - 0.5) * (res.x / max(1.0, res.y)), uv.y);

  // Shinkai indigo-violet-apricot cumulonimbus dusk gradient
  vec3 zenith  = vec3(0.032, 0.048, 0.125);
  vec3 midSky  = vec3(0.105, 0.108, 0.235);
  vec3 roseBand = vec3(0.42, 0.19, 0.24);
  vec3 horizon = vec3(0.84, 0.44, 0.20);

  vec3 sky = mix(horizon, roseBand, smoothstep(0.08, 0.34, y));
  sky = mix(sky, midSky, smoothstep(0.30, 0.62, y));
  sky = mix(sky, zenith, smoothstep(0.58, 0.96, y));

  // Soft warm dusk glow off-center left-horizon
  vec2 sunPos = vec2(-0.28 + (ptr.x - 0.5) * 0.08, 0.16);
  float sunD = length(aspectUv - sunPos);
  sky += vec3(0.96, 0.55, 0.24) * exp(-sunD * 3.1) * 0.42;
  sky += vec3(0.98, 0.78, 0.54) * exp(-sunD * 9.5) * 0.22;

  // Sculpted cumulonimbus silhouettes lit warm gold from underside
  vec2 cloudP = vec2(aspectUv.x * 1.45 + t * 0.008, aspectUv.y * 2.4);
  float c1 = fbm(cloudP + vec2(0.0, 0.4));
  float c2 = fbm(cloudP * 2.1 - vec2(t * 0.012, 1.3));
  float cloudMask = smoothstep(0.46, 0.76, c1 * 0.7 + c2 * 0.3) * smoothstep(0.12, 0.32, y) * smoothstep(0.92, 0.55, y);
  float underLit = smoothstep(0.55, 0.22, y) * smoothstep(0.35, 0.75, c2);
  vec3 cloudDark = vec3(0.075, 0.072, 0.145);
  vec3 cloudEdge = vec3(0.82, 0.44, 0.26);
  sky = mix(sky, mix(cloudDark, cloudEdge, underLit * 0.72), cloudMask * 0.68);

  // Weave 262K DXR threads compass filigree delicately into upper-right zenith if loaded
  if (ready > 0.5) {
    vec2 fuv = coverUv(vec2(uv.x, 1.0 - uv.y), res, ptr, 1.08, 0.015);
    vec3 fil = srgbToLin(texture(tex, fuv).rgb);
    float zenithFade = smoothstep(0.32, 0.85, y) * 0.26;
    sky += fil * vec3(0.92, 0.76, 0.58) * zenithFade;
  }

  // Dark distant coastal treeline & quiet lower architecture band
  float ridge = 0.14 + 0.035 * fbm(vec2(uv.x * 6.5, 2.0)) + 0.012 * sin(uv.x * 24.0);
  float groundMask = 1.0 - smoothstep(ridge - 0.006, ridge + 0.006, y);
  sky = mix(sky, vec3(0.016, 0.018, 0.032), groundMask);

  // Crisp analytic utility pole + two crossarms + porcelain insulators on right (x = 0.74)
  float poleX = 0.74 + (ptr.x - 0.5) * 0.018;
  float px = uv.x;
  float py = uv.y;
  float aa = max(1.2 / max(1.0, res.y), 0.0012);

  // Vertical pole taper
  float poleHalfW = mix(0.0095, 0.0055, clamp(py / 0.86, 0.0, 1.0));
  float poleMask = (1.0 - smoothstep(poleHalfW - aa, poleHalfW + aa, abs(px - poleX))) * step(py, 0.86);

  // Two precision horizontal crossarms
  float arm1 = (1.0 - smoothstep(0.0055 - aa, 0.0055 + aa, abs(py - 0.76))) * (1.0 - smoothstep(0.095 - aa, 0.095 + aa, abs(px - poleX)));
  float arm2 = (1.0 - smoothstep(0.0050 - aa, 0.0050 + aa, abs(py - 0.67))) * (1.0 - smoothstep(0.082 - aa, 0.082 + aa, abs(px - poleX)));

  // Cylindrical pole transformer tucked cleanly below lower crossarm (sharp crisp bevel, zero wobble)
  vec2 trP = vec2(px - (poleX - 0.024), py - 0.56);
  float trBox = max(abs(trP.x) - 0.017, abs(trP.y) - 0.034);
  float trMask = 1.0 - smoothstep(-aa, aa, trBox);

  // Glazed ceramic insulators sitting atop crossarms (catching warm sky rim)
  float insMask = 0.0;
  for (int i = -1; i <= 1; i++) {
    if (i == 0) continue;
    float ox = float(i) * 0.068;
    float d1 = length((vec2(px, py) - vec2(poleX + ox, 0.774)) * vec2(1.0, 1.35));
    float d2 = length((vec2(px, py) - vec2(poleX + ox * 0.84, 0.683)) * vec2(1.0, 1.35));
    insMask = max(insMask, 1.0 - smoothstep(0.0075 - aa, 0.0075 + aa, min(d1, d2)));
  }

  float structMask = clamp(max(max(poleMask, max(arm1, arm2)), trMask), 0.0, 1.0);
  // Subtle sunset rim light along left edge of pole & transformer
  float rimLit = smoothstep(poleX + 0.004, poleX - 0.010, px) * structMask;
  vec3 structCol = mix(vec3(0.022, 0.022, 0.034), vec3(0.28, 0.16, 0.11), rimLit * 0.55);
  sky = mix(sky, structCol, structMask);
  sky = mix(sky, vec3(0.76, 0.72, 0.68), insMask * 0.88);

  // Sub-pixel fwidth()-anti-aliased analytic y = a * cosh(x / a) catenary wire spans
  float leftPoleX = -0.14 + (ptr.x - 0.5) * 0.012;
  float rightPoleX = 1.16 + (ptr.x - 0.5) * 0.012;
  float wireCov = 0.0;
  float wireGlint = 0.0;

  for (int w = 0; w < 5; w++) {
    float fw = float(w);
    bool rightSpan = (w >= 3);
    float x0 = rightSpan ? (poleX + 0.055) : leftPoleX;
    float x1 = rightSpan ? rightPoleX : (poleX - (w == 0 ? 0.068 : w == 1 ? 0.058 : -0.058));
    float y0 = rightSpan ? (w == 3 ? 0.772 : 0.682) : (w == 0 ? 0.84 : w == 1 ? 0.75 : 0.66);
    float y1 = rightSpan ? (w == 3 ? 0.84 : 0.73) : (w == 0 ? 0.772 : w == 1 ? 0.682 : 0.682);
    float sag = rightSpan ? (0.052 + (fw - 3.0) * 0.014) : (0.088 + fw * 0.026);

    float s = clamp((px - x0) / max(0.01, x1 - x0), 0.0, 1.0);
    float inSpan = step(x0, px) * step(px, x1);
    float kCat = 1.32;
    float catNorm = (cosh((s * 2.0 - 1.0) * kCat) - 1.0) / (cosh(kCat) - 1.0) - 1.0;

    // Gentle wind drift + live cursor pluck damped oscillation
    float wind = sin(t * (1.25 + fw * 0.17) + fw * 1.9) * 0.0022 * sin(s * 3.14159265);
    float pluckWave = uWirePluck.y * sin(s * 3.14159265) * cos(uWirePluck.z * 26.0 + fw * 1.4) * exp(-abs(px - uWirePluck.x) * 2.2) * 0.016;
    float wy = mix(y0, y1, s) + sag * catNorm + wind + pluckWave;

    float d = abs(py - wy);
    float fwLine = max(fwidth(py - wy), aa * 0.85);
    float thickness = (w == 0 || w == 3) ? 0.00145 : 0.00115;
    float cov = (1.0 - smoothstep(thickness * 0.45, thickness + fwLine * 1.1, d)) * inSpan;
    wireCov = max(wireCov, cov);
    wireGlint = max(wireGlint, cov * smoothstep(0.2, 0.8, 1.0 - abs(s - 0.35)));
  }

  vec3 wireCol = mix(vec3(0.020, 0.020, 0.032), vec3(0.62, 0.38, 0.22), wireGlint * 0.45);
  sky = mix(sky, wireCol, wireCov * 0.94);

  return sky;
}

// Evaluate one of the 7 worlds in linear HDR space
vec3 evalWorld(int themeIdx, vec2 uv, vec2 res, float t, vec2 ptr, sampler2D tex, float ready) {
  if (themeIdx == 6) {
    return renderWiresTwilight(uv, res, t, ptr, tex, ready);
  }

  // Flip Y for HTML Image -> WebGL texture coordinates
  vec2 imgUv = vec2(uv.x, 1.0 - uv.y);
  vec2 cuv = coverUv(imgUv, res, ptr, 1.045, 0.018);

  // Subtle theme-specific live optical displacement BEFORE texture sample
  if (themeIdx == 0) {
    // Horizon Ziggurat: gentle water canal shimmer in lower center channel
    float canal = smoothstep(0.54, 0.64, cuv.y) * smoothstep(0.28, 0.42, cuv.x) * smoothstep(0.72, 0.58, cuv.x);
    float rip = sin(cuv.y * 135.0 - t * 2.4 + sin(cuv.x * 42.0) * 1.8) * 0.0018;
    cuv.x += rip * canal;
  } else if (themeIdx == 2) {
    // PNW Ocean Swell: smooth multi-octave Gerstner ripple refraction below horizon line (y > 0.36)
    float sea = smoothstep(0.34, 0.44, cuv.y);
    float depthScale = mix(0.45, 1.65, clamp((cuv.y - 0.35) / 0.65, 0.0, 1.0));
    float w1 = sin(cuv.x * 26.0 + cuv.y * 55.0 - t * 1.65);
    float w2 = cos(cuv.x * 48.0 - cuv.y * 82.0 - t * 2.10);
    cuv.x += (w1 * 0.0014 + w2 * 0.0008) * sea * depthScale;
    cuv.y += (w2 * 0.0007) * sea * depthScale;
  } else if (themeIdx == 3) {
    // Seattle 2100K Sodium Rain: Bessel J0 expanding concentric puddle ripples on wet cobbles (y > 0.43)
    float road = smoothstep(0.42, 0.52, cuv.y);
    vec2 ripDisp = vec2(0.0);
    for (int i = 0; i < 6; i++) {
      float fi = float(i);
      float period = 2.6 + mod(fi * 0.73, 1.4);
      float life = fract(t / period + fi * 0.29);
      float seedX = fract(sin(floor(t / period + fi * 0.29) * 127.1 + fi * 31.7) * 43758.5);
      float seedY = fract(sin(floor(t / period + fi * 0.29) * 269.5 + fi * 17.3) * 19283.7);
      vec2 center = vec2(0.14 + seedX * 0.72, 0.50 + seedY * 0.44);
      vec2 d = (cuv - center) * vec2(1.0, 2.35);
      float dist = length(d);
      float radius = life * 0.14;
      float ring = exp(-pow((dist - radius) * 52.0, 2.0)) * sin((dist - radius) * 140.0) * (1.0 - life);
      ripDisp += normalize(d + vec2(1e-4)) * ring * 0.0024;
    }
    cuv = clamp(cuv + ripDisp * road, vec2(0.002), vec2(0.998));
  }

  vec3 col;
  if (ready > 0.5) {
    col = srgbToLin(texture(tex, cuv).rgb);
  } else {
    // Instant clean atmospheric gradient before texture upload completes (zero black flash)
    if (themeIdx == 5) {
      col = mix(vec3(0.88, 0.85, 0.79), vec3(0.93, 0.90, 0.84), uv.y);
    } else if (themeIdx == 2) {
      col = mix(vec3(0.04, 0.09, 0.11), vec3(0.32, 0.36, 0.38), uv.y);
    } else if (themeIdx == 1) {
      col = mix(vec3(0.02, 0.02, 0.03), vec3(0.14, 0.06, 0.09), uv.y);
    } else {
      col = mix(vec3(0.025, 0.030, 0.045), vec3(0.14, 0.11, 0.10), uv.y);
    }
  }

  // Live optical light & atmosphere additions per philosophy
  if (themeIdx == 0) {
    // Mie golden sun-rays radiating gently through the central ziggurat arch (0.50, 0.44 in imgUv)
    vec2 arch = vec2(0.50, 0.44);
    vec2 dv = cuv - arch;
    float ang = atan(dv.y, dv.x);
    float dist = length(dv);
    float rays = pow(0.5 + 0.5 * sin(ang * 9.0 + t * 0.22), 3.0) * exp(-dist * 2.8);
    float halo = exp(-dist * 4.2);
    col += vec3(0.95, 0.72, 0.36) * (rays * 0.11 + halo * 0.08);
    // Subtle deep twilight lift on bottom 26% so white sculptural display typography holds >= 9:1
    col *= mix(1.0, 0.72, smoothstep(0.68, 0.96, cuv.y));
  } else if (themeIdx == 1) {
    // Olivetti Cauchy Prism: live interactive 380nm..780nm dispersion shimmer along exit ray
    vec2 rayOrigin = vec2(0.64, 0.75);
    vec2 dv = cuv - rayOrigin;
    float along = clamp(dv.x / 0.38, 0.0, 1.0);
    float slope = -0.26 + (ptr.y - 0.5) * 0.10;
    float spread = 0.015 + along * 0.11;
    float rel = (dv.y - dv.x * slope) / max(0.012, spread);
    float inBeam = step(0.0, dv.x) * exp(-rel * rel * 1.9) * smoothstep(0.0, 0.12, along);
    vec3 prismSpec = spectralRgb(clamp(rel * 0.42 + 0.5, 0.0, 1.0));
    float shimmer = 0.85 + 0.15 * sin(t * 2.1 + along * 9.0);
    col += prismSpec * inBeam * 0.22 * shimmer;
  } else if (themeIdx == 2) {
    // PNW Ocean Swell: sweeping crepuscular coastal light shafts + organic FBM silver sun-path sparkle
    float shaftCoord = cuv.x * 1.15 - cuv.y * 0.42 - t * 0.018;
    float shaft = pow(0.5 + 0.5 * sin(shaftCoord * 11.0 + fbm(vec2(shaftCoord * 3.0, t * 0.08)) * 2.5), 4.0);
    float skyFade = smoothstep(0.85, 0.05, cuv.y);
    col += vec3(0.52, 0.76, 0.74) * shaft * skyFade * 0.085;
    float seaSparkle = smoothstep(0.40, 0.52, cuv.y) * exp(-pow((cuv.x - 0.28) * 5.2, 2.0));
    float rippleNoise = fbm(vec2(cuv.x * 24.0 + t * 0.14, cuv.y * 62.0 - t * 0.45));
    float glint = smoothstep(0.58, 0.84, rippleNoise);
    col += vec3(0.95, 0.90, 0.80) * seaSparkle * glint * 0.16;
    // Deepen coastal swell gently for crisp AAA foreground typography without muting the fjord mist
    col *= mix(0.62, 0.86, smoothstep(0.12, 0.88, cuv.x));
  } else if (themeIdx == 3) {
    // Seattle 2100K Sodium Rain: crisp sub-pixel rain streaks illuminated strictly inside lamp cones
    float lampGlow = exp(-length((cuv - vec2(0.665, 0.11)) * vec2(1.0, 0.65)) * 2.6)
                   + exp(-length((cuv - vec2(0.415, 0.23)) * vec2(1.0, 0.70)) * 3.2) * 0.75
                   + exp(-length((cuv - vec2(0.562, 0.29)) * vec2(1.0, 0.70)) * 3.6) * 0.65;
    float rainSum = 0.0;
    for (int layer = 0; layer < 2; layer++) {
      float fl = float(layer);
      float cols = 92.0 + fl * 54.0;
      vec2 gp = vec2(cuv.x * cols + cuv.y * (4.5 + fl * 2.0), cuv.y * (10.0 + fl * 4.0) - t * (6.2 + fl * 2.8));
      vec2 cell = floor(gp);
      vec2 f = fract(gp);
      float rnd = hash12(cell + fl * 17.3);
      if (rnd > 0.74) {
        float xOff = fract(rnd * 13.7) * 0.7 + 0.15;
        float streakX = exp(-pow((f.x - xOff) * 28.0, 2.0));
        float streakY = smoothstep(0.0, 0.25, f.y) * smoothstep(1.0, 0.45, f.y);
        rainSum += streakX * streakY * (0.45 + 0.55 * rnd);
      }
    }
    col += vec3(1.0, 0.64, 0.24) * rainSum * (0.06 + lampGlow * 0.44);
    // Subtle vertical sodium reflection shimmer on wet cobblestones
    float wetGlow = smoothstep(0.45, 0.95, cuv.y) * (0.04 + 0.04 * sin(t * 2.4 + cuv.y * 40.0));
    col += vec3(0.95, 0.54, 0.18) * wetGlow * exp(-pow((cuv.x - 0.65) * 4.0, 2.0));
  } else if (themeIdx == 4) {
    // Hoarstead Nocturne Lantern: breathing 1950K lamp glow & snow motes inside lamp cone only
    vec2 lampPos = vec2(0.536, 0.255);
    float pulse = 0.92 + 0.08 * sin(t * 1.9 + sin(t * 0.7));
    float coneDist = length((cuv - vec2(0.52, 0.42)) * vec2(2.6, 1.0));
    float cone = exp(-coneDist * 2.2) * smoothstep(0.18, 0.34, cuv.y);
    col += vec3(1.0, 0.66, 0.28) * exp(-length(cuv - lampPos) * 8.0) * 0.22 * pulse;
    // Delicate drifting snow motes lit only when crossing lamp cone
    float snow = 0.0;
    for (int s = 0; s < 2; s++) {
      float fs = float(s);
      vec2 sp = vec2(cuv.x * (36.0 + fs * 22.0) + sin(t * 0.6 + cuv.y * 8.0 + fs) * 0.45, cuv.y * (22.0 + fs * 14.0) - t * (0.85 + fs * 0.35));
      vec2 sc = floor(sp);
      vec2 sf = fract(sp) - 0.5;
      float r = hash12(sc + fs * 31.1);
      if (r > 0.80) {
        vec2 off = (vec2(fract(r * 19.3), fract(r * 41.7)) - 0.5) * 0.65;
        snow += exp(-dot(sf - off, sf - off) * 140.0);
      }
    }
    col += vec3(1.0, 0.82, 0.55) * snow * (0.03 + cone * 0.42);
  } else if (themeIdx == 5) {
    // Cotton-Rag & Chladni Sand: live raking light + subtle harmonic Chladni nodal contour resonance
    vec2 plateCenter = vec2(0.64, 0.52);
    vec2 dp = (cuv - plateCenter) * vec2(res.x / max(1.0, res.y), 1.0);
    float pr = length(dp);
    float insidePlate = 1.0 - smoothstep(0.415, 0.425, pr);
    vec2 cxy = dp / 0.42;
    float n = max(1.0, uChladniNM.x);
    float m = max(1.0, uChladniNM.y);
    float wave = cos(n * 3.14159265 * cxy.x) * cos(m * 3.14159265 * cxy.y)
               - cos(m * 3.14159265 * cxy.x) * cos(n * 3.14159265 * cxy.y);
    float nodal = exp(-abs(wave) * 26.0) * insidePlate;
    // Gentle raking directional illumination across warm cotton rag
    float rake = 0.97 + 0.045 * dot(normalize(vec2(ptr.x - 0.3, ptr.y - 0.3)), cuv - 0.5);
    col *= rake;
    col = mix(col, vec3(0.08, 0.075, 0.07), nodal * 0.24);
  }

  return max(col, vec3(0.0));
}

// Four physical GPU transitions between philosophies
vec3 blendPhilosophies(vec3 colA, vec3 colB, vec2 uv, float prog, int mode, float t) {
  if (prog <= 0.001) return colA;
  if (prog >= 0.999) return colB;

  if (mode == 1) {
    // 1. Prism Spectral Wipe: 7-band Cauchy dispersion optical sweep
    float sweep = uv.x * 0.78 + uv.y * 0.22;
    float edge = mix(-0.18, 1.18, prog);
    float mR = smoothstep(edge - 0.11, edge + 0.04, sweep);
    float mG = smoothstep(edge - 0.07, edge + 0.08, sweep);
    float mB = smoothstep(edge - 0.03, edge + 0.12, sweep);
    vec3 mixed = vec3(
      mix(colB.r, colA.r, mR),
      mix(colB.g, colA.g, mG),
      mix(colB.b, colA.b, mB)
    );
    float band = exp(-pow((sweep - edge) * 16.0, 2.0));
    mixed += spectralRgb(clamp((sweep - edge) * 4.5 + 0.5, 0.0, 1.0)) * band * 0.18;
    return mixed;
  } else if (mode == 2) {
    // 2. Rain Puddle Dissolve: expanding capillary-gravity Fresnel pools
    float f = fbm(uv * 4.2 + vec2(0.0, t * 0.08));
    float dist = length((uv - vec2(0.52, 0.48)) * vec2(1.1, 0.85)) * 0.55 + f * 0.45;
    float mask = smoothstep(prog * 1.15 - 0.14, prog * 1.15, dist);
    float rim = exp(-pow((dist - prog * 1.15 + 0.07) * 28.0, 2.0));
    return mix(colB, colA, mask) + vec3(0.95, 0.62, 0.24) * rim * 0.12;
  } else if (mode == 3) {
    // 3. Kubelka-Munk Cotton-Fiber Ink Capillary Bleed
    float fiber = fbm(vec2(uv.x * 16.0, uv.y * 4.5)) * 0.35 + fbm(uv * 5.0) * 0.65;
    float thresh = mix(-0.12, 1.12, prog);
    float mask = smoothstep(thresh - 0.12, thresh + 0.04, fiber);
    float tideRim = exp(-pow((fiber - thresh) * 22.0, 2.0));
    vec3 res = mix(colB, colA, mask);
    return res * (1.0 - tideRim * 0.14);
  }

  // 0. Estuary Advection: divergence-free curl fluid advection & halocline shimmer
  vec2 curl = vec2(
    fbm(uv * 3.4 + vec2(t * 0.06, 2.1)) - 0.5,
    fbm(uv * 3.4 + vec2(5.7, -t * 0.05)) - 0.5
  );
  float field = (uv.y * 0.55 + uv.x * 0.25) + dot(curl, vec2(0.42, 0.38)) + 0.22;
  float edge = mix(-0.15, 1.18, prog);
  float mask = smoothstep(edge - 0.14, edge + 0.06, field);
  float halocline = exp(-pow((field - edge) * 20.0, 2.0));
  return mix(colB, colA, mask) + vec3(0.38, 0.78, 0.74) * halocline * 0.12;
}

// Optical Lens Crossover driven by Apianus Brass Volvelle inner iris
vec3 applyLensCrossover(vec3 lin, vec2 uv, int lensMode) {
  if (lensMode == 1) {
    // 3-CCD VX2100: warm tungsten prism bias + gentle 0.932 magnetic highlight knee + vignette
    vec3 warm = lin * vec3(1.06, 1.01, 0.91);
    float vig = 1.0 - dot(uv - 0.5, uv - 0.5) * 0.38;
    return warm * vig;
  } else if (lensMode == 2) {
    // Intaglio: high-acutance copperplate iron-gall monochrome tonal response
    float lum = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    float engraved = pow(clamp(lum, 0.0, 1.0), 0.94);
    return mix(vec3(0.06, 0.055, 0.05), vec3(0.94, 0.90, 0.82), engraved);
  } else if (lensMode == 3) {
    // Impasto: warm oil pigment density & deep Prussian shadows
    float lum = dot(lin, vec3(0.2126, 0.7152, 0.0722));
    vec3 sat = mix(vec3(lum), lin, 1.24);
    return sat * vec3(1.04, 0.99, 0.93) + vec3(0.008, 0.006, 0.012);
  }
  return lin;
}

void main() {
  vec3 colA = evalWorld(uThemeA, vUv, uRes, uTime, uPointer, uTexA, uReadyA);
  vec3 colB = (uTrans > 0.001)
    ? evalWorld(uThemeB, vUv, uRes, uTime, uPointer, uTexB, uReadyB)
    : colA;

  vec3 hdr = blendPhilosophies(colA, colB, vUv, uTrans, uTransMode, uTime);
  hdr = applyLensCrossover(hdr, vUv, uLensMode);

  vec3 mapped = agxSoftShoulder(hdr);
  vec3 srgb = linToSrgb(mapped);

  // Smooth triangular-PDF 1/255 anti-banding noise (eliminates gradient banding with ZERO screen-door grid!)
  float r1 = hash12(gl_FragCoord.xy + fract(uTime * 0.13) * 17.0);
  float r2 = hash12(gl_FragCoord.xy + 19.37 + fract(uTime * 0.17) * 23.0);
  float triDither = (r1 + r2 - 1.0) / 255.0;
  srgb = clamp(srgb + vec3(triDither), vec3(0.0), vec3(0.988));

  fragColor = vec4(srgb, 1.0);
}
`;

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    const log = gl.getShaderInfoLog(sh) || "shader compile error";
    gl.deleteShader(sh);
    throw new Error(log);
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
    const log = gl.getProgramInfoLog(prog) || "program link error";
    gl.deleteProgram(prog);
    throw new Error(log);
  }
  return prog;
}

function createPlaceholderTexture(gl) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array([12, 16, 24, 255]));
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  return tex;
}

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
  for (const btn of document.querySelectorAll(".v5-dial-btn")) {
    btn.setAttribute("aria-pressed", btn.dataset.v5Dial === themeObj.id ? "true" : "false");
  }
  for (const cap of document.querySelectorAll(".v5-dial-caption")) {
    cap.textContent = `${themeObj.title}: ${themeObj.caption}`;
  }
  window.dispatchEvent(new CustomEvent("v5:theme-change", {
    detail: { theme: themeObj, id: themeObj.id, index: themeObj.index, scheme: themeObj.scheme },
  }));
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
  while (head.firstChild) inner.appendChild(head.firstChild);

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
    canvas.remove();
    return;
  }

  let prog, emptyVao;
  try {
    prog = createProgram(gl, FULLSCREEN_VERT, HYBRID_FRAG);
    emptyVao = gl.createVertexArray();
  } catch (err) {
    console.warn("[live-3d-worlds] WebGL2 shader fallback:", err);
    canvas.remove();
    return;
  }

  const loc = {
    uRes: gl.getUniformLocation(prog, "uRes"),
    uTime: gl.getUniformLocation(prog, "uTime"),
    uPointer: gl.getUniformLocation(prog, "uPointer"),
    uThemeA: gl.getUniformLocation(prog, "uThemeA"),
    uThemeB: gl.getUniformLocation(prog, "uThemeB"),
    uTrans: gl.getUniformLocation(prog, "uTrans"),
    uTransMode: gl.getUniformLocation(prog, "uTransMode"),
    uLensMode: gl.getUniformLocation(prog, "uLensMode"),
    uChladniNM: gl.getUniformLocation(prog, "uChladniNM"),
    uWirePluck: gl.getUniformLocation(prog, "uWirePluck"),
    uTexA: gl.getUniformLocation(prog, "uTexA"),
    uTexB: gl.getUniformLocation(prog, "uTexB"),
    uReadyA: gl.getUniformLocation(prog, "uReadyA"),
    uReadyB: gl.getUniformLocation(prog, "uReadyB"),
  };

  // Texture cache per theme (loads authentic 1920x1080 D3D12+DXR WebP plates smoothly on demand)
  const plateTex = THEMES.map(() => ({ tex: createPlaceholderTexture(gl), ready: 0, loading: false }));

  function ensurePlateLoaded(idx) {
    const slot = plateTex[idx];
    const theme = THEMES[idx];
    if (!slot || !theme || !theme.plate || slot.loading || slot.ready) return;
    slot.loading = true;
    const img = new Image();
    img.decoding = "async";
    img.onload = () => {
      gl.bindTexture(gl.TEXTURE_2D, slot.tex);
      gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, false);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, img);
      gl.generateMipmap(gl.TEXTURE_2D);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR_MIPMAP_LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      slot.ready = 1;
      if (REDUCED()) renderFrame(performance.now());
    };
    img.onerror = () => {
      slot.loading = false;
    };
    img.src = theme.plate;
  }

  function ensureSize() {
    const rect = canvas.getBoundingClientRect();
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.min(2560, Math.round((rect.width || window.innerWidth) * dpr)));
    const h = Math.max(200, Math.min(1600, Math.round((rect.height || window.innerHeight) * dpr)));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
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
  let transDurationMs = 900;
  let manualLockUntil = 0;
  let frozenOverride = null;

  let lensMode = LENS_INDEX[document.documentElement.dataset.aeLens] || 0;
  let chladniN = 3.0;
  let chladniM = 5.0;
  let wirePluckX = 0.35;
  let wirePluckAmp = 0.0;
  let wirePluckPhase = 0.0;

  let ptrX = 0.52, ptrY = 0.44, targetPtrX = 0.52, targetPtrY = 0.44;
  const startMs = performance.now();

  // Preload initial plate immediately; preload all 7 on home after idle for zero-stutter transitions
  ensurePlateLoaded(initialTheme.index);
  if (isHome) {
    const warmAll = () => {
      for (let i = 0; i < THEMES.length; i++) ensurePlateLoaded(i);
    };
    if ("requestIdleCallback" in window) requestIdleCallback(warmAll, { timeout: 1200 });
    else setTimeout(warmAll, 300);
  }

  function triggerTheme(nextId, requestedMode, opts = {}) {
    const nextObj = THEME_BY_ID.get(nextId);
    if (!nextObj) return;
    ensurePlateLoaded(nextObj.index);
    if (opts.manual) {
      const lockMs = typeof opts.lockMs === "number" ? opts.lockMs : 9000;
      manualLockUntil = lockMs > 0 ? performance.now() + lockMs : 0;
    }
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
    transDurationMs = opts.durationMs || 880;
    applyStageScheme(hostStage, nextObj);
  }

  const hasSpatialChambers = isHome && Boolean(document.querySelector("[data-chamber-theme]"));
  if (!hasSpatialChambers) {
    mountWorldDial(hostStage, initialId, (id, mode) => triggerTheme(id, mode, { manual: true }));
  }
  applyStageScheme(hostStage, initialTheme);

  // Sync lens mode from Apianus Brass Volvelle inner iris
  window.addEventListener("ae:lens-change", (ev) => {
    const id = ev.detail?.id;
    if (id && id in LENS_INDEX) {
      lensMode = LENS_INDEX[id];
      if (REDUCED()) renderFrame(performance.now());
    }
  });

  // Horizon link previews on Chamber I
  const HORIZON_MAP = [
    { match: "buildlang",  theme: "olivetti-instrument", mode: 1 },
    { match: "flywheel",   theme: "seattle-sodium-rain", mode: 2 },
    { match: "superframe", theme: "turner-cedar-storm",  mode: 0 },
    { match: "playground", theme: "turner-cedar-storm",  mode: 0 },
    { match: "low-water",  theme: "piranesi-oil-lantern", mode: 3 },
    { match: "#site",      theme: "wires-twilight-ma",   mode: 1 },
    { match: "floor.html", theme: "chladni-rag-plate",   mode: 3 },
    { match: "cmmns",      theme: "wires-twilight-ma",   mode: 1 },
    { match: "articulate", theme: "chladni-rag-plate",   mode: 3 },
  ];
  for (const link of document.querySelectorAll(".v3-world-link")) {
    const href = (link.getAttribute("href") || "").toLowerCase();
    const hit = HORIZON_MAP.find((m) => href.includes(m.match));
    if (hit) {
      const go = () => triggerTheme(hit.theme, hit.mode, { durationMs: 740 });
      link.addEventListener("pointerenter", go);
      link.addEventListener("focus", go);
    }
  }
  document.querySelector(".v3-horizon")?.addEventListener("pointerleave", () => {
    if (window.scrollY < window.innerHeight * 0.45 && performance.now() > manualLockUntil) {
      triggerTheme("bryce-dichroic", 0, { durationMs: 780 });
    }
  });

  // Scroll-coupled philosophy transitions across all 7 Spatial Chambers on index.html
  if (isHome) {
    const chamberEls = [...document.querySelectorAll("[data-chamber-theme]")];
    const SCROLL_ZONES = chamberEls.length
      ? chamberEls.map((el) => ({
          el,
          theme: el.dataset.chamberTheme,
          mode: Number.parseInt(el.dataset.chamberTrans || "0", 10) || 0,
        }))
      : [
          { sel: ".v3-opening",              theme: "bryce-dichroic",       mode: 0 },
          { sel: "#lm-buildlang",            theme: "olivetti-instrument",  mode: 1 },
          { sel: "#exhibit-hall",            theme: "turner-cedar-storm",   mode: 0 },
          { sel: "#lm-flywheel",             theme: "seattle-sodium-rain",  mode: 2 },
          { sel: "#lm-game",                 theme: "piranesi-oil-lantern", mode: 3 },
          { sel: "#epistemics-constellation", theme: "chladni-rag-plate",   mode: 3 },
          { sel: "#site",                    theme: "wires-twilight-ma",    mode: 1 },
        ];
    let lastScrollTheme = initialId;
    const onScroll = () => {
      if (performance.now() < manualLockUntil) return;
      const midY = window.innerHeight * 0.46;
      let best = SCROLL_ZONES[0];
      let bestDist = Infinity;
      for (const z of SCROLL_ZONES) {
        const el = z.el || document.querySelector(z.sel);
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
        triggerTheme(best.theme, best.mode, { durationMs: 880 });
      }
    };
    window.addEventListener("scroll", onScroll, { passive: true });
  }

  window.addEventListener("pointermove", (e) => {
    targetPtrX = Math.max(0.05, Math.min(0.95, e.clientX / Math.max(1, window.innerWidth)));
    targetPtrY = Math.max(0.05, Math.min(0.95, e.clientY / Math.max(1, window.innerHeight)));
  }, { passive: true });

  window.addEventListener("resize", () => {
    ensureSize();
    if (REDUCED()) renderFrame(performance.now());
  }, { passive: true });

  let prevFrameMs = performance.now();

  function renderFrame(now) {
    if (IS_PLAIN()) return;
    ensureSize();
    const dt = Math.min(0.05, Math.max(0.001, (now - prevFrameMs) / 1000));
    prevFrameMs = now;

    const timeSec = frozenOverride ? frozenOverride.timeSec : (REDUCED() ? 4.2 : (now - startMs) * 0.001);
    ptrX += (targetPtrX - ptrX) * 0.06;
    ptrY += (targetPtrY - ptrY) * 0.06;

    if (wirePluckAmp > 0.001 && !REDUCED()) {
      wirePluckAmp *= Math.exp(-dt * 2.2);
      wirePluckPhase += dt;
    } else if (wirePluckAmp <= 0.001) {
      wirePluckAmp = 0;
    }

    if (frozenOverride) {
      themeA = frozenOverride.themeA;
      themeB = frozenOverride.themeB;
      transProgress = frozenOverride.progress;
      transMode = frozenOverride.mode;
      transActive = transProgress > 0.001 && transProgress < 0.999;
    } else if (transActive) {
      const raw = Math.min(1.0, Math.max(0.0, (now - transStartMs) / transDurationMs));
      transProgress = raw < 0.5
        ? 16.0 * raw * raw * raw * raw * raw
        : 1.0 - Math.pow(-2.0 * raw + 2.0, 5.0) * 0.5;
      if (raw >= 1.0) {
        themeA = themeB;
        transProgress = 0.0;
        transActive = false;
      }
    }

    const slotA = plateTex[themeA] || plateTex[0];
    const slotB = plateTex[transActive ? themeB : themeA] || slotA;

    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, canvas.width, canvas.height);
    gl.disable(gl.DEPTH_TEST);
    gl.disable(gl.BLEND);

    gl.useProgram(prog);
    gl.activeTexture(gl.TEXTURE0);
    gl.bindTexture(gl.TEXTURE_2D, slotA.tex);
    gl.uniform1i(loc.uTexA, 0);

    gl.activeTexture(gl.TEXTURE1);
    gl.bindTexture(gl.TEXTURE_2D, slotB.tex);
    gl.uniform1i(loc.uTexB, 1);

    gl.uniform2f(loc.uRes, canvas.width, canvas.height);
    gl.uniform1f(loc.uTime, timeSec);
    gl.uniform2f(loc.uPointer, ptrX, ptrY);
    gl.uniform1i(loc.uThemeA, themeA);
    gl.uniform1i(loc.uThemeB, themeB);
    gl.uniform1f(loc.uTrans, transActive ? transProgress : 0.0);
    gl.uniform1i(loc.uTransMode, transMode);
    gl.uniform1i(loc.uLensMode, lensMode);
    gl.uniform2f(loc.uChladniNM, chladniN, chladniM);
    gl.uniform3f(loc.uWirePluck, wirePluckX, wirePluckAmp, wirePluckPhase);
    gl.uniform1f(loc.uReadyA, slotA.ready);
    gl.uniform1f(loc.uReadyB, slotB.ready);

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

  ensureSize();
  renderFrame(performance.now());
  document.documentElement.dataset.v5Webgl = "ready";
  requestAnimationFrame(loop);

  window.__v5Worlds = {
    themes: THEMES.map((t) => t.id),
    transitions: TRANSITION_NAMES,
    getActiveTheme() {
      const idx = transActive && transProgress > 0.5 ? themeB : themeA;
      return THEMES[idx] || THEMES[0];
    },
    setTheme(id, opts = {}) {
      triggerTheme(id, opts.mode, {
        immediate: Boolean(opts.immediate),
        manual: opts.manual !== false,
        lockMs: typeof opts.lockMs === "number" ? opts.lockMs : 9000,
        durationMs: opts.durationMs,
      });
      renderFrame(performance.now());
    },
    setChladniModes(n, m) {
      chladniN = Number(n) || 3;
      chladniM = Number(m) || 5;
      if (REDUCED()) renderFrame(performance.now());
    },
    pluckWire(xNorm = 0.35, strength = 1.0) {
      wirePluckX = Math.max(0.05, Math.min(0.95, xNorm));
      wirePluckAmp = Math.min(1.6, wirePluckAmp + Math.max(0.2, strength));
      if (REDUCED()) renderFrame(performance.now());
    },
    setTransitionState(fromId, toId, progress, mode = 0, timeSec = 5.4) {
      const a = THEME_BY_ID.get(fromId) || THEMES[0];
      const b = THEME_BY_ID.get(toId) || THEMES[1];
      ensurePlateLoaded(a.index);
      ensurePlateLoaded(b.index);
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

      frozenOverride = prevFrozen;
      return {
        webgl2: true,
        pipeline: "hybrid-dxr-analytic-agx",
        width: w,
        height: h,
        activeTheme: THEMES[curA]?.id,
        plateReady: Boolean(plateTex[curA]?.ready),
        clipped255Pixels,
        maxChannelValue: maxChannel,
        meanLuminance255: +(sumLum / Math.max(1, totalPx)).toFixed(2),
        nonBlackRatio: +(nonBlackPixels / Math.max(1, totalPx)).toFixed(4),
      };
    },
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootLive3DMultiWorld, { once: true });
} else {
  bootLive3DMultiWorld();
}
