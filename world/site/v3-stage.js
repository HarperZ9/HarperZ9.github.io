/* v3-stage.js: Living 3D Accession Typography, 3CCD Optical Warmth & Dynamic Stage Controller
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Continuously animates Accession Variable Display[wght] & Text[INKS,wght]
   - Drives pointer-coupled directional 3D chromatic extrusion & color shading (--v3-dx, --v3-dy)
   - Renders Sony VX2100 3CCD dichroic RGB prism light veil on full-bleed stages
   - Transforms the home stage backdrop, pigment, deep shade, and voice on world hover/focus
   - Full prefers-reduced-motion & html.plain compliance */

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

/** Living Accession breathing weight + pointer-coupled 3D chromatic extrusion vector */
function startLivingAccession3D() {
  const titles = [...document.querySelectorAll("h1.v3-title")];
  if (!titles.length || REDUCED() || IS_PLAIN()) return;

  let tx = 0.62, ty = 0.42, cx = 0.62, cy = 0.42;
  window.addEventListener("pointermove", (e) => {
    tx = Math.max(0.05, Math.min(0.95, e.clientX / Math.max(1, window.innerWidth)));
    ty = Math.max(0.05, Math.min(0.95, e.clientY / Math.max(1, window.innerHeight)));
  }, { passive: true });

  const t0 = performance.now();
  function tick(now) {
    if (REDUCED() || IS_PLAIN()) return;
    if (!document.hidden) {
      cx += (tx - cx) * 0.06;
      cy += (ty - cy) * 0.06;
      const t = (now - t0) / 1000;
      const breath = Math.sin(t * 0.68) * 0.5 + 0.5;
      // Dynamic Accession Display variable weight (640..840) + gentle pointer modulation
      const wght = Math.round(650 + breath * 145 + (cx - 0.5) * 70);
      const inks = Math.round(14 + breath * 14);
      // Directional 3D extrusion vector shifts organically with pointer and gentle optical drift
      const dx = (0.75 + (0.5 - cx) * 1.15 + Math.sin(t * 0.35) * 0.14).toFixed(3);
      const dy = (0.85 + (0.5 - cy) * 0.85 + Math.cos(t * 0.29) * 0.12).toFixed(3);

      for (const el of titles) {
        el.style.setProperty("--v3-wght", String(wght));
        el.style.setProperty("--v3-dx", dx);
        el.style.setProperty("--v3-dy", dy);
        el.dataset.v3Live = "accession-3d";
      }
      document.documentElement.style.setProperty("--v3-inks", String(inks));
    }
    requestAnimationFrame(tick);
  }
  requestAnimationFrame(tick);
}

/** Sony VX2100 3CCD Dichroic Prism Warmth & Pointer-Reactive Caustic Veil */
function init3CCDOpticalVeil() {
  if (REDUCED() || IS_PLAIN()) return;
  const canvases = [...document.querySelectorAll("canvas.v3-field")];
  if (!canvases.length) return;

  let mx = 0.52, my = 0.42, tx = 0.52, ty = 0.42;
  window.addEventListener("pointermove", (e) => {
    tx = Math.max(0.05, Math.min(0.95, e.clientX / Math.max(1, window.innerWidth)));
    ty = Math.max(0.05, Math.min(0.95, e.clientY / Math.max(1, window.innerHeight)));
    for (const c of canvases) {
      const stage = c.closest(".v3-opening, .v3-flagship");
      if (stage) {
        stage.style.setProperty("--v3-mx", `${(tx * 100).toFixed(1)}%`);
        stage.style.setProperty("--v3-my", `${(ty * 100).toFixed(1)}%`);
      }
    }
  }, { passive: true });

  for (const canvas of canvases) {
    const ctx = canvas.getContext("2d");
    if (!ctx) continue;
    const stage = canvas.closest(".v3-opening, .v3-flagship");
    const resize = () => {
      const r = canvas.getBoundingClientRect();
      const dpr = Math.min(1.5, window.devicePixelRatio || 1);
      canvas.width = Math.max(320, Math.round(r.width * dpr * 0.5));
      canvas.height = Math.max(180, Math.round(r.height * dpr * 0.5));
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
        mx += (tx - mx) * 0.05;
        my += (ty - my) * 0.05;
        const w = canvas.width, h = canvas.height, t = (now - t0) / 1000;
        const pigment = (stage && getComputedStyle(stage).getPropertyValue("--v3-pigment").trim()) || "#e5a93c";
        ctx.clearRect(0, 0, w, h);

        // 3CCD dichroic prism tri-band dispersion: warm amber/red, primary pigment, cool cyan
        const bands = [
          { col: "#f59e0b", ox: -0.04, oy: -0.02, spd: 0.24, rad: 0.34, alpha: "28" },
          { col: pigment,   ox:  0.00, oy:  0.00, spd: 0.31, rad: 0.42, alpha: "2e" },
          { col: "#38bdf8", ox:  0.05, oy:  0.03, spd: 0.21, rad: 0.30, alpha: "1a" },
        ];
        for (let i = 0; i < bands.length; i++) {
          const b = bands[i];
          const cx = w * (mx + b.ox + Math.sin(t * b.spd + i * 2.0) * 0.14);
          const cy = h * (my + b.oy + Math.cos(t * (b.spd * 0.85) + i * 1.6) * 0.12);
          const rad = Math.max(w, h) * b.rad;
          const g = ctx.createRadialGradient(cx, cy, 0, cx, cy, rad);
          g.addColorStop(0, `${b.col}${b.alpha}`);
          g.addColorStop(0.5, `${b.col}0e`);
          g.addColorStop(1, "rgba(0,0,0,0)");
          ctx.fillStyle = g;
          ctx.fillRect(0, 0, w, h);
        }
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
  };

  const reset = () => {
    resetTimer = setTimeout(() => {
      links.forEach((l) => l.classList.remove("is-active"));
      opening.classList.remove("is-world-active");
      opening.style.setProperty("--v3-pigment", defaultPigment);
      opening.style.setProperty("--v3-shade", defaultShade);
      if (voice) voice.textContent = defaultVoice;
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

function bootV3Stage() {
  initStageVideos();
  initLivingHorizon();
  init3CCDOpticalVeil();
  startLivingAccession3D();
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootV3Stage, { once: true });
} else {
  bootV3Stage();
}
