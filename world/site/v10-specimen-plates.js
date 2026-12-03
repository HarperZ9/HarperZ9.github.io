/* v10-specimen-plates.js: Living Scientific Specimen Plates for /models.html
   Zero third-party libraries: pure Canvas2D scientific plots derived from corpus sheets:
   - Plate A (ee1d02a109f83175): Sovereign-SSA-16M O(N) vs quadratic O(N^2) recall latency
   - Plate B (6068369cc4b40c7e): Carve-DyLoMo isometric 8-layer dashed planes (5/8 active units)
   - Plate C (ff18ba857c2f3c0a): KleeneOracle-3V Prussian-blue vs Burnt-ochre 45-deg crystal scatter */

const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_LIGHT = () => document.documentElement.getAttribute("data-theme") === "light";

function palette() {
  const light = IS_LIGHT();
  return {
    bg: light ? "#f6f3ec" : "#0b1926",
    ink: light ? "#15181e" : "#f4efe6",
    grid: light ? "rgba(21,24,30,0.14)" : "rgba(244,239,230,0.14)",
    soft: light ? "rgba(21,24,30,0.58)" : "rgba(244,239,230,0.62)",
    prussian: light ? "#165276" : "#79b8d9",
    ochre: light ? "#b85214" : "#e5b342",
    witness: light ? "#b5301c" : "#e05a44",
  };
}

function prepCanvas(canvas) {
  const dpr = Math.min(2, window.devicePixelRatio || 1);
  const w = Math.max(240, Math.round((canvas.clientWidth || 360) * dpr));
  const h = Math.max(180, Math.round((canvas.clientHeight || 270) * dpr));
  if (canvas.width !== w || canvas.height !== h) { canvas.width = w; canvas.height = h; }
  return { ctx: canvas.getContext("2d"), w, h, dpr };
}

function drawPlateSSA(canvas, scrubU, readoutEl, subEl) {
  const { ctx, w, h, dpr } = prepCanvas(canvas);
  const pal = palette();
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  const pL = 38 * dpr, pR = 16 * dpr, pT = 18 * dpr, pB = 30 * dpr;
  const gw = w - pL - pR, gh = h - pT - pB;

  // Fine architectural grid
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = dpr;
  for (let i = 0; i <= 4; i++) {
    const y = pT + (gh * i) / 4;
    ctx.beginPath(); ctx.moveTo(pL, y); ctx.lineTo(w - pR, y); ctx.stroke();
    const x = pL + (gw * i) / 4;
    ctx.beginPath(); ctx.moveTo(x, pT); ctx.lineTo(x, h - pB); ctx.stroke();
  }

  // Quadratic O(N^2) baseline curve (Burnt Ochre dashed)
  ctx.strokeStyle = pal.ochre;
  ctx.lineWidth = 1.6 * dpr;
  ctx.setLineDash([4 * dpr, 3 * dpr]);
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const x = pL + u * gw;
    const y = h - pB - Math.pow(u, 1.95) * gh * 0.94;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  ctx.setLineDash([]);

  // Sovereign-SSA O(N) linear curve (Prussian / Sea-glass solid)
  ctx.strokeStyle = pal.prussian;
  ctx.lineWidth = 2.2 * dpr;
  ctx.beginPath();
  for (let i = 0; i <= 60; i++) {
    const u = i / 60;
    const x = pL + u * gw;
    const y = h - pB - (0.04 + u * 0.24) * gh;
    if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();

  // Electric-magenta witness scrub line & delta caliper
  const wx = pL + scrubU * gw;
  const yQuad = h - pB - Math.pow(scrubU, 1.95) * gh * 0.94;
  const yLin = h - pB - (0.04 + scrubU * 0.24) * gh;
  ctx.strokeStyle = pal.witness;
  ctx.lineWidth = 1.2 * dpr;
  ctx.beginPath(); ctx.moveTo(wx, pT); ctx.lineTo(wx, h - pB); ctx.stroke();
  ctx.fillStyle = pal.witness;
  ctx.beginPath(); ctx.arc(wx, yLin, 4 * dpr, 0, Math.PI * 2); ctx.fill();
  ctx.strokeStyle = pal.ochre;
  ctx.beginPath(); ctx.arc(wx, yQuad, 3.5 * dpr, 0, Math.PI * 2); ctx.stroke();

  // Axis captions
  ctx.fillStyle = pal.soft;
  ctx.font = `${9.5 * dpr}px ui-monospace, monospace`;
  ctx.fillText("O(N^2)", pL + gw * 0.62, pT + 14 * dpr);
  ctx.fillStyle = pal.prussian;
  ctx.fillText("SSA O(N)", pL + gw * 0.56, h - pB - gh * 0.30);
  ctx.fillStyle = pal.soft;
  ctx.fillText("1k", pL, h - 10 * dpr);
  ctx.fillText("64k", pL + gw * 0.48, h - 10 * dpr);
  ctx.fillText("128k tok", w - pR - 46 * dpr, h - 10 * dpr);

  const ctxK = Math.max(1, Math.round(1 + scrubU * 127));
  const msLin = (0.14 + scrubU * 0.28).toFixed(2);
  if (readoutEl) readoutEl.textContent = `${msLin} ms`;
  if (subEl) subEl.textContent = `O(N) @ ${ctxK}k ctx`;
}

function drawPlateCarve(canvas, phase, readoutEl, subEl) {
  const { ctx, w, h, dpr } = prepCanvas(canvas);
  const pal = palette();
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  // 8 isometric stacked dashed layer planes (6068369cc4b40c7e.jpg)
  const activeSet = [true, true, false, true, true, false, false, true]; // 5/8 active units
  const cx = w * 0.50;
  const rx = w * 0.31;
  const ry = h * 0.068;
  const topY = h * 0.14;
  const stepY = (h * 0.72) / 7;

  for (let l = 0; l < 8; l++) {
    const cy = topY + l * stepY;
    const active = activeSet[l];
    ctx.save();
    ctx.strokeStyle = active ? pal.prussian : pal.grid;
    ctx.lineWidth = (active ? 1.35 : 0.9) * dpr;
    ctx.setLineDash(active ? [] : [4 * dpr, 4 * dpr]);
    ctx.beginPath();
    ctx.moveTo(cx, cy - ry);
    ctx.lineTo(cx + rx, cy);
    ctx.lineTo(cx, cy + ry);
    ctx.lineTo(cx - rx, cy);
    ctx.closePath();
    if (active) {
      ctx.fillStyle = IS_LIGHT() ? "rgba(29,78,115,0.08)" : "rgba(95,212,199,0.07)";
      ctx.fill();
    }
    ctx.stroke();
    ctx.setLineDash([]);
    ctx.fillStyle = active ? pal.ink : pal.soft;
    ctx.font = `${8.5 * dpr}px ui-monospace, monospace`;
    ctx.fillText(`L${l + 1}`, cx + rx + 6 * dpr, cy + 3 * dpr);
    ctx.restore();
  }

  // Animated multi-filament token trajectories carving across the 5 active planes
  const filaments = [
    { col: pal.prussian, off: -0.45, amp: 0.24 },
    { col: pal.ochre, off: 0.05, amp: 0.28 },
    { col: pal.witness, off: 0.42, amp: 0.18 },
  ];
  filaments.forEach((f, idx) => {
    ctx.strokeStyle = f.col;
    ctx.lineWidth = (idx === 2 ? 1.9 : 1.5) * dpr;
    ctx.beginPath();
    for (let l = 0; l < 8; l++) {
      const cy = topY + l * stepY;
      const sway = Math.sin(phase * 1.4 + l * 0.75 + idx * 1.9) * f.amp;
      const px = cx + (f.off + sway) * rx * 0.65;
      const py = cy + Math.cos(phase + l) * ry * 0.22;
      if (l === 0) ctx.moveTo(px, py); else ctx.lineTo(px, py);
    }
    ctx.stroke();
    for (let l = 0; l < 8; l++) {
      if (!activeSet[l]) continue;
      const cy = topY + l * stepY;
      const sway = Math.sin(phase * 1.4 + l * 0.75 + idx * 1.9) * f.amp;
      const px = cx + (f.off + sway) * rx * 0.65;
      const py = cy + Math.cos(phase + l) * ry * 0.22;
      ctx.fillStyle = f.col;
      ctx.beginPath(); ctx.arc(px, py, 2.7 * dpr, 0, Math.PI * 2); ctx.fill();
    }
  });

  if (readoutEl) readoutEl.textContent = "5 / 8";
  if (subEl) subEl.textContent = "37.5% FLOPs carved";
}

function drawPlateKleene(canvas, hoverX, readoutEl, subEl) {
  const { ctx, w, h, dpr } = prepCanvas(canvas);
  const pal = palette();
  ctx.fillStyle = pal.bg;
  ctx.fillRect(0, 0, w, h);

  // 45-degree X-hairlines (ff18ba857c2f3c0a.jpg)
  const cx = w * 0.5, cy = h * 0.5;
  ctx.strokeStyle = pal.grid;
  ctx.lineWidth = dpr;
  ctx.beginPath();
  ctx.moveTo(16 * dpr, 16 * dpr); ctx.lineTo(w - 16 * dpr, h - 16 * dpr);
  ctx.moveTo(w - 16 * dpr, 16 * dpr); ctx.lineTo(16 * dpr, h - 16 * dpr);
  ctx.moveTo(cx, 14 * dpr); ctx.lineTo(cx, h - 14 * dpr);
  ctx.moveTo(14 * dpr, cy); ctx.lineTo(w - 14 * dpr, cy);
  ctx.stroke();

  // Deterministic pseudo-random crystal scatter: TRUE (Prussian), FALSE (Ochre), UNKNOWN (Magenta witness)
  let seed = 1337;
  const rand = () => { seed = (seed * 16807) % 2147483647; return (seed - 1) / 2147483646; };

  // TRUE verified proofs (upper-right Prussian cluster)
  for (let i = 0; i < 42; i++) {
    const a = rand() * Math.PI * 2, r = Math.pow(rand(), 0.7) * Math.min(w, h) * 0.22;
    const x = cx + w * 0.19 + Math.cos(a) * r, y = cy - h * 0.16 + Math.sin(a) * r * 0.78;
    ctx.fillStyle = pal.prussian;
    ctx.fillRect(x - 2.2 * dpr, y - 2.2 * dpr, 4.4 * dpr, 4.4 * dpr);
  }
  // FALSE refuted claims (lower-left Burnt Ochre cluster)
  for (let i = 0; i < 38; i++) {
    const a = rand() * Math.PI * 2, r = Math.pow(rand(), 0.7) * Math.min(w, h) * 0.22;
    const x = cx - w * 0.19 + Math.cos(a) * r, y = cy + h * 0.16 + Math.sin(a) * r * 0.78;
    ctx.strokeStyle = pal.ochre;
    ctx.lineWidth = 1.4 * dpr;
    ctx.beginPath();
    ctx.moveTo(x, y - 3 * dpr); ctx.lineTo(x + 3 * dpr, y + 2.5 * dpr); ctx.lineTo(x - 3 * dpr, y + 2.5 * dpr);
    ctx.closePath(); ctx.stroke();
  }
  // UNKNOWN honest abstentions along the diagonal witness corridor (Electric Magenta)
  const thresh = (hoverX - 0.5) * w * 0.12;
  for (let i = 0; i < 18; i++) {
    const u = (rand() - 0.5) * 0.54;
    const x = cx + u * w * 0.55 + thresh * 0.25, y = cy - u * h * 0.42 + (rand() - 0.5) * 18 * dpr;
    ctx.fillStyle = pal.witness;
    ctx.beginPath(); ctx.arc(x, y, 2.8 * dpr, 0, Math.PI * 2); ctx.fill();
  }

  ctx.font = `${9 * dpr}px ui-monospace, monospace`;
  ctx.fillStyle = pal.prussian; ctx.fillText("TRUE (proved)", cx + 10 * dpr, 24 * dpr);
  ctx.fillStyle = pal.ochre; ctx.fillText("FALSE (refuted)", 16 * dpr, h - 14 * dpr);
  ctx.fillStyle = pal.witness; ctx.fillText("UNKNOWN (abstain)", w - 108 * dpr, h - 14 * dpr);

  if (readoutEl) readoutEl.textContent = "0.00%";
  if (subEl) subEl.textContent = "false-accept rate";
}

function mountSpecimenPlates() {
  const cA = document.querySelector("[data-plate-ssa]");
  const cB = document.querySelector("[data-plate-carve]");
  const cC = document.querySelector("[data-plate-kleene]");
  if (!cA && !cB && !cC) return;

  let scrubA = 0.76, hoverC = 0.52, phase = 0.6;
  const rA = document.querySelector("[data-readout-ssa]"), sA = document.querySelector("[data-sub-ssa]");
  const rB = document.querySelector("[data-readout-carve]"), sB = document.querySelector("[data-sub-carve]");
  const rC = document.querySelector("[data-readout-kleene]"), sC = document.querySelector("[data-sub-kleene]");

  const drawAll = () => {
    if (cA) drawPlateSSA(cA, scrubA, rA, sA);
    if (cB) drawPlateCarve(cB, phase, rB, sB);
    if (cC) drawPlateKleene(cC, hoverC, rC, sC);
  };

  if (cA) {
    cA.addEventListener("pointermove", (ev) => {
      const r = cA.getBoundingClientRect();
      scrubA = Math.max(0.05, Math.min(0.98, (ev.clientX - r.left) / Math.max(1, r.width)));
      drawPlateSSA(cA, scrubA, rA, sA);
    });
  }
  if (cC) {
    cC.addEventListener("pointermove", (ev) => {
      const r = cC.getBoundingClientRect();
      hoverC = Math.max(0.05, Math.min(0.95, (ev.clientX - r.left) / Math.max(1, r.width)));
      drawPlateKleene(cC, hoverC, rC, sC);
    });
  }

  new MutationObserver(drawAll).observe(document.documentElement, { attributes: true, attributeFilter: ["data-theme", "class"] });
  window.addEventListener("resize", drawAll, { passive: true });
  drawAll();

  if (!REDUCED() && cB) {
    let last = performance.now();
    const tick = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;
      if (!document.hidden && !document.documentElement.classList.contains("plain")) {
        phase += dt * 0.9;
        drawPlateCarve(cB, phase, rB, sB);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", mountSpecimenPlates, { once: true });
else mountSpecimenPlates();
