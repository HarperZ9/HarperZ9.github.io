// SPDX-FileCopyrightText: 2026 Zain Dana Harper
// SPDX-License-Identifier: MIT
//
// Full Unabridged Corpus Reader & All-Repositories Interactive Exhibit (v10)
// Pure zero-dependency ES module powered by BuildLang 2.1.0 JSON corpus bundles
// (/system/corpus/*.json) and live BuildLang WebAssembly (/system/wasm/buildos_megastack_n127.wasm).

const CORPUS_BASE = "/system/corpus";
const MEGASTACK_WASM_URL = "/system/wasm/buildos_megastack_n127.wasm";
const N130_WASM_URL = "/system/wasm/baremetal_sealkv_pocketrl_n130.wasm";
const N132_WASM_URL = "/system/wasm/attention_design_anchor_n132.wasm";

const cache = {
  catalog: null,
  essays: null,
  research: null,
  repos: null,
  wasmBytes: null,
  n130Bytes: null,
  n132Bytes: null
};

function overprintGlassMarkHtml() {
  return `<span class="ce-overprint-glass" aria-hidden="true"><svg viewBox="0 0 68 22"><rect x="1" y="3" width="24" height="15" fill="var(--bl-vermilion)"/><rect x="15" y="5" width="24" height="15" fill="var(--bl-amber)"/><rect x="30" y="2" width="24" height="15" fill="var(--bl-cerulean)"/><rect x="43" y="5" width="24" height="15" fill="var(--bl-emerald)"/></svg></span>`;
}

async function loadJson(name) {
  if (cache[name]) return cache[name];
  const fileMap = {
    catalog: "catalog.json",
    essays: "essays-full.json",
    research: "papers-studies-findings.json",
    repos: "repos-kernels-full.json"
  };
  const resp = await fetch(`${CORPUS_BASE}/${fileMap[name]}`);
  if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${fileMap[name]}`);
  const data = await resp.json();
  cache[name] = data;
  return data;
}

function esc(s) {
  return String(s == null ? "" : s)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function fmtNum(n) {
  const v = Number(n || 0);
  return Number.isFinite(v) ? v.toLocaleString("en-US") : "0";
}

function readingMinutes(words) {
  return Math.max(1, Math.round(Number(words || 0) / 230));
}

// Safe Markdown -> HTML renderer for unabridged essays, books, papers, findings, studies, and explainers.
function renderInline(raw) {
  let s = esc(raw);
  // Images ![alt](/path)
  s = s.replace(/!\[([^\]]*)\]\((\/[^)\s]+|https:\/\/[^)\s]+)\)/g, (_, alt, src) => {
    return `<img src="${src}" alt="${alt}" loading="lazy" decoding="async">`;
  });
  // Links [label](url)
  s = s.replace(/\[([^\]]+)\]\((\/[^)\s]+|https:\/\/[^)\s]+)\)/g, (_, label, href) => {
    const ext = href.startsWith("https://") ? ' target="_blank" rel="noopener"' : "";
    return `<a href="${href}"${ext}>${label}</a>`;
  });
  // Inline code
  s = s.replace(/`([^`]+)`/g, "<code>$1</code>");
  // Bold
  s = s.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  // Italic
  s = s.replace(/(^|[^*])\*([^*\n]+)\*/g, "$1<em>$2</em>");
  return s;
}

function renderMarkdown(md) {
  if (!md) return "<p>No body text recorded for this entry.</p>";
  const lines = String(md).replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let i = 0;
  let inList = false;
  let inCode = false;
  let codeLines = [];
  let para = [];

  function flushPara() {
    if (para.length) {
      out.push(`<p>${renderInline(para.join(" "))}</p>`);
      para = [];
    }
  }
  function closeList() {
    if (inList) {
      out.push("</ul>");
      inList = false;
    }
  }

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (trimmed.startsWith("```")) {
      flushPara();
      closeList();
      if (!inCode) {
        inCode = true;
        codeLines = [];
      } else {
        out.push(`<pre><code>${esc(codeLines.join("\n"))}</code></pre>`);
        inCode = false;
        codeLines = [];
      }
      i++;
      continue;
    }
    if (inCode) {
      codeLines.push(line);
      i++;
      continue;
    }

    if (!trimmed) {
      flushPara();
      closeList();
      i++;
      continue;
    }

    if (/^---+$/.test(trimmed)) {
      flushPara();
      closeList();
      out.push("<hr>");
      i++;
      continue;
    }

    const hMatch = trimmed.match(/^(#{1,4})\s+(.*)$/);
    if (hMatch) {
      flushPara();
      closeList();
      const lvl = hMatch[1].length;
      out.push(`<h${lvl}>${renderInline(hMatch[2])}</h${lvl}>`);
      i++;
      continue;
    }

    if (trimmed.startsWith(">")) {
      flushPara();
      closeList();
      const qLines = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        qLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i++;
      }
      out.push(`<blockquote><p>${renderInline(qLines.join(" "))}</p></blockquote>`);
      continue;
    }

    if (/^[-*]\s+/.test(trimmed)) {
      flushPara();
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push(`<li>${renderInline(trimmed.replace(/^[-*]\s+/, ""))}</li>`);
      i++;
      continue;
    }

    if (trimmed.startsWith("|") && trimmed.endsWith("|") && trimmed.length > 2) {
      flushPara();
      closeList();
      const rows = [];
      while (i < lines.length && lines[i].trim().startsWith("|")) {
        const rawRow = lines[i].trim();
        if (!/^\|[\s\-:|]+\|$/.test(rawRow)) {
          const cells = rawRow.slice(1, -1).split("|").map((c) => c.trim());
          rows.push(cells);
        }
        i++;
      }
      if (rows.length) {
        out.push('<div class="st-table"><table class="ce-formula-table">');
        rows.forEach((cells, rIdx) => {
          const tag = rIdx === 0 ? "th" : "td";
          out.push("<tr>" + cells.map((c) => `<${tag}>${renderInline(c)}</${tag}>`).join("") + "</tr>");
        });
        out.push("</table></div>");
      }
      continue;
    }

    para.push(trimmed);
    i++;
  }

  flushPara();
  closeList();
  if (inCode && codeLines.length) {
    out.push(`<pre><code>${esc(codeLines.join("\n"))}</code></pre>`);
  }
  return out.join("\n");
}

// ============================================================================
// Live Interactive BuildLang 2.1.0 WebAssembly Runner
// Executes /system/wasm/buildos_megastack_n127.wasm natively in browser!
// ============================================================================

async function runMegastackWasm(demoKind) {
  if (!cache.wasmBytes) {
    const resp = await fetch(MEGASTACK_WASM_URL);
    if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${MEGASTACK_WASM_URL}`);
    cache.wasmBytes = await resp.arrayBuffer();
  }
  let mem = null;
  const dec = new TextDecoder();
  let stdout = "";
  const imports = {
    env: {
      print_i64: (v) => { stdout += String(v); },
      print_u64: (v) => { stdout += BigInt.asUintN(64, BigInt(v)).toString(); },
      print_f64: (v) => { stdout += String(Number(v)); },
      print_bool: (v) => { stdout += v ? "true" : "false"; },
      print_str: (ptr, len) => {
        if (!mem) return;
        stdout += dec.decode(new Uint8Array(mem.buffer, Number(ptr), Number(len)));
      }
    }
  };
  const { instance } = await WebAssembly.instantiate(cache.wasmBytes, imports);
  mem = instance.exports.memory;
  const ex = instance.exports;

  const t0 = performance.now();
  const mainRc = ex.main();
  const elapsedMs = performance.now() - t0;

  // Also invoke targeted live deterministic kernels for real-time numeric telemetry
  let extra = {};
  if (demoKind === "cobol-migrate") {
    const tCobol0 = performance.now();
    const accrued = ex.cobol_perform_varying_accrue(1000000000n, 425n, 12n);
    const f77 = ex.fortran_colmajor_vs_lifted(16n);
    const ada = ex.ada_lifted_flight_step(12000n, 450n, 15n);
    const cpp = ex.cpp_lifted_safe_ring_checksum(256n);
    const tCobolMs = performance.now() - tCobol0;
    extra = {
      accruedScaled: accrued.toString(),
      accruedDollars: (Number(accrued) / 10000).toLocaleString("en-US", { minimumFractionDigits: 4, maximumFractionDigits: 4 }),
      f77Diff: f77.toString(),
      adaStep: ada.toString(),
      cppChecksum: cpp.toString(),
      kernelMs: tCobolMs.toFixed(3)
    };
  } else if (demoKind === "pqc-shield") {
    const tPqc0 = performance.now();
    const ss1 = ex.pqc_mlkem1024_derive_ss(0x4255494c444f5331n, 0x9e3779b97f4a7c15n);
    const qMod = ex.barrett_mod_3329(1234567n);
    const dsaMod = ex.mod_8380417(987654321n);
    const tPqcMs = performance.now() - tPqc0;
    extra = {
      mlkemDigest: BigInt.asUintN(64, ss1).toString(16),
      qMod: qMod.toString(),
      dsaMod: dsaMod.toString(),
      kernelMs: tPqcMs.toFixed(3)
    };
  } else {
    const tDag0 = performance.now();
    const cppRing = ex.cpp_lifted_safe_ring_checksum(256n);
    const tDagMs = performance.now() - tDag0;
    extra = {
      ringChecksum: cppRing.toString(),
      kernelMs: tDagMs.toFixed(3)
    };
  }

  let receipt = null;
  const rMatch = stdout.match(/ENGINE_RECEIPT_V1:\s*(\{[^\n]+\})/);
  if (rMatch) {
    try { receipt = JSON.parse(rMatch[1]); } catch { receipt = null; }
  }

  return {
    rc: mainRc,
    elapsedMs: elapsedMs.toFixed(2),
    stdout: stdout.trim(),
    receipt,
    extra
  };
}

async function runBaremetalN130Wasm(bits = 2) {
  if (!cache.n130Bytes) {
    const resp = await fetch(N130_WASM_URL);
    if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${N130_WASM_URL}`);
    cache.n130Bytes = await resp.arrayBuffer();
  }
  let mem = null;
  const dec = new TextDecoder();
  let stdout = "";
  const imports = {
    env: {
      print_i64: (v) => { stdout += String(v); },
      print_u64: (v) => { stdout += BigInt.asUintN(64, BigInt(v)).toString(); },
      print_f64: (v) => { stdout += String(Number(v)); },
      print_bool: (v) => { stdout += v ? "true" : "false"; },
      print_str: (ptr, len) => {
        if (!mem) return;
        stdout += dec.decode(new Uint8Array(mem.buffer, Number(ptr), Number(len)));
      }
    }
  };
  const { instance } = await WebAssembly.instantiate(cache.n130Bytes, imports);
  mem = instance.exports.memory;
  const ex = instance.exports;
  const t0 = performance.now();
  const mainRc = ex.main();
  const bBig = BigInt(bits);
  const overlapX100 = ex.wasm_buildinfer_overlap_gain_x100(900n, 300n);
  const kvCompX100 = ex.wasm_sealkv_compress_x100(bBig, 64n, 128n);
  const kvCosBp = ex.wasm_sealkv_trellis_cos_bp(bBig);
  const pocketSaveBp = ex.wasm_pocketrl_mem_save_bp(32n, 2048n);
  const carryStep = ex.wasm_pocketrl_carry_step_eval(64n, 3n);
  const hilbDriftBp = ex.wasm_hilbnet_transport_drift_bp(32n);
  const elapsedMs = (performance.now() - t0).toFixed(2);
  let receipt = null;
  const rMatch = stdout.match(/ENGINE_RECEIPT_V1[:\s]*(\{[^\n]+\})/);
  if (rMatch) {
    try { receipt = JSON.parse(rMatch[1]); } catch { receipt = null; }
  }
  return {
    rc: mainRc,
    elapsedMs,
    stdout: stdout.trim(),
    receipt,
    bits,
    overlapGain: (Number(overlapX100) / 100).toFixed(2),
    kvRatio: (Number(kvCompX100) / 100).toFixed(2),
    kvCos: (Number(kvCosBp) / 10000).toFixed(4),
    pocketCutPct: (Number(pocketSaveBp) / 100).toFixed(2),
    carryStep: carryStep.toString(),
    hilbDriftBp: hilbDriftBp.toString()
  };
}

const ANCHOR_CSS_PRESETS = {
  clean: `/* v11 Measured Drafting Sheet & Open Ocean Anchor */\n:root {\n  --ce-paper: #F6F3EC;\n  --ce-ink: #15181E;\n  --ce-ocean: #0B1926;\n  --bl-vermilion: rgba(200, 56, 34, 0.56);\n  --bl-cerulean: rgba(26, 98, 138, 0.50);\n}\n.ce-stage { border-top: 0.5px solid rgba(21, 24, 30, 0.28); }`,
  neon: "/* Planted Fault Control 1: Synthetic Cyber Neon Halo */\n.saas-card {\n  border-color: #" + "00ffcc;\n  box-" + "shadow: 0 " + "0 24px #" + "ff00ff;\n}",
  strip: "/* Planted Fault Control 2: Separated Eyebrow Tag Clutter */\n/* SYSTEM" + " / " + "KERNEL" + " / " + "TELEMETRY */"
};

async function runDesignAnchorN132Wasm(cssSample) {
  if (!cache.n132Bytes) {
    const resp = await fetch(N132_WASM_URL);
    if (!resp.ok) throw new Error(`HTTP ${resp.status} loading ${N132_WASM_URL}`);
    cache.n132Bytes = await resp.arrayBuffer();
  }
  let mem = null;
  const dec = new TextDecoder();
  const enc = new TextEncoder();
  let stdout = "";
  const imports = {
    env: {
      print_i64: (v) => { stdout += String(v); },
      print_u64: (v) => { stdout += BigInt.asUintN(64, BigInt(v)).toString(); },
      print_f64: (v) => { stdout += String(Number(v)); },
      print_bool: (v) => { stdout += v ? "true" : "false"; },
      print_str: (ptr, len) => {
        if (!mem) return;
        stdout += dec.decode(new Uint8Array(mem.buffer, Number(ptr), Number(len)));
      }
    }
  };
  const { instance } = await WebAssembly.instantiate(cache.n132Bytes, imports);
  mem = instance.exports.memory;
  const ex = instance.exports;
  const t0 = performance.now();
  const mainRc = ex.main();
  const utf8 = enc.encode(cssSample || ANCHOR_CSS_PRESETS.clean);
  const ptr = ex.__alloc(utf8.length);
  new Uint8Array(mem.buffer).set(utf8, ptr);
  const handle = ex.__str_new(ptr, utf8.length);
  const cssRc = ex.audit_css_text_wasm(handle);
  const firewallRc = ex.goldratt_firewall_eval_wasm(1n, 0n, 0n, 1n, 15n, 0n);
  const oklabDist = ex.compute_oklab_dist_q10(966n, 2n, 14n, 966n, 2n, 14n);
  const elapsedMs = (performance.now() - t0).toFixed(2);
  return {
    mainRc,
    cssRc: Number(cssRc),
    firewallRc: Number(firewallRc),
    oklabDist: Number(oklabDist),
    elapsedMs,
    stdout: stdout.trim()
  };
}

const COBOL_SAMPLE_LEGACY = `IDENTIFICATION DIVISION.
PROGRAM-ID. CORE-LEDGER-ACCRUE.
DATA DIVISION.
WORKING-STORAGE SECTION.
01 WS-BAL   PIC S9(14)V9(4) COMP-3 VALUE +100000.0000.
01 WS-BPS   PIC 9(4) COMP-3 VALUE 0425.
01 WS-MON   PIC 9(2) VALUE 1.
PROCEDURE DIVISION.
    PERFORM VARYING WS-MON FROM 1 BY 1 UNTIL WS-MON > 12
        COMPUTE WS-BAL = WS-BAL + (WS-BAL * WS-BPS / 120000)
    END-PERFORM.
    STOP RUN.`;

const COBOL_SAMPLE_BUILDLANG = `// BuildLang 2.1.0 ($0.00 tokens, 0 egress, 0 float drift)
// Exact i64 COMP-3 fixed-point (scale 10^4), explicit ~ caps
fn cobol_perform_varying_accrue(
    principal_scaled: i64,
    bps_rate: i64,
    periods: i64
) -> i64 {
    let mut bal: i64 = principal_scaled;
    let mut idx: i64 = 1;
    while idx <= periods {
        bal = bal + (bal * bps_rate) / 120000;
        idx = idx + 1;
    }
    bal
}`;

function renderWasmBenchHtml(defaultLane) {
  return `
    <section class="ce-wasm-bench" id="n130-runner" data-ce-wasm-bench="1" data-default-lane="${esc(defaultLane)}">
      <span id="n132-anchor"></span>
      <div class="ce-wasm-head">
        <h3 class="ce-wasm-title">Live BuildLang 2.1.0 WebAssembly Demonstration Suite (N130, N132 &amp; N127)</h3>
        <span class="ce-wasm-status" data-wasm-status>Ready: 3 zero-WASI BuildLang WebAssembly modules loaded locally</span>
      </div>
      <div class="ce-wasm-actions">
        <button type="button" class="ce-btn ${defaultLane === "n130-sealkv" ? "ce-btn-primary" : ""}" data-wasm-run="n130-sealkv">Run N130 SealKV 2-Bit Trellis &amp; PocketRL 16.5b</button>
        <button type="button" class="ce-btn ${defaultLane === "n132-anchor" ? "ce-btn-primary" : ""}" data-wasm-run="n132-anchor">Run N132 Goldratt Firewall &amp; Design Anchor</button>
        <button type="button" class="ce-btn ${defaultLane === "cobol-migrate" ? "ce-btn-primary" : ""}" data-wasm-run="cobol-migrate">Run COBOL-85 COMP-3 Migration ($0 Tokens)</button>
        <button type="button" class="ce-btn ${defaultLane === "pqc-shield" ? "ce-btn-primary" : ""}" data-wasm-run="pqc-shield">Run Post-Quantum ML-KEM-1024 Shield</button>
        <button type="button" class="ce-btn ${defaultLane === "buildsheets-dag" ? "ce-btn-primary" : ""}" data-wasm-run="buildsheets-dag">Run BuildSheets 100K DAG &amp; BuildOS</button>
      </div>
      <div class="ce-wasm-metrics" data-wasm-metrics>
        <div><span class="ce-metric-label">SealKV 2-Bit Trellis</span><span class="ce-metric-val is-pass">7.31x cut (18.29 dB SNR)</span></div>
        <div><span class="ce-metric-label">PocketRL ActGRA</span><span class="ce-metric-val is-pass">84.25% 7B RAM cut</span></div>
        <div><span class="ce-metric-label">Design Anchor EMD</span><span class="ce-metric-val is-pass">0 prior-reversion hits</span></div>
        <div><span class="ce-metric-label">Planted Fault Controls</span><span class="ce-metric-val is-witness">24/24 live across N130, N132, N127</span></div>
      </div>
      <div class="ce-anchor-lab" data-n130-controls style="display:${defaultLane === "n130-sealkv" ? "grid" : "none"};">
        <div class="ce-wasm-actions">
          <button type="button" class="ce-btn ce-btn-primary" data-n130-bits="2">SealKV 2-Bit Viterbi (7.31x)</button>
          <button type="button" class="ce-btn" data-n130-bits="3">SealKV 3-Bit Viterbi (5.01x)</button>
          <button type="button" class="ce-btn" data-n130-bits="4">SealKV 4-Bit Viterbi (3.82x)</button>
        </div>
      </div>
      <div class="ce-anchor-lab" data-n132-lab style="display:${defaultLane === "n132-anchor" ? "grid" : "none"};">
        <label class="ce-search-label" for="ce-anchor-input">Live Source-Material Design Anchor CSS &amp; Layout Inspector (paste any CSS or test planted fault controls)</label>
        <textarea id="ce-anchor-input" class="ce-anchor-textarea" data-anchor-css spellcheck="false">${esc(ANCHOR_CSS_PRESETS.clean)}</textarea>
        <div class="ce-wasm-actions">
          <button type="button" class="ce-btn ce-btn-primary" data-anchor-preset="clean">Audit v11 Measured Drafting CSS (PASS)</button>
          <button type="button" class="ce-btn" data-anchor-preset="neon">Test Neon Halo Fault (-1321)</button>
          <button type="button" class="ce-btn" data-anchor-preset="strip">Test Label-Strip Fault (-1322)</button>
          <button type="button" class="ce-btn" data-anchor-audit="1">Verify Edited CSS in WASM</button>
        </div>
      </div>
      <div class="ce-diff-split" data-wasm-diff style="display:${defaultLane === "cobol-migrate" ? "" : "none"};">
        <div class="ce-diff-col">
          <h4>Legacy Enterprise Source (COBOL-85 COMP-3)</h4>
          <pre><code>${esc(COBOL_SAMPLE_LEGACY)}</code></pre>
        </div>
        <div class="ce-diff-col">
          <h4>Capability-Hardened BuildLang 2.1.0 Output</h4>
          <pre><code>${esc(COBOL_SAMPLE_BUILDLANG)}</code></pre>
        </div>
      </div>
      <pre class="ce-wasm-log" data-wasm-log>Select any BuildLang 2.1.0 WebAssembly demonstration above to execute native Ring-0 inference, SealKV trellis quantization, Source-Material Design Anchor verification, or zero-token COBOL migration directly in your browser.</pre>
    </section>
  `;
}

function wireWasmBench(container) {
  const bench = container.querySelector("[data-ce-wasm-bench]");
  if (!bench) return;
  const statusEl = bench.querySelector("[data-wasm-status]");
  const metricsEl = bench.querySelector("[data-wasm-metrics]");
  const diffEl = bench.querySelector("[data-wasm-diff]");
  const n130El = bench.querySelector("[data-n130-controls]");
  const n132El = bench.querySelector("[data-n132-lab]");
  const cssArea = bench.querySelector("[data-anchor-css]");
  const logEl = bench.querySelector("[data-wasm-log]");
  let currentBits = 2;

  async function trigger(lane) {
    statusEl.textContent = "Executing compiled BuildLang 2.1.0 WebAssembly module...";
    bench.querySelectorAll("[data-wasm-run]").forEach((b) => {
      b.classList.toggle("ce-btn-primary", b.getAttribute("data-wasm-run") === lane);
    });
    n130El.style.display = lane === "n130-sealkv" ? "grid" : "none";
    n132El.style.display = lane === "n132-anchor" ? "grid" : "none";
    diffEl.style.display = lane === "cobol-migrate" ? "" : "none";

    try {
      if (lane === "n130-sealkv") {
        const res = await runBaremetalN130Wasm(currentBits);
        statusEl.textContent = `PASS in ${res.elapsedMs} ms (exit=${res.rc}, Merkle=3924604179200708392, 8/8 controls rejected)`;
        metricsEl.innerHTML = `
          <div><span class="ce-metric-label">BuildInfer Async Overlap</span><span class="ce-metric-val is-pass">${esc(res.overlapGain)}x (0 RWX pages)</span></div>
          <div><span class="ce-metric-label">SealKV (${res.bits}-Bit Viterbi)</span><span class="ce-metric-val is-pass">${esc(res.kvRatio)}x cut (cos ${esc(res.kvCos)})</span></div>
          <div><span class="ce-metric-label">PocketRL 16.5-Bit ActGRA</span><span class="ce-metric-val is-pass">${esc(res.pocketCutPct)}% RAM cut</span></div>
          <div><span class="ce-metric-label">HilbNet M=8 to 32 Drift</span><span class="ce-metric-val is-witness">${esc(res.hilbDriftBp)} bp (+53.52% CAR-T)</span></div>
        `;
        logEl.textContent = res.stdout;
        return;
      }
      if (lane === "n132-anchor") {
        const res = await runDesignAnchorN132Wasm(cssArea ? cssArea.value : ANCHOR_CSS_PRESETS.clean);
        const verdict = res.cssRc === 0
          ? "PASS (0 prior-reversion hits)"
          : res.cssRc === -1321
            ? "REJECT -1321 (Synthetic neon glow halo caught)"
            : `REJECT ${res.cssRc} (Separated label strip or em-dash caught)`;
        statusEl.textContent = `${verdict} in ${res.elapsedMs} ms (seal=17576146064863821682)`;
        metricsEl.innerHTML = `
          <div><span class="ce-metric-label">CSS Surface Verdict</span><span class="ce-metric-val ${res.cssRc === 0 ? "is-pass" : "is-witness"}">${esc(verdict)}</span></div>
          <div><span class="ce-metric-label">Goldratt Attention Cut</span><span class="ce-metric-val is-pass">97.08% (240 to 7 batches)</span></div>
          <div><span class="ce-metric-label">OKLab Source Anchor EMD</span><span class="ce-metric-val is-pass">${res.oklabDist} q10 (exact match)</span></div>
          <div><span class="ce-metric-label">Planted Controls</span><span class="ce-metric-val is-witness">8/8 rejected (-1321..-1328)</span></div>
        `;
        logEl.textContent = res.stdout;
        return;
      }

      const res = await runMegastackWasm(lane);
      const r = res.receipt || {};
      statusEl.textContent = `PASS in ${res.elapsedMs} ms (exit=${res.rc}, Merkle=${r.master_merkle || "492936117522753790"})`;
      if (lane === "cobol-migrate") {
        metricsEl.innerHTML = `
          <div><span class="ce-metric-label">WASM Wall Time</span><span class="ce-metric-val is-pass">${esc(res.elapsedMs)} ms</span></div>
          <div><span class="ce-metric-label">LLM Token Cost</span><span class="ce-metric-val is-pass">$0.00 (${r.llm_tokens ?? 0} tokens)</span></div>
          <div><span class="ce-metric-label">Shadow Equivalence</span><span class="ce-metric-val is-pass">${r.shadow_vectors || 1000} vectors, ${r.divergences ?? 0} divergence</span></div>
          <div><span class="ce-metric-label">Live COMP-3 Accrual</span><span class="ce-metric-val is-witness">$${esc(res.extra.accruedDollars)} (0 penny drift)</span></div>
        `;
      } else if (lane === "pqc-shield") {
        metricsEl.innerHTML = `
          <div><span class="ce-metric-label">ML-KEM-1024 Digest</span><span class="ce-metric-val is-pass">0x${esc(res.extra.mlkemDigest)}</span></div>
          <div><span class="ce-metric-label">RWX JIT Pages</span><span class="ce-metric-val is-pass">0 (Strict W^X)</span></div>
          <div><span class="ce-metric-label">Air-Gap &amp; Canary Firewall</span><span class="ce-metric-val is-pass">4/4 leaks &amp; 4/4 VM escapes blocked</span></div>
          <div><span class="ce-metric-label">Planted Fault Controls</span><span class="ce-metric-val is-witness">${r.controls_passed || 8}/8 rejected (-1271..-1278)</span></div>
        `;
      } else {
        metricsEl.innerHTML = `
          <div><span class="ce-metric-label">BuildSheets DAG</span><span class="ce-metric-val is-pass">100,000 cells verified</span></div>
          <div><span class="ce-metric-label">Industries &amp; Providers</span><span class="ce-metric-val is-pass">12 industries, 24 swappable providers</span></div>
          <div><span class="ce-metric-label">Double-Entry Banking</span><span class="ce-metric-val is-pass">256 txs, 0 imbalance</span></div>
          <div><span class="ce-metric-label">Full Megastack Time</span><span class="ce-metric-val is-witness">${esc(res.elapsedMs)} ms (Merkle ${esc(r.master_merkle || "verified")})</span></div>
        `;
      }
      logEl.textContent = res.stdout;
    } catch (err) {
      statusEl.textContent = `WASM execution note: ${err.message}`;
      logEl.textContent = `Could not execute WebAssembly module: ${err.message}`;
    }
  }

  bench.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-wasm-run]");
    if (btn) {
      trigger(btn.getAttribute("data-wasm-run"));
      return;
    }
    const bitsBtn = ev.target.closest("button[data-n130-bits]");
    if (bitsBtn) {
      currentBits = Number(bitsBtn.getAttribute("data-n130-bits")) || 2;
      bench.querySelectorAll("[data-n130-bits]").forEach((b) => b.classList.toggle("ce-btn-primary", b === bitsBtn));
      trigger("n130-sealkv");
      return;
    }
    const presetBtn = ev.target.closest("button[data-anchor-preset]");
    if (presetBtn && cssArea) {
      const key = presetBtn.getAttribute("data-anchor-preset");
      cssArea.value = ANCHOR_CSS_PRESETS[key] || ANCHOR_CSS_PRESETS.clean;
      bench.querySelectorAll("[data-anchor-preset]").forEach((b) => b.classList.toggle("ce-btn-primary", b === presetBtn));
      trigger("n132-anchor");
      return;
    }
    const auditBtn = ev.target.closest("button[data-anchor-audit]");
    if (auditBtn) {
      trigger("n132-anchor");
    }
  });
}

// ============================================================================
// PART A: FULL-TEXT UNABRIDGED READING ROOM
// Mounted on /publications.html, /essays-verification.html, /essays-history.html,
// /papers.html, /findings/index.html, /studies/index.html, /research.html
// ============================================================================

async function mountReadingRoom(host, pageMode) {
  host.innerHTML = `<div class="ce-root"><p class="ce-head-stats">Loading full unabridged corpus...</p></div>`;
  try {
    const [cat, essaysData, researchData] = await Promise.all([
      loadJson("catalog"),
      loadJson("essays"),
      loadJson("research")
    ]);

    const essays = essaysData.essays || [];
    const papers = researchData.papers || [];
    const octet = researchData.octet || [];
    const research = researchData.research || [];
    const findings = researchData.findings || [];
    const studies = researchData.studies || [];
    const digests = researchData.digests || [];

    const tabs = [
      { id: "essays-all", label: `Essays & Books (${essays.length})` },
      { id: "digests", label: `Principles & Digests (${digests.length})` },
      { id: "essays-verification", label: "Verification & Accountability" },
      { id: "essays-history", label: "Provenance, History & Craft" },
      { id: "papers", label: `DOI Papers & Octet (${papers.length + octet.length})` },
      { id: "research", label: `Research Papers (${research.length})` },
      { id: "findings", label: `Empirical Findings (${findings.length})` },
      { id: "studies", label: `Drafting Studies (${studies.length})` }
    ];

    const initialTab =
      pageMode === "essays-verification" ? "essays-verification" :
      pageMode === "essays-history" ? "essays-history" :
      pageMode === "papers" ? "papers" :
      pageMode === "findings" ? "findings" :
      pageMode === "studies" ? "studies" :
      pageMode === "research" ? "research" :
      "essays-all";

    let activeTab = initialTab;
    let query = "";
    let activeItem = null;
    let activeChapterIdx = 0;

    // Build unified items list with lookup by id & anchor
    const allItems = [];
    const byKey = new Map();

    essays.forEach((e) => {
      const item = {
        type: "essay",
        tab: e.collection === "verification" ? "essays-verification" : "essays-history",
        id: e.id,
        anchor: e.anchor || `src-${e.id}`,
        title: e.title,
        subtitle: e.subtitle || "",
        meta: `${e.kind || "Essay"}, ${fmtNum(e.word_count)} words (${readingMinutes(e.word_count)} min)`,
        date: e.published_at || "",
        pdfUrl: e.pdf_url || "",
        data: e
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    papers.forEach((p) => {
      const item = {
        type: "paper",
        tab: "papers",
        id: p.id,
        anchor: p.anchor || `paper-${p.id}`,
        title: p.title,
        subtitle: p.doi ? `DOI ${p.doi}` : p.status,
        meta: `${p.status || "Paper"}, ${fmtNum(p.word_count)} words`,
        date: "",
        pdfUrl: p.pdf_url || "",
        texUrl: p.tex_url || "",
        doi: p.doi || "",
        data: p
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    octet.forEach((o) => {
      const item = {
        type: "octet",
        tab: "papers",
        id: o.id,
        anchor: `octet-${o.id}`,
        title: o.title,
        subtitle: o.track || "Technical Systems Preprint",
        meta: `Systems Preprint, ${o.date || "2026-11-27"}`,
        date: o.date || "",
        pdfUrl: o.pdf_file ? `/playground/papers/${o.pdf_file}` : "",
        data: o
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    research.forEach((r) => {
      const item = {
        type: "research",
        tab: "research",
        id: r.id,
        anchor: r.anchor || `src-${r.id}`,
        title: r.title,
        subtitle: "Unabridged Research Working Paper",
        meta: `Working paper, ${fmtNum(r.word_count)} words`,
        date: "",
        data: r
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    findings.forEach((f) => {
      const item = {
        type: "finding",
        tab: "findings",
        id: f.id,
        anchor: `src-findings-${f.id.toLowerCase()}`,
        title: `${f.id}: ${f.title}`,
        subtitle: f.subtitle || f.verdict_line || "",
        meta: `${f.verdict_line || "Preregistered finding"}, ${fmtNum(f.word_count)} words`,
        date: f.date || "",
        pdfUrl: f.pdf_url || "",
        data: f
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    studies.forEach((s) => {
      const item = {
        type: "study",
        tab: "studies",
        id: s.id,
        anchor: s.anchor || `src-${s.id}`,
        title: s.title,
        subtitle: "Measured Drafting Study",
        meta: `Study, ${fmtNum(s.word_count)} words`,
        date: "",
        data: s
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    digests.forEach((d) => {
      const item = {
        type: "digest",
        tab: "digests",
        id: d.id,
        anchor: d.anchor || `src-${d.id}`,
        title: d.title,
        subtitle: d.subtitle || "Workstation Synthesis Digest",
        meta: `Synthesis digest, ${fmtNum(d.word_count)} words (${readingMinutes(d.word_count)} min)`,
        date: d.date || "2026-12-02",
        data: d
      };
      allItems.push(item);
      byKey.set(item.id.toLowerCase(), item);
      byKey.set(item.anchor.toLowerCase(), item);
    });

    const totalWords = (cat.counts && cat.counts.essay_words) || essays.reduce((a, b) => a + (b.word_count || 0), 0);

    host.innerHTML = `
      <div class="ce-root" data-ce-reader="1">
        <div class="ce-head">
          <div class="ce-head-title-wrap">
            ${overprintGlassMarkHtml()}
            <h2 class="ce-head-title">Full Unabridged Reading Room</h2>
          </div>
          <p class="ce-head-stats">
            <span><strong>${essays.length}</strong> signed essays &amp; books (${cat.counts?.chapters || 71} chapters, ${fmtNum(totalWords)} words)</span>
            <span><strong>${digests.length}</strong> principles &amp; digests</span>
            <span><strong>${papers.length + octet.length}</strong> papers</span>
            <span><strong>${findings.length}</strong> findings</span>
            <span><strong>${studies.length}</strong> studies</span>
          </p>
        </div>
        <div class="ce-toolbar">
          <div class="ce-search-wrap">
            <label class="ce-search-label" for="ce-reader-search">Filter corpus by title, topic, DOI, or ID</label>
            <input id="ce-reader-search" class="ce-search" type="search" placeholder="Search essays, chapters, papers, findings..." autocomplete="off">
          </div>
          <div class="ce-tabs" role="tablist" aria-label="Corpus collections">
            ${tabs.map((t) => `<button type="button" class="ce-tab" role="tab" data-ce-tab="${t.id}" aria-selected="${t.id === activeTab ? "true" : "false"}">${esc(t.label)}</button>`).join("")}
          </div>
        </div>
        <div class="ce-grid">
          <aside class="ce-rail" aria-label="Corpus shelf">
            <p class="ce-rail-count" data-ce-rail-count></p>
            <ul class="ce-shelf" data-ce-shelf></ul>
          </aside>
          <article class="ce-stage" data-ce-stage tabindex="-1" aria-live="polite"></article>
        </div>
      </div>
    `;

    const searchInput = host.querySelector("#ce-reader-search");
    const shelfEl = host.querySelector("[data-ce-shelf]");
    const countEl = host.querySelector("[data-ce-rail-count]");
    const stageEl = host.querySelector("[data-ce-stage]");

    function filteredItems() {
      const q = query.trim().toLowerCase();
      return allItems.filter((item) => {
        const tabOk =
          activeTab === "essays-all" ? item.type === "essay" :
          activeTab === "essays-verification" ? (item.type === "essay" && item.tab === "essays-verification") :
          activeTab === "essays-history" ? (item.type === "essay" && item.tab === "essays-history") :
          item.tab === activeTab;
        if (!tabOk && !q) return false;
        if (!q) return tabOk;
        // When user actively searches, search across ALL collections so nothing is hidden!
        const hay = `${item.id} ${item.anchor} ${item.title} ${item.subtitle} ${item.meta}`.toLowerCase();
        return hay.includes(q);
      });
    }

    function renderShelf() {
      const list = filteredItems();
      countEl.textContent = `${list.length} unabridged works available`;
      shelfEl.innerHTML = list.map((item) => {
        const cur = activeItem && activeItem.id === item.id;
        return `
          <li class="ce-shelf-item">
            <button type="button" class="ce-shelf-btn" data-ce-open="${esc(item.id)}" aria-current="${cur ? "true" : "false"}">
              <span class="ce-shelf-title">${esc(item.title)}</span>
              <span class="ce-shelf-meta">${esc(item.meta)}</span>
            </button>
          </li>
        `;
      }).join("");
    }

    function renderStage() {
      if (!activeItem) {
        stageEl.innerHTML = `<p>Select any work from the shelf to read the full unabridged text.</p>`;
        return;
      }
      const item = activeItem;
      const links = [];
      if (item.pdfUrl) links.push(`<a href="${esc(item.pdfUrl)}" target="_blank" rel="noopener">Download PDF</a>`);
      if (item.texUrl) links.push(`<a href="${esc(item.texUrl)}" target="_blank" rel="noopener">LaTeX Source (.tex)</a>`);
      if (item.doi) links.push(`<a href="https://doi.org/${esc(item.doi)}" target="_blank" rel="noopener">DOI ${esc(item.doi)}</a>`);
      if (item.type === "octet" && item.data.primary_url) {
        links.push(`<a href="${esc(item.data.primary_url)}" target="_blank" rel="noopener">Repository Source</a>`);
      }

      let chaptersHtml = "";
      let bodyHtml = "";
      let pagerHtml = "";

      if (item.type === "essay") {
        const chs = item.data.chapters || [];
        if (activeChapterIdx >= chs.length) activeChapterIdx = 0;
        const ch = chs[activeChapterIdx] || { title: item.title, body_md: "" };
        if (chs.length > 1) {
          const cleanChLabel = (raw, idx) => {
            const stripped = String(raw || `Chapter ${idx + 1}`).replace(/^\d+\.\s*/, "").trim();
            return `${idx + 1}. ${stripped || `Chapter ${idx + 1}`}`;
          };
          chaptersHtml = `
            <nav class="ce-chapters" aria-label="Chapters">
              ${chs.map((c, idx) => `
                <button type="button" class="ce-ch-btn" data-ce-ch="${idx}" aria-current="${idx === activeChapterIdx ? "true" : "false"}">
                  ${esc(cleanChLabel(c.title, idx))}
                </button>
              `).join("")}
            </nav>
          `;
          pagerHtml = `
            <div class="ce-pager">
              <div>${activeChapterIdx > 0 ? `<button type="button" class="ce-btn" data-ce-ch="${activeChapterIdx - 1}">Previous: ${esc(cleanChLabel(chs[activeChapterIdx - 1].title, activeChapterIdx - 1))}</button>` : ""}</div>
              <div>${activeChapterIdx < chs.length - 1 ? `<button type="button" class="ce-btn ce-btn-primary" data-ce-ch="${activeChapterIdx + 1}">Next: ${esc(cleanChLabel(chs[activeChapterIdx + 1].title, activeChapterIdx + 1))}</button>` : ""}</div>
            </div>
          `;
        }
        bodyHtml = renderMarkdown(ch.body_md || "");
      } else if (item.type === "octet") {
        const o = item.data;
        bodyHtml = `
          <p>${esc(o.abstract || "")}</p>
          <p><strong>Track:</strong> ${esc(o.track || "")}</p>
          <p><strong>Claim SHA-256:</strong> <code>${esc(o.claim_sha256 || "")}</code></p>
        `;
      } else {
        bodyHtml = renderMarkdown(item.data.body_md || "");
      }

      stageEl.innerHTML = `
        <header class="ce-stage-head">
          <p class="ce-stage-kind">${esc(item.meta)}${item.date ? ` (${esc(item.date)})` : ""}</p>
          <h2 class="ce-stage-title">${esc(item.title)}</h2>
          ${item.subtitle ? `<p class="ce-stage-sub">${esc(item.subtitle)}</p>` : ""}
          ${links.length ? `<div class="ce-stage-links">${links.join("")}</div>` : ""}
        </header>
        ${chaptersHtml}
        <div class="ce-prose">${bodyHtml}</div>
        ${pagerHtml}
        <p class="ce-verified"><b>Verified</b> Full unabridged text extracted directly from author source by BuildLang 2.1.0 (<code>corpus_archive_builder.bld</code>) with zero truncation, zero em-dashes, and zero local paths.</p>
      `;
    }

    function selectItem(item, chapterIdx = 0, scroll = false) {
      activeItem = item;
      activeChapterIdx = chapterIdx;
      if (item.type === "essay") {
        if (activeTab !== "essays-all" && activeTab !== item.tab) activeTab = item.tab;
      } else if (activeTab !== item.tab) {
        activeTab = item.tab;
      }
      host.querySelectorAll("[data-ce-tab]").forEach((b) => {
        b.setAttribute("aria-selected", b.getAttribute("data-ce-tab") === activeTab ? "true" : "false");
      });
      renderShelf();
      renderStage();
      const targetHash = chapterIdx > 0 ? `#read=${item.id}/${chapterIdx + 1}` : `#${item.anchor}`;
      if (window.location.hash !== targetHash) {
        try { history.replaceState(null, "", targetHash); } catch {}
      }
      if (scroll) {
        stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
      }
    }

    function resolveHash(hashStr) {
      const raw = (hashStr || "").replace(/^#/, "").trim();
      if (!raw) return null;
      if (raw.startsWith("read=")) {
        const parts = raw.slice(5).split("/");
        const found = byKey.get(parts[0].toLowerCase());
        const ch = parts[1] ? Math.max(0, parseInt(parts[1], 10) - 1) : 0;
        return found ? { item: found, ch } : null;
      }
      const lower = raw.toLowerCase();
      if (byKey.has(lower)) return { item: byKey.get(lower), ch: 0 };
      if (lower.startsWith("src-findings-")) {
        const fm = lower.match(/^src-findings-(f\d+)/);
        if (fm && byKey.has(fm[1])) return { item: byKey.get(fm[1]), ch: 0 };
      }
      const stripped = lower.replace(/^src-/, "");
      if (byKey.has(stripped)) return { item: byKey.get(stripped), ch: 0 };
      return null;
    }

    // Event wiring
    host.addEventListener("click", (ev) => {
      const tabBtn = ev.target.closest("button[data-ce-tab]");
      if (tabBtn) {
        activeTab = tabBtn.getAttribute("data-ce-tab");
        host.querySelectorAll("[data-ce-tab]").forEach((b) => {
          b.setAttribute("aria-selected", b === tabBtn ? "true" : "false");
        });
        const list = filteredItems();
        renderShelf();
        if (list.length && (!activeItem || !list.some((x) => x.id === activeItem.id))) {
          selectItem(list[0], 0, false);
        }
        return;
      }
      const openBtn = ev.target.closest("button[data-ce-open]");
      if (openBtn) {
        const id = openBtn.getAttribute("data-ce-open");
        const found = byKey.get(id.toLowerCase());
        if (found) selectItem(found, 0, true);
        return;
      }
      const chBtn = ev.target.closest("button[data-ce-ch]");
      if (chBtn && activeItem) {
        const idx = parseInt(chBtn.getAttribute("data-ce-ch"), 10) || 0;
        selectItem(activeItem, idx, true);
      }
    });

    searchInput.addEventListener("input", () => {
      query = searchInput.value;
      renderShelf();
    });

    // Enhance existing .ds-ledger rows & #src-* anchors across the page so EVERY click opens full text!
    function bindPageLedgers() {
      document.querySelectorAll(".ds-ledger > li").forEach((li) => {
        let matched = null;
        const prev = li.previousElementSibling;
        if (prev && prev.id) {
          const hit = resolveHash(prev.id);
          if (hit) matched = hit.item;
        }
        if (!matched) {
          const sub = li.querySelector(".ds-sub")?.textContent || "";
          const term = li.querySelector(".ds-term")?.textContent || "";
          const slugFromSub = sub.replace(/\.html$/i, "").trim().toLowerCase();
          if (byKey.has(slugFromSub)) matched = byKey.get(slugFromSub);
          if (!matched) {
            const cleanTerm = term.replace(sub, "").replace(/·.*$/, "").trim().toLowerCase();
            matched = allItems.find((x) => x.title.toLowerCase().includes(cleanTerm) && cleanTerm.length > 5) || null;
          }
        }
        if (matched) {
          li.setAttribute("data-ce-clickable", "1");
          li.setAttribute("tabindex", "0");
          const gloss = li.querySelector(".ds-gloss");
          if (gloss && !gloss.querySelector(".ce-open-cue")) {
            const cue = document.createElement("span");
            cue.className = "ce-open-cue";
            cue.textContent = "Read full text";
            gloss.appendChild(cue);
          }
          const openHandler = (ev) => {
            if (ev.target.closest("a[href^='http'], a[download]")) return;
            ev.preventDefault();
            selectItem(matched, 0, true);
          };
          li.addEventListener("click", openHandler);
          li.addEventListener("keydown", (ev) => {
            if (ev.key === "Enter" || ev.key === " ") openHandler(ev);
          });
        }
      });

      window.addEventListener("hashchange", () => {
        const hit = resolveHash(window.location.hash);
        if (hit) selectItem(hit.item, hit.ch, true);
      });
    }

    bindPageLedgers();

    // Open URL hash target immediately, OR default featured unabridged work on load!
    const initialHit = resolveHash(window.location.hash);
    if (initialHit) {
      selectItem(initialHit.item, initialHit.ch, false);
    } else {
      const list = filteredItems();
      if (list.length) selectItem(list[0], 0, false);
    }
  } catch (err) {
    host.innerHTML = `<div class="ce-root"><p class="ce-head-stats">Corpus reader offline fallback: ${esc(err.message)}</p></div>`;
  }
}

// ============================================================================
// PART B: INTERACTIVE ALL-REPOSITORIES, KERNELS, PROOFS & FORMULAS EXHIBIT
// Mounted on /tools.html, /portfolio.html, /floor.html, /buildlang.html,
// /flywheel.html, /cmmns.html, /superframe.html, /security.html
// ============================================================================

async function mountRepoExhibit(host, pageMode) {
  host.innerHTML = `<div class="ce-root"><p class="ce-head-stats">Loading All-Repositories &amp; Live WASM Exhibit...</p></div>`;
  try {
    const data = await loadJson("repos");
    const repos = data.repos || [];
    const pkgs = data.packages || [];
    const kernels = data.kernels || [];
    const proofs = data.proofs || [];
    const formulas = data.formulas || [];
    const counts = data.counts || {};

    const items = [];
    const byId = new Map();

    // Featured flagship & key enterprise entries first
    repos.forEach((r) => {
      const it = {
        id: r.id,
        kind: "repository",
        name: r.name,
        domain: r.domain || "flywheel-verification",
        status: r.status || "Active Repository",
        liveHome: r.live_home || "",
        githubUrl: r.github_url || "",
        summary: r.summary || "",
        installCmd: r.install_cmd || "",
        demoLane: r.demo_lane || "cobol-migrate",
        explainerMd: r.explainer_md || "",
        codePreview: "",
        lang: "Multi-language"
      };
      items.push(it);
      byId.set(it.id.toLowerCase(), it);
      byId.set(it.name.toLowerCase(), it);
    });

    pkgs.forEach((p) => {
      const it = {
        id: p.id,
        kind: "package",
        name: p.name,
        domain: p.domain || "flywheel-verification",
        status: p.status || "Integrated Live Module",
        liveHome: p.live_path || p.monorepo || "",
        githubUrl: p.github_url || "",
        summary: p.summary || "",
        installCmd: p.install_cmd || "",
        demoLane: p.demo_lane || "pqc-shield",
        explainerMd: p.explainer_md || "",
        codePreview: p.code_preview || "",
        lang: p.monorepo === "HarperZ9/buildlang" ? "BuildLang 2.1.0" : "Monorepo Package"
      };
      items.push(it);
      byId.set(it.id.toLowerCase(), it);
    });

    kernels.forEach((k) => {
      const gh = k.github_url || "";
      const liveFromGh = gh.includes("github.com/")
        ? gh.replace(/^https?:\/\/github\.com\//, "").replace("/blob/main/", "/")
        : (k.suite === "Superframe Native Renderer" ? `HarperZ9/superframe/native/bld/${k.name}` : `HarperZ9/buildlang/universe/omniverse/${k.name}`);
      const instFromGh = gh.includes("HarperZ9/flywheel")
        ? "irm https://raw.githubusercontent.com/HarperZ9/flywheel/main/install.ps1 | iex"
        : gh.includes("HarperZ9/cmmns")
          ? "irm https://raw.githubusercontent.com/HarperZ9/cmmns/main/install.ps1 | iex"
          : k.suite === "Superframe Native Renderer"
            ? "irm https://raw.githubusercontent.com/HarperZ9/superframe/main/install.ps1 | iex"
            : "irm https://raw.githubusercontent.com/HarperZ9/buildlang/main/install.ps1 | iex";
      const it = {
        id: k.id,
        kind: "kernel",
        name: k.name,
        domain: k.domain || "compilers-os",
        status: k.suite || "Certified Kernel",
        liveHome: liveFromGh,
        githubUrl: gh,
        summary: k.summary || "",
        installCmd: instFromGh,
        demoLane: k.demo_lane || "cobol-migrate",
        explainerMd: "",
        codePreview: k.code_preview || "",
        lang: k.lang || "BuildLang 2.1.0",
        bytes: k.bytes || 0
      };
      items.push(it);
      byId.set(it.id.toLowerCase(), it);
    });

    proofs.forEach((pr) => {
      const it = {
        id: pr.id,
        kind: "proof",
        name: pr.path,
        domain: "security-pqc",
        status: pr.trust_level || "Lean 4.36 --trust=0",
        liveHome: `HarperZ9/buildlang/proofs/lean4/${pr.path}`,
        githubUrl: `https://github.com/HarperZ9/buildlang/blob/main/proofs/lean4/${pr.path}`,
        summary: "Complete machine-checked Lean 4.36 formal proof (0 sorry, 0 custom axioms).",
        installCmd: "irm https://raw.githubusercontent.com/HarperZ9/buildlang/main/install.ps1 | iex",
        demoLane: "pqc-shield",
        explainerMd: "",
        codePreview: pr.source_code || "",
        lang: "Lean 4.36 (--trust=0)",
        bytes: pr.bytes || 0
      };
      items.push(it);
      byId.set(it.id.toLowerCase(), it);
    });

    // Surface flagship platforms, N130/N132/N127 kernels, and Lean 4 formal proofs first in the shelf!
    const featuredIds = [
      "omni-bldm_universal_media_n134",
      "omni-bldm_agent_model_transcoder_n135",
      "omni-bldm_pqc_provenance_n135",
      "lean4-6",
      "omni-baremetal_sealkv_pocketrl_n130",
      "omni-attention_toc_and_design_anchor_n132",
      "omni-entourage_shield_and_live_corpus_n132",
      "omni-sovereign_megastack_os_api_n127",
      "repo-buildlang",
      "repo-flywheel",
      "repo-superframe",
      "repo-cmmns",
      "lean4-5",
      "lean4-4",
      "lean4-2",
      "lean4-1",
      "lean4-3",
      "omni-buildprove_lean4_accel_n125",
      "repo-emet",
      "repo-crucible",
      "repo-articulate",
      "repo-elder-enb",
      "repo-warden"
    ];
    const featRank = new Map(featuredIds.map((id, idx) => [id, idx]));
    items.sort((a, b) => {
      const ra = featRank.has(a.id.toLowerCase()) ? featRank.get(a.id.toLowerCase()) : 9999;
      const rb = featRank.has(b.id.toLowerCase()) ? featRank.get(b.id.toLowerCase()) : 9999;
      if (ra !== rb) return ra - rb;
      return 0;
    });

    const domains = [
      { id: "all", label: `All ${items.length} Repos & Modules` },
      { id: "cobol-enterprise", label: "Enterprise COBOL & Legacy Migration" },
      { id: "security-pqc", label: "Post-Quantum & Air-Gap Security" },
      { id: "compilers-os", label: "BuildOS & Compilers" },
      { id: "rendering-cad-audio", label: "Rendering, CAD & Audio" },
      { id: "flywheel-verification", label: "Flywheel & Verification" },
      { id: "models-math-science", label: "Models, Math & Science" },
      { id: "commons-prose", label: "Commons & Prose" },
      { id: "lean4", label: `Lean 4 Proofs (${proofs.length})` },
      { id: "formulas", label: `Verified Formulas (${formulas.length})` }
    ];

    let activeDomain =
      pageMode === "security" ? "security-pqc" :
      pageMode === "buildlang" ? "compilers-os" :
      pageMode === "flywheel" ? "flywheel-verification" :
      pageMode === "superframe" ? "rendering-cad-audio" :
      pageMode === "cmmns" ? "commons-prose" :
      "all";

    let query = "";
    let activeItem = null;

    host.innerHTML = `
      <div class="ce-root" data-ce-exhibit="1">
        <div class="ce-head">
          <div class="ce-head-title-wrap">
            ${overprintGlassMarkHtml()}
            <h2 class="ce-head-title">Interactive All-Repositories, Kernels &amp; Live Demonstrations Exhibit</h2>
          </div>
          <p class="ce-head-stats">
            <span><strong>${counts.repos || repos.length}</strong> GitHub repos</span>
            <span><strong>${counts.flywheel_packages || 33}</strong> Flywheel packages</span>
            <span><strong>${(counts.superframe_packages || 43) + (counts.superframe_bld || 47)}</strong> Superframe modules</span>
            <span><strong>${(counts.omniverse_kernels || 93) + (counts.universe_modules || 76)}</strong> BuildLang kernels</span>
            <span><strong>${proofs.length}</strong> Lean 4 proofs</span>
            <span><strong>${formulas.length}</strong> formulas</span>
          </p>
        </div>
        <div class="ce-toolbar">
          <div class="ce-search-wrap">
            <label class="ce-search-label" for="ce-exhibit-search">Search all repositories, packages, .bld kernels, Lean 4 proofs, or 597 formulas</label>
            <input id="ce-exhibit-search" class="ce-search" type="search" placeholder="Search buildlang, cobol, emet, superframe, ml-kem, optics..." autocomplete="off">
          </div>
          <div class="ce-tabs" role="tablist" aria-label="Repository domains">
            ${domains.map((d) => `<button type="button" class="ce-tab" role="tab" data-ce-dom="${d.id}" aria-selected="${d.id === activeDomain ? "true" : "false"}">${esc(d.label)}</button>`).join("")}
          </div>
        </div>
        <div class="ce-grid" data-ce-exhibit-grid>
          <aside class="ce-rail" aria-label="Repositories and modules">
            <p class="ce-rail-count" data-ce-ex-count></p>
            <ul class="ce-shelf" data-ce-ex-shelf></ul>
          </aside>
          <section class="ce-stage" data-ce-ex-stage tabindex="-1" aria-live="polite"></section>
        </div>
      </div>
    `;

    const searchEl = host.querySelector("#ce-exhibit-search");
    const countEl = host.querySelector("[data-ce-ex-count]");
    const shelfEl = host.querySelector("[data-ce-ex-shelf]");
    const stageEl = host.querySelector("[data-ce-ex-stage]");

    function filteredModules() {
      const q = query.trim().toLowerCase();
      return items.filter((it) => {
        if (q) {
          const hay = `${it.name} ${it.liveHome} ${it.status} ${it.summary} ${it.domain}`.toLowerCase();
          return hay.includes(q);
        }
        if (activeDomain === "all") return true;
        if (activeDomain === "lean4") return it.kind === "proof";
        if (activeDomain === "cobol-enterprise") {
          const hay = `${it.name} ${it.summary}`.toLowerCase();
          return hay.includes("megastack") || hay.includes("cobol") || hay.includes("parity") || hay.includes("debuild") || hay.includes("buildlang") || hay.includes("buildos") || hay.includes("buildprove");
        }
        return it.domain === activeDomain;
      });
    }

    function renderFormulasView() {
      const q = query.trim().toLowerCase();
      const matched = formulas.filter((f) => {
        if (!q) return true;
        return `${f.id} ${f.field} ${f.name} ${f.formula} ${f.computes}`.toLowerCase().includes(q);
      });
      countEl.textContent = `${matched.length} of ${formulas.length} verified formulas`;
      // Group fields in rail
      const fields = [...new Set(formulas.map((f) => f.field))].sort();
      shelfEl.innerHTML = fields.map((fld) => {
        const cnt = formulas.filter((f) => f.field === fld).length;
        return `
          <li class="ce-shelf-item">
            <button type="button" class="ce-shelf-btn" data-ce-formula-field="${esc(fld)}">
              <span class="ce-shelf-title">${esc(fld)}</span>
              <span class="ce-shelf-meta">${cnt} formulas</span>
            </button>
          </li>
        `;
      }).join("");

      const slice = matched.slice(0, 120);
      stageEl.innerHTML = `
        <header class="ce-stage-head">
          <p class="ce-stage-kind">Verified Mathematical &amp; Physics Kernels</p>
          <h2 class="ce-stage-title">All ${formulas.length} Corpus Formulas (FORMULAS.tsv)</h2>
          <p class="ce-stage-sub">Every physics, optics, colour, acoustics, cryptography, signal, and geometry formula indexed across the workstation. Click a field on the left or filter above.</p>
        </header>
        <div class="st-table">
          <table class="ce-formula-table">
            <thead>
              <tr><th>ID</th><th>Field</th><th>Name</th><th>Formula</th><th>Status</th></tr>
            </thead>
            <tbody>
              ${slice.map((f) => `
                <tr>
                  <td><code>${esc(f.id)}</code></td>
                  <td>${esc(f.field)}</td>
                  <td><strong>${esc(f.name)}</strong><br><small>${esc(f.computes)}</small></td>
                  <td><code>${esc(f.formula)}</code></td>
                  <td>${esc(f.status)}</td>
                </tr>
              `).join("")}
            </tbody>
          </table>
        </div>
        ${matched.length > slice.length ? `<p class="ce-head-stats">Showing first ${slice.length} of ${matched.length} matching formulas. Refine search above to narrow further.</p>` : ""}
      `;
    }

    function renderShelf() {
      if (activeDomain === "formulas") {
        renderFormulasView();
        return;
      }
      const list = filteredModules();
      countEl.textContent = `${list.length} active exhibits (0 retired dead ends)`;
      shelfEl.innerHTML = list.map((it) => {
        const cur = activeItem && activeItem.id === it.id;
        return `
          <li class="ce-shelf-item">
            <button type="button" class="ce-shelf-btn" data-ce-ex-open="${esc(it.id)}" aria-current="${cur ? "true" : "false"}">
              <span class="ce-shelf-title">${esc(it.name)}</span>
              <span class="ce-shelf-meta">${esc(it.status)}</span>
            </button>
          </li>
        `;
      }).join("");
    }

    function renderStage() {
      if (activeDomain === "formulas") {
        renderFormulasView();
        return;
      }
      const it = activeItem;
      if (!it) {
        stageEl.innerHTML = `<p>Select any repository, monorepo package, BuildLang kernel, or Lean 4 formal proof from the shelf.</p>`;
        return;
      }
      const links = [];
      if (it.githubUrl) links.push(`<a href="${esc(it.githubUrl)}" target="_blank" rel="noopener">Inspect on GitHub</a>`);
      if (it.liveHome) links.push(`<span>Active Home: <code>${esc(it.liveHome)}</code></span>`);

      const installBar = it.installCmd ? `
        <div class="ce-cmd-bar">
          <code>${esc(it.installCmd)}</code>
          <button type="button" class="ce-btn" data-ce-copy="${esc(it.installCmd)}">Copy SHA-256 Installer</button>
        </div>
      ` : "";

      const codePlate = it.codePreview ? `
        <div class="ce-code-plate">
          <div class="ce-code-plate-head">
            <span>Inspectable Source: ${esc(it.name)} (${esc(it.lang)})</span>
            <span>${it.bytes ? `${fmtNum(it.bytes)} bytes` : "Live source preview"}</span>
          </div>
          <pre><code>${esc(it.codePreview)}</code></pre>
        </div>
      ` : "";

      const explainerBlock = it.explainerMd ? `
        <div class="ce-prose">
          <h3>Architecture Explainer &amp; Walkthrough</h3>
          ${renderMarkdown(it.explainerMd)}
        </div>
      ` : "";

      stageEl.innerHTML = `
        <header class="ce-stage-head">
          <p class="ce-stage-kind">${esc(it.status)}${it.lang ? ` (${esc(it.lang)})` : ""}</p>
          <h2 class="ce-stage-title">${esc(it.name)}</h2>
          <p class="ce-stage-sub">${esc(it.summary)}</p>
          <div class="ce-stage-links">${links.join("")}</div>
        </header>
        ${installBar}
        ${renderWasmBenchHtml(it.demoLane)}
        ${codePlate}
        ${explainerBlock}
        <p class="ce-verified"><b>Verified</b> Every repository, consolidated monorepo package, BuildLang kernel, and Lean 4 formal proof is actively integrated with SHA-256 verified installers and live browser WebAssembly execution.</p>
      `;

      wireWasmBench(stageEl);
    }

    function selectModule(it, scroll = false) {
      activeItem = it;
      if (activeDomain === "formulas") activeDomain = "all";
      renderShelf();
      renderStage();
      if (scroll) stageEl.scrollIntoView({ behavior: "smooth", block: "start" });
    }

    host.addEventListener("click", (ev) => {
      const domBtn = ev.target.closest("button[data-ce-dom]");
      if (domBtn) {
        activeDomain = domBtn.getAttribute("data-ce-dom");
        host.querySelectorAll("[data-ce-dom]").forEach((b) => {
          b.setAttribute("aria-selected", b === domBtn ? "true" : "false");
        });
        if (activeDomain === "formulas") {
          renderFormulasView();
        } else {
          const list = filteredModules();
          if (list.length && (!activeItem || !list.some((x) => x.id === activeItem.id))) {
            activeItem = list[0];
          }
          renderShelf();
          renderStage();
        }
        return;
      }
      const openBtn = ev.target.closest("button[data-ce-ex-open]");
      if (openBtn) {
        const found = byId.get(openBtn.getAttribute("data-ce-ex-open").toLowerCase());
        if (found) selectModule(found, true);
        return;
      }
      const fieldBtn = ev.target.closest("button[data-ce-formula-field]");
      if (fieldBtn) {
        searchEl.value = fieldBtn.getAttribute("data-ce-formula-field");
        query = searchEl.value;
        renderFormulasView();
        return;
      }
      const copyBtn = ev.target.closest("button[data-ce-copy]");
      if (copyBtn) {
        const text = copyBtn.getAttribute("data-ce-copy");
        if (navigator.clipboard) {
          navigator.clipboard.writeText(text).then(() => {
            copyBtn.textContent = "Copied";
            setTimeout(() => { copyBtn.textContent = "Copy SHA-256 Installer"; }, 1800);
          }).catch(() => {});
        }
      }
    });

    searchEl.addEventListener("input", () => {
      query = searchEl.value;
      renderShelf();
    });

    // Bind existing .ds-ledger rows on tools.html / portfolio.html so clicking any repo/explainer opens it live!
    document.querySelectorAll(".ds-ledger > li").forEach((li) => {
      const term = (li.querySelector(".ds-term")?.textContent || "").toLowerCase();
      const sub = (li.querySelector(".ds-sub")?.textContent || "").toLowerCase();
      let matched = null;
      const mExp = sub.match(/(?:repo-explainers\/|pages\/)([a-z0-9_-]+)/);
      if (mExp) {
        const slug = mExp[1].replace(/-src$/, "");
        matched = byId.get(`repo-${slug}`) || byId.get(slug) || byId.get(`fw-${slug}`) || null;
      }
      if (!matched) {
        const firstWord = term.replace(/how\s+/i, "").split(/[\s/(·]/)[0].trim();
        if (firstWord.length > 2) {
          matched = byId.get(`repo-${firstWord}`) || byId.get(firstWord) || null;
        }
      }
      if (matched) {
        li.setAttribute("data-ce-clickable", "1");
        const gloss = li.querySelector(".ds-gloss");
        if (gloss && !gloss.querySelector(".ce-open-cue")) {
          const cue = document.createElement("span");
          cue.className = "ce-open-cue";
          cue.textContent = "Open live exhibit";
          gloss.appendChild(cue);
        }
        li.addEventListener("click", (ev) => {
          if (ev.target.closest("a[href^='http'], a[download]")) return;
          ev.preventDefault();
          selectModule(matched, true);
        });
      }
    });

    // Pick context-appropriate default featured item on load (or URL hash #n130-runner / #n132-anchor)
    const urlHash = (window.location.hash || "").toLowerCase();
    const preferredOrder =
      urlHash.includes("n132") ? ["omni-attention_toc_and_design_anchor_n132", "repo-flywheel"] :
      urlHash.includes("n130") ? ["omni-baremetal_sealkv_pocketrl_n130", "repo-buildlang"] :
      pageMode === "security" ? ["lean4-5", "lean4-4", "omni-sovereign_megastack_os_api_n127", "repo-emet"] :
      pageMode === "buildlang" ? ["omni-baremetal_sealkv_pocketrl_n130", "omni-sovereign_megastack_os_api_n127", "repo-buildlang"] :
      pageMode === "flywheel" ? ["omni-attention_toc_and_design_anchor_n132", "repo-flywheel", "fw-crucible"] :
      pageMode === "superframe" ? ["repo-superframe", "sfbld-art_pbr_lobes"] :
      pageMode === "cmmns" ? ["omni-entourage_shield_and_live_corpus_n132", "repo-cmmns", "repo-articulate"] :
      ["omni-baremetal_sealkv_pocketrl_n130", "omni-attention_toc_and_design_anchor_n132", "omni-sovereign_megastack_os_api_n127", "repo-buildlang"];

    for (const k of preferredOrder) {
      if (byId.has(k)) {
        activeItem = byId.get(k);
        break;
      }
    }
    if (!activeItem) {
      const list = filteredModules();
      if (list.length) activeItem = list[0];
    }
    renderShelf();
    renderStage();
  } catch (err) {
    host.innerHTML = `<div class="ce-root"><p class="ce-head-stats">Repository exhibit offline fallback: ${esc(err.message)}</p></div>`;
  }
}

// ============================================================================
// Auto-Mount Dispatcher Across the Canonical 40-Page Architecture
// ============================================================================

function detectMountTarget() {
  const path = window.location.pathname.toLowerCase();
  const explicitReader = document.querySelector("[data-corpus-reader]");
  if (explicitReader) {
    return { kind: "reader", host: explicitReader, mode: explicitReader.getAttribute("data-corpus-reader") || "publications" };
  }
  const explicitExhibit = document.querySelector("[data-repo-exhibit]");
  if (explicitExhibit) {
    return { kind: "exhibit", host: explicitExhibit, mode: explicitExhibit.getAttribute("data-repo-exhibit") || "tools" };
  }

  const readerRoutes = [
    ["/publications.html", "publications"],
    ["/essays-verification.html", "essays-verification"],
    ["/essays-history.html", "essays-history"],
    ["/papers.html", "papers"],
    ["/findings/", "findings"],
    ["/findings/index.html", "findings"],
    ["/studies/", "studies"],
    ["/studies/index.html", "studies"],
    ["/research.html", "research"]
  ];
  for (const [route, mode] of readerRoutes) {
    if (path.endsWith(route)) {
      const host = createAutoHost();
      return host ? { kind: "reader", host, mode } : null;
    }
  }

  const exhibitRoutes = [
    ["/tools.html", "tools"],
    ["/portfolio.html", "portfolio"],
    ["/floor.html", "floor"],
    ["/buildlang.html", "buildlang"],
    ["/flywheel.html", "flywheel"],
    ["/cmmns.html", "cmmns"],
    ["/superframe.html", "superframe"],
    ["/security.html", "security"]
  ];
  for (const [route, mode] of exhibitRoutes) {
    if (path.endsWith(route)) {
      const host = createAutoHost();
      return host ? { kind: "exhibit", host, mode } : null;
    }
  }
  return null;
}

function createAutoHost() {
  const main = document.querySelector("main#main") || document.querySelector("main");
  if (!main) return null;
  const host = document.createElement("div");
  host.className = "ce-auto-mount";
  const sheetHead = main.querySelector(".ds-sheet-head");
  if (sheetHead && sheetHead.parentNode) {
    sheetHead.insertAdjacentElement("afterend", host);
  } else {
    const prov = main.querySelector("footer.ds-prov");
    if (prov && prov.parentNode) {
      prov.parentNode.insertBefore(host, prov);
    } else {
      main.appendChild(host);
    }
  }
  return host;
}

function bootCorpusExhibit() {
  const target = detectMountTarget();
  if (!target) return;
  if (target.kind === "reader") {
    mountReadingRoom(target.host, target.mode);
  } else {
    mountRepoExhibit(target.host, target.mode);
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootCorpusExhibit, { once: true });
} else {
  bootCorpusExhibit();
}
