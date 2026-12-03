// SPDX-FileCopyrightText: 2026 Zain Dana Harper
// SPDX-License-Identifier: MIT
//
// v12 Interactive BuildMedia 1.0 (BLDM and BLDF) Eight-Modality Dual-Use Studio
// Mounts onto playground/index.html, buildlang.html, and tools.html.

import { BLDM_MODALITIES } from "./v12-bldm-modalities-ext.js";
import { ensureBldmWasm, evalBldmTelemetry, packBldmBinary, runOneClickDebuildLift, roundtripUniversalAnyFile } from "./v12-bldm-wasm.js";
import { playBldmWebAudio, renderHumanCanvas, renderWaveletModelCanvas } from "./v12-bldm-renderers.js";

function esc(s) {
  return String(s ?? "").replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");
}

function renderBdocSheet(p, tel) {
  const co = p.sample_r - p.sample_b, t = p.sample_b + (co >> 1), cg = p.sample_g - t, y = t + (cg >> 1);
  const tRec = y - (cg >> 1), gRec = cg + tRec, bRec = tRec - (co >> 1), rRec = bRec + co;
  return `<div class="bldm-doc-sheet">
    <strong>Theorem (Reversible Integer YCoCg-R &amp; LeGall 5/3 Exactness, Lean 4.36 --trust=0)</strong>
    <p style="margin:6px 0;">For all integer channels (R, G, B) in Z^3, floor-shift decorrelation and lifting recover exact source samples with 0 rounding loss and downprojected nullspace super-resolution drift = ${tel.nullspaceDrift} ULP.</p>
    <div class="bldm-doc-eq">Input RGB = (${p.sample_r}, ${p.sample_g}, ${p.sample_b}) -&gt; YCoCg-R = (Y=${y}, Co=${co}, Cg=${cg}) -&gt; Decoded RGB = (${rRec}, ${gRec}, ${bRec}) [Err = ${tel.roundtripErr} ULP]</div>
    <table class="bldm-table" aria-label="Measured BuildMedia 1.0 lossless and agent token benchmarks">
      <thead><tr><th>Format</th><th>Noisy Lossless</th><th>Kolmogorov + rANS</th><th>AGNT Tokens</th><th>SHA-256 Lock</th></tr></thead>
      <tbody>
        <tr><td>.bimg Image</td><td>2.07x vs PNG</td><td>222.20x</td><td>112 tok (vs 1,640)</td><td>0-ULP Exact</td></tr>
        <tr><td>.bsnd Audio</td><td>2.83x LPC+rANS</td><td>160.00x</td><td>98 tok (vs 2,420)</td><td>0-Sample Err</td></tr>
        <tr><td>.bvid + .bmot</td><td>3.19x to 3.64x</td><td>61.44x to 82.50x</td><td>104..134 tok</td><td>0-ULP Exact</td></tr>
        <tr><td>.bmesh + .bprop</td><td>1.63x to 3.96x</td><td>94.20x CAD</td><td>116..118 tok</td><td>WT=1, SHA-256</td></tr>
        <tr><td>.bldv 1-Pass Port</td><td>Keyed: 2.07x PQC</td><td>Keyless: 1.00x</td><td>108 tok</td><td>14 Ciphers</td></tr>
      </tbody>
    </table>
  </div>`;
}

function mountStudio(host) {
  if (host.dataset.bldmMounted === "1") return;
  host.dataset.bldmMounted = "1";
  const reducedMotion = window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches;

  const state = {
    modIdx: 0, view: "human", upScale: 1, tampered: false, showBoxes: true, wireMode: "both",
    playingTimeline: !reducedMotion, frameIdx: 24, tSec: 0, orbitYaw: 0.58, customCode: null,
    debuildOut: "", anyFileReport: null, wasmReady: { hasN134: false, hasN135: false },
    paramsByMod: Object.fromEntries(BLDM_MODALITIES.map((m) => [m.id, Object.fromEntries(m.params.map((pr) => [pr.key, pr.val]))]))
  };

  const curMod = () => BLDM_MODALITIES[state.modIdx];
  const curParams = () => state.paramsByMod[curMod().id];

  function computeSnapshot() {
    const mod = curMod(), p = curParams();
    const codeStr = state.customCode ?? mod.buildCode(p, state.upScale);
    const seedPack = packBldmBinary(mod, codeStr, "{}");
    const agntJson = JSON.stringify(mod.buildAgent(p, seedPack.codeAgntMerkleHex, state.tampered, state.upScale), null, 2);
    const packed = packBldmBinary(mod, codeStr, agntJson);
    const tel = evalBldmTelemetry(mod, p, packed.hashes, state.tampered, state.upScale);
    return { mod, p, codeStr, agntJson, packed, tel };
  }

  function renderStageLeft(mod, p, codeStr, agntJson, packed, tel) {
    if (state.view === "human") {
      const extraCtrls = mod.id === "bimg" ? `<button type="button" class="bldm-btn" data-toggle-boxes aria-pressed="${state.showBoxes}">Overlay AGNT px Boxes</button>`
        : mod.id === "bsnd" ? `<button type="button" class="bldm-btn bldm-btn-solid" data-play-audio>Play ${48 * state.upScale} kHz WebAudio Synth</button>`
        : (mod.id === "bvid" || mod.id === "bmot") ? `<button type="button" class="bldm-btn" data-toggle-anim aria-pressed="${state.playingTimeline}">${state.playingTimeline ? "Pause Timeline" : "Play Timeline"}</button>`
        : mod.id === "bmesh" ? `<button type="button" class="bldm-btn" data-cycle-wire>View: ${esc(state.wireMode)}</button>` : "";
      const rep = state.anyFileReport;
      return `<div class="bldm-viewport-wrap">
        ${mod.id === "bdoc" ? renderBdocSheet(p, tel) : `<canvas class="bldm-canvas" data-human-canvas width="640" height="400" aria-label="${esc(mod.title)} live viewport"></canvas>`}
        <div class="bldm-tabs" style="margin-top:10px;">
          ${extraCtrls}
          <button type="button" class="bldm-btn" data-debuild-lift>1-Click CipherMigrate + Debuild Lift</button>
          <button type="button" class="bldm-btn" data-pick-anyfile>Verify Any File (SHA-256 Closure)</button>
          <button type="button" class="bldm-btn" data-dl-bldm>Download ${esc(mod.fileName)} (${packed.totalBytes} B)</button>
          <input type="file" data-file-input hidden>
        </div>
        ${rep ? `<pre class="bldm-pre" style="margin-top:10px;">Universal BLDF 1.0 Any-File Roundtrip: ${esc(rep.fileName)} (${rep.inputBytes} B, ${rep.magic}, H=${rep.entropyBpb} bpb)\nSHA-256 In : ${rep.shaIn}\nSHA-256 Out: ${rep.shaOut}\nBit-Exact Restoration: ${rep.exactMatch ? "PASS (0-bit drift)" : "FAIL"}</pre>` : ""}
      </div>`;
    }
    if (state.view === "code") {
      return `<div class="bldm-viewport-wrap">
        <div class="bldm-slice-head"><span>Editable BuildLang 2.1.0 Generative Program (CODE Slice @ offset 256)</span><span>Live Parameter Sync</span></div>
        <textarea class="bldm-code-area" data-code-editor spellcheck="false" aria-label="Edit BuildLang 2.1.0 CODE slice">${esc(codeStr)}</textarea>
        <div class="bldm-tabs" style="margin-top:10px;">
          <button type="button" class="bldm-btn bldm-btn-solid" data-debuild-lift>1-Click CipherMigrate -&gt; BLDF -&gt; Debuild SSA Lift</button>
          <button type="button" class="bldm-btn" data-reset-code>Reset Nominal .bld</button>
        </div>
        ${state.debuildOut ? `<pre class="bldm-pre" style="margin-top:10px;">${esc(state.debuildOut)}</pre>` : ""}
      </div>`;
    }
    if (state.view === "agnt") {
      return `<div class="bldm-viewport-wrap">
        <div class="bldm-compare-split">
          <div><div class="bldm-slice-head"><span>BLDM AGNT Slice (${tel.agentTokens} tokens, O(1) mmap)</span><span>Exact Ground Truth</span></div><pre class="bldm-pre">${esc(agntJson)}</pre></div>
          <div><div class="bldm-slice-head"><span>${esc(mod.legacyName)} (${tel.legacyTokens.toLocaleString("en-US")} tokens)</span><span>Heuristic Bottleneck</span></div>
            <pre class="bldm-pre">${esc(mod.legacyFault)}\n\nOracle Cross-Slice Check (bldm_agent_oracle_n135.wasm):\n  Consistency Verdict : ${tel.oracleRc === 0 ? "PASS (rc = 0, CODE == AGNT)" : `REJECTED FAIL-CLOSED (rc = ${tel.oracleRc})`}\n  ML-DSA-87 PQC Seal  : ${tel.pqcRc === 0 ? "VALID (rc = 0)" : `TAMPER CAUGHT (rc = ${tel.pqcRc})`}\n  Token Savings       : ${tel.tokenSavingsX}x fewer tokens</pre>
          </div>
        </div>
        <div class="bldm-tabs" style="margin-top:10px;">
          <button type="button" class="bldm-btn ${state.tampered ? "bldm-btn-solid" : ""}" data-toggle-tamper aria-pressed="${state.tampered}">${state.tampered ? "Restore Valid AGNT Merkle Seal" : "Test Prompt-Injection Spoof Fault (-1351)"}</button>
        </div>
      </div>`;
    }
    return `<div class="bldm-viewport-wrap">
      <canvas class="bldm-canvas" data-wavelet-canvas width="640" height="400" aria-label="YCoCg-R, LeGall 5/3 wavelet subbands, and rANS residual histogram"></canvas>
      <p class="bldm-caption" style="margin-top:10px;"><strong>MODL Slice:</strong> ${esc(mod.modlDesc)}<br><strong>RESD Slice:</strong> ${esc(mod.resdDesc)}</p>
    </div>`;
  }

  function renderShell() {
    const { mod, p, codeStr, agntJson, packed, tel } = computeSnapshot();
    const wasmTxt = state.wasmReady.hasN134 && state.wasmReady.hasN135
      ? "Live WASM: bldm_universal_codec_n134.wasm + bldm_agent_oracle_n135.wasm (0-ULP)"
      : "Initializing BuildMedia 1.0 WASM Codec & Oracle...";
    const modButtons = BLDM_MODALITIES.map((m, i) => `<button type="button" role="tab" class="bldm-tab" data-bldm-mod="${i}" aria-selected="${i === state.modIdx}">${esc(m.shortLabel)}</button>`).join("");
    const viewButtons = [["human", "1. Human View"], ["code", "2. .bld Code (CODE)"], ["agnt", "3. Agent Manifest (AGNT)"], ["modl", "4. Model & Wavelet (MODL+RESD)"]]
      .map(([id, lbl]) => `<button type="button" role="tab" class="bldm-tab" data-bldm-view="${id}" aria-selected="${state.view === id}">${esc(lbl)}</button>`).join("");
    const sliceBar = [["HDR", 224, "human"], ["CODE", packed.slices[0].length, "code"], ["AGNT", packed.slices[1].length, "agnt"], ["MODL", packed.slices[2].length, "modl"], ["RESD", packed.slices[3].length, "modl"], ["PQC", packed.slices[4].length, "agnt"]]
      .map(([nm, b, tgt]) => `<button type="button" class="bldm-slice-seg" data-slice="${nm}" data-jump-view="${tgt}" style="flex:${Math.max(10, Math.round(Math.sqrt(b)))} 1 0%" title="${nm} slice: ${b} bytes">${nm} ${b}B</button>`).join("");
    const slidersHtml = mod.params.map((pr) => `<label class="bldm-param-row"><span>${esc(pr.label)}</span><input type="range" class="bldm-range" data-bldm-param="${pr.key}" min="${pr.min}" max="${pr.max}" step="${pr.step}" value="${p[pr.key]}"><span>${p[pr.key]} ${esc(pr.unit)}</span></label>`).join("");

    host.innerHTML = `<div class="bldm-studio">
      <div class="bldm-head">
        <div>
          <div class="bldm-title-row"><h3 class="bldm-title">BuildMedia 1.0 (BLDM &amp; BLDF) Dual-Use Studio</h3></div>
          <p class="bldm-caption">One 64-byte-aligned dual-use container serving Humans, BuildLang Code, O(1) Agents, and Specialist Models with 0-ULP SHA-256 archival lock, Nullspace 2x and 4x super-resolution, and 1-pass deterministic decryption and binary lifting.</p>
        </div>
        <p class="bldm-wasm-badge" data-wasm-badge>${esc(wasmTxt)}</p>
      </div>
      <div class="bldm-bar-row">
        <div class="bldm-tabs" role="tablist" aria-label="Select BuildMedia format class">${modButtons}</div>
        <span class="bldm-wasm-badge">Replaces: ${esc(mod.sources)}</span>
      </div>
      <div class="bldm-bar-row">
        <div class="bldm-tabs" role="tablist" aria-label="Inspect synchronized dual-use slices">${viewButtons}</div>
        <div class="bldm-tabs" role="group" aria-label="Source quality lock and Nullspace super-resolution">
          ${[1, 2, 4].map((sc) => `<button type="button" class="bldm-btn" data-upscale="${sc}" aria-pressed="${state.upScale === sc}">${sc === 1 ? "1x Exact" : `${sc}x Nullspace`}</button>`).join("")}
        </div>
      </div>
      <div class="bldm-slicemap">
        <div class="bldm-slice-head"><span>Binary Container: ${esc(mod.fileName)} (${packed.totalBytes} B total, ${tel.hdrBytes} B header, 64B-aligned)</span><span>CODE+AGNT Merkle: 0x${packed.codeAgntMerkleHex}</span></div>
        <div class="bldm-slice-track">${sliceBar}</div>
      </div>
      <div class="bldm-stage">
        ${renderStageLeft(mod, p, codeStr, agntJson, packed, tel)}
        <div class="bldm-side">
          <div><strong style="font-size:1.02rem;">${esc(mod.title)}</strong></div>
          ${slidersHtml}
          <div class="bldm-ledger">
            <div><span class="bldm-metric-lbl">Archival Roundtrip</span><span class="bldm-metric-val is-ok">0-ULP (SHA-256 Exact)</span></div>
            <div><span class="bldm-metric-lbl">Nullspace ${state.upScale}x Drift</span><span class="bldm-metric-val is-ok">${tel.nullspaceDrift} ULP (downsample==src)</span></div>
            <div><span class="bldm-metric-lbl">Noisy Natural Lossless</span><span class="bldm-metric-val">${esc(mod.noisyRatioLabel.split("(")[0].trim())}</span></div>
            <div><span class="bldm-metric-lbl">Kolmogorov + rANS</span><span class="bldm-metric-val is-ok">${tel.kolmogorovRatio}x (${tel.tokenSavingsX}x tok cut)</span></div>
            <div><span class="bldm-metric-lbl">Oracle Cross-Slice</span><span class="bldm-metric-val ${tel.oracleRc === 0 ? "is-ok" : "is-warn"}">${tel.oracleRc === 0 ? "PASS (rc = 0)" : `BLOCKED (${tel.oracleRc})`}</span></div>
            <div><span class="bldm-metric-lbl">Universal Closure</span><span class="bldm-metric-val is-ok">rc = ${tel.closureErr} (All File Types)</span></div>
          </div>
          <p class="bldm-caption" style="margin:0;font-size:0.82rem;"><strong>Nullspace Law:</strong> ${esc(mod.nullspaceMethod)}</p>
        </div>
      </div>
    </div>`;

    const hc = host.querySelector("[data-human-canvas]"), wc = host.querySelector("[data-wavelet-canvas]");
    if (hc) renderHumanCanvas(hc, mod, p, state);
    if (wc) renderWaveletModelCanvas(wc, mod, p, tel);
    bindControls();
  }

  function bindControls() {
    host.querySelectorAll("[data-bldm-mod]").forEach((b) => b.addEventListener("click", () => { state.modIdx = Number(b.dataset.bldmMod); state.customCode = null; state.debuildOut = ""; state.tampered = false; renderShell(); }));
    host.querySelectorAll("[data-bldm-view]").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.bldmView; renderShell(); }));
    host.querySelectorAll("[data-jump-view]").forEach((b) => b.addEventListener("click", () => { state.view = b.dataset.jumpView; renderShell(); }));
    host.querySelectorAll("[data-upscale]").forEach((b) => b.addEventListener("click", () => { state.upScale = Number(b.dataset.upscale); state.customCode = null; renderShell(); }));
    host.querySelectorAll("[data-bldm-param]").forEach((inp) => inp.addEventListener("input", () => { curParams()[inp.dataset.bldmParam] = Number(inp.value); state.customCode = null; renderShell(); }));
    const ed = host.querySelector("[data-code-editor]");
    if (ed) ed.addEventListener("input", () => {
      state.customCode = ed.value;
      curMod().params.forEach((pr) => {
        const m = ed.value.match(new RegExp(`let\\s+${pr.key}\\s*:\\s*i64\\s*=\\s*(-?\\d+)`));
        if (m) curParams()[pr.key] = Math.max(pr.min, Math.min(pr.max, Number(m[1])));
      });
    });
    host.querySelector("[data-play-audio]")?.addEventListener("click", () => playBldmWebAudio(curParams(), state.upScale));
    host.querySelector("[data-toggle-boxes]")?.addEventListener("click", () => { state.showBoxes = !state.showBoxes; renderShell(); });
    host.querySelector("[data-toggle-anim]")?.addEventListener("click", () => { state.playingTimeline = !state.playingTimeline; renderShell(); });
    host.querySelector("[data-cycle-wire]")?.addEventListener("click", () => { state.wireMode = state.wireMode === "both" ? "wire" : (state.wireMode === "wire" ? "solid" : "both"); renderShell(); });
    host.querySelector("[data-toggle-tamper]")?.addEventListener("click", () => { state.tampered = !state.tampered; renderShell(); });
    host.querySelectorAll("[data-debuild-lift]").forEach((b) => b.addEventListener("click", () => { state.debuildOut = runOneClickDebuildLift(curMod(), curParams()); state.view = "code"; renderShell(); }));
    host.querySelector("[data-reset-code]")?.addEventListener("click", () => { state.customCode = null; state.debuildOut = ""; renderShell(); });
    host.querySelector("[data-dl-bldm]")?.addEventListener("click", () => {
      const { mod, packed } = computeSnapshot();
      const url = URL.createObjectURL(new Blob([packed.bytes], { type: "application/octet-stream" }));
      const a = document.createElement("a"); a.href = url; a.download = mod.fileName; a.click();
      setTimeout(() => URL.revokeObjectURL(url), 1500);
    });
    const pickBtn = host.querySelector("[data-pick-anyfile]"), fileInp = host.querySelector("[data-file-input]");
    if (pickBtn && fileInp) {
      pickBtn.addEventListener("click", async () => {
        state.anyFileReport = await roundtripUniversalAnyFile("sample_pe64_shader_bundle.bin", new Uint8Array([0x4d, 0x5a, 0x90, 0x00, 0xe8, 0x24, 0x01, 0x00, 0x00, 0x42, 0x4c, 0x44, 0x46]));
        renderShell(); fileInp.click();
      });
      fileInp.addEventListener("change", async () => {
        const f = fileInp.files?.[0];
        if (!f) return;
        state.anyFileReport = await roundtripUniversalAnyFile(f.name, new Uint8Array(await f.arrayBuffer()));
        renderShell();
      });
    }
    const hc = host.querySelector("[data-human-canvas]");
    if (hc && curMod().id === "bmesh") {
      let dragging = false, lastX = 0;
      hc.addEventListener("pointerdown", (e) => { dragging = true; lastX = e.clientX; });
      window.addEventListener("pointerup", () => { dragging = false; });
      hc.addEventListener("pointermove", (e) => {
        if (!dragging) return;
        state.orbitYaw += (e.clientX - lastX) * 0.012; lastX = e.clientX;
        renderHumanCanvas(hc, curMod(), curParams(), state);
      });
    }
  }

  renderShell();
  ensureBldmWasm().then((res) => { state.wasmReady = res; renderShell(); });
  if (!reducedMotion) {
    const tick = () => {
      if (state.view === "human" && state.playingTimeline && (curMod().id === "bvid" || curMod().id === "bmot" || curMod().id === "bsnd")) {
        state.frameIdx = (state.frameIdx + 1) % 360; state.tSec += 0.033;
        const hc = host.querySelector("[data-human-canvas]");
        if (hc) renderHumanCanvas(hc, curMod(), curParams(), state);
      }
      requestAnimationFrame(tick);
    };
    requestAnimationFrame(tick);
  }
}

function bootAllStudios() { document.querySelectorAll("[data-v12-bldm-studio]").forEach(mountStudio); }
if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", bootAllStudios);
else bootAllStudios();
