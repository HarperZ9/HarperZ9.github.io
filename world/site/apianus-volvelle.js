/* apianus-volvelle.js: Diegetic Brass & Dichroic Volvelle Compass + Pluckable Catenary Score
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   - Inspired by the 1462 Brass Astrolabe, 1540 Apianus Volvelle, Bryce 3D dials, and Leica barrels
   - Outer rotating vernier ring with spring physics (mass, stiffness, damping) + drag + scroll coupling
   - Inner 6-blade dichroic iris switching optical crossover lenses (Aperture, 3-CCD VX2100, Intaglio, Impasto)
   - Live pluckable catenary string (y = a cosh(x/a)) controlling the D Dorian physical-model score & 100Hz/120Hz hum
   - Full keyboard 1..7 + arrow support, ARIA states, mobile bottom arc, reduced-motion & html.plain compliance */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");
const IS_EMBED = () => document.documentElement.classList.contains("is-embedded");

export const CHAMBERS = [
  { num: "I",   idx: 0, id: "chamber-horizon",          theme: "bryce-dichroic",       trans: 0, label: "Horizon",       short: "Bryce Horizon" },
  { num: "II",  idx: 1, id: "lm-buildlang",             theme: "olivetti-instrument",  trans: 1, label: "Cauchy Prism",  short: "Silicon to Shader" },
  { num: "III", idx: 2, id: "exhibit-hall",             theme: "turner-cedar-storm",   trans: 0, label: "Storm Swell",   short: "Optical Engine" },
  { num: "IV",  idx: 3, id: "lm-flywheel",              theme: "seattle-sodium-rain",  trans: 2, label: "2100K Rain",    short: "Witnessing in Rain" },
  { num: "V",   idx: 4, id: "lm-game",                  theme: "piranesi-oil-lantern", trans: 3, label: "Low Water",     short: "Harbor Lantern" },
  { num: "VI",  idx: 5, id: "epistemics-constellation", theme: "chladni-rag-plate",    trans: 3, label: "Chladni Rag",   short: "How Work Connects" },
  { num: "VII", idx: 6, id: "site",                     theme: "wires-twilight-ma",    trans: 1, label: "60Hz Catenary", short: "Wires & Folio" },
];

export const LENSES = [
  { id: "aperture", label: "Aperture",     short: "f/1.4",   bladeAngle: 0,  stop: "0 EV" },
  { id: "vx2100",   label: "3-CCD VX2100", short: "3-CCD",   bladeAngle: 15, stop: "0.932 knee" },
  { id: "intaglio", label: "Intaglio",     short: "Burin",   bladeAngle: 28, stop: "Raking" },
  { id: "impasto",  label: "Impasto",      short: "Oil",     bladeAngle: 40, stop: "1950K" },
];

const STEP_DEG = 360 / CHAMBERS.length;
const SCORE_SRC = "/media/showcase-2026-12/ambient-exhibit-2026-12.mp3";

function shortestAngleDelta(fromDeg, toDeg) {
  return ((((toDeg - fromDeg) % 360) + 540) % 360) - 180;
}

function buildVolvelleSvg() {
  const ns = "http://www.w3.org/2000/svg";
  const el = (tag, attrs = {}, parent) => {
    const n = document.createElementNS(ns, tag);
    for (const [k, v] of Object.entries(attrs)) n.setAttribute(k, String(v));
    if (parent) parent.appendChild(n);
    return n;
  };

  const svg = el("svg", {
    class: "av-svg",
    viewBox: "-100 -100 200 200",
    "aria-hidden": "true",
  });

  // Subtle brass and dichroic spectral defs
  const defs = el("defs", {}, svg);
  const rimGrad = el("linearGradient", { id: "av-dichroic-rim", x1: "0%", y1: "0%", x2: "100%", y2: "100%" }, defs);
  el("stop", { offset: "0%", "stop-color": "#e9c172", "stop-opacity": "0.92" }, rimGrad);
  el("stop", { offset: "38%", "stop-color": "#67e8dc", "stop-opacity": "0.62" }, rimGrad);
  el("stop", { offset: "72%", "stop-color": "#f5a553", "stop-opacity": "0.86" }, rimGrad);
  el("stop", { offset: "100%", "stop-color": "#c4b5fd", "stop-opacity": "0.75" }, rimGrad);

  // Outer static reference ring & 12-o'clock brass index pointer
  el("circle", { class: "av-static-outer", cx: 0, cy: 0, r: 94 }, svg);
  el("path", { class: "av-index-needle", d: "M 0 -98 L 4.5 -86 L -4.5 -86 Z" }, svg);
  el("line", { class: "av-index-hair", x1: 0, y1: -86, x2: 0, y2: -62 }, svg);

  // Rotating Vernier Group (outer ring, 72 degree ticks, 7 chamber markers)
  const vernier = el("g", { class: "av-vernier" }, svg);
  el("circle", { class: "av-ring-track", cx: 0, cy: 0, r: 87 }, vernier);
  el("circle", { class: "av-ring-inner", cx: 0, cy: 0, r: 61 }, vernier);
  el("circle", { class: "av-ring-dichroic", cx: 0, cy: 0, r: 63.5, stroke: "url(#av-dichroic-rim)" }, vernier);

  for (let i = 0; i < 72; i++) {
    const a = (i * 5 - 90) * (Math.PI / 180);
    const major = i % 6 === 0;
    const mid = i % 3 === 0;
    const r0 = major ? 79.5 : mid ? 82 : 84;
    const r1 = 87;
    el("line", {
      class: major ? "av-tick is-major" : "av-tick",
      x1: (Math.cos(a) * r0).toFixed(2),
      y1: (Math.sin(a) * r0).toFixed(2),
      x2: (Math.cos(a) * r1).toFixed(2),
      y2: (Math.sin(a) * r1).toFixed(2),
    }, vernier);
  }

  // Seven chamber stops along the vernier circumference
  const stops = [];
  CHAMBERS.forEach((ch, idx) => {
    const deg = idx * STEP_DEG;
    const rad = (deg - 90) * (Math.PI / 180);
    const x = Math.cos(rad) * 73;
    const y = Math.sin(rad) * 73;
    const g = el("g", {
      class: "av-stop",
      "data-chamber-idx": idx,
      transform: `translate(${x.toFixed(2)}, ${y.toFixed(2)}) rotate(${deg.toFixed(2)})`,
    }, vernier);
    el("circle", { class: "av-stop-hit", cx: 0, cy: 0, r: 12 }, g);
    el("circle", { class: "av-stop-pip", cx: 0, cy: -11, r: 1.9 }, g);
    const txt = el("text", { class: "av-stop-num", x: 0, y: 3.5, "text-anchor": "middle" }, g);
    txt.textContent = ch.num;
    stops.push(g);
  });

  // Eccentric Astrolabe Rete arc (subtle historical geometric nod to 1462 brass astrolabe)
  el("circle", { class: "av-rete-arc", cx: 0, cy: -8, r: 47 }, vernier);

  // Inner 6-blade geometric optical iris group
  const irisGroup = el("g", { class: "av-iris-group" }, svg);
  el("circle", { class: "av-iris-well", cx: 0, cy: 0, r: 44 }, irisGroup);
  const blades = [];
  for (let b = 0; b < 6; b++) {
    const a = b * 60;
    const blade = el("path", {
      class: "av-iris-blade",
      d: "M 0 -42 A 42 42 0 0 1 36.4 -21 L 13 -7.5 L -14 -28 Z",
      transform: `rotate(${a})`,
    }, irisGroup);
    blades.push({ el: blade, baseDeg: a });
  }
  el("circle", { class: "av-iris-aperture", cx: 0, cy: 0, r: 18 }, irisGroup);
  el("circle", { class: "av-iris-center-dot", cx: 0, cy: 0, r: 2.5 }, irisGroup);

  return { svg, vernier, stops, blades };
}

/** Catenary Audio & Pluckable Vibrating String Instrument (y = a cosh(x/a)) */
function createCatenaryAudioInstrument(canvas, btn, statusEl) {
  let audioEl = null;
  let audioCtx = null;
  let analyser = null;
  let humGain = null;
  let humOscA = null;
  let humOscB = null;
  let playing = false;
  let timeData = null;

  // Damped modal string amplitudes (modes 1, 2, 3) for physical pluck response
  const modes = [
    { amp: 0, vel: 0, omega: 24.0, damp: 3.2 },
    { amp: 0, vel: 0, omega: 48.5, damp: 4.5 },
    { amp: 0, vel: 0, omega: 73.0, damp: 5.8 },
  ];

  function pluck(strength = 1.0, posFrac = 0.5) {
    const s = Math.max(0.2, Math.min(1.6, strength));
    const p = Math.max(0.12, Math.min(0.88, posFrac));
    modes[0].vel += Math.sin(Math.PI * p) * 260 * s;
    modes[1].vel += Math.sin(2 * Math.PI * p) * 140 * s;
    modes[2].vel += Math.sin(3 * Math.PI * p) * 75 * s;

    // Gentle acoustic metallic string impulse if WebAudio context is already unlocked by user
    if (audioCtx && audioCtx.state === "running") {
      try {
        const now = audioCtx.currentTime;
        const osc = audioCtx.createOscillator();
        const g = audioCtx.createGain();
        // D Dorian pentatonic overtone from pluck position (D3, F3, G3, A3, C4, D4)
        const scale = [146.83, 174.61, 196.0, 220.0, 261.63, 293.66];
        const freq = scale[Math.min(scale.length - 1, Math.floor(p * scale.length))];
        osc.type = "triangle";
        osc.frequency.setValueAtTime(freq, now);
        g.gain.setValueAtTime(0.0001, now);
        g.gain.exponentialRampToValueAtTime(0.045, now + 0.012);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 0.65);
        osc.connect(g);
        g.connect(audioCtx.destination);
        osc.start(now);
        osc.stop(now + 0.7);
      } catch {
        /* ignore transient audio scheduling errors */
      }
    }
  }

  function ensureAudio() {
    if (!audioEl) {
      audioEl = new Audio(SCORE_SRC);
      audioEl.loop = true;
      audioEl.preload = "none";
      audioEl.crossOrigin = "anonymous";
    }
    if (!audioCtx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (AC) {
        try {
          audioCtx = new AC();
          const src = audioCtx.createMediaElementSource(audioEl);
          analyser = audioCtx.createAnalyser();
          analyser.fftSize = 256;
          timeData = new Uint8Array(analyser.fftSize);
          src.connect(analyser);
          analyser.connect(audioCtx.destination);

          // Subtle 100Hz / 120Hz catenary transformer harmonic hum bed
          humGain = audioCtx.createGain();
          humGain.gain.value = 0.0;
          const humFilter = audioCtx.createBiquadFilter();
          humFilter.type = "lowpass";
          humFilter.frequency.value = 240;

          humOscA = audioCtx.createOscillator();
          humOscA.type = "sine";
          humOscA.frequency.value = 100;
          humOscB = audioCtx.createOscillator();
          humOscB.type = "sine";
          humOscB.frequency.value = 120;

          humOscA.connect(humFilter);
          humOscB.connect(humFilter);
          humFilter.connect(humGain);
          humGain.connect(audioCtx.destination);
          humOscA.start();
          humOscB.start();
        } catch {
          analyser = null;
        }
      }
    }
  }

  async function toggleAudio() {
    ensureAudio();
    pluck(1.15, 0.5);
    if (!playing) {
      try {
        if (audioCtx && audioCtx.state === "suspended") await audioCtx.resume();
        await audioEl.play();
        playing = true;
        if (humGain && audioCtx) {
          humGain.gain.cancelScheduledValues(audioCtx.currentTime);
          humGain.gain.linearRampToValueAtTime(0.012, audioCtx.currentTime + 0.6);
        }
      } catch {
        playing = false;
      }
    } else {
      audioEl?.pause();
      playing = false;
      if (humGain && audioCtx) {
        humGain.gain.cancelScheduledValues(audioCtx.currentTime);
        humGain.gain.linearRampToValueAtTime(0.0, audioCtx.currentTime + 0.25);
      }
    }
    btn.setAttribute("aria-pressed", String(playing));
    statusEl.textContent = playing ? "D Dorian · 120Hz" : "Pluck Score";
    document.documentElement.classList.toggle("ae-score-playing", playing);
  }

  btn.addEventListener("click", toggleAudio);
  canvas.addEventListener("pointerenter", (ev) => {
    const r = canvas.getBoundingClientRect();
    const frac = (ev.clientX - r.left) / Math.max(1, r.width);
    pluck(0.55, frac);
  });

  const ctx = canvas.getContext("2d");
  let prevNow = performance.now();

  function drawString(now) {
    if (!ctx) return;
    const dt = Math.min(0.04, Math.max(0.001, (now - prevNow) / 1000));
    prevNow = now;

    const r = canvas.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(120, Math.round((r.width || 164) * dpr));
    const h = Math.max(28, Math.round((r.height || 34) * dpr));
    if (canvas.width !== w || canvas.height !== h) {
      canvas.width = w;
      canvas.height = h;
    }

    // Step physical damped modal oscillator
    for (const m of modes) {
      const acc = -m.omega * m.omega * m.amp - m.damp * m.vel;
      m.vel += acc * dt;
      m.amp += m.vel * dt;
      if (Math.abs(m.amp) < 0.0005 && Math.abs(m.vel) < 0.005) {
        m.amp = 0;
        m.vel = 0;
      }
    }

    let rms = 0;
    if (playing && analyser && timeData && !REDUCED()) {
      analyser.getByteTimeDomainData(timeData);
      let sumSq = 0;
      for (let i = 0; i < timeData.length; i++) {
        const v = (timeData[i] - 128) / 128;
        sumSq += v * v;
      }
      rms = Math.sqrt(sumSq / timeData.length);
    }

    ctx.clearRect(0, 0, w, h);
    const isLight = document.documentElement.dataset.v5Scheme === "rag-light";
    const strokeMain = isLight ? "rgba(20, 18, 16, 0.92)" : "rgba(235, 194, 114, 0.94)";
    const strokeGlow = isLight ? "rgba(154, 91, 19, 0.30)" : "rgba(245, 185, 91, 0.36)";
    const pinColor = isLight ? "#141210" : "#f5e9d2";

    const pad = 10 * dpr;
    const span = w - pad * 2;
    const anchorY = h * 0.34;
    const sag = h * 0.30;
    const kCat = 1.28;
    const denom = Math.cosh(kCat) - 1;
    const samples = 48;

    const evalY = (t, phaseShift = 0) => {
      const u = (t * 2 - 1) * kCat;
      const cat = sag * ((Math.cosh(u) - 1) / denom - 1);
      let vib = 0;
      if (!REDUCED()) {
        vib += Math.sin(Math.PI * t) * modes[0].amp * 0.14 * dpr;
        vib += Math.sin(2 * Math.PI * t) * modes[1].amp * 0.08 * dpr;
        vib += Math.sin(3 * Math.PI * t) * modes[2].amp * 0.05 * dpr;
        if (playing) {
          const live = timeData
            ? ((timeData[Math.floor(t * (timeData.length - 1))] - 128) / 128)
            : Math.sin(now * 0.018 + t * 14 + phaseShift) * 0.4;
          vib += Math.sin(Math.PI * t) * (live * h * 0.34 + Math.sin(now * 0.025 + t * 9 + phaseShift) * (1.8 + rms * 8) * dpr);
        }
      }
      return anchorY - cat + vib;
    };

    // Subtle acoustic shadow overtone string when active
    if ((playing || Math.abs(modes[0].amp) > 0.2) && !REDUCED()) {
      ctx.beginPath();
      for (let i = 0; i <= samples; i++) {
        const t = i / samples;
        const x = pad + t * span;
        const y = evalY(t, 1.4);
        if (i === 0) ctx.moveTo(x, y);
        else ctx.lineTo(x, y);
      }
      ctx.strokeStyle = strokeGlow;
      ctx.lineWidth = 2.6 * dpr;
      ctx.stroke();
    }

    // Primary physical brass catenary wire
    ctx.beginPath();
    for (let i = 0; i <= samples; i++) {
      const t = i / samples;
      const x = pad + t * span;
      const y = evalY(t, 0);
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    }
    ctx.strokeStyle = strokeMain;
    ctx.lineWidth = 1.4 * dpr;
    ctx.stroke();

    // Two miniature brass anchor pins
    ctx.fillStyle = pinColor;
    for (const px of [pad, w - pad]) {
      ctx.beginPath();
      ctx.arc(px, anchorY, 2.3 * dpr, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  return { pluck, drawString, isPlaying: () => playing };
}

function bootApianusVolvelle() {
  if (IS_EMBED()) return;
  if (!document.body.classList.contains("world-home")) return;
  if (!document.querySelector("[data-chamber-theme]")) return;
  if (document.querySelector(".av-compass")) return;

  const aside = document.createElement("aside");
  aside.className = "av-compass";
  aside.setAttribute("role", "region");
  aside.setAttribute("aria-label", "Apianus Brass Volvelle Compass");

  const dialWrap = document.createElement("div");
  dialWrap.className = "av-dial-shell";
  dialWrap.tabIndex = 0;
  dialWrap.setAttribute("role", "slider");
  dialWrap.setAttribute("aria-label", "Spatial chamber vernier dial. Use arrow keys or keys 1 through 7 to travel between chambers.");
  dialWrap.setAttribute("aria-valuemin", "1");
  dialWrap.setAttribute("aria-valuemax", String(CHAMBERS.length));
  dialWrap.setAttribute("aria-valuenow", "1");
  dialWrap.setAttribute("aria-valuetext", "Chamber I: Horizon");

  const { svg, vernier, stops, blades } = buildVolvelleSvg();
  dialWrap.appendChild(svg);

  // Inner optical iris button (accessible hit target right inside center of Volvelle)
  const irisBtn = document.createElement("button");
  irisBtn.type = "button";
  irisBtn.className = "av-iris-btn";
  irisBtn.setAttribute("aria-label", "Optical lens crossover: Aperture. Press to cycle lens mode.");
  irisBtn.innerHTML = `<span class="av-iris-code">f/1.4</span>`;
  dialWrap.appendChild(irisBtn);

  // Engraved single-line chamber & lens readout
  const readout = document.createElement("div");
  readout.className = "av-readout";
  readout.setAttribute("aria-live", "polite");
  readout.innerHTML = `<span class="av-ch-num">I</span><span class="av-ch-name">Horizon</span>`;

  // Pluckable Catenary String Score Instrument
  const stringBtn = document.createElement("button");
  stringBtn.type = "button";
  stringBtn.className = "av-catenary-btn";
  stringBtn.setAttribute("aria-pressed", "false");
  stringBtn.setAttribute("aria-label", "Pluck catenary string to play or pause the 86-second D Dorian physical-model exhibit score");
  const stringCanvas = document.createElement("canvas");
  stringCanvas.className = "av-catenary-canvas";
  stringCanvas.setAttribute("aria-hidden", "true");
  const stringLbl = document.createElement("span");
  stringLbl.className = "av-catenary-label";
  stringLbl.textContent = "Pluck Score";
  stringBtn.append(stringCanvas, stringLbl);

  // Mobile compact bottom arc bar (shown <= 960px via CSS)
  const mobileBar = document.createElement("nav");
  mobileBar.className = "av-mobile-arc";
  mobileBar.setAttribute("aria-label", "Chamber index");
  const mobileButtons = CHAMBERS.map((ch, idx) => {
    const b = document.createElement("button");
    b.type = "button";
    b.className = "av-m-btn";
    b.dataset.chamberIdx = String(idx);
    b.setAttribute("aria-pressed", idx === 0 ? "true" : "false");
    b.setAttribute("aria-label", `Chamber ${ch.num}: ${ch.label}`);
    b.textContent = ch.num;
    mobileBar.appendChild(b);
    return b;
  });

  aside.append(dialWrap, readout, stringBtn, mobileBar);
  document.body.appendChild(aside);

  const catenary = createCatenaryAudioInstrument(stringCanvas, stringBtn, stringLbl);

  // Spring physics state for outer vernier ring
  let activeIdx = 0;
  let angleDeg = 0;
  let targetDeg = 0;
  let velDeg = 0;
  let lensIdx = 0;
  let bladeDeg = 0;
  let targetBladeDeg = 0;
  let dragging = false;
  let dragStartPointerDeg = 0;
  let dragStartRingDeg = 0;
  let dragMoved = 0;
  let scrollSuppressedUntil = 0;

  const chNumEl = readout.querySelector(".av-ch-num");
  const chNameEl = readout.querySelector(".av-ch-name");
  const irisCodeEl = irisBtn.querySelector(".av-iris-code");

  function syncChamberVisuals(idx) {
    activeIdx = ((idx % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
    const ch = CHAMBERS[activeIdx];
    chNumEl.textContent = ch.num;
    chNameEl.textContent = ch.label;
    dialWrap.setAttribute("aria-valuenow", String(activeIdx + 1));
    dialWrap.setAttribute("aria-valuetext", `Chamber ${ch.num}: ${ch.label}`);

    stops.forEach((st, i) => st.classList.toggle("is-active", i === activeIdx));
    mobileButtons.forEach((b, i) => b.setAttribute("aria-pressed", i === activeIdx ? "true" : "false"));
  }

  function applyLens(idx) {
    lensIdx = ((idx % LENSES.length) + LENSES.length) % LENSES.length;
    const lens = LENSES[lensIdx];
    document.documentElement.dataset.aeLens = lens.id;
    targetBladeDeg = lens.bladeAngle;
    irisCodeEl.textContent = lens.short;
    irisBtn.setAttribute("aria-label", `Optical lens crossover: ${lens.label} (${lens.stop}). Press to cycle lens mode.`);
    if (REDUCED()) {
      bladeDeg = targetBladeDeg;
      updateIrisBlades();
    }
    window.dispatchEvent(new CustomEvent("ae:lens-change", { detail: lens }));
  }

  function updateIrisBlades() {
    for (const b of blades) {
      const shift = (bladeDeg / 40) * 6.5;
      b.el.setAttribute("transform", `rotate(${(b.baseDeg + bladeDeg).toFixed(2)}) translate(0, ${shift.toFixed(2)})`);
    }
  }

  function navigateToChamber(idx, { scroll = true, immediate = false } = {}) {
    const cleanIdx = ((idx % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
    const ch = CHAMBERS[cleanIdx];
    syncChamberVisuals(cleanIdx);

    const desiredDeg = -cleanIdx * STEP_DEG;
    targetDeg = angleDeg + shortestAngleDelta(angleDeg, desiredDeg);
    if (immediate || REDUCED()) {
      angleDeg = targetDeg;
      velDeg = 0;
      vernier.setAttribute("transform", `rotate(${angleDeg.toFixed(2)})`);
    }

    if (window.__v5Worlds) {
      window.__v5Worlds.setTheme(ch.theme, {
        mode: ch.trans,
        immediate: immediate || REDUCED(),
        manual: true,
        lockMs: scroll ? 1150 : 4500,
        durationMs: 860,
      });
    }

    if (scroll) {
      const targetEl = document.getElementById(ch.id) || document.querySelector(`[data-chamber-theme="${ch.theme}"]`);
      if (targetEl) {
        scrollSuppressedUntil = performance.now() + 950;
        targetEl.scrollIntoView({ behavior: REDUCED() ? "auto" : "smooth", block: "start" });
      }
    }
  }

  // Click on mobile arc buttons
  mobileButtons.forEach((b, idx) => {
    b.addEventListener("click", () => navigateToChamber(idx, { scroll: true }));
  });

  // Click on inner iris cycles optical lens crossover
  irisBtn.addEventListener("click", (ev) => {
    ev.stopPropagation();
    applyLens(lensIdx + 1);
  });

  // Pointer drag on outer rotating vernier ring
  function pointerAngleDeg(ev) {
    const r = dialWrap.getBoundingClientRect();
    const cx = r.left + r.width * 0.5;
    const cy = r.top + r.height * 0.5;
    return (Math.atan2(ev.clientX - cx, -(ev.clientY - cy)) * 180) / Math.PI;
  }

  dialWrap.addEventListener("pointerdown", (ev) => {
    if (ev.target.closest(".av-iris-btn")) return;
    dragging = true;
    dragMoved = 0;
    dragStartPointerDeg = pointerAngleDeg(ev);
    dragStartRingDeg = angleDeg;
    velDeg = 0;
    dialWrap.classList.add("is-dragging");
    try { dialWrap.setPointerCapture(ev.pointerId); } catch { /* ignore */ }
  });

  dialWrap.addEventListener("pointermove", (ev) => {
    if (!dragging) return;
    const curA = pointerAngleDeg(ev);
    const delta = shortestAngleDelta(dragStartPointerDeg, curA);
    dragMoved = Math.max(dragMoved, Math.abs(delta));
    const nextAngle = dragStartRingDeg + delta;
    velDeg = (nextAngle - angleDeg) * 18;
    angleDeg = nextAngle;
    targetDeg = nextAngle;
    vernier.setAttribute("transform", `rotate(${angleDeg.toFixed(2)})`);

    const nearest = ((Math.round(-angleDeg / STEP_DEG) % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
    if (nearest !== activeIdx) {
      syncChamberVisuals(nearest);
      const ch = CHAMBERS[nearest];
      window.__v5Worlds?.setTheme(ch.theme, { mode: ch.trans, manual: true, lockMs: 2600, durationMs: 640 });
    }
  });

  function endDrag(ev) {
    if (!dragging) return;
    dragging = false;
    dialWrap.classList.remove("is-dragging");
    if (dragMoved >= 6) {
      const projected = angleDeg + velDeg * 0.08;
      const nearest = ((Math.round(-projected / STEP_DEG) % CHAMBERS.length) + CHAMBERS.length) % CHAMBERS.length;
      navigateToChamber(nearest, { scroll: true });
      return;
    }
    const stopEl = ev?.target?.closest?.(".av-stop");
    if (stopEl) {
      const idx = Number.parseInt(stopEl.getAttribute("data-chamber-idx") || "0", 10);
      navigateToChamber(idx, { scroll: true });
    }
  }

  dialWrap.addEventListener("pointerup", endDrag);
  dialWrap.addEventListener("pointercancel", () => {
    dragging = false;
    dialWrap.classList.remove("is-dragging");
  });

  // Keyboard navigation on dial & global 1..7 shortcuts
  dialWrap.addEventListener("keydown", (ev) => {
    if (ev.key === "ArrowRight" || ev.key === "ArrowDown") {
      ev.preventDefault();
      navigateToChamber(activeIdx + 1, { scroll: true });
    } else if (ev.key === "ArrowLeft" || ev.key === "ArrowUp") {
      ev.preventDefault();
      navigateToChamber(activeIdx - 1, { scroll: true });
    } else if (ev.key === "Home") {
      ev.preventDefault();
      navigateToChamber(0, { scroll: true });
    } else if (ev.key === "End") {
      ev.preventDefault();
      navigateToChamber(CHAMBERS.length - 1, { scroll: true });
    } else if (ev.key === "Enter" || ev.key === " ") {
      ev.preventDefault();
      applyLens(lensIdx + 1);
    }
  });

  window.addEventListener("keydown", (ev) => {
    if (ev.metaKey || ev.ctrlKey || ev.altKey) return;
    const tag = (ev.target?.tagName || "").toLowerCase();
    if (tag === "input" || tag === "textarea" || tag === "select" || ev.target?.isContentEditable) return;
    if (document.querySelector("dialog[open]")) return;
    if (ev.key >= "1" && ev.key <= "7") {
      const idx = Number.parseInt(ev.key, 10) - 1;
      if (idx >= 0 && idx < CHAMBERS.length) {
        ev.preventDefault();
        navigateToChamber(idx, { scroll: true });
      }
    }
  });

  // Scroll-coupled vernier rotation & active chamber sync
  const chamberEls = CHAMBERS.map((ch) => document.getElementById(ch.id) || document.querySelector(`[data-chamber-theme="${ch.theme}"]`));

  function syncFromScroll() {
    if (dragging || performance.now() < scrollSuppressedUntil) return;
    const midY = window.innerHeight * 0.45;
    let bestIdx = 0;
    let bestDist = Infinity;

    for (let i = 0; i < chamberEls.length; i++) {
      const el = chamberEls[i];
      if (!el) continue;
      const r = el.getBoundingClientRect();
      if (r.top <= midY && r.bottom >= midY) {
        bestIdx = i;
        bestDist = 0;
        break;
      }
      const d = Math.min(Math.abs(r.top - midY), Math.abs(r.bottom - midY));
      if (d < bestDist) {
        bestDist = d;
        bestIdx = i;
      }
    }

    if (bestIdx !== activeIdx) {
      syncChamberVisuals(bestIdx);
    }
    const desiredDeg = -bestIdx * STEP_DEG;
    targetDeg = angleDeg + shortestAngleDelta(angleDeg, desiredDeg);
  }

  window.addEventListener("scroll", syncFromScroll, { passive: true });
  window.addEventListener("v5:theme-change", (ev) => {
    if (dragging) return;
    const id = ev.detail?.id;
    const hit = CHAMBERS.find((c) => c.theme === id);
    if (hit && hit.idx !== activeIdx) {
      syncChamberVisuals(hit.idx);
      const desiredDeg = -hit.idx * STEP_DEG;
      targetDeg = angleDeg + shortestAngleDelta(angleDeg, desiredDeg);
    }
  });

  // Spring physics loop (mass=1.0, stiffness=185, damping=19) + Catenary string draw
  const STIFFNESS = 185;
  const DAMPING = 19;
  let lastT = performance.now();

  function tick(now) {
    const dt = Math.min(0.04, Math.max(0.001, (now - lastT) / 1000));
    lastT = now;

    if (!IS_PLAIN() && !document.hidden) {
      if (!dragging) {
        if (REDUCED()) {
          angleDeg = targetDeg;
          velDeg = 0;
        } else {
          const disp = targetDeg - angleDeg;
          const acc = STIFFNESS * disp - DAMPING * velDeg;
          velDeg += acc * dt;
          angleDeg += velDeg * dt;
          if (Math.abs(disp) < 0.04 && Math.abs(velDeg) < 0.08) {
            angleDeg = targetDeg;
            velDeg = 0;
          }
        }
        vernier.setAttribute("transform", `rotate(${angleDeg.toFixed(2)})`);
      }

      if (Math.abs(targetBladeDeg - bladeDeg) > 0.05) {
        bladeDeg += (targetBladeDeg - bladeDeg) * (REDUCED() ? 1 : Math.min(1, dt * 11));
        updateIrisBlades();
      }

      catenary.drawString(now);
    }
    requestAnimationFrame(tick);
  }

  applyLens(0);
  syncChamberVisuals(0);
  catenary.drawString(performance.now());
  requestAnimationFrame(tick);

  window.__apianusVolvelle = {
    navigateToChamber,
    setLens: (id) => {
      const idx = LENSES.findIndex((l) => l.id === id);
      if (idx >= 0) applyLens(idx);
    },
    pluckString: (s, p) => catenary.pluck(s, p),
    getState: () => ({
      chamber: CHAMBERS[activeIdx],
      lens: LENSES[lensIdx],
      playing: catenary.isPlaying(),
      angleDeg: Number(angleDeg.toFixed(2)),
    }),
  };
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootApianusVolvelle, { once: true });
} else {
  bootApianusVolvelle();
}
