/* bld-web-runtime.js: Generic BuildLang 2.1.0 WebAssembly DOM / Canvas2D / WebGL2 Syscall Host
   Author: Zain Dana Harper (SPDX-License-Identifier: MIT)
   Zero application logic: loads any `buildc --target wasm` module and dispatches BLD:* syscalls. */

const ENC = new TextEncoder();
const DEC = new TextDecoder();
const REDUCED = () => window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const IS_PLAIN = () => document.documentElement.classList.contains("plain");
const IS_LIGHT = () => document.documentElement.getAttribute("data-theme") === "light";

function makeMemoryHelpers(getEx) {
  const bytes = () => new Uint8Array(getEx().memory.buffer);
  const view = () => new DataView(getEx().memory.buffer);
  const copyIn = (b) => { const p = getEx().__alloc(b.length); bytes().set(b, p); return p; };
  return {
    str: (s) => { const b = ENC.encode(String(s)); return getEx().__str_new(copyIn(b), b.length); },
    readStr: (h) => { const v = view(); const p = v.getUint32(h, true), l = v.getUint32(h + 4, true); return DEC.decode(bytes().slice(p, p + l)); },
    readU8: (h) => { const v = view(); const p = v.getUint32(h, true), l = v.getUint32(h + 4, true); return bytes().slice(p, p + l); },
    readF64: (h) => { const v = view(); const p = v.getUint32(h, true), l = v.getUint32(h + 4, true); return new Float64Array(getEx().memory.buffer.slice(p, p + l * 8)); },
    readU32: (h) => { const v = view(); const p = v.getUint32(h, true), l = v.getUint32(h + 4, true); return new Uint32Array(getEx().memory.buffer.slice(p, p + l * 4)); },
  };
}

function createGlSlot(canvas, alpha, depth) {
  const gl = canvas.getContext("webgl2", { alpha, antialias: depth, depth, stencil: false, premultipliedAlpha: true, preserveDrawingBuffer: true });
  if (!gl) return null;
  const slot = { canvas, gl, progs: new Map(), fbos: new Map(), meshes: new Map(), vao: gl.createVertexArray(), visible: true };
  new IntersectionObserver(([e]) => { slot.visible = e.isIntersecting; }, { threshold: 0.01 }).observe(canvas);
  return slot;
}

function compileGlProgram(gl, vsSrc, fsSrc) {
  const mk = (t, s) => {
    const sh = gl.createShader(t);
    gl.shaderSource(sh, s);
    gl.compileShader(sh);
    if (!gl.getShaderParameter(sh, gl.COMPILE_STATUS)) throw new Error(gl.getShaderInfoLog(sh) || "shader err");
    return sh;
  };
  const p = gl.createProgram(), vs = mk(gl.VERTEX_SHADER, vsSrc), fs = mk(gl.FRAGMENT_SHADER, fsSrc);
  gl.attachShader(p, vs); gl.attachShader(p, fs); gl.linkProgram(p);
  gl.deleteShader(vs); gl.deleteShader(fs);
  if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(gl.getProgramInfoLog(p) || "link err");
  return { prog: p, uP: gl.getUniformLocation(p, "uP"), uT0: gl.getUniformLocation(p, "uTex0"), uT1: gl.getUniformLocation(p, "uTex1"), uMvp: gl.getUniformLocation(p, "uMvp"), uModel: gl.getUniformLocation(p, "uModel") };
}

function allocFbo(gl, w, h, wantFloat) {
  const flt = wantFloat && Boolean(gl.getExtension("EXT_color_buffer_float"));
  const tex = gl.createTexture();
  gl.bindTexture(gl.TEXTURE_2D, tex);
  gl.texImage2D(gl.TEXTURE_2D, 0, flt ? gl.RGBA16F : gl.RGBA8, w, h, 0, gl.RGBA, flt ? gl.HALF_FLOAT : gl.UNSIGNED_BYTE, null);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
  gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  const fbo = gl.createFramebuffer();
  gl.bindFramebuffer(gl.FRAMEBUFFER, fbo);
  gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, tex, 0);
  return { fbo, tex, w, h };
}

function uploadGlMesh(slot, mid, posF64, norF64, idxU32) {
  const { gl, meshes } = slot;
  const old = meshes.get(mid);
  if (old) { gl.deleteBuffer(old.pb); gl.deleteBuffer(old.nb); gl.deleteBuffer(old.ib); gl.deleteVertexArray(old.vao); }
  const vao = gl.createVertexArray(); gl.bindVertexArray(vao);
  const pb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, pb); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from(posF64), gl.STATIC_DRAW); gl.enableVertexAttribArray(0); gl.vertexAttribPointer(0, 3, gl.FLOAT, false, 0, 0);
  const nb = gl.createBuffer(); gl.bindBuffer(gl.ARRAY_BUFFER, nb); gl.bufferData(gl.ARRAY_BUFFER, Float32Array.from(norF64), gl.STATIC_DRAW); gl.enableVertexAttribArray(1); gl.vertexAttribPointer(1, 3, gl.FLOAT, false, 0, 0);
  const ib = gl.createBuffer(); gl.bindBuffer(gl.ELEMENT_ARRAY_BUFFER, ib); gl.bufferData(gl.ELEMENT_ARRAY_BUFFER, idxU32, gl.STATIC_DRAW);
  meshes.set(mid, { vao, pb, nb, ib, count: idxU32.length });
}

function syncCanvasSize(canvas, maxDpr, defW, defH) {
  const dpr = Math.min(maxDpr, window.devicePixelRatio || 1);
  const w = Math.max(300, Math.round((canvas.clientWidth || defW) * dpr));
  const h = Math.max(120, Math.round((canvas.clientHeight || defH) * dpr));
  const changed = canvas.width !== w || canvas.height !== h;
  if (changed) { canvas.width = w; canvas.height = h; }
  return { w, h, changed };
}

function drawGlQuad(slot, pid, fid, t0, t1, uVals) {
  const { gl, canvas } = slot, pr = slot.progs.get(pid);
  if (!pr) return;
  const target = fid >= 0 ? slot.fbos.get(fid) : null;
  if (!target) {
    const { w, h } = syncCanvasSize(canvas, 1.5, 1280, 560);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, w, h);
    if (uVals.length >= 2 && uVals[0] <= 0) { uVals[0] = w; uVals[1] = h; }
  } else {
    gl.bindFramebuffer(gl.FRAMEBUFFER, target.fbo);
    gl.viewport(0, 0, target.w, target.h);
  }
  gl.disable(gl.BLEND); gl.disable(gl.DEPTH_TEST);
  gl.useProgram(pr.prog);
  if (t0 >= 0 && slot.fbos.has(t0)) { gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D, slot.fbos.get(t0).tex); gl.uniform1i(pr.uT0, 0); }
  if (t1 >= 0 && slot.fbos.has(t1)) { gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D, slot.fbos.get(t1).tex); gl.uniform1i(pr.uT1, 1); }
  if (pr.uP) gl.uniform1fv(pr.uP, Float32Array.from(uVals));
  gl.bindVertexArray(slot.vao);
  gl.drawArrays(gl.TRIANGLES, 0, 3);
}

function drawGlMesh(slot, pid, mid, uVals, floorPid, sc0, sc1, clrMode) {
  const { gl, canvas } = slot, { w, h } = syncCanvasSize(canvas, 1.75, 640, 420);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.viewport(0, 0, w, h);
  gl.enable(gl.DEPTH_TEST);
  if (sc0 > 0 || sc1 < 1) { gl.enable(gl.SCISSOR_TEST); gl.scissor(Math.round(w * sc0), 0, Math.max(1, Math.round(w * (sc1 - sc0))), h); }
  else gl.disable(gl.SCISSOR_TEST);
  if (clrMode === 1) { gl.clearColor(0, 0, 0, 0); gl.clear(gl.COLOR_BUFFER_BIT | gl.DEPTH_BUFFER_BIT); }
  else if (clrMode === 2) gl.clear(gl.DEPTH_BUFFER_BIT);
  const f32 = Float32Array.from(uVals), mvp = f32.subarray(0, 16), mdl = f32.subarray(16, 32), p = f32.subarray(32);
  if (floorPid >= 0 && slot.progs.has(floorPid)) {
    const fp = slot.progs.get(floorPid);
    gl.enable(gl.BLEND); gl.blendFunc(gl.ONE, gl.ONE_MINUS_SRC_ALPHA); gl.depthMask(false);
    gl.useProgram(fp.prog); gl.bindVertexArray(slot.vao);
    if (fp.uMvp) gl.uniformMatrix4fv(fp.uMvp, false, mvp);
    if (fp.uP) gl.uniform1fv(fp.uP, p);
    gl.drawArrays(gl.TRIANGLE_STRIP, 0, 4);
  }
  const mp = slot.progs.get(pid), m = slot.meshes.get(mid);
  if (mp && m) {
    gl.disable(gl.BLEND); gl.depthMask(true);
    gl.useProgram(mp.prog); gl.bindVertexArray(m.vao);
    if (mp.uMvp) gl.uniformMatrix4fv(mp.uMvp, false, mvp);
    if (mp.uModel) gl.uniformMatrix4fv(mp.uModel, false, mdl);
    if (mp.uP) gl.uniform1fv(mp.uP, p);
    gl.drawElements(gl.TRIANGLES, m.count, gl.UNSIGNED_INT, 0);
  }
  gl.disable(gl.SCISSOR_TEST);
}

function drawC2DCurve(canvas, pts, px, py, hx, hy) {
  const ctx = canvas?.getContext("2d");
  if (!ctx) return;
  const dpr = Math.min(2, window.devicePixelRatio || 1), light = IS_LIGHT();
  const { w, h } = syncCanvasSize(canvas, 2, 360, 132);
  ctx.clearRect(0, 0, w, h);
  const pL = 24 * dpr, pR = 14 * dpr, pT = 16 * dpr, pB = 18 * dpr, gw = w - pL - pR, gh = h - pT - pB;
  const yOf = (v) => pT + gh * (1 - (v + 0.12) / 1.58);
  ctx.strokeStyle = light ? "rgba(23,27,34,0.16)" : "rgba(244,240,232,0.18)";
  ctx.lineWidth = dpr; ctx.setLineDash([3 * dpr, 3 * dpr]);
  ctx.beginPath(); ctx.moveTo(pL, yOf(1)); ctx.lineTo(w - pR, yOf(1)); ctx.moveTo(pL, yOf(0)); ctx.lineTo(w - pR, yOf(0)); ctx.stroke();
  ctx.setLineDash([]);
  ctx.fillStyle = light ? "rgba(23,27,34,0.52)" : "rgba(244,240,232,0.50)";
  ctx.font = `${9 * dpr}px ui-monospace, monospace`;
  ctx.fillText("1.0", 4 * dpr, yOf(1) + 3 * dpr); ctx.fillText("0.0", 4 * dpr, yOf(0) + 3 * dpr);
  ctx.beginPath();
  for (let i = 0; i < pts.length; i += 2) { const x = pL + pts[i] * gw, y = yOf(pts[i + 1]); if (i === 0) ctx.moveTo(x, y); else ctx.lineTo(x, y); }
  ctx.strokeStyle = light ? "#1d4e73" : "#5fd4c7"; ctx.lineWidth = 2.0 * dpr; ctx.stroke();
  const cpx = pL + px * gw, cpy = yOf(py);
  ctx.strokeStyle = "#e6196b"; ctx.lineWidth = 1.1 * dpr; ctx.beginPath(); ctx.moveTo(cpx, pT); ctx.lineTo(cpx, h - pB); ctx.stroke();
  ctx.fillStyle = "#e6196b"; ctx.beginPath(); ctx.arc(cpx, cpy, 4.0 * dpr, 0, Math.PI * 2); ctx.fill();
  const hpx = pL + hx * gw, hpy = pT + (1 - hy) * gh;
  ctx.strokeStyle = light ? "#c95c16" : "#e5a93c"; ctx.lineWidth = 1.6 * dpr;
  ctx.beginPath(); ctx.moveTo(hpx - 6 * dpr, hpy); ctx.lineTo(hpx + 6 * dpr, hpy); ctx.moveTo(hpx, hpy - 6 * dpr); ctx.lineTo(hpx, hpy + 6 * dpr); ctx.stroke();
  ctx.beginPath(); ctx.arc(hpx, hpy, 4.5 * dpr, 0, Math.PI * 2); ctx.stroke();
}

function auditGlSlot(slot) {
  if (!slot) return { gpuReady: false };
  const { gl, canvas } = slot, w = canvas.width, h = canvas.height;
  const px = new Uint8Array(w * h * 4);
  gl.bindFramebuffer(gl.FRAMEBUFFER, null);
  gl.readPixels(0, 0, w, h, gl.RGBA, gl.UNSIGNED_BYTE, px);
  let clipped = 0, maxCh = 0, sumLum = 0, nonBlack = 0, total = 0;
  for (let y = 0; y < h; y += 4) for (let x = 0; x < w; x += 4) {
    const i = (y * w + x) * 4, r = px[i], g = px[i + 1], b = px[i + 2];
    total++; maxCh = Math.max(maxCh, r, g, b);
    if (r >= 255 || g >= 255 || b >= 255) clipped++;
    const lum = 0.2126 * r + 0.7152 * g + 0.0722 * b;
    sumLum += lum; if (lum > 10) nonBlack++;
  }
  return { gpuReady: true, width: w, height: h, clipped255Pixels: clipped, maxChannelValue: maxCh, meanLuminance255: +(sumLum / Math.max(1, total)).toFixed(2), nonBlackRatio: +(nonBlack / Math.max(1, total)).toFixed(4) };
}

function bindDomEvent(root, sel, evt, hid, invokeEv, invokeTxt) {
  root.querySelectorAll(sel).forEach((el, idx) => {
    if (evt === "click") el.addEventListener("click", () => invokeEv(hid, idx, 0, 1));
    else if (evt === "input") el.addEventListener("input", () => (el.type === "range" ? invokeEv(hid, Number(el.value) || 0, idx, 0) : invokeTxt(hid, el.value)));
    else if (evt === "dial") {
      const lo = Number(el.getAttribute("aria-valuemin") ?? 0), hi = Number(el.getAttribute("aria-valuemax") ?? 1);
      const send = (t, ph) => { const c = Math.max(0, Math.min(1, t)); invokeEv(hid, lo + c * (hi - lo), c, ph); };
      let down = false;
      el.addEventListener("pointerdown", (ev) => { down = true; try { el.setPointerCapture(ev.pointerId); } catch {} const r = el.getBoundingClientRect(); send((ev.clientX - r.left) / Math.max(1, r.width), 1); });
      el.addEventListener("pointermove", (ev) => { if (!down) return; const r = el.getBoundingClientRect(); send((ev.clientX - r.left) / Math.max(1, r.width), 2); });
      el.addEventListener("pointerup", () => { down = false; });
      el.addEventListener("pointercancel", () => { down = false; });
      el.addEventListener("keydown", (ev) => { if (ev.key !== "ArrowLeft" && ev.key !== "ArrowRight") return; ev.preventDefault(); const cur = Number(el.getAttribute("aria-valuenow") ?? lo); const step = (hi - lo) * 0.05; send((cur + (ev.key === "ArrowRight" ? step : -step) - lo) / Math.max(1e-6, hi - lo), 1); });
    } else if (evt === "pointer" || evt === "orbit") {
      const pt = (ev, ph) => { const r = el.getBoundingClientRect(); invokeEv(hid, (ev.clientX - r.left) / Math.max(1, r.width), 1 - (ev.clientY - r.top) / Math.max(1, r.height), ph); };
      el.addEventListener("pointerdown", (ev) => { try { el.setPointerCapture(ev.pointerId); } catch {} pt(ev, 1); });
      el.addEventListener("pointermove", (ev) => pt(ev, 2));
      el.addEventListener("pointerup", (ev) => pt(ev, 3));
      el.addEventListener("pointercancel", (ev) => pt(ev, 3));
      if (evt === "orbit") el.addEventListener("wheel", (ev) => { ev.preventDefault(); invokeEv(hid, Math.sign(ev.deltaY), 0, 4); }, { passive: false });
    }
  });
}

function triggerDownload(name, data, mime) {
  const url = URL.createObjectURL(new Blob([data], { type: mime }));
  const a = Object.assign(document.createElement("a"), { href: url, download: name });
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1500);
}

function startRaf(ctx, slotId) {
  let last = performance.now(), first = true;
  const sl = ctx.slots.get(slotId);
  const step = (now) => {
    const dt = Math.min(0.05, Math.max(0.004, (now - last) / 1000)); last = now;
    if (sl) { const sz = syncCanvasSize(sl.canvas, 1.75, 640, 420); if (sz.changed) ctx.ex.on_resize?.(ctx.st, slotId, sz.w, sz.h); }
    const active = first || ((!sl || sl.visible) && !document.hidden && !IS_PLAIN() && !REDUCED());
    if (active) {
      first = false;
      const sc = Math.min(1, window.scrollY / Math.max(1, document.documentElement.scrollHeight - window.innerHeight));
      ctx.ex.on_frame?.(ctx.st, now * 0.001, dt, sc);
    }
    requestAnimationFrame(step);
  };
  requestAnimationFrame(step);
}

function execSyscall(ctx, line) {
  if (!line.startsWith("BLD:")) return;
  const p = line.slice(4).split("|"), op = p[0], q = (s) => ctx.root.querySelector(s), { ex, mem, slots } = ctx;
  if (op === "DOM_TEXT") { const el = q(p[1]); if (el) el.textContent = p.slice(2).join("|").replace(/\\n/g, "\n"); }
  else if (op === "DOM_TEXT_FN") { const el = q(p[1]); if (el) el.textContent = mem.readStr(ex[p[2]](ctx.st)); }
  else if (op === "DOM_VAL") { const el = q(p[1]); if (el) el.value = p.slice(2).join("|").replace(/\\n/g, "\n"); }
  else if (op === "DOM_VAL_FN") { const el = q(p[1]); if (el) el.value = mem.readStr(ex[p[2]](ctx.st)); }
  else if (op === "DOM_ATTR") { ctx.root.querySelectorAll(p[1]).forEach((el) => { if (p[2] === "hidden") el.hidden = p[3] === "1"; else el.setAttribute(p[2], p[3]); }); }
  else if (op === "DOM_CLASS") { ctx.root.querySelectorAll(p[1]).forEach((el) => el.classList.toggle(p[2], p[3] === "1")); }
  else if (op === "DOM_ON") bindDomEvent(ctx.root, p[1], p[2], Number(p[3]), ctx.invokeEv, ctx.invokeTxt);
  else if (op === "GL_INIT") { const c = q(p[2]), sid = Number(p[1]); if (c) { const sl = createGlSlot(c, p[3] === "1", p[4] === "1"); slots.set(sid, sl); if (sl) syncCanvasSize(c, 1.75, 640, 420); } }
  else if (op === "GL_PROG") { const sl = slots.get(Number(p[1])); if (sl) sl.progs.set(Number(p[2]), compileGlProgram(sl.gl, mem.readStr(ex[p[3]]()), mem.readStr(ex[p[4]]()))); }
  else if (op === "GL_FBO") { const sl = slots.get(Number(p[1])); if (sl) sl.fbos.set(Number(p[2]), allocFbo(sl.gl, Number(p[3]), Number(p[4]), p[5] === "1")); }
  else if (op === "GL_CLEAR") { const sl = slots.get(Number(p[1])); if (sl) { const f = Number(p[2]) >= 0 ? sl.fbos.get(Number(p[2]))?.fbo : null; sl.gl.bindFramebuffer(sl.gl.FRAMEBUFFER, f); sl.gl.clearColor(0, 0, 0, 0); sl.gl.clear(sl.gl.COLOR_BUFFER_BIT); } }
  else if (op === "GL_QUAD") { const sl = slots.get(Number(p[1])); if (sl) drawGlQuad(sl, Number(p[2]), Number(p[3]), Number(p[4]), Number(p[5]), mem.readF64(ex[p[6]](ctx.st))); }
  else if (op === "GL_MESH") { const sl = slots.get(Number(p[1])); if (sl) uploadGlMesh(sl, Number(p[2]), mem.readF64(ex[p[3]](ctx.st)), mem.readF64(ex[p[4]](ctx.st)), mem.readU32(ex[p[5]](ctx.st))); }
  else if (op === "GL_DRAW_MESH") { const sl = slots.get(Number(p[1])); if (sl) drawGlMesh(sl, Number(p[2]), Number(p[3]), mem.readF64(ex[p[4]](ctx.st)), Number(p[5]), Number(p[6]), Number(p[7]), Number(p[8])); }
  else if (op === "C2D_CURVE") drawC2DCurve(q(p[1]), mem.readF64(ex[p[2]](ctx.st)), Number(p[3]), Number(p[4]), Number(p[5]), Number(p[6]));
  else if (op === "DL_STR") triggerDownload(p[1], mem.readStr(ex[p[3]](ctx.st)), p[2]);
  else if (op === "DL_BYTES") triggerDownload(p[1], mem.readU8(ex[p[3]](ctx.st)), p[2]);
  else if (op === "RAF") startRaf(ctx, Number(p[1]));
  else if (op === "API") {
    const sid = Number(p[2]);
    window[p[1]] = {
      wasmUrl: ctx.wasmUrl, event: ctx.invokeEv, text: ctx.invokeTxt,
      call: (fn, ...a) => ctx.ex[fn](ctx.st, ...a),
      readStr: (fn) => ctx.mem.readStr(ctx.ex[fn](ctx.st)),
      readU8: (fn) => ctx.mem.readU8(ctx.ex[fn](ctx.st)),
      readF64: (fn) => Array.from(ctx.mem.readF64(ctx.ex[fn](ctx.st))),
      auditGl: () => { ctx.ex.on_frame?.(ctx.st, performance.now() * 0.001, 0.016, 0); return auditGlSlot(slots.get(sid)); },
    };
  }
}

export async function mountBuildLangApp(wasmUrl, root = document) {
  const ctx = { wasmUrl, root, ex: null, st: 0, slots: new Map(), mem: null, invokeEv: null, invokeTxt: null };
  ctx.mem = makeMemoryHelpers(() => ctx.ex);
  ctx.invokeEv = (hid, x, y, fl) => ctx.ex.on_event?.(ctx.st, hid, x, y, fl);
  ctx.invokeTxt = (hid, s) => ctx.ex.on_text?.(ctx.st, hid, ctx.mem.str(s));
  let lineBuf = "";
  const write = (chunk) => {
    lineBuf += chunk;
    let nl = lineBuf.indexOf("\n");
    while (nl >= 0) { execSyscall(ctx, lineBuf.slice(0, nl)); lineBuf = lineBuf.slice(nl + 1); nl = lineBuf.indexOf("\n"); }
  };
  const resp = await fetch(wasmUrl);
  const env = { print_i64: (v) => write(String(v)), print_u64: (v) => write(String(BigInt.asUintN(64, v))), print_f64: (v) => write(String(v)), print_bool: (v) => write(v ? "true" : "false"), print_str: (p, l) => write(DEC.decode(new Uint8Array(ctx.ex.memory.buffer, p, l))) };
  const { instance } = await WebAssembly.instantiate(await resp.arrayBuffer(), { env });
  ctx.ex = instance.exports;
  ctx.st = ctx.ex.init();
  ctx.slots.forEach((sl, sid) => { if (sl) ctx.ex.on_resize?.(ctx.st, sid, sl.canvas.width, sl.canvas.height); });
  ctx.ex.on_ready?.(ctx.st);
  return { exports: ctx.ex, state: ctx.st };
}

function bootBuildLangWebApps() {
  document.querySelectorAll("[data-bld-wasm-app]").forEach((host) => {
    const url = host.getAttribute("data-bld-wasm-app");
    if (url) mountBuildLangApp(url, host).catch((e) => console.warn("[bld-web]", url, e));
  });
}

if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootBuildLangWebApps, { once: true });
else bootBuildLangWebApps();
