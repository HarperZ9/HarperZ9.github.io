/* gpu-multiphysics-bench.js: Live 60fps WebGL2 Multiphysics & Occlusion-Layer Workbench
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   Embedded inside Chamber III (The Playground):
   - Mode 0 (erosion)      : Coupled liquid jet carving & wetting granular snow/sand (WebGL2 ping-pong FBO SWE + angle-of-repose erosion)
   - Mode 1 (vortices)     : Zero-dissipation MacCormack/BFECC + Curl Vorticity Confinement dye vortices (streamline-to-ink-to-pigment & iridescent curl)
   - Mode 2 (cloth-layers) : Interactive 2D sewing pattern driving a live 3D XPBD/Verlet cloth drape + 3D occlusion-ordered RGBA layer inspector weaving Zain's owned Superframe & Hoarstead passes
   - Zero clipped-255 highlights (AgX soft-shoulder ceiling), pauses offscreen, honors prefers-reduced-motion & html.plain */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");

const QUAD_VS = `#version 300 es
precision highp float;
const vec2 POS[3] = vec2[3](vec2(-1.0, -1.0), vec2(3.0, -1.0), vec2(-1.0, 3.0));
out vec2 vUv;
void main() {
  vec2 p = POS[gl_VertexID];
  vUv = p * 0.5 + 0.5;
  gl_Position = vec4(p, 0.0, 1.0);
}
`;

/* ============================================================================
   MODE 0 SHADERS: COUPLED LIQUID JET + GRANULAR SNOW/SAND EROSION (WebGL2 FBO)
   ============================================================================ */

const EROSION_INIT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  float a = hash21(i);
  float b = hash21(i + vec2(1.0, 0.0));
  float c = hash21(i + vec2(0.0, 1.0));
  float d = hash21(i + vec2(1.0, 1.0));
  return mix(mix(a, b, f.x), mix(c, d, f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  mat2 m = mat2(0.80, 0.60, -0.60, 0.80);
  for (int i = 0; i < 5; i++) {
    s += a * vnoise(p);
    p = m * p * 2.07 + 7.13;
    a *= 0.5;
  }
  return s;
}

void main() {
  // Pillowy winter snow mound with organic ridge drifts and fine granular lumps
  vec2 c = vUv - vec2(0.50, 0.52);
  float mound = 0.52 + 0.14 * exp(-dot(c * vec2(1.15, 1.35), c * vec2(1.15, 1.35)) * 2.6);
  float drift = 0.14 * (fbm(vUv * 4.2 + 1.4) - 0.5) + 0.065 * (fbm(vUv * 12.5 + 4.1) - 0.5);
  float clods = 0.025 * (vnoise(vUv * 36.0) - 0.5);
  float snow = clamp(mound + drift + clods, 0.18, 0.88);
  // R = snow height, G = water depth, B = wetness [0..1], A = suspended sediment
  fragColor = vec4(snow, 0.0, 0.0, 0.0);
}
`;

const EROSION_FLUX_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uState;
uniform sampler2D uFlux;
uniform vec2 uTexel;
uniform vec2 uJetPos;
uniform float uJetOn;
uniform float uDt;
out vec4 fragColor;

void main() {
  vec4 sC = texture(uState, vUv);
  vec4 sL = texture(uState, clamp(vUv - vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sR = texture(uState, clamp(vUv + vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sB = texture(uState, clamp(vUv - vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));
  vec4 sT = texture(uState, clamp(vUv + vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));

  float hC = sC.r + sC.g;
  float hL = sL.r + sL.g;
  float hR = sR.r + sR.g;
  float hB = sB.r + sB.g;
  float hT = sT.r + sT.g;

  vec4 f = texture(uFlux, vUv) * 0.94;
  float gPipe = 18.0 * uDt;
  f.x = max(0.0, f.x + gPipe * (hC - hL));
  f.y = max(0.0, f.y + gPipe * (hC - hR));
  f.z = max(0.0, f.z + gPipe * (hC - hB));
  f.w = max(0.0, f.w + gPipe * (hC - hT));

  // Radial outward momentum impulse around pouring liquid column impact
  vec2 dv = vUv - uJetPos;
  float dist = length(dv * vec2(1.0, 1.12));
  if (uJetOn > 0.5 && dist < 0.14 && dist > 0.002) {
    vec2 dir = dv / dist;
    float push = 0.048 * exp(-dist * dist * 165.0);
    f.x += max(0.0, -dir.x) * push;
    f.y += max(0.0,  dir.x) * push;
    f.z += max(0.0, -dir.y) * push;
    f.w += max(0.0,  dir.y) * push;
  }

  float sumF = f.x + f.y + f.z + f.w + 1e-6;
  float k = min(1.0, sC.g / (sumF * uDt * 1.15 + 1e-6));
  f *= k;

  // Edge drainage
  if (vUv.x < uTexel.x * 2.0) f.x = 0.0;
  if (vUv.x > 1.0 - uTexel.x * 2.0) f.y = 0.0;
  if (vUv.y < uTexel.y * 2.0) f.z = 0.0;
  if (vUv.y > 1.0 - uTexel.y * 2.0) f.w = 0.0;

  fragColor = f;
}
`;

const EROSION_UPDATE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uState;
uniform sampler2D uFlux;
uniform vec2 uTexel;
uniform vec2 uJetPos;
uniform float uJetOn;
uniform float uDt;
out vec4 fragColor;

void main() {
  vec4 sC = texture(uState, vUv);
  vec4 fC = texture(uFlux, vUv);
  vec4 fL = texture(uFlux, clamp(vUv - vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 fR = texture(uFlux, clamp(vUv + vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 fB = texture(uFlux, clamp(vUv - vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));
  vec4 fT = texture(uFlux, clamp(vUv + vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));

  float inFlux = fL.y + fR.x + fB.w + fT.z;
  float outFlux = fC.x + fC.y + fC.z + fC.w;
  float water = max(0.0, sC.g + uDt * (inFlux - outFlux));

  // Pouring liquid jet impact & hydraulic crater excavation
  vec2 dv = (vUv - uJetPos) * vec2(1.0, 1.12);
  float d2 = dot(dv, dv);
  float jetCore = exp(-d2 * 440.0) * uJetOn;
  float jetRing = exp(-pow(sqrt(d2) - 0.078, 2.0) * 620.0) * uJetOn;
  water += jetCore * 0.042;
  // Soft seepage & evaporation so basin holds glossy pooled water without overflowing the frame
  water = max(0.0, water * 0.9945 - 0.00018);

  // Horizontal velocity from pipe flux balance
  vec2 vel = vec2((fL.y - fC.x + fC.y - fR.x) * 0.5, (fB.w - fC.z + fC.w - fT.z) * 0.5);
  float speed = length(vel);

  // Coupled granular erosion: jet carves pit & piles displaced wet clumps onto rim wall
  float snow = sC.r;
  float wet = sC.b;
  float sed = sC.a;

  float carve = (jetCore * 0.0155 + speed * 0.095) * smoothstep(0.06, 0.24, snow);
  float rimDeposit = jetRing * 0.0052 * (1.0 - smoothstep(0.76, 0.92, snow));
  snow = snow - carve + rimDeposit;
  sed = clamp(sed + carve * 0.72, 0.0, 0.45);

  // Deposit suspended sediment where flow slows down outside core
  float cap = max(0.004, speed * 0.65);
  if (sed > cap && jetCore < 0.05) {
    float dep = (sed - cap) * 0.14;
    snow += dep;
    sed -= dep;
  }

  // Wetness diffusion & capillary wicking into granular snow banks
  vec4 sL = texture(uState, clamp(vUv - vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sR = texture(uState, clamp(vUv + vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sB = texture(uState, clamp(vUv - vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));
  vec4 sT = texture(uState, clamp(vUv + vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));
  float wetAvg = 0.25 * (sL.b + sR.b + sB.b + sT.b);
  wet = mix(wet, max(wet, wetAvg), 0.14);
  wet = clamp(wet + smoothstep(0.003, 0.045, water) * 0.085 + jetCore * 0.28 + jetRing * 0.10, 0.0, 1.0);

  // Granular angle-of-repose slumping (wet clumped snow holds steeper crater cliffs than dry powder!)
  float repose = mix(0.032, 0.068, wet);
  float slump = 0.0;
  float dL = snow - sL.r; if (abs(dL) > repose) slump -= sign(dL) * (abs(dL) - repose);
  float dR = snow - sR.r; if (abs(dR) > repose) slump -= sign(dR) * (abs(dR) - repose);
  float dB = snow - sB.r; if (abs(dB) > repose) slump -= sign(dB) * (abs(dB) - repose);
  float dT = snow - sT.r; if (abs(dT) > repose) slump -= sign(dT) * (abs(dT) - repose);
  snow = clamp(snow + slump * 0.18, 0.04, 0.96);

  fragColor = vec4(snow, clamp(water, 0.0, 0.65), wet, sed);
}
`;

const EROSION_RENDER_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uState;
uniform vec2 uTexel;
uniform vec2 uRes;
uniform vec2 uJetPos;
uniform float uJetOn;
uniform float uTime;
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.13 + vec2(5.1, 3.7);
    a *= 0.5;
  }
  return s;
}
vec3 agxTonemap(vec3 c) {
  c = max(c, vec3(0.0));
  c = (c * (2.32 * c + 0.16)) / (c * (2.42 * c + 0.62) + 0.06);
  return clamp(c, 0.0, 0.935);
}

void main() {
  // Subtle perspective foreshortening kept strictly inside [0..1] (zero CLAMP_TO_EDGE corner streaks)
  vec2 suv = vUv;
  float persp = mix(0.76, 0.96, vUv.y);
  vec2 bedUv = vec2(0.5 + (vUv.x - 0.5) * persp, mix(0.08, 0.94, pow(vUv.y, 0.92)));
  vec2 cUv = clamp(bedUv, uTexel, 1.0 - uTexel);

  vec4 sC = texture(uState, cUv);
  vec4 sL = texture(uState, clamp(cUv - vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sR = texture(uState, clamp(cUv + vec2(uTexel.x, 0.0), uTexel, 1.0 - uTexel));
  vec4 sB = texture(uState, clamp(cUv - vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));
  vec4 sT = texture(uState, clamp(cUv + vec2(0.0, uTexel.y), uTexel, 1.0 - uTexel));

  float snow = sC.r;
  float water = sC.g;
  float wet = sC.b;

  // Granular snow relief micro-bump + clumped ice pebbles
  float grainFine = vnoise(cUv * 180.0);
  float grainMid  = fbm(cUv * 42.0);
  float clumpBump = (grainMid - 0.5) * mix(0.036, 0.058, wet) + (grainFine - 0.5) * 0.016;

  vec3 nSnow = normalize(vec3(
    (sL.r - sR.r) * 9.2 + (fbm((cUv - vec2(0.004, 0.0)) * 42.0) - grainMid) * 3.8,
    (sB.r - sT.r) * 9.2 + (fbm((cUv - vec2(0.0, 0.004)) * 42.0) - grainMid) * 3.8,
    0.56
  ));

  vec3 lightDir = normalize(vec3(0.54, 0.42, 0.73));
  vec3 viewDir  = normalize(vec3(0.0, -0.34, 0.94));
  vec3 halfDir  = normalize(lightDir + viewDir);

  float ndl = clamp(dot(nSnow, lightDir), 0.0, 1.0);
  // Crater cavity ambient occlusion from local mean height
  float avgH = 0.25 * (sL.r + sR.r + sB.r + sT.r);
  float ao = clamp(0.58 + (snow - avgH) * 10.5 + smoothstep(0.14, 0.58, snow) * 0.38, 0.22, 1.04);

  // Dry crystalline snow vs dark wetted clumped snow (Stx VFX Flo-Dynamics physical contrast)
  vec3 dryAlbedo = mix(vec3(0.68, 0.75, 0.83), vec3(0.86, 0.90, 0.95), grainMid);
  vec3 wetAlbedo = mix(vec3(0.16, 0.22, 0.28), vec3(0.30, 0.36, 0.43), grainMid);
  vec3 snowAlbedo = mix(dryAlbedo, wetAlbedo, smoothstep(0.06, 0.85, wet));

  vec3 skyAmb = mix(vec3(0.22, 0.28, 0.37), vec3(0.46, 0.52, 0.60), nSnow.z * 0.5 + 0.5);
  vec3 sunCol = vec3(1.16, 1.12, 1.04);
  vec3 col = snowAlbedo * (skyAmb * 0.66 + sunCol * ndl * 0.94) * ao;

  // Subsurface icy blue glow in shaded snow banks + fine dry crystal sparkle
  float sss = pow(clamp(1.0 - ndl, 0.0, 1.0), 2.2) * (1.0 - wet * 0.75);
  col += vec3(0.07, 0.12, 0.19) * sss * ao;
  float glint = pow(clamp(dot(normalize(nSnow + vec3(grainFine - 0.5, grainMid - 0.5, 0.0) * 0.6), halfDir), 0.0, 1.0), 42.0);
  col += vec3(0.55, 0.62, 0.72) * glint * (1.0 - wet * 0.45) * 0.45;
  // Wet snow sheen
  float wetSpec = pow(clamp(dot(nSnow, halfDir), 0.0, 1.0), 24.0) * wet;
  col += vec3(0.32, 0.38, 0.44) * wetSpec * 0.48;

  // Pooled liquid basin with capillary ripples, depth absorption, and glossy Fresnel reflection
  float wMask = smoothstep(0.005, 0.026, water);
  if (wMask > 0.001) {
    float rDist = length((cUv - uJetPos) * vec2(1.0, 1.12));
    float ripple = sin(rDist * 140.0 - uTime * 11.5) * exp(-rDist * 9.0) * uJetOn * 0.018
                 + (fbm(cUv * 24.0 + vec2(uTime * 0.45, -uTime * 0.32)) - 0.5) * 0.012;
    vec3 nWat = normalize(vec3(
      ((sL.r + sL.g) - (sR.r + sR.g)) * 5.8 + ripple * 16.0,
      ((sB.r + sB.g) - (sT.r + sT.g)) * 5.8 + ripple * 16.0,
      0.72
    ));
    float fres = 0.04 + 0.92 * pow(1.0 - clamp(dot(nWat, viewDir), 0.0, 1.0), 4.0);
    vec3 absorb = exp(-water * vec3(13.5, 8.8, 7.2));
    vec3 refracted = col * absorb + vec3(0.06, 0.11, 0.15) * (1.0 - absorb);
    vec3 refSky = mix(vec3(0.24, 0.31, 0.39), vec3(0.66, 0.73, 0.79), clamp(nWat.y * 0.6 + 0.55, 0.0, 1.0));
    float wSpec = pow(clamp(dot(nWat, halfDir), 0.0, 1.0), 72.0);
    vec3 waterCol = mix(refracted, refSky, clamp(fres * 0.85, 0.0, 0.88)) + vec3(0.86, 0.91, 0.96) * wSpec * 0.72;

    // Aerated splash & creamy foam rim around jet impact
    float foam = exp(-pow(rDist - 0.048, 2.0) * 1800.0) * uJetOn * (0.55 + 0.45 * grainMid)
               + smoothstep(0.018, 0.005, water) * smoothstep(0.003, 0.012, water) * 0.32;
    waterCol = mix(waterCol, vec3(0.76, 0.81, 0.85), clamp(foam * 0.75, 0.0, 0.78));
    col = mix(col, waterCol, wMask);
  }

  // Volumetric poured liquid jet column descending cleanly from coastal mist into uJetPos
  float jetAlpha = 0.0;
  if (uJetOn > 0.5) {
    // Map uJetPos back into screen coordinates
    float invPersp = mix(0.76, 0.96, pow(clamp((uJetPos.y - 0.08) / 0.86, 0.0, 1.0), 1.08));
    vec2 impactScreen = vec2(0.5 + (uJetPos.x - 0.5) / invPersp, pow(clamp((uJetPos.y - 0.08) / 0.86, 0.0, 1.0), 1.087));
    vec2 nozzleTop = vec2(mix(0.46, impactScreen.x, 0.55), 1.06);
    vec2 seg = nozzleTop - impactScreen;
    float segLen = max(0.001, length(seg));
    vec2 segDir = seg / segLen;
    vec2 rel = suv - impactScreen;
    float tAlong = dot(rel, segDir) / segLen;
    if (tAlong >= -0.02 && tAlong <= 1.05) {
      float perp = dot(rel, vec2(-segDir.y, segDir.x));
      float jetRad = mix(0.030, 0.040, clamp(tAlong, 0.0, 1.0));
      float wobble = sin(tAlong * 26.0 + uTime * 16.0) * 0.0020;
      float dPerp = abs(perp + wobble);
      float mask = 1.0 - smoothstep(jetRad * 0.76, jetRad * 1.06, dPerp);
      if (mask > 0.001) {
        float cylX = clamp((perp + wobble) / max(0.001, jetRad), -1.0, 1.0);
        float cylZ = sqrt(max(0.0, 1.0 - cylX * cylX));
        vec3 nCyl = normalize(vec3(cylX, -0.18, cylZ));
        float flowStreak = fbm(vec2(cylX * 5.0, tAlong * 16.0 + uTime * 6.5));
        float cNdl = clamp(dot(nCyl, lightDir), 0.0, 1.0);
        float cFres = pow(1.0 - cylZ, 2.6);
        vec3 jetCol = mix(vec3(0.42, 0.50, 0.54), vec3(0.72, 0.78, 0.79), cNdl * 0.78 + flowStreak * 0.22);
        jetCol += vec3(0.30, 0.38, 0.44) * cFres;
        float baseSoft = smoothstep(-0.02, 0.045, tAlong);
        float topMist = smoothstep(0.99, 0.76, vUv.y);
        float jm = mask * baseSoft * topMist * 0.90;
        col = mix(col, jetCol, jm);
        jetAlpha = max(jetAlpha, jm);
      }
    }
    // Impact aerated spray collar
    float splashD = length((suv - impactScreen) * vec2(1.0, 1.75));
    float spray = exp(-splashD * splashD * 580.0) * (0.45 + 0.55 * vnoise(suv * 80.0 + uTime * 9.0));
    col = mix(col, vec3(0.78, 0.84, 0.88), clamp(spray * 0.62, 0.0, 0.65));
    jetAlpha = max(jetAlpha, clamp(spray * 0.72, 0.0, 0.72));
  }

  // Borderless brackish estuary shoreline SDF: melts snow bank organically into live storm ocean (ZERO hard box edges!)
  vec2 estP = (vUv - vec2(0.50, 0.46)) * vec2(1.88, 2.12);
  float shoreWarp = (fbm(vUv * 4.4 + vec2(0.7, 1.3)) - 0.5) * 0.26 + (vnoise(vUv * 13.0) - 0.5) * 0.07;
  float shoreDist = length(estP) + shoreWarp;
  float bankAlpha = 1.0 - smoothstep(0.48, 0.92, shoreDist);
  float estAlpha = clamp(max(bankAlpha, jetAlpha), 0.0, 1.0);

  // Cool coastal mist blend near feathered shoreline so zero bright halo meets dark swell
  vec3 mistRim = vec3(0.18, 0.24, 0.29);
  col = mix(mistRim, col, smoothstep(0.04, 0.46, max(bankAlpha, jetAlpha)));

  col = agxTonemap(col);
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 31.0) - 0.5) / 255.0;
  vec3 srgb = clamp(pow(col, vec3(1.0 / 2.2)) + dither, vec3(0.0), vec3(0.945));
  fragColor = vec4(srgb * estAlpha, estAlpha);
}
`;

/* ============================================================================
   MODE 1 SHADERS: ZERO-DISSIPATION MACCORMACK + CURL VORTICITY DYE FLUID
   ============================================================================ */

const FLUID_SPLAT_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uTarget;
uniform vec2 uPoint;
uniform vec3 uValue;
uniform float uRadius;
uniform float uAspect;
out vec4 fragColor;

void main() {
  vec2 p = vUv - uPoint;
  p.x *= uAspect;
  float splat = exp(-dot(p, p) / max(1e-5, uRadius));
  vec4 base = texture(uTarget, vUv);
  fragColor = vec4(base.rgb + uValue * splat, 1.0);
}
`;

const FLUID_CURL_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVel;
uniform vec2 uTexel;
out vec4 fragColor;

void main() {
  float L = texture(uVel, vUv - vec2(uTexel.x, 0.0)).y;
  float R = texture(uVel, vUv + vec2(uTexel.x, 0.0)).y;
  float B = texture(uVel, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uVel, vUv + vec2(0.0, uTexel.y)).x;
  float curl = 0.5 * ((R - L) - (T - B));
  fragColor = vec4(curl, 0.0, 0.0, 1.0);
}
`;

const FLUID_VORTICITY_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVel;
uniform sampler2D uCurl;
uniform vec2 uTexel;
uniform float uCurlAmp;
uniform float uDt;
out vec4 fragColor;

void main() {
  float L = texture(uCurl, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uCurl, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uCurl, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uCurl, vUv + vec2(0.0, uTexel.y)).x;
  float C = texture(uCurl, vUv).x;

  vec2 grad = 0.5 * vec2(abs(T) - abs(B), abs(L) - abs(R));
  grad /= length(grad) + 1e-4;
  vec2 force = grad * C * uCurlAmp;
  vec2 vel = texture(uVel, vUv).xy + force * uDt;
  vel = clamp(vel, vec2(-8.0), vec2(8.0));
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

const FLUID_DIV_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVel;
uniform vec2 uTexel;
out vec4 fragColor;

void main() {
  float L = texture(uVel, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uVel, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uVel, vUv - vec2(0.0, uTexel.y)).y;
  float T = texture(uVel, vUv + vec2(0.0, uTexel.y)).y;
  vec2 C = texture(uVel, vUv).xy;
  if (vUv.x - uTexel.x < 0.0) L = -C.x;
  if (vUv.x + uTexel.x > 1.0) R = -C.x;
  if (vUv.y - uTexel.y < 0.0) B = -C.y;
  if (vUv.y + uTexel.y > 1.0) T = -C.y;
  fragColor = vec4(0.5 * (R - L + T - B), 0.0, 0.0, 1.0);
}
`;

const FLUID_PRESSURE_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uDiv;
uniform vec2 uTexel;
out vec4 fragColor;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  float div = texture(uDiv, vUv).x;
  fragColor = vec4((L + R + B + T - div) * 0.25, 0.0, 0.0, 1.0);
}
`;

const FLUID_GRADSUB_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uPressure;
uniform sampler2D uVel;
uniform vec2 uTexel;
out vec4 fragColor;

void main() {
  float L = texture(uPressure, vUv - vec2(uTexel.x, 0.0)).x;
  float R = texture(uPressure, vUv + vec2(uTexel.x, 0.0)).x;
  float B = texture(uPressure, vUv - vec2(0.0, uTexel.y)).x;
  float T = texture(uPressure, vUv + vec2(0.0, uTexel.y)).x;
  vec2 vel = texture(uVel, vUv).xy - 0.5 * vec2(R - L, T - B);
  fragColor = vec4(vel, 0.0, 1.0);
}
`;

// MacCormack / BFECC clamped advection (eliminates naive Jos Stam numerical blur!)
const FLUID_MACCORMACK_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uVel;
uniform sampler2D uSource;
uniform vec2 uTexel;
uniform vec2 uSrcTexel;
uniform float uDt;
uniform float uDissipation;
out vec4 fragColor;

void main() {
  vec2 vel0 = texture(uVel, vUv).xy;
  vec2 backUv = clamp(vUv - vel0 * uDt * uTexel, uSrcTexel, 1.0 - uSrcTexel);
  vec4 phiFwd = texture(uSource, backUv);

  // Reverse step from backUv to estimate advection error
  vec2 vel1 = texture(uVel, backUv).xy;
  vec2 fwdUv = clamp(backUv + vel1 * uDt * uTexel, uSrcTexel, 1.0 - uSrcTexel);
  vec4 phiRev = texture(uSource, fwdUv);
  vec4 phiOrig = texture(uSource, vUv);

  vec4 corrected = phiFwd + 0.5 * (phiOrig - phiRev);

  // Strict 4-neighbor clamp around backUv prevents any overshoot ringing
  vec2 cell = floor(backUv / uSrcTexel - 0.5) + 0.5;
  vec4 s00 = texture(uSource, (cell + vec2(0.0, 0.0)) * uSrcTexel);
  vec4 s10 = texture(uSource, (cell + vec2(1.0, 0.0)) * uSrcTexel);
  vec4 s01 = texture(uSource, (cell + vec2(0.0, 1.0)) * uSrcTexel);
  vec4 s11 = texture(uSource, (cell + vec2(1.0, 1.0)) * uSrcTexel);
  vec4 lo = min(min(s00, s10), min(s01, s11));
  vec4 hi = max(max(s00, s10), max(s01, s11));

  vec4 res = clamp(corrected, lo, hi) * uDissipation;
  fragColor = vec4(res.rgb, 1.0);
}
`;

const FLUID_RENDER_FS = `#version 300 es
precision highp float;
in vec2 vUv;
uniform sampler2D uDye;
uniform sampler2D uVel;
uniform sampler2D uCurl;
uniform vec2 uRes;
uniform float uTime;
uniform int uLook; // 0 = Translucent Streamline -> Silver Ink -> Electric Pigment; 1 = Full Iridescent Curl
out vec4 fragColor;

float hash21(vec2 p) {
  p = fract(p * vec2(234.34, 435.345));
  p += dot(p, p + 34.23);
  return fract(p.x * p.y);
}
float vnoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(hash21(i), hash21(i + vec2(1.0, 0.0)), f.x),
             mix(hash21(i + vec2(0.0, 1.0)), hash21(i + vec2(1.0, 1.0)), f.x), f.y);
}
float fbm(vec2 p) {
  float s = 0.0, a = 0.5;
  for (int i = 0; i < 4; i++) {
    s += a * vnoise(p);
    p = p * 2.09 + vec2(4.7, 3.3);
    a *= 0.5;
  }
  return s;
}
vec3 agxTonemap(vec3 c) {
  c = max(c, vec3(0.0));
  c = (c * (2.30 * c + 0.14)) / (c * (2.40 * c + 0.60) + 0.06);
  return clamp(c, 0.0, 0.935);
}

void main() {
  vec3 dye = texture(uDye, vUv).rgb;
  vec2 vel = texture(uVel, vUv).xy;
  float curl = texture(uCurl, vUv).x;
  float speed = length(vel);
  float dyeL = dot(dye, vec3(0.30, 0.58, 0.12));

  // Crisp derivative contour highlight along dye filament ridges
  vec2 tx = 1.0 / max(uRes, vec2(1.0));
  float dR = length(texture(uDye, vUv + vec2(tx.x * 2.0, 0.0)).rgb);
  float dL = length(texture(uDye, vUv - vec2(tx.x * 2.0, 0.0)).rgb);
  float dT = length(texture(uDye, vUv + vec2(0.0, tx.y * 2.0)).rgb);
  float dB = length(texture(uDye, vUv - vec2(0.0, tx.y * 2.0)).rgb);
  float edge = length(vec2(dR - dL, dT - dB));

  // Organic radial/elliptical estuary feathering so fluid currents dissolve straight into open sea (ZERO box edges!)
  vec2 estP = (vUv - vec2(0.50, 0.50)) * vec2(1.88, 2.02);
  float estWarp = (fbm(vUv * 3.6 + vec2(uTime * 0.03, -uTime * 0.02)) - 0.5) * 0.22;
  float edgeEnv = 1.0 - smoothstep(0.56, 0.98, length(estP) + estWarp);

  float activeMask = smoothstep(0.025, 0.28, dyeL + speed * 0.14);

  // Crisp sub-pixel circular tracer sparks strictly inside active vortex shear
  float asp = uRes.x / max(1.0, uRes.y);
  vec2 sparkGrid = vec2(vUv.x * asp, vUv.y) * 38.0 - vel * 0.10;
  vec2 sCell = floor(sparkGrid);
  vec2 sLoc = fract(sparkGrid) - 0.5;
  float h = hash21(sCell);
  vec2 jitter = (vec2(h, fract(h * 19.7)) - 0.5) * 0.52;
  float mote = smoothstep(0.095, 0.015, length(sLoc - jitter));
  mote *= step(0.87, h) * smoothstep(0.30, 1.10, speed + abs(curl) * 0.55) * activeMask;

  vec3 col;
  float alpha;
  if (uLook == 0) {
    // Borderless atmospheric progression: Left translucent ivory drafting streamlines -> Center silver-obsidian ink curl -> Right vivid electric pigment spirals
    float splitInk = smoothstep(0.27, 0.42, vUv.x);
    float splitColor = smoothstep(0.54, 0.68, vUv.x);

    // Translucent fine contour streamline zone (delicate crisp vortex ribbons, zero solid white blob!)
    float streamFilament = clamp(pow(clamp(edge * 3.8 + abs(curl) * 0.24 * activeMask, 0.0, 1.0), 1.15), 0.0, 1.0);
    float streamMist = smoothstep(0.08, 0.85, dyeL) * 0.24;
    vec3 stageStream = mix(vec3(0.08, 0.14, 0.20), vec3(0.88, 0.90, 0.86), clamp(streamFilament * 0.96 + streamMist, 0.0, 0.94));
    stageStream += vec3(0.32, 0.68, 0.74) * streamFilament * 0.36;

    // Silky silver-ink curl zone floating over coastal mist
    float inkRidge = clamp((edge * 3.8 + abs(curl) * 0.28) * activeMask, 0.0, 1.0);
    vec3 stageInk = mix(vec3(0.05, 0.07, 0.10), vec3(0.93, 0.95, 0.98), clamp(pow(inkRidge, 1.25) * 0.96 + smoothstep(0.06, 0.75, dyeL) * 0.24, 0.0, 0.96));
    stageInk += vec3(0.22, 0.38, 0.48) * smoothstep(0.50, 2.0, speed) * activeMask * 0.34;

    // Vivid electric pigment vortices (cobalt, turquoise, amber gold, vermilion)
    vec3 satDye = pow(clamp(dye * 1.28, 0.0, 1.65), vec3(1.12)) * 1.48;
    vec3 pigment = vec3(0.04, 0.06, 0.10) + satDye + vec3(0.28, 0.66, 0.96) * pow(clamp(edge * 2.2, 0.0, 1.0), 1.24) * 0.82 * activeMask;
    pigment += mix(vec3(0.10, 0.80, 0.98), vec3(0.98, 0.56, 0.16), smoothstep(-1.3, 1.3, curl)) * clamp(abs(curl) * 0.22, 0.0, 0.62) * activeMask;
    pigment += vec3(0.95, 0.97, 1.0) * mote * 0.90;

    col = mix(stageStream, stageInk, splitInk);
    col = mix(col, pigment, splitColor);

    float streamDensity = clamp(streamFilament * 1.15 + streamMist * 0.85 + abs(curl) * 0.24 + mote, 0.0, 1.0);
    float fullDensity = clamp(dyeL * 1.35 + edge * 2.4 + abs(curl) * 0.26 + speed * 0.18 + mote, 0.0, 1.0);
    float density = mix(streamDensity, fullDensity, splitInk);
    float ambientVeil = smoothstep(0.04, 0.52, density) * 0.90 + smoothstep(0.0, 0.16, density) * 0.10;
    alpha = clamp(ambientVeil * edgeEnv, 0.0, 0.96);
  } else {
    // Full-bleed translucent iridescent curl field floating directly in open coastal water
    vec3 satDye = pow(clamp(dye * 1.24, 0.0, 1.60), vec3(1.14)) * 1.38;
    vec3 iri = 0.5 + 0.5 * cos(vec3(0.0, 2.05, 4.10) + curl * 0.95 + dyeL * 2.2 + uTime * 0.15);
    col = vec3(0.04, 0.05, 0.11) + satDye + iri * (pow(clamp(edge * 2.4, 0.0, 1.0), 1.22) * 0.95 + clamp(abs(curl) * 0.18, 0.0, 0.52)) * activeMask;
    col += vec3(0.96, 0.92, 1.0) * mote * 0.95;

    float density = clamp(dyeL * 1.45 + edge * 2.5 + abs(curl) * 0.30 + speed * 0.20 + mote, 0.0, 1.0);
    alpha = clamp(smoothstep(0.03, 0.50, density) * 0.95 * edgeEnv, 0.0, 0.96);
  }

  col = agxTonemap(col);
  float dither = (hash21(gl_FragCoord.xy + fract(uTime) * 19.0) - 0.5) / 255.0;
  vec3 srgb = clamp(pow(col, vec3(1.0 / 2.2)) + dither, vec3(0.0), vec3(0.945));
  fragColor = vec4(srgb * alpha, alpha);
}
`;

/* ============================================================================
   WEBGL2 HELPER PRIMITIVES
   ============================================================================ */

function compileShader(gl, type, src) {
  const sh = gl.createShader(type);
  gl.shaderSource(sh, src);
  gl.compileShader(sh);
  if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) {
    console.warn("[multiphysics] shader compile:", gl.getShaderInfoLog(sh));
    gl.deleteShader(sh);
    return null;
  }
  return sh;
}

function makeProgram(gl, fsSrc) {
  const vs = compileShader(gl, gl.VERTEX_SHADER, QUAD_VS);
  const fs = compileShader(gl, gl.FRAGMENT_SHADER, fsSrc);
  if (!vs || !fs) return null;
  const prog = gl.createProgram();
  gl.attachShader(prog, vs);
  gl.attachShader(prog, fs);
  gl.linkProgram(prog);
  gl.deleteShader(vs);
  gl.deleteShader(fs);
  if (!gl.getProgramParameter(prog, gl.LINK_STATUS)) {
    console.warn("[multiphysics] link:", gl.getProgramInfoLog(prog));
    gl.deleteProgram(prog);
    return null;
  }
  const u = {};
  const n = gl.getProgramParameter(prog, gl.ACTIVE_UNIFORMS);
  for (let i = 0; i < n; i++) {
    const info = gl.getActiveUniform(prog, i);
    if (info) u[info.name] = gl.getUniformLocation(prog, info.name);
  }
  return { prog, u };
}

function makeFbo(gl, w, h, internalFormat, format, type, filter) {
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, filter);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  gl.texImage2D(gl.TEXTURE_2D, 0, internalFormat, w, h, 0, format, type, null);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  const ok = gl.checkFramebufferStatus(gl.FRAMEBUFFER) === gl.FRAMEBUFFER_COMPLETE;
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  return { tex, fbo, w, h, ok };
}

function makePingPong(gl, w, h, internalFormat, format, type, filter) {
  const a = makeFbo(gl, w, h, internalFormat, format, type, filter);
  const b = makeFbo(gl, w, h, internalFormat, format, type, filter);
  return {
    read: a,
    write: b,
    ok: a.ok && b.ok,
    swap() { const t = this.read; this.read = this.write; this.write = t; },
  };
}

/* ============================================================================
   MODE 2A: INTERACTIVE 2D SEWING PATTERN -> 3D XPBD/VERLET CLOTH DRAPE ENGINE
   ============================================================================ */

function initClothBench(canvas2d, canvas3d) {
  const ctx2 = canvas2d.getContext("2d");
  const ctx3 = canvas3d.getContext("2d");
  if (!ctx2 || !ctx3) return { step() {}, draw() {}, setParams() {} };

  const COLS = 26;
  const ROWS = 30;
  const N = COLS * ROWS;

  // Cloth particles in 3D cylindrical dress drape
  const x = new Float32Array(N);
  const y = new Float32Array(N);
  const z = new Float32Array(N);
  const px = new Float32Array(N);
  const py = new Float32Array(N);
  const pz = new Float32Array(N);

  // Interactive 2D garment pattern parameters
  const params = { waistPinch: 0.72, hemFlare: 1.48, wind: 0.34, phase: 0 };

  function targetRadius(rowFrac) {
    // Sculptural bodice -> cinched waist -> flowing flared skirt
    const bust = 0.42 * Math.exp(-Math.pow((rowFrac - 0.14) / 0.18, 2));
    const waistDip = (1.0 - params.waistPinch) * 0.40 * Math.exp(-Math.pow((rowFrac - 0.36) / 0.14, 2));
    const skirt = Math.pow(Math.max(0, (rowFrac - 0.34) / 0.66), 1.25) * (params.hemFlare - 0.72) * 0.56;
    return Math.max(0.24, 0.46 + bust * 0.18 - waistDip + skirt);
  }

  function resetMesh() {
    for (let r = 0; r < ROWS; r++) {
      const rf = r / (ROWS - 1);
      const rad = targetRadius(rf);
      const yy = 1.05 - rf * 2.10;
      for (let c = 0; c < COLS; c++) {
        const ang = (c / COLS) * Math.PI * 2;
        const idx = r * COLS + c;
        const xx = Math.cos(ang) * rad;
        const zz = Math.sin(ang) * rad * 0.78;
        x[idx] = px[idx] = xx;
        y[idx] = py[idx] = yy;
        z[idx] = pz[idx] = zz;
      }
    }
  }
  resetMesh();

  let dragHandle = null;
  let tugPos = null;

  function drawPattern2D() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(240, Math.round(canvas2d.clientWidth * dpr));
    const h = Math.max(200, Math.round(canvas2d.clientHeight * dpr));
    if (canvas2d.width !== w || canvas2d.height !== h) { canvas2d.width = w; canvas2d.height = h; }

    // Transparent atmospheric drafting space (ZERO opaque white paper box!)
    ctx2.clearRect(0, 0, w, h);

    // Soft gossamer radial vellum mist halo fading smoothly to 0 before touching any edge
    const mist = ctx2.createRadialGradient(w * 0.50, h * 0.50, w * 0.04, w * 0.50, h * 0.50, Math.min(w, h) * 0.48);
    mist.addColorStop(0, "rgba(243, 239, 230, 0.14)");
    mist.addColorStop(0.62, "rgba(229, 183, 98, 0.05)");
    mist.addColorStop(1, "rgba(243, 239, 230, 0.0)");
    ctx2.fillStyle = mist;
    ctx2.fillRect(0, 0, w, h);

    // Delicate orbital drafting arcs (organic astrolabe-tailor guides, zero square grid!)
    ctx2.save();
    ctx2.strokeStyle = "rgba(252, 246, 234, 0.10)";
    ctx2.lineWidth = 1 * dpr;
    for (let rIdx = 1; rIdx <= 3; rIdx++) {
      ctx2.beginPath();
      ctx2.arc(w * 0.50, h * 0.50, Math.min(w, h) * (0.14 * rIdx), 0, Math.PI * 2);
      ctx2.stroke();
    }
    ctx2.restore();

    // Draw Front & Back flat sewing pattern panels as luminous chalk/vellum contours in open air
    const panelCenters = [w * 0.30, w * 0.70];
    const topY = h * 0.14;
    const botY = h * 0.86;
    const scaleX = w * 0.16;

    panelCenters.forEach((cx, pIdx) => {
      ctx2.beginPath();
      for (let r = 0; r < ROWS; r++) {
        const rf = r / (ROWS - 1);
        const halfW = targetRadius(rf) * scaleX * (pIdx === 0 ? 1.0 : 0.96);
        const yy = topY + rf * (botY - topY);
        if (r === 0) ctx2.moveTo(cx - halfW, yy);
        else ctx2.lineTo(cx - halfW, yy);
      }
      for (let r = ROWS - 1; r >= 0; r--) {
        const rf = r / (ROWS - 1);
        const halfW = targetRadius(rf) * scaleX * (pIdx === 0 ? 1.0 : 0.96);
        const yy = topY + rf * (botY - topY);
        ctx2.lineTo(cx + halfW, yy);
      }
      ctx2.closePath();
      ctx2.fillStyle = "rgba(252, 247, 238, 0.12)";
      ctx2.fill();
      ctx2.strokeStyle = "rgba(252, 246, 234, 0.88)";
      ctx2.lineWidth = 1.6 * dpr;
      ctx2.stroke();

      // Waist dart & centerline grainline in warm brass
      const waistY = topY + 0.36 * (botY - topY);
      const waistW = targetRadius(0.36) * scaleX * (pIdx === 0 ? 1.0 : 0.96);
      ctx2.save();
      ctx2.setLineDash([4 * dpr, 4 * dpr]);
      ctx2.strokeStyle = "rgba(229, 183, 98, 0.82)";
      ctx2.lineWidth = 1.15 * dpr;
      ctx2.beginPath();
      ctx2.moveTo(cx - waistW, waistY);
      ctx2.lineTo(cx + waistW, waistY);
      ctx2.moveTo(cx, topY + 12 * dpr);
      ctx2.lineTo(cx, botY - 12 * dpr);
      ctx2.stroke();
      ctx2.restore();
    });

    // Luminous cyan seam stitching filaments linking Front & Back panels
    ctx2.save();
    ctx2.setLineDash([3 * dpr, 5 * dpr]);
    ctx2.strokeStyle = "rgba(103, 232, 220, 0.72)";
    ctx2.lineWidth = 1.25 * dpr;
    [0.14, 0.36, 0.66, 0.94].forEach((rf) => {
      const yy = topY + rf * (botY - topY);
      const w0 = targetRadius(rf) * scaleX;
      const w1 = targetRadius(rf) * scaleX * 0.96;
      ctx2.beginPath();
      ctx2.moveTo(panelCenters[0] + w0, yy);
      ctx2.quadraticCurveTo(w * 0.50, yy - 6 * dpr, panelCenters[1] - w1, yy);
      ctx2.stroke();
    });
    ctx2.restore();

    // Interactive glowing brass seam control nodes (Waist Pinch & Hem Flare)
    const wNodeX = panelCenters[0] + targetRadius(0.36) * scaleX;
    const wNodeY = topY + 0.36 * (botY - topY);
    const hNodeX = panelCenters[0] + targetRadius(1.0) * scaleX;
    const hNodeY = botY;

    [[wNodeX, wNodeY, "Waist"], [hNodeX, hNodeY, "Hem"]].forEach(([nx, ny, lbl]) => {
      const glow = ctx2.createRadialGradient(nx, ny, 2 * dpr, nx, ny, 18 * dpr);
      glow.addColorStop(0, "rgba(229, 183, 98, 0.68)");
      glow.addColorStop(1, "rgba(229, 183, 98, 0)");
      ctx2.fillStyle = glow;
      ctx2.beginPath();
      ctx2.arc(nx, ny, 18 * dpr, 0, Math.PI * 2);
      ctx2.fill();

      ctx2.beginPath();
      ctx2.arc(nx, ny, 6.5 * dpr, 0, Math.PI * 2);
      ctx2.fillStyle = "#e5b762";
      ctx2.fill();
      ctx2.strokeStyle = "#fcf7ee";
      ctx2.lineWidth = 1.8 * dpr;
      ctx2.stroke();
      ctx2.fillStyle = "#fcf6ea";
      ctx2.font = `600 ${Math.round(11 * dpr)}px ui-monospace, monospace`;
      ctx2.fillText(lbl, nx + 11 * dpr, ny + 4 * dpr);
    });

    ctx2.fillStyle = "rgba(252, 246, 234, 0.88)";
    ctx2.font = `600 ${Math.round(11 * dpr)}px ui-monospace, monospace`;
    ctx2.fillText("Front Panel", panelCenters[0] - 34 * dpr, topY - 10 * dpr);
    ctx2.fillText("Back Panel", panelCenters[1] - 32 * dpr, topY - 10 * dpr);
  }

  function stepCloth(dt) {
    params.phase += dt;
    const damp = 0.965;
    const grav = -2.2;
    const windAmt = params.wind;

    for (let r = 1; r < ROWS; r++) {
      const rf = r / (ROWS - 1);
      for (let c = 0; c < COLS; c++) {
        const i = r * COLS + c;
        const vx = (x[i] - px[i]) * damp;
        const vy = (y[i] - py[i]) * damp;
        const vz = (z[i] - pz[i]) * damp;
        px[i] = x[i]; py[i] = y[i]; pz[i] = z[i];

        const gust = windAmt * (0.45 + 0.55 * Math.sin(params.phase * 2.4 + rf * 3.8 + c * 0.45));
        let fx = gust * 0.95 * rf;
        let fz = Math.cos(params.phase * 1.9 + c * 0.6) * windAmt * 0.55 * rf;
        if (tugPos) {
          const dx = tugPos.x - x[i];
          const dy = tugPos.y - y[i];
          const d2 = dx * dx + dy * dy;
          if (d2 < 0.25) {
            fx += dx * 6.5;
            fz += 1.4;
          }
        }
        x[i] += vx + fx * dt * dt;
        y[i] += vy + grav * dt * dt;
        z[i] += vz + fz * dt * dt;
      }
    }

    // Pin shoulder neckline cleanly
    const r0 = targetRadius(0);
    for (let c = 0; c < COLS; c++) {
      const ang = (c / COLS) * Math.PI * 2;
      x[c] = Math.cos(ang) * r0;
      y[c] = 1.05;
      z[c] = Math.sin(ang) * r0 * 0.78;
    }

    const rowDy = 2.10 / (ROWS - 1);
    // 5 XPBD distance-constraint relaxation iterations + inner torso collider
    for (let it = 0; it < 5; it++) {
      for (let r = 0; r < ROWS; r++) {
        const rf = r / (ROWS - 1);
        const rad = targetRadius(rf);
        const restHoriz = (2 * Math.PI * rad) / COLS;

        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          // Horizontal ring seam constraint (directly driven by 2D sewing pattern!)
          const j = r * COLS + ((c + 1) % COLS);
          let dx = x[j] - x[i], dy = y[j] - y[i], dz = z[j] - z[i];
          let d = Math.hypot(dx, dy, dz) || 1e-5;
          let diff = (d - restHoriz) / d * 0.48;
          if (r > 0) {
            x[i] += dx * diff; y[i] += dy * diff; z[i] += dz * diff;
            x[j] -= dx * diff; y[j] -= dy * diff; z[j] -= dz * diff;
          }
          // Vertical warp constraint
          if (r < ROWS - 1) {
            const k = (r + 1) * COLS + c;
            dx = x[k] - x[i]; dy = y[k] - y[i]; dz = z[k] - z[i];
            d = Math.hypot(dx, dy, dz) || 1e-5;
            diff = (d - rowDy) / d;
            if (r === 0) {
              x[k] -= dx * diff; y[k] -= dy * diff; z[k] -= dz * diff;
            } else {
              x[i] += dx * diff * 0.45; y[i] += dy * diff * 0.45; z[i] += dz * diff * 0.45;
              x[k] -= dx * diff * 0.55; y[k] -= dy * diff * 0.55; z[k] -= dz * diff * 0.55;
            }
          }
        }
      }
      // Sculptural torso/hip form collider prevents inward collapse
      for (let r = 1; r < ROWS; r++) {
        const rf = r / (ROWS - 1);
        const bodyRad = Math.max(0.22, targetRadius(Math.min(rf, 0.52)) * (rf < 0.55 ? 0.90 : 0.72));
        for (let c = 0; c < COLS; c++) {
          const i = r * COLS + c;
          const rCur = Math.hypot(x[i], z[i] / 0.78) || 1e-4;
          if (rCur < bodyRad) {
            const s = bodyRad / rCur;
            x[i] *= s;
            z[i] *= s;
          }
        }
      }
    }
  }

  function drawCloth3D() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(240, Math.round(canvas3d.clientWidth * dpr));
    const h = Math.max(200, Math.round(canvas3d.clientHeight * dpr));
    if (canvas3d.width !== w || canvas3d.height !== h) { canvas3d.width = w; canvas3d.height = h; }

    // Transparent atmospheric stage (ZERO dark rectangular box!)
    ctx3.clearRect(0, 0, w, h);

    // Soft coastal aura behind floating 3D draped garment
    const aura = ctx3.createRadialGradient(w * 0.5, h * 0.48, w * 0.05, w * 0.5, h * 0.48, Math.min(w, h) * 0.48);
    aura.addColorStop(0, "rgba(103, 232, 220, 0.14)");
    aura.addColorStop(0.58, "rgba(229, 183, 98, 0.05)");
    aura.addColorStop(1, "rgba(10, 14, 24, 0)");
    ctx3.fillStyle = aura;
    ctx3.fillRect(0, 0, w, h);

    // Subtle studio floor shadow ellipse & matte atelier dress-form stand
    ctx3.fillStyle = "rgba(0, 0, 0, 0.34)";
    ctx3.beginPath();
    ctx3.ellipse(w * 0.5, h * 0.89, w * 0.25, h * 0.046, 0, 0, Math.PI * 2);
    ctx3.fill();

    // Sculptural dress-form neck finial, collarbone stand, and brass base pedestal
    const neckTopY = h * 0.135;
    const collarY = h * 0.215;
    const poleBotY = h * 0.885;
    ctx3.strokeStyle = "rgba(186, 152, 94, 0.36)";
    ctx3.lineWidth = Math.max(1.5, dpr * 1.4);
    ctx3.beginPath();
    ctx3.moveTo(w * 0.5, collarY);
    ctx3.lineTo(w * 0.5, poleBotY);
    ctx3.stroke();
    ctx3.fillStyle = "#262d3d";
    ctx3.beginPath();
    ctx3.ellipse(w * 0.5, neckTopY, w * 0.036, h * 0.022, 0, 0, Math.PI * 2);
    ctx3.fill();
    ctx3.fillStyle = "#1c2230";
    ctx3.beginPath();
    ctx3.moveTo(w * 0.5 - w * 0.028, neckTopY);
    ctx3.lineTo(w * 0.5 + w * 0.028, neckTopY);
    ctx3.lineTo(w * 0.5 + w * 0.095, collarY);
    ctx3.lineTo(w * 0.5 - w * 0.095, collarY);
    ctx3.closePath();
    ctx3.fill();
    ctx3.fillStyle = "rgba(218, 178, 108, 0.42)";
    ctx3.beginPath();
    ctx3.ellipse(w * 0.5, neckTopY - h * 0.018, w * 0.018, h * 0.012, 0, 0, Math.PI * 2);
    ctx3.fill();
    ctx3.strokeStyle = "rgba(218, 178, 108, 0.40)";
    ctx3.beginPath();
    ctx3.ellipse(w * 0.5, poleBotY, w * 0.08, h * 0.018, 0, 0, Math.PI * 2);
    ctx3.stroke();

    // Painter-sorted 3D quad faces with woven spectral textile shading
    const rotY = Math.sin(params.phase * 0.35) * 0.26;
    const cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    const fov = Math.min(w, h) * 0.88;
    const projX = new Float32Array(N);
    const projY = new Float32Array(N);
    const rotZ = new Float32Array(N);

    for (let i = 0; i < N; i++) {
      const rx = x[i] * cosY + z[i] * sinY;
      const rz = -x[i] * sinY + z[i] * cosY;
      const depth = 3.2 - rz;
      projX[i] = w * 0.5 + (rx / depth) * fov;
      projY[i] = h * 0.49 - (y[i] / depth) * fov;
      rotZ[i] = rz;
    }

    const quads = [];
    for (let r = 0; r < ROWS - 1; r++) {
      for (let c = 0; c < COLS; c++) {
        const c2 = (c + 1) % COLS;
        const i0 = r * COLS + c;
        const i1 = r * COLS + c2;
        const i2 = (r + 1) * COLS + c2;
        const i3 = (r + 1) * COLS + c;
        const zAvg = (rotZ[i0] + rotZ[i1] + rotZ[i2] + rotZ[i3]) * 0.25;
        quads.push({ i0, i1, i2, i3, r, c, zAvg });
      }
    }
    quads.sort((a, b) => a.zAvg - b.zAvg);

    const lx = 0.52, ly = 0.45, lz = 0.72;
    for (let q = 0; q < quads.length; q++) {
      const { i0, i1, i2, i3, r, c } = quads[q];
      const ux = x[i1] - x[i0], uy = y[i1] - y[i0], uz = z[i1] - z[i0];
      const vx = x[i3] - x[i0], vy = y[i3] - y[i0], vz = z[i3] - z[i0];
      let nx = uy * vz - uz * vy;
      let ny = uz * vx - ux * vz;
      let nz = ux * vy - uy * vx;
      const nl = Math.hypot(nx, ny, nz) || 1;
      nx /= nl; ny /= nl; nz /= nl;
      if (nz < 0) { nx = -nx; ny = -ny; nz = -nz; }

      const ndl = Math.max(0.14, nx * lx + ny * ly + nz * lz);
      const rim = Math.pow(1.0 - Math.max(0, nz), 2.2) * 0.45;
      // Woven diagonal jacquard color weave inspired by TopologyAI reference
      const band = ((r + c * 0.5) % 6) / 6;
      const hue = (188 + band * 150 + r * 3.5) % 360;
      const sat = 52 + Math.sin(r * 0.8 + c * 0.9) * 18;
      const lit = Math.min(76, 18 + ndl * 46 + rim * 24);

      ctx3.beginPath();
      ctx3.moveTo(projX[i0], projY[i0]);
      ctx3.lineTo(projX[i1], projY[i1]);
      ctx3.lineTo(projX[i2], projY[i2]);
      ctx3.lineTo(projX[i3], projY[i3]);
      ctx3.closePath();
      ctx3.fillStyle = `hsl(${hue.toFixed(0)} ${sat.toFixed(0)}% ${lit.toFixed(0)}%)`;
      ctx3.fill();
      ctx3.strokeStyle = "rgba(255, 250, 240, 0.03)";
      ctx3.lineWidth = 0.45;
      ctx3.stroke();
    }
  }

  // Interactive 2D sewing pattern handle dragging
  canvas2d.addEventListener("pointerdown", (ev) => {
    const r = canvas2d.getBoundingClientRect();
    const ny = (ev.clientY - r.top) / Math.max(1, r.height);
    dragHandle = ny < 0.6 ? "waist" : "hem";
    try { canvas2d.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
  });
  canvas2d.addEventListener("pointermove", (ev) => {
    if (!dragHandle) return;
    const r = canvas2d.getBoundingClientRect();
    const nx = (ev.clientX - r.left) / Math.max(1, r.width);
    if (dragHandle === "waist") {
      params.waistPinch = Math.max(0.45, Math.min(1.05, 0.35 + (nx - 0.16) * 2.2));
    } else {
      params.hemFlare = Math.max(0.95, Math.min(2.15, 0.72 + (nx - 0.18) * 3.4));
    }
    drawPattern2D();
  });
  canvas2d.addEventListener("pointerup", () => { dragHandle = null; });
  canvas2d.addEventListener("pointercancel", () => { dragHandle = null; });

  // Direct 3D cloth tug interaction
  canvas3d.addEventListener("pointermove", (ev) => {
    if (ev.buttons === 0 && ev.pointerType === "mouse") return;
    const r = canvas3d.getBoundingClientRect();
    tugPos = {
      x: ((ev.clientX - r.left) / Math.max(1, r.width) - 0.5) * 2.2,
      y: (0.5 - (ev.clientY - r.top) / Math.max(1, r.height)) * 2.2,
    };
  });
  canvas3d.addEventListener("pointerup", () => { tugPos = null; });
  canvas3d.addEventListener("pointerleave", () => { tugPos = null; });

  // Warm up cloth into settled pleated drape
  for (let i = 0; i < 40; i++) stepCloth(0.018);

  return {
    step(dt) { stepCloth(dt); },
    draw() { drawPattern2D(); drawCloth3D(); },
    setParams(patch) { Object.assign(params, patch); drawPattern2D(); },
  };
}

/* ============================================================================
   MODE 2B: OCCLUSION-ORDERED RGBA LAYER INSPECTOR (AntLing Ming-Image-0.2 + ZAIN'S ART)
   ============================================================================ */

const LAYER_STACKS = {
  superframe: {
    name: "Superframe Relief Stack",
    layers: [
      { id: "base",   label: "Seven Strata Field",   src: "/media/world/library/concept-layers.webp",       blend: "normal",   opacity: 0.96 },
      { id: "relief", label: "Carved Relief Pass",   src: "/media/world/superframe/material-lit-1920.webp", blend: "normal",   opacity: 0.92 },
      { id: "paint",  label: "Impasto Pigment",      src: "/media/world/superframe/paint-1920.webp",        blend: "multiply", opacity: 0.90 },
      { id: "lines",  label: "Burin Contour Lines",  src: "/media/world/superframe/lines-1920.webp",        blend: "multiply", opacity: 0.88 },
    ],
  },
  hoarstead: {
    name: "Hoarstead Optical Stack",
    layers: [
      { id: "water",  label: "Refractive Glass Sea", src: "/media/world/glass-water/close-1920.webp",          blend: "normal", opacity: 0.94 },
      { id: "night",  label: "Nocturne Lantern",     src: "/media/showcase-2026-12/dxr-hoarstead-nocturne-2026-12.webp", blend: "normal", opacity: 0.95 },
      { id: "oil",    label: "DXR Oil Impasto",      src: "/media/showcase-2026-12/dxr-hoarstead-oil-2026-12.webp",      blend: "screen", opacity: 0.86 },
      { id: "ink",    label: "Matsumoto Ink Pass",   src: "/media/showcase-2026-12/dxr-hoarstead-ink-2026-12.webp",      blend: "multiply", opacity: 0.88 },
    ],
  },
};

function initOcclusionLayerInspector(root) {
  const stage = root.querySelector("[data-mp-layer-stage]");
  const stackEl = root.querySelector("[data-mp-layer-stack]");
  const togglesEl = root.querySelector("[data-mp-layer-toggles]");
  const slider = root.querySelector("[data-mp-explode]");
  const stackBtns = [...root.querySelectorAll("[data-mp-stack-id]")];
  if (!stage || !stackEl || !togglesEl) return { setExplosion() {} };

  let currentKey = "superframe";
  let explosion = 62;
  let rotX = 18;
  let rotY = -28;
  let hiddenSet = new Set();

  function applyTransform() {
    const plates = [...stackEl.querySelectorAll(".mp-layer-plate")];
    const ex = explosion / 100;
    const rx = rotX * (0.15 + 0.85 * ex);
    const ry = rotY * (0.15 + 0.85 * ex);
    stackEl.style.transform = `rotateX(${rx.toFixed(1)}deg) rotateY(${ry.toFixed(1)}deg)`;
    const count = plates.length;
    plates.forEach((plate, idx) => {
      const z = (idx - (count - 1) * 0.5) * 68 * ex;
      const xShift = (idx - (count - 1) * 0.5) * 20 * ex;
      const yShift = (idx - (count - 1) * 0.5) * -14 * ex;
      plate.style.transform = `translate3d(${xShift.toFixed(1)}px, ${yShift.toFixed(1)}px, ${z.toFixed(1)}px)`;
      const blend = ex > 0.25 ? "normal" : (plate.dataset.blend || "normal");
      plate.style.mixBlendMode = blend;
      plate.classList.toggle("is-exploded", ex > 0.22);
    });
  }

  function renderStack(key) {
    currentKey = key;
    hiddenSet = new Set();
    const spec = LAYER_STACKS[key] || LAYER_STACKS.superframe;
    stackBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.mpStackId === key ? "true" : "false"));

    stackEl.innerHTML = spec.layers.map((layer, idx) => `
      <figure class="mp-layer-plate" data-layer-id="${layer.id}" data-blend="${layer.blend}" style="z-index:${idx + 1};">
        <img src="${layer.src}" width="960" height="540" decoding="async" alt="${layer.label}">
        <figcaption class="mp-layer-tag">${layer.label}</figcaption>
      </figure>
    `).join("");

    togglesEl.innerHTML = spec.layers.map((layer) => `
      <button type="button" class="ae-orbit-node is-compact mp-layer-toggle" data-toggle-layer="${layer.id}" aria-pressed="true">
        <span class="ae-orbit-dot" aria-hidden="true"></span>
        <span class="ae-orbit-lbl">${layer.label}</span>
      </button>
    `).join("");

    togglesEl.querySelectorAll("[data-toggle-layer]").forEach((btn) => {
      btn.addEventListener("click", () => {
        const id = btn.dataset.toggleLayer;
        const off = !hiddenSet.has(id);
        if (off) hiddenSet.add(id); else hiddenSet.delete(id);
        btn.setAttribute("aria-pressed", String(!off));
        const plate = stackEl.querySelector(`[data-layer-id="${id}"]`);
        if (plate) plate.hidden = off;
      });
    });

    applyTransform();
  }

  slider?.addEventListener("input", () => {
    explosion = Number.parseFloat(slider.value) || 0;
    applyTransform();
  });

  stage.addEventListener("pointermove", (ev) => {
    if (REDUCED()) return;
    const r = stage.getBoundingClientRect();
    const nx = (ev.clientX - r.left) / Math.max(1, r.width) - 0.5;
    const ny = (ev.clientY - r.top) / Math.max(1, r.height) - 0.5;
    rotY = -22 + nx * 36;
    rotX = 16 - ny * 26;
    applyTransform();
  });

  stackBtns.forEach((b) => b.addEventListener("click", () => renderStack(b.dataset.mpStackId)));
  renderStack("superframe");

  return {
    setExplosion(val) {
      explosion = Math.max(0, Math.min(100, val));
      if (slider) slider.value = String(explosion);
      applyTransform();
    },
  };
}

/* ============================================================================
   MAIN MULTIPHYSICS WORKBENCH ORCHESTRATOR
   ============================================================================ */

function bootMultiphysicsBench() {
  const root = document.querySelector("[data-ae-multiphysics]");
  if (!root || IS_PLAIN()) return;

  const glCanvas = root.querySelector("[data-mp-canvas]");
  const clothStage = root.querySelector("[data-mp-cloth-layers]");
  const modeBtns = [...root.querySelectorAll("[data-mp-mode]")];
  const captionEl = root.querySelector("[data-mp-caption]");
  const subBar = root.querySelector("[data-mp-subcontrols]");
  const patternCanvas = root.querySelector("[data-mp-pattern-canvas]");
  const clothCanvas = root.querySelector("[data-mp-cloth-canvas]");
  if (!glCanvas) return;

  const gl = glCanvas.getContext("webgl2", {
    alpha: true,
    premultipliedAlpha: true,
    antialias: false,
    depth: false,
    stencil: false,
    preserveDrawingBuffer: true,
    powerPreference: "high-performance",
  });

  let floatOk = false;
  let internalFmt = gl ? gl.RGBA16F : 0;
  let texType = gl ? gl.HALF_FLOAT : 0;
  let texFilter = gl ? gl.LINEAR : 0;

  if (gl) {
    const extF = gl.getExtension("EXT_color_buffer_float");
    const extHF = gl.getExtension("EXT_color_buffer_half_float");
    gl.getExtension("OES_texture_float_linear");
    if (extF || extHF) {
      floatOk = true;
      internalFmt = gl.RGBA16F;
      texType = gl.HALF_FLOAT;
      texFilter = gl.LINEAR;
    } else {
      internalFmt = gl.RGBA8;
      texType = gl.UNSIGNED_BYTE;
      texFilter = gl.LINEAR;
    }
  }

  let mode = "erosion";
  let jetOn = true;
  let jetX = 0.50, jetY = 0.50;
  let jetDragging = false;
  let vortexLook = 0; // 0 = Streamline -> Ink -> Pigment, 1 = Full Iridescent Curl
  let lastPtrX = 0.5, lastPtrY = 0.5, ptrActive = false;

  const CAPTIONS = {
    erosion: "Drag anywhere across the snow bed to steer the pouring liquid jet, carve craters, wet clumped snow banks, and pool reflective water.",
    vortices: "Drag to stir MacCormack and curl-vorticity filaments that hold crisp spirals without Jos Stam numerical blur.",
    "cloth-layers": "Drag the waist or hem seam handles on the flat drafting pattern to re-tailor the 3D cloth drape, or orbit and explode Zain's aligned relief layers.",
  };

  // Build WebGL2 programs & ping-pong FBOs
  const vao = gl ? gl.createVertexArray() : null;
  const erInit = gl ? makeProgram(gl, EROSION_INIT_FS) : null;
  const erFlux = gl ? makeProgram(gl, EROSION_FLUX_FS) : null;
  const erUpd  = gl ? makeProgram(gl, EROSION_UPDATE_FS) : null;
  const erRen  = gl ? makeProgram(gl, EROSION_RENDER_FS) : null;

  const flSplat = gl ? makeProgram(gl, FLUID_SPLAT_FS) : null;
  const flCurl  = gl ? makeProgram(gl, FLUID_CURL_FS) : null;
  const flVort  = gl ? makeProgram(gl, FLUID_VORTICITY_FS) : null;
  const flDiv   = gl ? makeProgram(gl, FLUID_DIV_FS) : null;
  const flPres  = gl ? makeProgram(gl, FLUID_PRESSURE_FS) : null;
  const flGrad  = gl ? makeProgram(gl, FLUID_GRADSUB_FS) : null;
  const flMac   = gl ? makeProgram(gl, FLUID_MACCORMACK_FS) : null;
  const flRen   = gl ? makeProgram(gl, FLUID_RENDER_FS) : null;

  const EW = 192, EH = 192;
  const VW = 256, VH = 144;
  const DW = 512, DH = 288;

  const erState = gl ? makePingPong(gl, EW, EH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const erFluxPP = gl ? makePingPong(gl, EW, EH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const flVel = gl ? makePingPong(gl, VW, VH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const flDye = gl ? makePingPong(gl, DW, DH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const flPresPP = gl ? makePingPong(gl, VW, VH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const flCurlFbo = gl ? makeFbo(gl, VW, VH, internalFmt, gl.RGBA, texType, texFilter) : null;
  const flDivFbo  = gl ? makeFbo(gl, VW, VH, internalFmt, gl.RGBA, texType, gl.NEAREST) : null;

  const gpuReady = Boolean(
    gl && vao && erInit && erFlux && erUpd && erRen &&
    flSplat && flCurl && flVort && flDiv && flPres && flGrad && flMac && flRen &&
    erState?.ok && erFluxPP?.ok && flVel?.ok && flDye?.ok && flPresPP?.ok && flCurlFbo?.ok && flDivFbo?.ok
  );

  function drawPass(progObj, targetFbo, w, h, setup) {
    gl.bindFramebuffer(gl.FRAMEBUFFER, targetFbo);
    gl.viewport(0, 0, w, h);
    gl.useProgram(progObj.prog);
    setup(progObj.u);
    gl.bindVertexArray(vao);
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  function bindTex(unit, tex, loc) {
    gl.activeTexture(gl.TEXTURE0 + unit);
    gl.bindTexture(gl.TEXTURE_2D, tex);
    if (loc) gl.uniform1i(loc, unit);
  }

  function resetErosion() {
    if (!gpuReady) return;
    jetX = 0.50;
    jetY = 0.50;
    drawPass(erInit, erState.read.fbo, EW, EH, () => {});
    drawPass(erInit, erState.write.fbo, EW, EH, () => {});
    gl.bindFramebuffer(gl.FRAMEBUFFER, erFluxPP.read.fbo);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.bindFramebuffer(gl.FRAMEBUFFER, erFluxPP.write.fbo);
    gl.clear(gl.COLOR_BUFFER_BIT);
    // Warm up 68 physics steps so a sculptural wet crater & rippling basin exist on frame 1!
    for (let i = 0; i < 68; i++) {
      const t = i / 68;
      stepErosion(0.032, 0.50 + Math.cos(t * 4.5) * 0.035, 0.50 + Math.sin(t * 3.8) * 0.028, true);
    }
  }

  function stepErosion(dt, jx, jy, on) {
    drawPass(erFlux, erFluxPP.write.fbo, EW, EH, (u) => {
      bindTex(0, erState.read.tex, u.uState);
      bindTex(1, erFluxPP.read.tex, u.uFlux);
      gl.uniform2f(u.uTexel, 1 / EW, 1 / EH);
      gl.uniform2f(u.uJetPos, jx, jy);
      gl.uniform1f(u.uJetOn, on ? 1.0 : 0.0);
      gl.uniform1f(u.uDt, dt);
    });
    erFluxPP.swap();

    drawPass(erUpd, erState.write.fbo, EW, EH, (u) => {
      bindTex(0, erState.read.tex, u.uState);
      bindTex(1, erFluxPP.read.tex, u.uFlux);
      gl.uniform2f(u.uTexel, 1 / EW, 1 / EH);
      gl.uniform2f(u.uJetPos, jx, jy);
      gl.uniform1f(u.uJetOn, on ? 1.0 : 0.0);
      gl.uniform1f(u.uDt, dt);
    });
    erState.swap();
  }

  function splatFluid(px, py, dx, dy, color, rad = 0.0022) {
    const asp = VW / VH;
    drawPass(flSplat, flVel.write.fbo, VW, VH, (u) => {
      bindTex(0, flVel.read.tex, u.uTarget);
      gl.uniform2f(u.uPoint, px, py);
      gl.uniform3f(u.uValue, dx, dy, 0.0);
      gl.uniform1f(u.uRadius, rad);
      gl.uniform1f(u.uAspect, asp);
    });
    flVel.swap();

    drawPass(flSplat, flDye.write.fbo, DW, DH, (u) => {
      bindTex(0, flDye.read.tex, u.uTarget);
      gl.uniform2f(u.uPoint, px, py);
      gl.uniform3f(u.uValue, color[0], color[1], color[2]);
      gl.uniform1f(u.uRadius, rad * 1.45);
      gl.uniform1f(u.uAspect, asp);
    });
    flDye.swap();
  }

  function stepFluid(dt) {
    // 1. Curl
    drawPass(flCurl, flCurlFbo.fbo, VW, VH, (u) => {
      bindTex(0, flVel.read.tex, u.uVel);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
    });
    // 2. Vorticity confinement
    drawPass(flVort, flVel.write.fbo, VW, VH, (u) => {
      bindTex(0, flVel.read.tex, u.uVel);
      bindTex(1, flCurlFbo.tex, u.uCurl);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
      gl.uniform1f(u.uCurlAmp, 28.0);
      gl.uniform1f(u.uDt, dt);
    });
    flVel.swap();
    // 3. Divergence
    drawPass(flDiv, flDivFbo.fbo, VW, VH, (u) => {
      bindTex(0, flVel.read.tex, u.uVel);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
    });
    // 4. Jacobi pressure solve (18 iters)
    for (let i = 0; i < 18; i++) {
      drawPass(flPres, flPresPP.write.fbo, VW, VH, (u) => {
        bindTex(0, flPresPP.read.tex, u.uPressure);
        bindTex(1, flDivFbo.tex, u.uDiv);
        gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
      });
      flPresPP.swap();
    }
    // 5. Subtract pressure gradient
    drawPass(flGrad, flVel.write.fbo, VW, VH, (u) => {
      bindTex(0, flPresPP.read.tex, u.uPressure);
      bindTex(1, flVel.read.tex, u.uVel);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
    });
    flVel.swap();
    // 6. MacCormack / BFECC advection of velocity & dye
    drawPass(flMac, flVel.write.fbo, VW, VH, (u) => {
      bindTex(0, flVel.read.tex, u.uVel);
      bindTex(1, flVel.read.tex, u.uSource);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
      gl.uniform2f(u.uSrcTexel, 1 / VW, 1 / VH);
      gl.uniform1f(u.uDt, dt * 28.0);
      gl.uniform1f(u.uDissipation, 0.994);
    });
    flVel.swap();

    drawPass(flMac, flDye.write.fbo, DW, DH, (u) => {
      bindTex(0, flVel.read.tex, u.uVel);
      bindTex(1, flDye.read.tex, u.uSource);
      gl.uniform2f(u.uTexel, 1 / VW, 1 / VH);
      gl.uniform2f(u.uSrcTexel, 1 / DW, 1 / DH);
      gl.uniform1f(u.uDt, dt * 28.0);
      gl.uniform1f(u.uDissipation, 0.988);
    });
    flDye.swap();
  }

  function resetFluid() {
    if (!gpuReady) return;
    [flVel.read, flVel.write, flDye.read, flDye.write, flPresPP.read, flPresPP.write].forEach((f) => {
      gl.bindFramebuffer(gl.FRAMEBUFFER, f.fbo);
      gl.clearColor(0, 0, 0, 1);
      gl.clear(gl.COLOR_BUFFER_BIT);
    });
    // Seed lush multi-band vortex dipoles well inside the feathered estuary envelope
    const dipoles = [
      [0.20, 0.44,  3.8,  1.4, [0.22, 0.30, 0.40]],
      [0.30, 0.58,  3.4, -1.7, [0.18, 0.28, 0.38]],
      [0.44, 0.38,  3.6,  2.2, [0.18, 0.34, 0.44]],
      [0.52, 0.62, -3.0, -2.3, [0.14, 0.28, 0.44]],
      [0.64, 0.36,  3.3,  2.5, [0.08, 0.42, 0.56]],
      [0.72, 0.64, -2.8, -2.4, [0.54, 0.34, 0.08]],
      [0.80, 0.46, -3.1,  1.9, [0.54, 0.16, 0.12]],
      [0.60, 0.54,  2.8, -2.0, [0.30, 0.14, 0.52]],
    ];
    for (let s = 0; s < 64; s++) {
      if (s === 0 || s === 18 || s === 36) {
        dipoles.forEach(([px, py, vx, vy, col], idx) => {
          const wob = Math.sin(s * 0.17 + idx) * 0.030;
          splatFluid(px, py + wob, vx * 1.20, vy * 1.20, col, 0.0018);
        });
      }
      stepFluid(0.016);
    }
  }

  // Initialize Mode 2 instruments (2D Pattern -> 3D Cloth + Occlusion Layers)
  const cloth = (patternCanvas && clothCanvas) ? initClothBench(patternCanvas, clothCanvas) : null;
  const layerInspector = initOcclusionLayerInspector(root);

  // Opt-in WebAudio Hertzian Contact-to-Modal Acoustic Synthesizer (zero autoplay, user-gesture gated)
  let audioCtx = null;
  let audioOn = false;
  let lastGrainMs = 0;

  function ensureAudio() {
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) audioCtx = new AC();
    }
    if (audioCtx && audioCtx.state === "suspended") {
      audioCtx.resume().catch(() => {});
    }
    return audioCtx;
  }

  // Synthesize physical damped modal eigenmodes sum_m A_m(J) * exp(-d_m * t) * sin(w_m * t)
  function triggerModalContact(kind, impulse) {
    if (!audioOn || !audioCtx || audioCtx.state !== "running") return;
    const nowMs = performance.now();
    if (nowMs - lastGrainMs < (kind === "droplet" ? 55 : 75)) return;
    lastGrainMs = nowMs;

    const t0 = audioCtx.currentTime;
    const j = Math.max(0.08, Math.min(1.0, impulse));
    const modes = kind === "droplet"
      ? [
          { f: 740 + Math.random() * 620, d: 0.085, a: 0.055 * j, sweep: 1.38 },
          { f: 1680 + Math.random() * 980, d: 0.052, a: 0.032 * j, sweep: 1.24 },
          { f: 3420 + Math.random() * 1400, d: 0.028, a: 0.018 * j, sweep: 1.04 },
        ]
      : kind === "vortex"
      ? [
          { f: 330 + j * 140, d: 0.24, a: 0.030 * j, sweep: 1.03 },
          { f: 495 + j * 210, d: 0.19, a: 0.020 * j, sweep: 1.02 },
          { f: 742 + j * 280, d: 0.14, a: 0.012 * j, sweep: 1.01 },
        ]
      : [
          { f: 220 + Math.random() * 80, d: 0.14, a: 0.028 * j, sweep: 0.96 },
          { f: 520 + Math.random() * 160, d: 0.075, a: 0.014 * j, sweep: 0.98 },
        ];

    modes.forEach((m) => {
      const osc = audioCtx.createOscillator();
      const gain = audioCtx.createGain();
      osc.type = "sine";
      osc.frequency.setValueAtTime(m.f, t0);
      osc.frequency.exponentialRampToValueAtTime(Math.max(60, m.f * m.sweep), t0 + m.d);
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.linearRampToValueAtTime(m.a, t0 + 0.004);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + m.d);
      osc.connect(gain);
      gain.connect(audioCtx.destination);
      osc.start(t0);
      osc.stop(t0 + m.d + 0.015);
    });
  }

  function renderSubcontrols() {
    if (!subBar) return;
    const audioBtn = `<button type="button" class="ae-orbit-node is-compact" data-mp-act="toggle-audio" aria-pressed="${audioOn}" style="--node-hue:#e5b762;">
      <span class="ae-orbit-glyph" aria-hidden="true"><svg viewBox="-12 -12 24 24"><circle cx="-3" cy="0" r="2.2" fill="currentColor"/><path d="M1 -4 A5 5 0 0 1 1 4 M4 -7 A9 9 0 0 1 4 7" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round"/></svg></span>
      <span class="ae-orbit-lbl">${audioOn ? "Modal Sound On" : "Enable Modal Collision Sound"}</span>
    </button>`;
    if (mode === "erosion") {
      subBar.innerHTML = `
        <button type="button" class="ae-orbit-node is-compact" data-mp-act="toggle-jet" aria-pressed="${jetOn}" style="--node-hue:#67e8dc;">
          <span class="ae-orbit-dot" aria-hidden="true"></span>
          <span class="ae-orbit-lbl">${jetOn ? "Pouring Stream Active" : "Resume Stream"}</span>
        </button>
        <button type="button" class="ae-orbit-node is-compact" data-mp-act="reset-snow" style="--node-hue:#f8f2e6;">
          <span class="ae-orbit-dot" aria-hidden="true"></span>
          <span class="ae-orbit-lbl">Fresh Snow Bed</span>
        </button>
        ${audioBtn}
      `;
    } else if (mode === "vortices") {
      subBar.innerHTML = `
        <button type="button" class="ae-orbit-node is-compact" data-mp-act="look-0" aria-pressed="${vortexLook === 0}" style="--node-hue:#67e8dc;">
          <span class="ae-orbit-dot" aria-hidden="true"></span>
          <span class="ae-orbit-lbl">Streamline to Pigment</span>
        </button>
        <button type="button" class="ae-orbit-node is-compact" data-mp-act="look-1" aria-pressed="${vortexLook === 1}" style="--node-hue:#f5b95b;">
          <span class="ae-orbit-dot" aria-hidden="true"></span>
          <span class="ae-orbit-lbl">Iridescent Curl Field</span>
        </button>
        <button type="button" class="ae-orbit-node is-compact" data-mp-act="reset-fluid" style="--node-hue:#c4b5fd;">
          <span class="ae-orbit-dot" aria-hidden="true"></span>
          <span class="ae-orbit-lbl">Seed Fresh Vortices</span>
        </button>
        ${audioBtn}
      `;
    } else {
      subBar.innerHTML = audioBtn;
    }

    subBar.querySelector("[data-mp-act='toggle-audio']")?.addEventListener("click", () => {
      audioOn = !audioOn;
      if (audioOn) {
        ensureAudio();
        triggerModalContact(mode === "erosion" ? "droplet" : mode === "vortices" ? "vortex" : "cloth", 0.72);
      }
      renderSubcontrols();
    });
    subBar.querySelector("[data-mp-act='toggle-jet']")?.addEventListener("click", () => {
      jetOn = !jetOn;
      renderSubcontrols();
    });
    subBar.querySelector("[data-mp-act='reset-snow']")?.addEventListener("click", () => {
      jetOn = true;
      resetErosion();
      renderSubcontrols();
    });
    subBar.querySelector("[data-mp-act='look-0']")?.addEventListener("click", () => {
      vortexLook = 0;
      renderSubcontrols();
    });
    subBar.querySelector("[data-mp-act='look-1']")?.addEventListener("click", () => {
      vortexLook = 1;
      renderSubcontrols();
    });
    subBar.querySelector("[data-mp-act='reset-fluid']")?.addEventListener("click", () => {
      resetFluid();
    });
  }

  function setMode(nextMode) {
    if (!CAPTIONS[nextMode]) return;
    mode = nextMode;
    modeBtns.forEach((b) => b.setAttribute("aria-pressed", b.dataset.mpMode === mode ? "true" : "false"));
    const isCloth = mode === "cloth-layers";
    glCanvas.hidden = isCloth;
    if (clothStage) clothStage.hidden = !isCloth;
    if (captionEl) captionEl.textContent = CAPTIONS[mode];
    renderSubcontrols();
    if (isCloth && cloth) {
      cloth.draw();
    } else {
      resizeGl();
      renderGlFrame(performance.now() * 0.001);
    }
  }

  modeBtns.forEach((b) => b.addEventListener("click", () => setMode(b.dataset.mpMode)));

  // Pointer interaction on GPU canvas (aim liquid jet OR inject high-curl dye vortices)
  function canvasCoords(ev) {
    const r = glCanvas.getBoundingClientRect();
    return {
      x: Math.max(0.06, Math.min(0.94, (ev.clientX - r.left) / Math.max(1, r.width))),
      y: Math.max(0.06, Math.min(0.94, 1.0 - (ev.clientY - r.top) / Math.max(1, r.height))),
    };
  }

  glCanvas.addEventListener("pointerdown", (ev) => {
    const pt = canvasCoords(ev);
    jetDragging = true;
    ptrActive = true;
    lastPtrX = pt.x;
    lastPtrY = pt.y;
    if (mode === "erosion") {
      jetX = pt.x;
      jetY = pt.y;
      jetOn = true;
      renderSubcontrols();
    }
    try { glCanvas.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
  });

  glCanvas.addEventListener("pointermove", (ev) => {
    const pt = canvasCoords(ev);
    if (mode === "erosion") {
      if (jetDragging) {
        jetX = pt.x;
        jetY = pt.y;
      }
    } else if (mode === "vortices" && gpuReady) {
      const dx = (pt.x - lastPtrX) * 48.0;
      const dy = (pt.y - lastPtrY) * 48.0;
      if (Math.hypot(dx, dy) > 0.08) {
        const t = performance.now() * 0.0012;
        const col = [
          0.48 + 0.45 * Math.cos(t),
          0.48 + 0.45 * Math.cos(t + 2.1),
          0.52 + 0.45 * Math.cos(t + 4.2),
        ];
        splatFluid(pt.x, pt.y, dx, dy, col, 0.0022);
        triggerModalContact("vortex", Math.min(1, Math.hypot(dx, dy) * 0.14));
      }
      lastPtrX = pt.x;
      lastPtrY = pt.y;
    }
  });

  glCanvas.addEventListener("pointerup", () => { jetDragging = false; ptrActive = false; });
  glCanvas.addEventListener("pointercancel", () => { jetDragging = false; ptrActive = false; });

  function resizeGl() {
    if (!gl || glCanvas.hidden) return;
    const dpr = Math.min(1.75, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.round(glCanvas.clientWidth * dpr));
    const h = Math.max(180, Math.round(glCanvas.clientHeight * dpr));
    if (glCanvas.width !== w || glCanvas.height !== h) {
      glCanvas.width = w;
      glCanvas.height = h;
    }
  }

  function renderGlFrame(tSec) {
    if (!gpuReady || glCanvas.hidden) return;
    resizeGl();
    const w = glCanvas.width, h = glCanvas.height;
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.clearColor(0, 0, 0, 0);
    gl.clear(gl.COLOR_BUFFER_BIT);
    if (mode === "erosion") {
      drawPass(erRen, null, w, h, (u) => {
        bindTex(0, erState.read.tex, u.uState);
        gl.uniform2f(u.uTexel, 1 / EW, 1 / EH);
        gl.uniform2f(u.uRes, w, h);
        gl.uniform2f(u.uJetPos, jetX, jetY);
        gl.uniform1f(u.uJetOn, jetOn ? 1.0 : 0.0);
        gl.uniform1f(u.uTime, tSec);
      });
    } else if (mode === "vortices") {
      drawPass(flRen, null, w, h, (u) => {
        bindTex(0, flDye.read.tex, u.uDye);
        bindTex(1, flVel.read.tex, u.uVel);
        bindTex(2, flCurlFbo.tex, u.uCurl);
        gl.uniform2f(u.uRes, w, h);
        gl.uniform1f(u.uTime, tSec);
        gl.uniform1i(u.uLook, vortexLook);
      });
    }
  }

  // Boot initial GPU states synchronously
  if (gpuReady) {
    resetErosion();
    resetFluid();
    resizeGl();
    renderGlFrame(0.0);
  }
  renderSubcontrols();

  let visible = true;
  new IntersectionObserver(([e]) => { visible = e.isIntersecting; }, { threshold: 0.02 }).observe(root);

  let prevMs = performance.now();
  let frameNum = 0;

  function tick(now) {
    const dt = Math.min(0.032, Math.max(0.008, (now - prevMs) / 1000));
    prevMs = now;
    const tSec = now * 0.001;

    if (visible && !document.hidden && !IS_PLAIN() && !REDUCED()) {
      frameNum++;
      if (mode === "erosion" && gpuReady) {
        // Gentle idle orbital carving motion when user is not dragging
        if (!jetDragging && jetOn) {
          jetX = 0.50 + Math.cos(tSec * 0.42) * 0.14;
          jetY = 0.50 + Math.sin(tSec * 0.58) * 0.10;
        }
        stepErosion(0.030, jetX, jetY, jetOn);
        if (jetOn && frameNum % 4 === 0) triggerModalContact("droplet", jetDragging ? 0.85 : 0.45);
        renderGlFrame(tSec);
      } else if (mode === "vortices" && gpuReady) {
        // Continuous gentle Karman vortex street emitters keeping filaments lush & crisp
        if (!ptrActive && frameNum % 10 === 0) {
          const ang = tSec * 0.65;
          splatFluid(0.16, 0.50 + Math.sin(ang) * 0.16, 2.4, Math.cos(ang) * 1.2, [0.10, 0.34, 0.48], 0.0014);
          splatFluid(0.78, 0.50 - Math.sin(ang * 1.1) * 0.18, -2.2, Math.sin(ang * 1.3) * 1.5, [0.46, 0.24, 0.08], 0.0014);
          triggerModalContact("vortex", 0.36);
        }
        stepFluid(0.016);
        renderGlFrame(tSec);
      } else if (mode === "cloth-layers" && cloth) {
        cloth.step(dt);
        if (frameNum % 14 === 0) triggerModalContact("cloth", 0.32);
        cloth.draw();
      }
    }
    requestAnimationFrame(tick);
  }

  window.addEventListener("resize", () => {
    resizeGl();
    if (mode === "cloth-layers" && cloth) cloth.draw();
    else renderGlFrame(performance.now() * 0.001);
  }, { passive: true });

  requestAnimationFrame(tick);

  // Public inspection & Playwright audit API
  window.__aeMultiphysics = {
    setMode(m) { setMode(m); },
    setVortexLook(l) {
      vortexLook = l === "iridescent" ? 1 : 0;
      renderSubcontrols();
      renderGlFrame(performance.now() * 0.001);
    },
    setExplosion(v) { layerInspector.setExplosion(v); },
    getAudit() {
      if (mode === "cloth-layers") {
        return { mode, gpuReady, floatOk, cloth2d: !!patternCanvas, cloth3d: !!clothCanvas, layers: root.querySelectorAll(".mp-layer-plate").length };
      }
      if (!gpuReady) return { mode, gpuReady: false };
      renderGlFrame(performance.now() * 0.001);
      const w = glCanvas.width, h = glCanvas.height;
      const px = new Uint8Array(w * h * 4);
      gl.bindFramebuffer(gl.FRAMEBUFFER, null);
      gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
      let clipped = 0, maxCh = 0, sumLum = 0, nonBlack = 0, total = 0;
      const step = 4;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const i = (y * w + x) * 4;
          const r = px[i], g = px[i + 1], b = px[i + 2];
          total++;
          const mx = Math.max(r, g, b);
          if (mx > maxCh) maxCh = mx;
          if (r >= 255 || g >= 255 || b >= 255) clipped++;
          const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
          sumLum += lum;
          if (lum > 10) nonBlack++;
        }
      }
      return {
        mode,
        gpuReady,
        floatOk,
        width: w,
        height: h,
        clipped255Pixels: clipped,
        maxChannelValue: maxCh,
        meanLuminance255: +(sumLum / Math.max(1, total)).toFixed(2),
        nonBlackRatio: +(nonBlack / Math.max(1, total)).toFixed(4),
      };
    },
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootMultiphysicsBench, { once: true });
} else {
  bootMultiphysicsBench();
}
