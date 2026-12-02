/* v3-stage.js: v4 Thigmomorphogenetic 3D Accession Typography & Organic Crystalline-Iris Stage
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Damped viscoelastic wood-grain spring + cumulative thigmomorphogenetic reaction-wood strain
     coupling Accession Display[wght], Text[INKS], stepped 3D extrusion (--v3-dx, --v3-dy), and
     Cauchy 3CCD dichroic RGB edge dispersion (--v3-disp-r 650nm, --v3-disp-b 450nm)
   - Organic Eye Anatomy on canvas.v3-field: continuous 380nm-780nm crystalline-lens spectrum,
     64 curved radial iris stroma collagen fibers, breathing pupil aperture coupled to BuildUI's
     Ashby/Friston Cybernetic Homeostat, and Sony VX2100 3CCD dichroic prism warmth
   - Instant freeze & razor-crisp equilibrium under prefers-reduced-motion & html.plain */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");

const WORLD_SHADES = {
  "#c4b5fd": "#4c1d95",
  "#f5b95b": "#8a3c0c",
  "#67e8dc": "#0f5c5c",
  "#5eead4": "#115e59",
  "#a3e67a": "#1e4d14",
  "#93c5fd": "#1e3a8a",
  "#e5a93c": "#7c3a0d",
};

/* Visible spectrum bands (380nm-780nm) refracted through a gradient-index crystalline lens (n_d = 1.406) */
const OCULAR_SPECTRUM = [
  { nm: 420, rgb: "129, 140, 248", cauchy: 1.034 },
  { nm: 460, rgb: "96, 165, 250",  cauchy: 1.021 },
  { nm: 495, rgb: "56, 189, 248",  cauchy: 1.011 },
  { nm: 535, rgb: "74, 222, 128",  cauchy: 1.000 },
  { nm: 580, rgb: "250, 204, 21",  cauchy: 0.991 },
  { nm: 615, rgb: "251, 146, 60",  cauchy: 0.984 },
  { nm: 655, rgb: "248, 113, 113", cauchy: 0.978 },
];

function hexToRgbTuple(hex) {
  const clean = (hex || "#e5a93c").replace("#", "").trim();
  if (clean.length !== 6) return "229, 169, 60";
  const r = parseInt(clean.slice(0, 2), 16) || 229;
  const g = parseInt(clean.slice(2, 4), 16) || 169;
  const b = parseInt(clean.slice(4, 6), 16) || 60;
  return `${r}, ${g}, ${b}`;
}

/**
 * Thigmomorphogenetic Living 3D Accession Typography:
 * Models arboricultural wind-sway damping (m*u'' + c*u' + k(sigma)*u = F_wind)
 * and reaction-wood stem thickening (sigma_cum integrates mechanical strain with
 * lignification decay tau = 2.8s, reinforcing variable wght & INKS along stress).
 */
function startThigmomorphogeneticAccession3D() {
  const titles = [...document.querySelectorAll("h1.v3-title")];
  const root = document.documentElement;
  if (!titles.length) return;

  const freezeEquilibrium = () => {
    for (const el of titles) {
      el.style.setProperty("--v3-wght", "730");
      el.style.setProperty("--v3-dx", "1");
      el.style.setProperty("--v3-dy", "1");
      el.style.setProperty("--v3-disp-r", "0.75");
      el.style.setProperty("--v3-disp-b", "0.75");
      el.dataset.v3Live = "accession-equilibrium";
    }
    root.style.setProperty("--v3-inks", "18");
    root.style.setProperty("--v3-thigmo", "0");
  };

  if (REDUCED() || IS_PLAIN()) {
    freezeEquilibrium();
    return;
  }

  let px = 0.56, py = 0.42, prevPx = 0.56, prevPy = 0.42;
  let windVx = 0, windVy = 0;
  let lastScrollY = window.scrollY || 0;

  window.addEventListener("pointermove", (e) => {
    const nx = Math.max(0.04, Math.min(0.96, e.clientX / Math.max(1, window.innerWidth)));
    const ny = Math.max(0.04, Math.min(0.96, e.clientY / Math.max(1, window.innerHeight)));
    windVx += (nx - prevPx) * 2.4;
    windVy += (ny - prevPy) * 2.1;
    prevPx = nx;
    prevPy = ny;
    px = nx;
    py = ny;
  }, { passive: true });

  window.addEventListener("scroll", () => {
    const sy = window.scrollY || 0;
    const dy = (sy - lastScrollY) / Math.max(320, window.innerHeight);
    lastScrollY = sy;
    windVy += Math.max(-1.2, Math.min(1.2, dy * 1.65));
  }, { passive: true });

  // Viscoelastic wood-fiber state: deflection (ux, uy), velocity (vx, vy), reaction-wood strain sigmaCum
  let ux = 0, uy = 0, vx = 0, vy = 0, sigmaCum = 0;
  let prevNow = performance.now();
  const t0 = prevNow;

  function tick(now) {
    if (REDUCED() || IS_PLAIN()) {
      freezeEquilibrium();
      return;
    }
    const dt = Math.min(0.05, Math.max(0.001, (now - prevNow) / 1000));
    prevNow = now;

    if (!document.hidden) {
      const t = (now - t0) / 1000;
      const aperture = window.__buiHomeostat?.aperture ?? 0.72;

      // Gentle canopy breeze + pointer/scroll shear currents
      const breezeX = Math.sin(t * 0.47) * 0.14 + Math.sin(t * 1.13) * 0.04;
      const breezeY = Math.cos(t * 0.39) * 0.11;
      const targetX = (0.5 - px) * 0.95 + breezeX * aperture;
      const targetY = (0.5 - py) * 0.72 + breezeY * aperture;

      // Stiffness increases with cumulative thigmomorphogenetic lignification (reaction wood)
      const kGrain = 14.5 * (1 + 0.68 * sigmaCum);
      const cWood = 5.4;
      const fx = kGrain * (targetX - ux) + windVx * 8.5 - cWood * vx;
      const fy = kGrain * (targetY - uy) + windVy * 7.5 - cWood * vy;

      vx += fx * dt;
      vy += fy * dt;
      ux = Math.max(-0.85, Math.min(0.85, ux + vx * dt));
      uy = Math.max(-0.75, Math.min(0.75, uy + vy * dt));

      windVx *= Math.exp(-dt * 9.0);
      windVy *= Math.exp(-dt * 9.0);

      // Cumulative mechanical strain integrates instantaneous shear and decays over tau = 2.8s
      const shear = Math.min(1.4, Math.hypot(vx, vy) * 0.55 + Math.hypot(ux - targetX, uy - targetY) * 0.8);
      sigmaCum = Math.max(0, Math.min(1, sigmaCum + (shear * 0.85 - sigmaCum / 2.8) * dt));

      const breath = (Math.sin(t * 0.62) * 0.5 + 0.5) * (0.45 + 0.55 * aperture);
      const wght = Math.round(678 + breath * 82 + sigmaCum * 98 + (px - 0.5) * 34);
      const inks = Math.round(14 + breath * 10 + sigmaCum * 6);

      const dx = (0.78 + ux * 0.78).toFixed(3);
      const dy = (0.86 + uy * 0.72).toFixed(3);
      // Cauchy 3CCD dichroic RGB edge dispersion widens subtly under wind shear & dilated iris
      const dispR = (0.72 + sigmaCum * 0.68 + aperture * 0.18).toFixed(3);
      const dispB = (0.76 + sigmaCum * 0.82 + aperture * 0.22).toFixed(3);

      for (const el of titles) {
        el.style.setProperty("--v3-wght", String(wght));
        el.style.setProperty("--v3-dx", dx);
        el.style.setProperty("--v3-dy", dy);
        el.style.setProperty("--v3-disp-r", dispR);
        el.style.setProperty("--v3-disp-b", dispB);
        el.dataset.v3Live = "thigmo-accession-v4";
      }
      root.style.setProperty("--v3-inks", String(inks));
      root.style.setProperty("--v3-dx", dx);
      root.style.setProperty("--v3-dy", dy);
      root.style.setProperty("--v3-thigmo", sigmaCum.toFixed(3));
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/**
 * Organic Eye Anatomy & Sony VX2100 3CCD Dichroic Prism Stage (canvas.v3-field):
 * Spectrum (380nm-780nm) -> Crystalline Lens (n_d = 1.406) -> Organic Radial Iris Stroma -> Breathing Pupil -> Signal
 */
function initCrystallineIrisAnd3CCDStage() {
  if (REDUCED() || IS_PLAIN()) return;
  const canvases = [...document.querySelectorAll("canvas.v3-field")];
  if (!canvases.length) return;

  let mx = 0.52, my = 0.38, tx = 0.52, ty = 0.38;
  window.addEventListener("pointermove", (e) => {
    tx = Math.max(0.08, Math.min(0.92, e.clientX / Math.max(1, window.innerWidth)));
    ty = Math.max(0.08, Math.min(0.88, e.clientY / Math.max(1, window.innerHeight)));
    for (const c of canvases) {
      const stage = c.closest(".v3-opening, .v3-flagship");
      if (stage) {
        stage.style.setProperty("--v3-mx", `${(tx * 100).toFixed(1)}%`);
        stage.style.setProperty("--v3-my", `${(ty * 100).toFixed(1)}%`);
      }
    }
  }, { passive: true });

  // Pre-seed 64 organic iris stroma trabecular fibers (deterministic, non-uniform natural collagen crypts)
  const FIBER_COUNT = 64;
  const irisFibers = Array.from({ length: FIBER_COUNT }, (_, i) => {
    const baseAngle = (i / FIBER_COUNT) * Math.PI * 2;
    const jitter = Math.sin(i * 12.9898 + 4.1414) * 0.028;
    const cryptCurl = Math.cos(i * 7.31 + 1.7) * 0.14;
    const reach = 0.78 + (Math.sin(i * 5.17) * 0.5 + 0.5) * 0.22;
    const weight = 0.55 + (Math.cos(i * 3.73) * 0.5 + 0.5) * 0.75;
    return { angle: baseAngle + jitter, cryptCurl, reach, weight };
  });

  for (const canvas of canvases) {
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    const stage = canvas.closest(".v3-opening, .v3-flagship");
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(360, Math.round(r.width * dpr * 0.55));
      canvas.height = Math.max(200, Math.round(r.height * dpr * 0.55));
    };
    resize();
    window.addEventListener("resize", resize, { passive: true });

    let running = true;
    new IntersectionObserver(([e]) => { running = e.isIntersecting; }, { threshold: 0.01 }).observe(canvas);

    const t0 = performance.now();
    const draw = (now) => {
      if (REDUCED() || IS_PLAIN()) {
        ctx.clearRect(0, 0, canvas.width, canvas.height);
        return;
      }
      if (running && !document.hidden) {
        mx += (tx - mx) * 0.045;
        my += (ty - my) * 0.045;
        const w = canvas.width, h = canvas.height, minDim = Math.min(w, h);
        const t = (now - t0) / 1000;
        const aperture = window.__buiHomeostat?.aperture ?? 0.72;
        const pigmentHex = (stage && getComputedStyle(stage).getPropertyValue("--v3-pigment").trim()) || "#e5a93c";
        const pigmentRgb = hexToRgbTuple(pigmentHex);

        ctx.clearRect(0, 0, w, h);

        const ox = w * (0.5 + (mx - 0.5) * 0.42 + Math.sin(t * 0.23) * 0.02);
        const oy = h * (0.38 + (my - 0.42) * 0.36 + Math.cos(t * 0.19) * 0.02);

        // 1. Sony VX2100 3CCD dichroic tri-band dispersion (warm 610nm amber, primary pigment, cool 485nm cyan)
        const triBands = [
          { rgb: "245, 158, 11", ox: -0.045, oy: -0.022, spd: 0.22, rad: 0.36, a: 0.14 * aperture },
          { rgb: pigmentRgb,     ox:  0.000, oy:  0.000, spd: 0.29, rad: 0.44, a: 0.17 * aperture },
          { rgb: "56, 189, 248", ox:  0.048, oy:  0.026, spd: 0.19, rad: 0.32, a: 0.10 * aperture },
        ];
        for (let i = 0; i < triBands.length; i++) {
          const b = triBands[i];
          const cx = ox + w * (b.ox + Math.sin(t * b.spd + i * 2.1) * 0.08);
          const cy = oy + h * (b.oy + Math.cos(t * (b.spd * 0.85) + i * 1.7) * 0.07);
          const rad = Math.max(w, h) * b.rad;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          g.addColorStop(0, `rgba(${b.rgb}, ${b.a.toFixed(3)})`);
          g.addColorStop(0.52, `rgba(${b.rgb}, ${(b.a * 0.32).toFixed(3)})`);
          g.addColorStop(1, "rgba(0, 0, 0, 0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }

        // 2. Continuous 380nm-780nm Crystalline-Lens Spectral Meniscus Arc
        const pupilR = minDim * (0.075 + 0.085 * aperture + Math.sin(t * 0.55) * 0.006);
        const limbusR = minDim * (0.36 + 0.09 * aperture);
        const gazeAngle = Math.atan2(my - 0.45, mx - 0.5);

        ctx.save();
        ctx.lineCap = "round";
        for (let s = 0; s < OCULAR_SPECTRUM.length; s++) {
          const band = OCULAR_SPECTRUM[s];
          const rBand = limbusR * (0.76 + s * 0.026) * band.cauchy;
          const span = 0.62 + 0.38 * aperture;
          const aStart = gazeAngle - span + Math.sin(t * 0.27 + s * 0.3) * 0.08;
          const aEnd = gazeAngle + span + Math.sin(t * 0.27 + s * 0.3) * 0.08;
          ctx.beginPath();
          ctx.arc(ox, oy, rBand, aStart, aEnd);
          ctx.strokeStyle = `rgba(${band.rgb}, ${(0.032 + 0.048 * aperture).toFixed(3)})`;
          ctx.lineWidth = Math.max(1.2, minDim * 0.011);
          ctx.stroke();
        }

        // 3. Organic Radial Iris Stroma Trabeculae (curved collagen filaments, never mechanical rings)
        const stromaAlpha = 0.035 + 0.055 * aperture;
        for (let i = 0; i < irisFibers.length; i++) {
          const f = irisFibers[i];
          const theta = f.angle + Math.sin(t * 0.31 + i * 0.4) * 0.018;
          const r0 = pupilR * (1.02 + (i % 3) * 0.04);
          const r1 = pupilR + (limbusR - pupilR) * f.reach;
          const rMid = (r0 + r1) * 0.52;
          const curlTheta = theta + f.cryptCurl * (1.15 - 0.45 * aperture);

          const x0 = ox + Math.cos(theta) * r0;
          const y0 = oy + Math.sin(theta) * r0;
          const cx1 = ox + Math.cos(curlTheta) * rMid;
          const cy1 = oy + Math.sin(curlTheta) * rMid;
          const x1 = ox + Math.cos(theta + f.cryptCurl * 0.25) * r1;
          const y1 = oy + Math.sin(theta + f.cryptCurl * 0.25) * r1;

          ctx.beginPath();
          ctx.moveTo(x0, y0);
          ctx.quadraticCurveTo(cx1, cy1, x1, y1);
          ctx.strokeStyle = i % 5 === 0
            ? `rgba(250, 240, 220, ${(stromaAlpha * 0.9).toFixed(3)})`
            : `rgba(${pigmentRgb}, ${stromaAlpha.toFixed(3)})`;
          ctx.lineWidth = f.weight;
          ctx.stroke();
        }

        // Soft organic pupillary ruff (collarette) glow where iris meets the breathing pupil
        const ruff = ctx.createRadialGradient(ox, oy, pupilR * 0.82, ox, oy, pupilR * 1.45);
        ruff.addColorStop(0, "rgba(0, 0, 0, 0)");
        ruff.addColorStop(0.45, `rgba(${pigmentRgb}, ${(0.05 + 0.07 * aperture).toFixed(3)})`);
        ruff.addColorStop(1, "rgba(0, 0, 0, 0)");
        ctx.fillStyle = ruff;
        ctx.beginPath();
        ctx.arc(ox, oy, pupilR * 1.45, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }
      requestAnimationFrame(draw);
    };
    requestAnimationFrame(draw);
  }
}

/** Wire the Borderless Superframe Ultra Graphics Living Horizon on index.html */
function initLivingHorizon() {
  const opening = document.querySelector(".v3-opening");
  if (!opening) return;
  const plate = opening.querySelector(".v3-stage-plate");
  const voice = opening.querySelector(".v3-voice");
  const links = [...opening.querySelectorAll(".v3-world-link")];
  if (!links.length) return;

  const defaultVoice = voice ? voice.textContent : "";
  const defaultPigment = opening.style.getPropertyValue("--v3-pigment") || "#e5a93c";
  const defaultShade = WORLD_SHADES[defaultPigment] || "#7c3a0d";
  let resetTimer = null;

  const activate = (link) => {
    if (resetTimer) { clearTimeout(resetTimer); resetTimer = null; }
    links.forEach((l) => l.classList.toggle("is-active", l === link));
    const color = link.dataset.worldColor || defaultPigment;
    const shade = WORLD_SHADES[color] || defaultShade;
    const src = link.dataset.worldPlate;
    const line = link.dataset.worldVoice;

    opening.style.setProperty("--v3-pigment", color);
    opening.style.setProperty("--v3-shade", shade);
    if (plate && src) {
      if (plate.getAttribute("src") !== src) plate.setAttribute("src", src);
      opening.classList.add("is-world-active");
    }
    if (voice && line) voice.textContent = line;

    window.dispatchEvent(new CustomEvent("bui:estuary-tint", { detail: { hex: color } }));
    window.dispatchEvent(new CustomEvent("bui:horizon-transit", { detail: { active: true, hex: color } }));
  };

  const reset = () => {
    resetTimer = setTimeout(() => {
      links.forEach((l) => l.classList.remove("is-active"));
      opening.classList.remove("is-world-active");
      opening.style.setProperty("--v3-pigment", defaultPigment);
      opening.style.setProperty("--v3-shade", defaultShade);
      if (voice) voice.textContent = defaultVoice;
      window.dispatchEvent(new CustomEvent("bui:horizon-transit", { detail: { active: false, hex: defaultPigment } }));
    }, 180);
  };

  for (const link of links) {
    link.addEventListener("pointerenter", () => activate(link));
    link.addEventListener("focus", () => activate(link));
  }
  opening.querySelector(".v3-horizon")?.addEventListener("pointerleave", reset);
}

/** Respect prefers-reduced-motion and html.plain for full-bleed background videos */
function initStageVideos() {
  const videos = [...document.querySelectorAll("video.v3-stage-video")];
  const sync = () => {
    const pause = REDUCED() || IS_PLAIN();
    for (const v of videos) {
      if (pause) v.pause();
      else v.play().catch(() => { /* poster stays crisp */ });
    }
  };
  sync();
  window.matchMedia("(prefers-reduced-motion: reduce)").addEventListener("change", sync);
  new MutationObserver(sync).observe(document.documentElement, { attributes: true, attributeFilter: ["class"] });
}

function bootV4Stage() {
  initStageVideos();
  initLivingHorizon();
  initCrystallineIrisAnd3CCDStage();
  startThigmomorphogeneticAccession3D();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootV4Stage, { once: true });
} else {
  bootV4Stage();
}
