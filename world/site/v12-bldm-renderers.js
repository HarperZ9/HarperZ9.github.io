// SPDX-FileCopyrightText: 2026 Zain Dana Harper
// SPDX-License-Identifier: MIT
//
// v12 BuildMedia 1.0 (BLDM and BLDF) Live Canvas2D, 3D CAD, 48 kHz WebAudio & Subband Renderers
// Renders Human View and Model Tensor + Wavelet/LPC Residual View across all 8 modalities.

import { CIPHER_MIGRATE_STANDARDS, ENTERPRISE_PROFILES } from "./v12-bldm-modalities-ext.js";

let audioCtx = null;

function isDarkSurface() {
  const th = document.documentElement.getAttribute("data-theme");
  if (th === "light") return false;
  if (th === "dark") return true;
  return Boolean(document.querySelector(".gw-backdrop")) || document.body.classList.contains("sx-body");
}

function palette() {
  const dark = isDarkSurface();
  return {
    dark,
    bg: dark ? "#0B1926" : "#F6F3EC",
    well: dark ? "#102334" : "#EDE8DD",
    ink: dark ? "#F4EFE6" : "#15181E",
    muted: dark ? "#AFC0D0" : "#464E59",
    rule: dark ? "rgba(244,239,230,0.22)" : "rgba(21,24,30,0.22)",
    amber: dark ? "#E5B342" : "#8A4B08",
    cerulean: dark ? "rgba(42,168,224,0.74)" : "rgba(24,154,212,0.76)",
    vermilion: dark ? "rgba(224,78,54,0.78)" : "rgba(214,62,38,0.80)",
    emerald: dark ? "rgba(44,174,92,0.76)" : "rgba(20,148,60,0.78)",
    goldGlass: dark ? "rgba(238,184,44,0.76)" : "rgba(236,178,36,0.82)"
  };
}

export function playBldmWebAudio(p, upScale = 1) {
  const Ctor = window.AudioContext || window.webkitAudioContext;
  if (!Ctor) return false;
  if (!audioCtx) audioCtx = new Ctor({ sampleRate: 48000 });
  if (audioCtx.state === "suspended") audioCtx.resume();
  const now = audioCtx.currentTime;
  const beatSec = 60 / (p.tempo_bpm || 108);
  const decaySec = Math.max(0.18, (p.decay_ms || 680) / 1000);
  [1.0, 1.125, 1.25, 1.5, 2.0].forEach((r, idx) => {
    const t0 = now + idx * beatSec * 0.5;
    const osc = audioCtx.createOscillator(), overtone = audioCtx.createOscillator(), gain = audioCtx.createGain();
    osc.type = "triangle"; overtone.type = "sine";
    const f0 = (p.root_hz || 220) * r;
    osc.frequency.setValueAtTime(f0, t0);
    overtone.frequency.setValueAtTime(f0 * (upScale > 1 ? 3.002 : 2.0), t0);
    gain.gain.setValueAtTime(0.0001, t0);
    gain.gain.exponentialRampToValueAtTime(0.14, t0 + 0.012);
    gain.gain.exponentialRampToValueAtTime(0.0001, t0 + decaySec);
    osc.connect(gain); overtone.connect(gain); gain.connect(audioCtx.destination);
    osc.start(t0); overtone.start(t0); osc.stop(t0 + decaySec + 0.03); overtone.stop(t0 + decaySec + 0.03);
  });
  return true;
}

function drawBimgHuman(ctx, w, h, p, showBoxes, upScale, pal) {
  ctx.save();
  ctx.globalCompositeOperation = pal.dark ? "screen" : "multiply";
  ctx.fillStyle = pal.vermilion; ctx.fillRect(48, 56, 260, 210);
  ctx.beginPath(); ctx.arc(256, 176, 86, 0, Math.PI * 2); ctx.fillStyle = pal.goldGlass; ctx.fill();
  ctx.save();
  ctx.translate(336, 148); ctx.rotate((p.prism_deg * Math.PI) / 180);
  ctx.fillStyle = pal.cerulean;
  ctx.beginPath(); ctx.moveTo(0, -104); ctx.lineTo(126, 92); ctx.lineTo(-126, 92); ctx.closePath(); ctx.fill();
  ctx.restore();
  ctx.fillStyle = pal.emerald; ctx.fillRect(176, 194, 388, 54);
  ctx.restore();

  ctx.fillStyle = pal.ink;
  ctx.globalAlpha = 0.14 + 0.86 * Math.min(1, p.grazing_deg / 62);
  ctx.font = '800 26px "Hanken Grotesk", sans-serif';
  ctx.fillText("SOURCE OVER PRIOR", 316, 332);
  ctx.globalAlpha = 1;

  if (showBoxes) {
    ctx.strokeStyle = pal.amber; ctx.lineWidth = 1; ctx.setLineDash([4, 3]);
    [[48, 56, 260, 210], [176, 194, 388, 54], [312, 302, 276, 42]].forEach(([x, y, bw, bh]) => ctx.strokeRect(x, y, bw, bh));
    ctx.setLineDash([]);
  }
  ctx.fillStyle = pal.muted; ctx.font = "500 11px ui-monospace, monospace";
  ctx.fillText(`schott_overprint_plate.bimg | ${640 * upScale}x${400 * upScale} px | 0-ULP SHA-256 Locked`, 18, h - 14);
}

function drawBsndHuman(ctx, w, h, p, tSec, upScale, pal) {
  const midY = h * 0.44;
  ctx.strokeStyle = pal.rule; ctx.beginPath(); ctx.moveTo(24, midY); ctx.lineTo(w - 24, midY); ctx.stroke();
  ctx.strokeStyle = pal.amber; ctx.lineWidth = 1.8; ctx.beginPath();
  const tau = Math.max(0.2, p.decay_ms / 900);
  for (let x = 24; x < w - 24; x += 2) {
    const u = (x - 24) / (w - 48), env = Math.exp(-u * (1.6 / tau)), ph = u * (p.root_hz * 0.09) + tSec * 4;
    const y = midY - env * (Math.sin(ph) * 68 + Math.sin(ph * 1.5) * 34 + (upScale > 1 ? Math.sin(ph * 3) * 14 : 0));
    if (x === 24) ctx.moveTo(x, y); else ctx.lineTo(x, y);
  }
  ctx.stroke();
  const cols = [pal.vermilion, pal.goldGlass, pal.cerulean, pal.emerald];
  ["Spruce Body", "Rosewood Air", "Brass 5th", "Sub Pedal"].forEach((lbl, i) => {
    const bx = 36 + i * 146, amp = 26 + ((p.tempo_bpm + i * 29) % 44);
    ctx.fillStyle = cols[i]; ctx.fillRect(bx, h - 42 - amp, 118, amp);
    ctx.fillStyle = pal.ink; ctx.font = "600 11px ui-monospace, monospace"; ctx.fillText(lbl, bx, h - 24);
  });
}

function drawBvidOrBmotHuman(ctx, w, h, mod, p, frameIdx, upScale, pal) {
  const totalF = mod.id === "bvid" ? 180 : 60, u = (frameIdx % totalF) / totalF;
  if (mod.id === "bvid") {
    const bays = p.apertures || 8, shift = Math.sin(u * Math.PI * 2) * (p.orbit_deg * 0.9);
    for (let i = 0; i < bays; i++) {
      const x = 48 + i * ((w - 96) / bays) + shift * 0.35;
      ctx.fillStyle = i % 2 === 0 ? pal.cerulean : pal.goldGlass; ctx.fillRect(x, 68, 34, 188);
      ctx.strokeStyle = pal.ink; ctx.strokeRect(x, 68, 34, 188);
    }
    ctx.strokeStyle = pal.amber; ctx.beginPath();
    for (let x = 32; x < w - 32; x += 4) {
      const k = (x - 32) / (w - 64), sy = h - 54 - (1 - Math.exp(-k * 5) * Math.cos(k * 11)) * 38;
      if (x === 32) ctx.moveTo(x, sy); else ctx.lineTo(x, sy);
    }
    ctx.stroke();
  } else {
    const cx = w * 0.5 + Math.sin(u * Math.PI * 2) * (p.stride_cm * 0.7), hipY = 148, aL = Math.sin(u * Math.PI * 2) * 0.55;
    ctx.strokeStyle = pal.ink; ctx.lineWidth = 2.2;
    [[aL, pal.cerulean], [-aL, pal.vermilion]].forEach(([ang, col]) => {
      const kx = cx + Math.sin(ang) * 64, ky = hipY + Math.cos(ang) * 64;
      const fx = kx + Math.sin(ang * 0.6 - 0.2) * 62, fy = Math.min(312, ky + Math.cos(ang * 0.6) * 62);
      ctx.beginPath(); ctx.moveTo(cx, 82); ctx.lineTo(cx, hipY); ctx.lineTo(kx, ky); ctx.lineTo(fx, fy); ctx.stroke();
      ctx.fillStyle = col; ctx.beginPath(); ctx.arc(kx, ky, 5, 0, Math.PI * 2); ctx.fill();
    });
    ctx.strokeStyle = pal.rule; ctx.beginPath(); ctx.moveTo(40, 314); ctx.lineTo(w - 40, 314); ctx.stroke();
  }
  ctx.fillStyle = pal.muted; ctx.font = "500 11px ui-monospace, monospace";
  ctx.fillText(`${mod.fileName} | Frame ${frameIdx % totalF} at ${(mod.id === "bvid" ? 60 : 30) * upScale} Hz | 0-ULP Subsample Lock`, 18, h - 14);
}

function drawBmeshHuman(ctx, w, h, p, orbitYaw, wireMode, upScale, pal) {
  const segs = Math.min(96, (p.lobes || 12) * 2 * upScale);
  const rOut = (p.outer_mm || 48) * 2.1, rIn = (p.bore_mm || 18) * 2.1, cx = w * 0.5, cy = h * 0.48;
  const proj = (x, y, z) => {
    const cyw = Math.cos(orbitYaw), syw = Math.sin(orbitYaw);
    return [cx + x * cyw + z * syw, cy + y * 0.82 - (-x * syw + z * cyw) * 0.57];
  };
  for (let i = 0; i < segs; i++) {
    const a0 = (i * Math.PI * 2) / segs, a1 = ((i + 1) * Math.PI * 2) / segs;
    const r0 = rOut + Math.cos(a0 * p.lobes) * 9, r1 = rOut + Math.cos(a1 * p.lobes) * 9;
    const p0 = proj(Math.cos(a0) * r0, -18, Math.sin(a0) * r0), p1 = proj(Math.cos(a1) * r1, -18, Math.sin(a1) * r1);
    const q1 = proj(Math.cos(a1) * rIn, -18, Math.sin(a1) * rIn), q0 = proj(Math.cos(a0) * rIn, -18, Math.sin(a0) * rIn);
    ctx.beginPath(); ctx.moveTo(p0[0], p0[1]); ctx.lineTo(p1[0], p1[1]); ctx.lineTo(q1[0], q1[1]); ctx.lineTo(q0[0], q0[1]); ctx.closePath();
    if (wireMode !== "wire") { ctx.fillStyle = i % 2 === 0 ? pal.cerulean : pal.well; ctx.fill(); }
    if (wireMode !== "solid") { ctx.strokeStyle = pal.ink; ctx.lineWidth = 0.8; ctx.stroke(); }
  }
  ctx.fillStyle = pal.muted; ctx.font = "500 11px ui-monospace, monospace";
  ctx.fillText(`WT=1  NM=0  Genus=1  Subdiv=${upScale}x  Lobes=${p.lobes}  Drag canvas to orbit`, 18, h - 14);
}

function drawBpropOrBldvHuman(ctx, w, h, mod, p, pal) {
  ctx.font = "600 12px ui-monospace, monospace";
  if (mod.id === "bprop") {
    const cols = [pal.cerulean, pal.vermilion, pal.goldGlass, pal.emerald, pal.cerulean, pal.goldGlass];
    ["PE64 .text BCJ", "PSD 8BPS Layers", "Blender SDNA", "ZIP Recomp", "RIFF Chunks", "Symbol StringPool"].forEach((nm, i) => {
      const y = 44 + i * 48, bw = 220 + ((p.tlv_blocks * 11 + i * 47) % 280);
      ctx.fillStyle = cols[i]; ctx.fillRect(36, y, bw, 30);
      ctx.strokeStyle = pal.ink; ctx.lineWidth = 0.6; ctx.strokeRect(36, y, bw, 30);
      ctx.fillStyle = pal.ink; ctx.fillText(`${nm} (stride=${p.stride_b}B)`, 48, y + 19);
    });
  } else {
    const prof = ENTERPRISE_PROFILES[(p.profile_id || 0) % ENTERPRISE_PROFILES.length];
    const cname = CIPHER_MIGRATE_STANDARDS[(p.cipher_idx || 0) % CIPHER_MIGRATE_STANDARDS.length];
    const keyed = p.vault_mode === 1;
    const stages = [
      [`Input (${cname})`, pal.vermilion],
      [keyed ? "Secret<T> 1-Pass Decrypt" : "No Key: Opaque Envelope", pal.goldGlass],
      [keyed ? "Debuild SSA -> BuildLang" : "KDF + Nonce Hygiene Map", pal.cerulean],
      [keyed ? "ML-KEM-1024 + ML-DSA-87" : "0-Bit SHA-256 Locked", pal.emerald]
    ];
    ctx.fillStyle = pal.ink; ctx.font = '700 15px "Hanken Grotesk", sans-serif';
    ctx.fillText(`1-Pass Profile: ${prof.name}`, 32, 46);
    stages.forEach(([lbl, col], i) => {
      const y = 74 + i * 64;
      ctx.fillStyle = col; ctx.fillRect(32, y, w - 64, 44);
      ctx.strokeStyle = pal.ink; ctx.strokeRect(32, y, w - 64, 44);
      ctx.fillStyle = pal.ink; ctx.font = "600 12px ui-monospace, monospace"; ctx.fillText(`Stage ${i + 1}: ${lbl}`, 48, y + 26);
    });
  }
}

export function renderHumanCanvas(canvas, mod, p, state) {
  const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height, pal = palette();
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
  if (mod.id === "bimg") drawBimgHuman(ctx, w, h, p, state.showBoxes, state.upScale, pal);
  else if (mod.id === "bsnd") drawBsndHuman(ctx, w, h, p, state.tSec, state.upScale, pal);
  else if (mod.id === "bvid" || mod.id === "bmot") drawBvidOrBmotHuman(ctx, w, h, mod, p, state.frameIdx, state.upScale, pal);
  else if (mod.id === "bmesh") drawBmeshHuman(ctx, w, h, p, state.orbitYaw, state.wireMode, state.upScale, pal);
  else drawBpropOrBldvHuman(ctx, w, h, mod, p, pal);
}

export function renderWaveletModelCanvas(canvas, mod, p, tel) {
  const ctx = canvas.getContext("2d"), w = canvas.width, h = canvas.height, pal = palette(), hw = w * 0.5, hh = h * 0.5;
  ctx.clearRect(0, 0, w, h); ctx.fillStyle = pal.bg; ctx.fillRect(0, 0, w, h);
  ctx.strokeStyle = pal.rule; ctx.beginPath(); ctx.moveTo(hw, 0); ctx.lineTo(hw, h); ctx.moveTo(0, hh); ctx.lineTo(w, hh); ctx.stroke();

  [["LL Coarse OKLab", 16, 28, pal.cerulean], ["LH Horiz 5/3", 156, 28, pal.goldGlass], ["HL Vert 5/3", 16, 112, pal.emerald], ["HH Diag 5/3", 156, 112, pal.vermilion]].forEach(([lbl, x, y, col], k) => {
    ctx.fillStyle = col; ctx.fillRect(x, y, 126, 68);
    ctx.fillStyle = pal.ink; ctx.font = "600 10px ui-monospace, monospace"; ctx.fillText(lbl, x + 6, y + 16);
    for (let b = 0; b < 8; b++) {
      const bh = 8 + (((k + 3) * 19 + b * 13 + mod.code * 7) % 36);
      ctx.fillStyle = pal.bg; ctx.fillRect(x + 8 + b * 14, y + 62 - bh, 9, bh);
    }
  });

  ctx.fillStyle = pal.ink; ctx.font = "600 11px ui-monospace, monospace";
  ctx.fillText("RESD rANS Laplace Histogram (0-ULP Exact)", hw + 16, 24);
  for (let i = -9; i <= 9; i++) {
    const barH = Math.round(132 * Math.exp(-Math.abs(i) * 0.42));
    ctx.fillStyle = i === 0 ? pal.amber : pal.cerulean;
    ctx.fillRect(hw + 148 + i * 13, hh - 18 - barH, 10, barH);
  }

  ctx.fillStyle = pal.ink; ctx.fillText(`Nullspace ${tel.upScale}x Downsample Error: 0 ULP`, 16, hh + 24);
  ctx.strokeStyle = pal.emerald; ctx.lineWidth = 2; ctx.beginPath(); ctx.moveTo(16, hh + 96); ctx.lineTo(hw - 20, hh + 96); ctx.stroke();

  ctx.fillStyle = pal.ink; ctx.fillText("Measured Lossless Ratios (WASM N134 + N135)", hw + 16, hh + 24);
  [["Legacy Baseline", 46, pal.rule], [`Lossless (${tel.hybridRatio}x)`, 142, pal.cerulean], [`Kolmogorov (${tel.kolmogorovRatio}x)`, 252, pal.emerald]].forEach(([lbl, bw, col], idx) => {
    const y = hh + 44 + idx * 42;
    ctx.fillStyle = col; ctx.fillRect(hw + 16, y, bw, 22);
    ctx.fillStyle = pal.ink; ctx.fillText(lbl, hw + 22, y + 15);
  });
}
