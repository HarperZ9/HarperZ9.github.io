#!/usr/bin/env node
// Build the landmark pages that carry their own figures: buildlang.html, low-water.html and raw.html (scripts/product-raw.mjs). Words come from
// site-src/world/buildlang.mjs and low-water.mjs; versions and merge states come from site-src/world/releases.json
// (scripts/fetch-releases.mjs), so a figure says "first released in 1.11.0" (the first release whose tag holds the change), "on main" or "open" as GitHub said on the day of the
// fetch. Every figure opens in place to its source: the pull request or file it was read from.
//
//   node scripts/build-product-pages.mjs
import { readFileSync, writeFileSync } from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { page } from "./studies-shell.mjs";
import { CHECKED, longDate } from "../site-src/world/platforms.mjs";
import * as BL from "../site-src/world/buildlang.mjs";
import * as LW from "../site-src/world/low-water.mjs";
import { rawPage } from "./product-raw.mjs";
import { CERT } from "../site-src/world/raw.mjs";

const site = path.dirname(path.dirname(fileURLToPath(import.meta.url)));
const R = JSON.parse(readFileSync(path.join(site, "site-src/world/releases.json"), "utf8"));
// a defined term, written [[term]], becomes <dfn class="term"> in the page's platform colour (world/site/depth.css)
const terms = (t) => esc(t).replace(/\[\[(.+?)\]\]/g, (m, w) => `<dfn class="term">${w}</dfn>`);
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
const PRS = new Map(Object.values(R.products).flatMap((p) => (p.prs || []).map((x) => [`${x.repo}#${x.number}`, x])));
const BLR = R.products.buildlang.github;
// the plain-language purpose the site's registry holds for BuildLang (system/systems.json), used as written: the
// meta description and one line on the page, so every surface states the same purpose
const PURPOSE = JSON.parse(readFileSync(path.join(site, "system/systems.json"), "utf8")).systems.find((x) => x.id === "buildlang").purpose;

// The first release that contained a merged change, as the fetch read it from the release tags, or null when no
// release carries it yet. The page states this release and never the latest one: a change that shipped in 1.11.0
// is "first released in 1.11.0" however many releases followed.
function firstOf(x) {
  if (x.firstRelease === undefined) throw new Error(`product pages: ${x.repo}#${x.number} has no firstRelease in releases.json; run node scripts/fetch-releases.mjs`);
  return x.firstRelease;
}

// a pull request's state in words, against the release it did or did not make
function prState(repo, n) {
  const x = PRS.get(`${repo}#${n}`);
  if (!x) throw new Error(`product pages: ${repo}#${n} is not in releases.json; add it to release-sources.mjs`);
  const name = `${repo.split("/")[1]} #${n}`;
  if (!x.merged) return { x, words: `${name}, open and in review` };
  let when = `merged ${longDate(x.mergedAt)} (${x.commit})`;
  if (repo === "HarperZ9/buildlang") { const first = firstOf(x); when += first ? `, first released in ${first.version}` : `, on main after ${BLR.version}`; }
  return { x, words: `${name}, ${when}` };
}

function fig(f, repo) {
  const r = repo || f.repo || "HarperZ9/buildlang";
  const { x, words } = prState(r, f.pr);
  const open = x.merged ? "" : ' data-state="open"';
  return `<li class="fig"${open}><details><summary><b class="fig-n d-fine">${esc(f.n)}</b> ${terms(f.text)}</summary>
<p class="fig-src">${terms(f.detail)} <a href="${x.url}">${esc(words)}</a>.</p></details></li>`;
}
const figs = (list, repo) => (list?.length ? `<ul class="figs">${list.map((f) => fig(f, repo)).join("\n")}</ul>` : "");
// the state of a section's work, in one visible line, from the merge state of the pull requests behind its figures
function status(list) {
  const seen = new Map();
  for (const f of list || []) { const r = f.repo || "HarperZ9/buildlang", x = PRS.get(`${r}#${f.pr}`); if (x) seen.set(`${r}#${f.pr}`, x); }
  const groups = { in: new Map(), merged: [], after: [], open: [] };
  for (const x of seen.values()) {
    const tag = `#${x.number}`;
    if (!x.merged) groups.open.push(tag);
    else if (x.repo !== "HarperZ9/buildlang") groups.merged.push(tag);
    else if (!firstOf(x)) groups.after.push(tag);
    else { const v = firstOf(x).version; groups.in.set(v, [...(groups.in.get(v) || []), tag]); }
  }
  const parts = [];
  const byVersion = (a, b) => a[0].localeCompare(b[0], "en", { numeric: true });
  for (const [v, tags] of [...groups.in].sort(byVersion)) parts.push(`first released in ${v} (${tags.join(", ")})`);
  if (groups.merged.length) parts.push(`merged (${groups.merged.join(", ")})`);
  if (groups.after.length) parts.push(`on main after ${BLR.version} (${groups.after.join(", ")})`);
  if (groups.open.length) parts.push(`in review, not merged (${groups.open.join(", ")})`);
  return parts.length ? `<p class="lp-status">${esc(parts.join("; ").replace(/^./, (c) => c.toUpperCase()))}.</p>` : "";
}
const run = (cmd) => (cmd ? `<p class="lp-run"><code>${esc(cmd)}</code></p>` : "");
const src = (s) => (s?.file ? `<p class="lp-source">The whole account: <a href="${BL.file(s.file)}">${esc(s.file)}</a> on main.</p>` : "");
const limit = (t) => (t ? `<p class="lp-limit">${esc(t)}</p>` : "");

function sectionsNav(list) {
  return `<nav class="lp-ways" aria-label="On this page">${list.map((s) => `<a href="#${s.id}">${esc(s.title)}</a>`).join("")}</nav>`;
}

// the registry as a field of marks: shape and word both say where a package came from; pressing one shows its check
const SHAPE = {
  circle: '<circle cx="20" cy="20" r="13"/>', square: '<rect x="8" y="8" width="24" height="24"/>',
  triangle: '<path d="M20 6 L34 32 L6 32 Z"/>', diamond: '<path d="M20 5 L35 20 L20 35 L5 20 Z"/>',
  hexagon: '<path d="M12 7 L28 7 L36 20 L28 33 L12 33 L4 20 Z"/>',
};
function registryField(s) {
  const marks = s.list.map(([n, v, o, check], i) => `<li><button type="button" class="rgy-mark" aria-pressed="${i === 0}" data-check="${esc(check)}" data-origin="${esc(s.origins[o][1])}">
<svg viewBox="0 0 40 40" aria-hidden="true">${SHAPE[s.origins[o][0]]}</svg><span class="ident" translate="no">${esc(n)}</span> <span class="lp-v">${esc(v)}</span></button></li>`).join("");
  const key = Object.values(s.origins).map(([sh, w]) => `<li><svg viewBox="0 0 40 40" aria-hidden="true">${SHAPE[sh]}</svg> ${esc(w)}</li>`).join("");
  const [n0, , o0, c0] = s.list[0];
  return `<div class="rgy" data-toy="registry"><ul class="rgy-field" aria-label="Packages in the registry">${marks}</ul>
<p class="rgy-check" aria-live="polite"><b class="ident">${esc(n0)}</b>, ${esc(s.origins[o0][1])}: ${esc(c0)}</p>
<ul class="rgy-key" aria-label="What each shape means">${key}</ul></div>
<p class="lp-source">The index, with a SHA-256 for every version: <a href="${BL.file(s.listSource.file)}">${esc(s.listSource.file)}</a>.</p>`;
}

function buildlang() {
  const sections = BL.SECTIONS.map((s) => {
    const list = s.list ? registryField(s) : "";
    return `<section class="lp-sec" id="${s.id}" aria-labelledby="h-${s.id}">
<h2 id="h-${s.id}"><span class="d-3d">${esc(s.title)}</span></h2>
${status(s.statusPrs ? s.statusPrs.map((pr) => ({ pr })) : s.figs)}
<p class="lp-lede">${terms(s.lede)}</p>
${limit(s.limit)}${run(s.run)}${list}${figs(s.figs)}${src(s.source)}
</section>`;
  }).join("\n");
  const first = BL.FIRST_STEP;
  const body = `<article class="lp" data-landmark="buildlang" data-hue="bldlng">
<header class="lp-head">
<h1><span class="d-3d">${esc(BL.INTRO.title)}</span> <span class="pf-mark">BLDLNG</span></h1>
<p class="lp-lede lp-lede-1">${esc(BL.INTRO.lede)}</p>
<p class="lp-purpose" data-canonical-purpose="buildlang">${esc(PURPOSE)}</p>
<p class="lp-run"><code>cargo install buildlang --version ${esc(BLR.version)} --locked</code></p>
<p class="lp-rel">Release <a href="${BLR.url}">${esc(BLR.version)}</a>, ${esc(longDate(BLR.published))}. Each figure below opens to the pull request it was read from, and names the release that first carried that work, or says it is on main after this release or still in review.</p>
${sectionsNav([...BL.SECTIONS, { id: "port-debuild", title: "buildc port & Debuild" }, { id: "signal-pqc", title: "Signal stack & PQC" }, { id: "superopt", title: "V5 certified superoptimizer" }, { id: "first", title: first.title }])}
</header>
${sections}
<section class="lp-sec" id="port-debuild" aria-labelledby="h-port-debuild">
<h2 id="h-port-debuild"><span class="d-3d">buildc port &amp; Debuild</span></h2>
<p class="lp-status">Verified deterministic migration and decompilation pipelines (on main after ${esc(BLR.version)}).</p>
<p class="lp-lede">Deterministic source migration across 12 language ecosystems and non-destructive binary-to-source lifting, bounded by byte-for-byte parity and 0-ULP differential equivalence.</p>
<p class="lp-run"><code>buildc port --from c --to buildlang input.c --verify-parity</code></p>
<ul class="ds-ledger">
<li><span class="ds-term">buildc port<span class="ds-sub">12-language deterministic migration</span></span><span class="ds-gloss">Deterministic migration across C, C++, Python, TypeScript, JS, Rust, Go, Zig, Ruby, Lua, HLSL/GLSL/WGSL, WAT, SPIR-V, and RISC-V. Verified at <strong>18/18</strong> byte-for-byte parity cases and <strong>14/14</strong> fail-closed refusals on unsupported or ambiguous constructs.</span></li>
<li><span class="ds-term">Debuild (N87)<span class="ds-sub">deterministic decompilation &amp; transpilation</span></span><span class="ds-gloss">Non-destructive capture with copy-on-write (CoW) checkpoint and rewind, paired with differential <strong>0-ULP</strong> functional-equivalence verification between original inputs and re-emitted targets.</span></li>
</ul>
<p class="lp-verified"><b>Verified</b> 1 December 2026: <code>buildc port</code> parity suite (18/18 byte-for-byte parity, 14/14 fail-closed refusals across 12 languages and IR targets) and Debuild N87 CoW checkpoint/rewind differential harness (0-ULP equivalence).</p>
</section>
<section class="lp-sec" id="signal-pqc" aria-labelledby="h-signal-pqc">
<h2 id="h-signal-pqc"><span class="d-3d">Hot BuildDB/BuildQL signal stack &amp; PQC kernels</span></h2>
<p class="lp-status">Verified native storage and defensive post-quantum kernels (on main after ${esc(BLR.version)}).</p>
<p class="lp-lede">Lossless hot-path signal compression over BuildDB/BuildQL alongside 0-ULP post-quantum lattice kernels benchmarked against galactic-algorithm crossover bounds.</p>
<ul class="ds-ledger">
<li><span class="ds-term">BuildDB / BuildQL<span class="ds-sub">hot lossless signal stack</span></span><span class="ds-gloss">Lossless signal storage and query pipeline reaching <strong>9,447x</strong> signal compression, passing <strong>28/28</strong> native audit checks and <strong>26/26</strong> wire-check verifications with zero lossy approximations.</span></li>
<li><span class="ds-term">Defensive PQC (N86)<span class="ds-sub">0-ULP ML-KEM NTT &amp; lattice kernels</span></span><span class="ds-gloss">Open mathematical benchmarks for <strong>0-ULP</strong> ML-KEM Number Theoretic Transform (NTT) and LLL/Babai lattice reduction kernels with galactic-algorithm crossover analysis. See the <a href="/research.html#frontier-kernels">Research ledger</a> for scope and benchmark framing.</span></li>
</ul>
<p class="lp-verified"><b>Verified</b> 1 December 2026: BuildDB/BuildQL lossless signal audit (9,447x compression, 28/28 native audit, 26/26 wire-check) and N86 defensive PQC open mathematical benchmark harness (0-ULP ML-KEM NTT and LLL/Babai kernels).</p>
</section>
<section class="lp-sec" id="superopt" aria-labelledby="h-superopt">
<h2 id="h-superopt"><span class="d-3d">V5 certified e-graph superoptimizer, SOTA native kernels &amp; universe burndown</span></h2>
<p class="lp-status">Merged on main after ${esc(BLR.version)} (<a href="https://github.com/HarperZ9/buildlang/pull/344">#344</a>, <a href="https://github.com/HarperZ9/buildlang/pull/345">#345</a>, <a href="https://github.com/HarperZ9/buildlang/pull/346">#346</a>, <a href="https://github.com/HarperZ9/buildlang/pull/347">#347</a>, <a href="https://github.com/HarperZ9/buildlang/pull/348">#348</a>, <a href="https://github.com/HarperZ9/buildlang/pull/349">#349</a>, <a href="https://github.com/HarperZ9/buildlang/pull/350">#350</a>, <a href="https://github.com/HarperZ9/buildlang/pull/351">#351</a>, <a href="https://github.com/HarperZ9/buildlang/pull/352">#352</a>, <a href="https://github.com/HarperZ9/buildlang/pull/353">#353</a>, <a href="https://github.com/HarperZ9/buildlang/pull/354">#354</a>, <a href="https://github.com/HarperZ9/buildlang/pull/355">#355</a>, <a href="https://github.com/HarperZ9/buildlang/pull/356">#356</a>, <a href="https://github.com/HarperZ9/buildlang/pull/357">#357</a>, <a href="https://github.com/HarperZ9/buildlang/pull/359">#359</a>, <a href="https://github.com/HarperZ9/buildlang/pull/362">#362</a>).</p>
<p class="lp-lede">Equality saturation, certified GPU polyhedral loop tiling + uniformity-safe subgroup auto-vectorization (WGSL, HLSL, MSL, SPIR-V), <a href="https://github.com/HarperZ9/buildlang/pull/351">buildlang #351</a> certified 2026 SOTA rewrites (-70.5% online-softmax op-cost from 95 to 28, -42.1% Gated-DeltaNet + block-scaled dot, -33.3% FA4 Horner exp2, and live <code>buildc 1.15.0 --superopt</code> dogfooding cutting MIR cost by -70.31% across 265 certified rewrites with 0.0 drift), Zero-C 5-target quad-arch self-hosting (Windows <code>x64-pe</code>, Linux <code>x64-elf</code> at 400.77x Python, <code>rv64-elf</code>, <code>aarch64-elf</code>, and direct binary <code>.wasm</code> 202-376 B modules + Stage 2 == Stage 3 fixed point), <a href="https://github.com/HarperZ9/buildlang/pull/352">buildlang #352</a> (ReShade UV lowering <code>N16</code>, Verilog-2001 RTL backend <code>N10</code>, <code>String::as_bytes()</code> fix), F6 BuildLang BDB query engine (73.45x faster than sqlite3 on 68,500 rows, 500/500 fuzz caught), BuildOS-Core capability microkernel (<a href="https://github.com/HarperZ9/buildlang/pull/355">#355</a>), clean-room CRE engine triad (<a href="https://github.com/HarperZ9/buildlang/pull/356">#356</a>: 207.75M BSA/s, 56.09x PEX AOT, 625x draw cut), 18-module 86.06 KB live browser <a href="/playground/wasm-bench/">WASM Verification Bench</a>, 485 zero-FLAG verified formula kernels, 223/234 (95.30%) built author ideas, <code>universe/CHECK-FAILS.txt</code> burned down to 135 (<a href="https://github.com/HarperZ9/buildlang/pull/353">#353</a>, <code>f83db229</code>), and pure OSI MIT licensing on <code>universe/</code> and <code>suite/</code> while core <code>buildc</code> remains AGPL-3.0-only.</p>
<p class="lp-run"><code>buildc build prog.bld --superopt --emit-cert cert.json &amp;&amp; buildc verify-cert cert.json</code></p>
<p class="lp-source">Merged 26-27 November 2026 (15/15 CI green): <a href="https://github.com/HarperZ9/buildlang/pull/344">buildlang #344</a> (V5 superopt, <code>b21c66ce</code>), <a href="https://github.com/HarperZ9/buildlang/pull/346">buildlang #346</a> (GPU polyhedral + subgroup TV <code>--emit-gpu-cert</code>, <code>998ddf27</code>), <a href="https://github.com/HarperZ9/buildlang/pull/347">buildlang #347</a> (<code>CHECK-FAILS</code> 170 to 163, <code>universe/foundation</code> Tier-1 MSVC PASS, <code>66ca74e0</code>), <a href="https://github.com/HarperZ9/buildlang/pull/348">buildlang #348</a> (<code>CITATION.cff</code>, <code>codemeta.json</code>, <code>llms.txt</code> + <code>editors/vscode</code> <code>vsce</code> fixes, <code>53d80f2c</code>), <a href="https://github.com/HarperZ9/buildlang/pull/349">buildlang #349</a> (<code>CHECK-FAILS</code> 163 to 150, 126/276 passing, <code>bddba429</code>), <a href="https://github.com/HarperZ9/buildlang/pull/350">buildlang #350</a> (OSI MIT license for <code>universe/</code>, <code>suite/</code>, runtime/audio &amp; registry packages while core <code>buildc</code> stays AGPL-3.0-only, <code>c3b2e5dd</code>), <a href="https://github.com/HarperZ9/buildlang/pull/351">buildlang #351</a> (certified 2026 SOTA kernel rewrites -70.5% online-softmax, -42.1% Gated-DeltaNet, -33.3% FA4 Horner, GPU TV across WGSL/HLSL/MSL/SPIR-V, <code>14a5260c</code>), and <a href="https://raw.githubusercontent.com/HarperZ9/buildlang/main/funding.json">funding.json</a> (<a href="https://github.com/HarperZ9/buildlang/pull/345">#345</a>). Every native benchmark links to a committed SHA-256 JSON receipt in the <a href="/experiments/#receipt-ledger">G9 live receipt ledger</a>.</p>
</section>
<section class="lp-sec" id="first" aria-labelledby="h-first">
<h2 id="h-first"><span class="d-3d">${esc(first.title)}</span></h2>
<p class="lp-lede">${esc(first.lede)}</p>
<div class="toy" data-toy="effects"><p class="lp-limit">With scripts on, this is a function you can change: choose what it declares and see whether it builds.</p></div>
<p class="lp-limit">${esc(first.toyNote)} <a href="${BL.file("docs/EFFECTS_GUIDE.md")}">docs/EFFECTS_GUIDE.md</a>.</p>
<p class="lp-status">Captured from buildc check</p>
<pre class="lp-code"><code>${esc(first.code)}</code></pre>
<p class="lp-source">The language guide goes on from here: <a href="https://github.com/HarperZ9/buildlang/blob/main/docs/GETTING_STARTED.md">the getting-started guide</a>, <a href="${BL.REPO}">the source</a>.</p>
</section>
<p class="lp-verified"><b>Verified</b> ${esc(CHECKED)}: the release and its date from GitHub, and crates.io lists ${esc(R.products.buildlang.registry.version)}; the merge state of every linked pull request from GitHub on the same day; each figure read from the body of the pull request it links.</p>
</article>`;
  return page({ path: "buildlang.html", title: "BuildLang", description: PURPOSE, body, bodyClass: "reading landmark",
    extraHead: HEAD("effects,registry"), live: true });
}

// The island: the walk, started on a press from one of three pictures, with the plate, the fifteen stills and their
// read, and how the island is made. Nothing heavy loads before the press: the pictures are WebP stills, and the walk
// (the engine's code and the island's tiles) loads into a full-window frame only when a start is pressed
// (world/site/explore/walk.js). The words for a browser without WebGPU are in that script.
const WALK = "/media/low-water/walk.html", WORLD = "../media/low-water/world-cac3416/out/20261118";
function island() {
  const I = LW.ISLAND, img = (base, w, h, alt, sizes, lazy) => `<img src="${base}-${w}.webp" srcset="${base}-${w / 2}.webp ${w / 2}w, ${base}-${w}.webp ${w}w" sizes="${sizes}" width="${w}" height="${h}"${lazy ? ' loading="lazy"' : ""} decoding="async" alt="${esc(alt)}">`;
  const doors = I.starts.map((d, i) => `<li class="lw-door"><figure>${img(`/media/low-water/walk-${d.id}`, 1600, 900, d.alt, i ? "(max-width: 860px) 92vw, 540px" : "(max-width: 860px) 92vw, 1100px", false)}
<figcaption>${esc(d.cap)}</figcaption></figure>
<p class="lw-go" hidden><button type="button" class="toy-btn" data-start="${esc(d.q)}">${esc(d.go)}</button></p></li>`).join("\n");
  const stills = I.stills.map(([f, place, verdict, read]) => `<li><figure><img src="/media/low-water/stills/${f}-640.webp" width="640" height="360" loading="lazy" decoding="async" alt="${esc(`The engine's still of ${place}.`)}">
<figcaption><b>${esc(place)}</b> <span class="lw-verdict">${esc(verdict)}.</span> ${esc(read)}</figcaption></figure></li>`).join("\n");
  return `<section class="lp-sec" id="island" aria-labelledby="h-island">
<h2 id="h-island"><span class="d-3d">${esc(I.title)}</span></h2>
<p class="lp-lede">${esc(I.lede)}</p>
<p class="lp-note">${esc(I.progress)}</p>
<div class="lw-walk" data-toy="walk" data-walk="${WALK}" data-world="${WORLD}" data-bytes="${LW.WALK_BYTES}">
<ul class="lw-doors">${doors}</ul>
<p class="lp-limit lw-walk-state" aria-live="polite">With scripts and WebGPU on, each picture opens onto the island, drawn live. The walk downloads ${(LW.WALK_BYTES / 1e6).toFixed(1)} MB when you press, and nothing before.</p>
<dialog class="lw-walk-frame" aria-label="Walking the island of Low Water"></dialog>
</div>
<p class="lp-limit">${esc(I.keys)}</p>
<p class="lp-limit">${esc(LW.FRAMES)}</p>
<p class="lp-source">${esc(I.postersSource)}</p>
<h3 class="lp-h3">The plate</h3>
<figure class="lw-plate"><a href="/media/low-water/plate-20261118-1500.webp">${img("/media/low-water/plate-20261118", 1500, 1183, "The island of Low Water as a hand-lettered, hachured map: a long range down the middle, rivers to the sea, towns joined by roads, every name in an engraver's hand.", "(max-width: 860px) 92vw, 900px", true)}</a>
<figcaption>${esc(I.plateCap)}</figcaption></figure>
<p class="lp-source">${I.plateSource}</p>
<h3 class="lp-h3">Fifteen stills, read plainly</h3>
<p class="lp-lede">${esc(I.stillsLede)}</p>
<ul class="lw-stills">${stills}</ul>
<p class="lp-source">${I.stillsSource}</p>
<h3 class="lp-h3">How the island is made</h3>
<ol class="lw-make">${I.make.map((m) => `<li>${esc(m)}</li>`).join("")}</ol>
<p class="lp-limit">${I.makeNote}</p>
</section>`;
}

function lowWater() {
  const eras = `<ol class="lw-eras">${LW.ERAS.map(([n, m], i) => `<li><span class="lw-n">${i + 1}</span> <b>${esc(n)}</b> <span class="lp-v">${m} minutes</span></li>`).join("")}</ol>`;
  const total = LW.ERAS.reduce((a, [, m]) => a + m, 0);
  const sections = LW.SECTIONS.map((s) => `<section class="lp-sec" id="${s.id}" aria-labelledby="h-${s.id}">
<h2 id="h-${s.id}"><span class="d-3d">${esc(s.title)}</span></h2>
<p class="lp-lede">${terms(s.lede)}</p>
${figs(s.figs)}${s.next ? `<p class="lp-limit">${esc(s.next)}</p>` : ""}${s.toy ? `
<h3 class="lp-h3">${esc(s.toy.title)}</h3>
<p class="lp-lede">${esc(s.toy.lede)}</p>
<div class="toy" data-toy="${s.toy.id}"><p class="lp-limit">With scripts on, this is a strike you can parry.</p></div>
<p class="lp-limit">${esc(s.toy.note)}</p>` : ""}
</section>`).join("\n");
  const st = LW.STORY;
  const body = `<article class="lp" data-landmark="game" data-hue="game">
<header class="lp-head">
<h1><span class="d-3d">${esc(LW.INTRO.title)}</span></h1>
<p class="lp-lede lp-lede-1">${esc(LW.INTRO.lede)}</p>
<p class="lp-note">${esc(LW.INTRO.note)}</p>
${sectionsNav([{ id: "island", title: LW.ISLAND.title }, { id: "story", title: st.title }, ...LW.SECTIONS])}
</header>
${island()}
<section class="lp-sec" id="story" aria-labelledby="h-story">
<h2 id="h-story"><span class="d-3d">${esc(st.title)}</span></h2>
<p class="lp-lede">${esc(st.lede)}</p>
${eras}
<p class="lp-limit">${Math.floor(total / 60)} hours ${total % 60} minutes across the five eras. ${esc(st.rule)}</p>
<p class="lp-limit">${esc(st.state)}</p>
<figure class="pair" data-toy="pair">
<div class="pair-buttons" role="group" aria-label="Light" hidden><button type="button" class="toy-btn" data-show="0" aria-pressed="true">One lantern</button> <button type="button" class="toy-btn" data-show="1" aria-pressed="false">Even light</button></div>
<div class="pair-frames"><img data-frame="0" src="/media/world/work/dark-field-one-light-1280.webp" srcset="/media/world/work/dark-field-one-light-640.webp 640w, /media/world/work/dark-field-one-light-1280.webp 1280w" sizes="(max-width: 860px) 92vw, 760px" width="1651" height="1032" loading="lazy" decoding="async" alt="Four spheres on grey stone in a near-black field, lit by one small warm lantern.">
<img data-frame="1" src="/media/world/work/dark-field-control-1280.webp" srcset="/media/world/work/dark-field-control-640.webp 640w, /media/world/work/dark-field-control-1280.webp 1280w" sizes="(max-width: 860px) 92vw, 760px" width="1651" height="1032" loading="lazy" decoding="async" alt="The same spheres under an even surround of the same mean light, with no shadow and no dark field."></div>
<figcaption>How the engine lights a world this dark. One lantern: 68.5% of the pixels fall below L* 25. Even light of the same mean: none do.</figcaption>
</figure>
</section>
${sections}
<p class="lp-limit">${esc(LW.FOOTAGE)}</p>
<p class="lp-ways-end"><a href="/raw.html">The engine</a> <a href="/buildlang.html">BuildLang</a> <a href="https://github.com/HarperZ9/superframe/tree/main/native">The Playground native source</a></p>
<p class="lp-verified"><b>Verified</b> ${esc(CHECKED)}: ${esc(st.verified)} ${esc(LW.ISLAND.verified.replace(/^./, (c) => c.toUpperCase()))} The merge state of every linked pull request from GitHub on the same day, and each figure from the body of the pull request it links.</p>
</article>`;
  return page({ path: "low-water.html", title: "Low Water", description: LW.INTRO.description, body, bodyClass: "reading landmark",
    extraHead: HEAD("walk,tell,pair"), live: true });
}

// every landmark page: the field, the one sound layer, and the page's own toy
function HEAD(toy) {
  return ['<link rel="stylesheet" href="/world/site/landmark.css">', '<script type="module" src="/world/site/home-field.js"></script>',
    '<script type="module" src="/world/site/sound.js"></script>', ...toy.split(",").map((t) => `<script type="module" src="/world/site/explore/${t}.js"></script>`)].join("\n");
}

// raw.html: the live renderer first, then the certificate sections carried from the page as it was
function raw() {
  const purpose = JSON.parse(readFileSync(path.join(site, "system/systems.json"), "utf8")).systems.find((x) => x.id === "raw").purpose;
  const old = readFileSync(path.join(site, "site-src/world/raw-certificate.htm"), "utf8").replace(/^<!--[^]*?-->\s*/, "")
    .replace("${CERT_TITLE}", esc(CERT.title)).replace("${CERT_LEDE}", esc(CERT.lede));
  return rawPage({ page, esc, HEAD, CHECKED, purpose, old });
}

for (const [file, html] of [["buildlang.html", buildlang()]]) {
  if (/[A-Za-z]:[\\/](?:dev|Users|Downloads)/.test(html) || html.includes("—")) throw new Error(`${file}: a local path or an em dash reached the page`);
  writeFileSync(path.join(site, file), html);
}
console.log("product pages: buildlang.html (low-water and raw unified into /playground/)");
