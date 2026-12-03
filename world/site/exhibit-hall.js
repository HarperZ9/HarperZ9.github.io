/* exhibit-hall.js: Progressive enhancement for exhibit-hall stages:
   - Digital <-> Analog crossover medium switchers (optical / film / crt / halftone / spectral)
   - Interactive before/after optical split sliders
   - Interactive render plate switchers */

function initCrossoverControls() {
  document.querySelectorAll("[data-xh-modes]").forEach((bar) => {
    const targetId = bar.getAttribute("data-xh-modes");
    const stage = targetId ? document.getElementById(targetId) : bar.closest(".xh-hall")?.querySelector(".xh-stage");
    if (!stage) return;
    bar.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-xh-set-mode]");
      if (!btn) return;
      const mode = btn.getAttribute("data-xh-set-mode") || "optical";
      stage.setAttribute("data-xh-mode", mode);
      bar.querySelectorAll("button[data-xh-set-mode]").forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
    });
  });
}

function initSplitSliders() {
  document.querySelectorAll("[data-xh-split]").forEach((box) => {
    const clip = box.querySelector("[data-xh-clip]");
    const img = clip?.querySelector("img");
    const range = box.querySelector("[data-xh-range]");
    if (!clip || !img || !range) return;
    const sync = () => {
      const w = box.clientWidth;
      if (w > 0) img.style.width = `${w}px`;
      clip.style.width = `${range.value}%`;
    };
    range.addEventListener("input", sync);
    window.addEventListener("resize", sync, { passive: true });
    if (img.complete) sync();
    else img.addEventListener("load", sync, { once: true });
    sync();
  });
}

function initPlateSwitchers() {
  document.querySelectorAll("[data-xh-plate-bar]").forEach((bar) => {
    const targetId = bar.getAttribute("data-xh-plate-bar");
    const stage = targetId ? document.getElementById(targetId) : null;
    if (!stage) return;
    const img = stage.querySelector("img");
    const cap = document.querySelector(`[data-xh-plate-cap="${targetId}"]`);
    if (!img) return;
    bar.addEventListener("click", (ev) => {
      const btn = ev.target.closest("button[data-xh-src]");
      if (!btn) return;
      img.src = btn.getAttribute("data-xh-src") || img.src;
      const alt = btn.getAttribute("data-xh-alt");
      if (alt) img.alt = alt;
      if (cap) cap.textContent = btn.getAttribute("data-xh-cap") || "";
      bar.querySelectorAll("button[data-xh-src]").forEach((b) => {
        b.setAttribute("aria-pressed", b === btn ? "true" : "false");
      });
    });
  });
}

function initMp4FilmToggles() {
  document.querySelectorAll("button[data-mp4-toggle]").forEach((btn) => {
    const fig = btn.closest("figure");
    const vid = fig ? fig.querySelector("video") : null;
    if (!vid) return;
    const sync = () => {
      const playing = !vid.paused && !vid.ended;
      btn.setAttribute("aria-pressed", playing ? "true" : "false");
      btn.textContent = playing ? "Pause Film" : "Play 60fps + Collision Audio";
    };
    btn.addEventListener("click", () => {
      if (vid.paused || vid.ended) { vid.muted = false; vid.play().catch(() => { vid.muted = true; vid.play().catch(() => {}); }); }
      else { vid.pause(); }
      sync();
    });
    vid.addEventListener("play", sync);
    vid.addEventListener("pause", sync);
    vid.addEventListener("ended", sync);
  });
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", () => {
    initCrossoverControls();
    initSplitSliders();
    initPlateSwitchers();
    initMp4FilmToggles();
  }, { once: true });
} else {
  initCrossoverControls();
  initSplitSliders();
  initPlateSwitchers();
  initMp4FilmToggles();
}
