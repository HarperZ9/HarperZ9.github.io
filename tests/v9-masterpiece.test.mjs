import test from "node:test";
import assert from "node:assert/strict";
import fs from "node:fs";
import path from "node:path";
import { performance } from "node:perf_hooks";

const ROOT = path.resolve(import.meta.dirname, "..");
const DEC = new TextDecoder();
const ENC = new TextEncoder();

async function loadWasm(relPath) {
  const bytes = fs.readFileSync(path.join(ROOT, relPath));
  const out = [];
  let ex;
  const env = {
    print_i64: (v) => out.push(String(v)),
    print_u64: (v) => out.push(String(v)),
    print_f64: (v) => out.push(String(v)),
    print_bool: (v) => out.push(String(Boolean(v))),
    print_str: (p, l) => out.push(DEC.decode(new Uint8Array(ex.memory.buffer, p, l))),
  };
  const { instance } = await WebAssembly.instantiate(bytes, { env });
  ex = instance.exports;
  const rdU8 = (h) => {
    const v = new DataView(ex.memory.buffer);
    const p = v.getUint32(h, true), l = v.getUint32(h + 4, true);
    return new Uint8Array(ex.memory.buffer.slice(p, p + l));
  };
  const rdF64 = (h) => {
    const v = new DataView(ex.memory.buffer);
    const p = v.getUint32(h, true), l = v.getUint32(h + 4, true);
    return Array.from(new Float64Array(ex.memory.buffer.slice(p, p + l * 8)));
  };
  const rdStr = (h) => DEC.decode(rdU8(h));
  const mkStr = (s) => {
    const b = ENC.encode(s), p = ex.__alloc(b.length);
    new Uint8Array(ex.memory.buffer).set(b, p);
    return ex.__str_new(p, b.length);
  };
  return { ex, out, rdU8, rdF64, rdStr, mkStr };
}

test("v9_atmosphere_app.wasm: closed-form Kubelka-Munk emerald mix, Cauchy dispersion, and 5 WebGL2 modes", async () => {
  const { ex, out, rdStr } = await loadWasm("system/wasm/v9_atmosphere_app.wasm");
  const r = ex.km_mix_ch(0.05, 0.91, 0.5);
  const g = ex.km_mix_ch(0.21, 0.73, 0.5);
  const b = ex.km_mix_ch(0.56, 0.15, 0.5);
  assert.ok(g > r && g > b, `Expected emerald green from KM blue+yellow, got (${r},${g},${b})`);
  assert.ok(ex.cauchy_water_ior(420) > ex.cauchy_water_ior(660));
  assert.ok(ex.cauchy_glass_ior(420) > ex.cauchy_glass_ior(660));

  const st = ex.init();
  ex.on_resize(st, 0, 1280, 580);
  ex.on_ready(st);
  for (let m = 0; m <= 4; m++) {
    ex.set_mode_idx(st, m);
    assert.equal(ex.get_mode(st), m);
  }
  const shaders = ["vs_quad", "fs_trail", "fs_paint", "fs_light", "fs_sandstone", "fs_caustics"];
  for (const name of shaders) {
    const src = rdStr(ex[name]());
    assert.ok(src.includes("#version 300 es"), `${name} missing GLSL ES 3.00 header`);
  }
  const log = out.join("");
  assert.ok(log.includes("BLD:GL_INIT|0|[data-v9-atmo-canvas]"));
  assert.ok(log.includes("BLD:API|__v9Atmosphere|0"));
});

test("v9_buildstudio_app.wasm: watertight manifolds WT=OK NM=0, perceptual spring, and GLB/SVG/BLD exports", async () => {
  const { ex, rdU8, rdF64, rdStr, mkStr } = await loadWasm("system/wasm/v9_buildstudio_app.wasm");
  const st = ex.init();
  ex.on_ready(st);

  const cases = [
    ["preset0_flange", 0, null, -6],
    ["preset1_enclosure", 1, null, -2],
    ["preset2_vessel", 2, null, 0],
    ["preset3_pavilion", 3, null, 0],
    ["box_shell_4hole", -1, "box(4.0, 2.4, 0.9) | bevel(vertical, 0.25, 3) | shell(0.16) | cut(cyl(0.22, 1.2), at=[[-1.1,-0.5],[1.1,-0.5],[1.1,0.5],[-1.1,0.5]])", -6],
    ["plain_box", -1, "box(2.0, 2.0, 2.0)", 2],
    ["plain_cyl", -1, "cyl(1.0, 2.0)", 2],
    ["plain_sphere", -1, "sphere(1.0)", 2],
  ];
  for (const [label, pid, expr, wantEuler] of cases) {
    const t0 = performance.now();
    if (pid >= 0) ex.apply_preset(st, pid);
    else ex.on_text(st, 1, mkStr(expr));
    const dtMs = performance.now() - t0;
    const m = rdF64(ex.get_metrics(st));
    assert.equal(m[7], 1, `${label} must be watertight (WT=1)`);
    assert.equal(m[5], 0, `${label} must have 0 boundary edges`);
    assert.equal(m[6], 0, `${label} must have 0 non-manifold edges`);
    assert.equal(m[3], wantEuler, `${label} Euler V-E+F expected ${wantEuler}, got ${m[3]}`);
    assert.ok(m[8] > 0.5, `${label} volume must be positive`);
    assert.ok(dtMs < 25, `${label} mesh + verify exceeded budget (${dtMs.toFixed(2)}ms)`);
  }

  // Perceptual spring (duration=620ms, bounce=0.35)
  const k = ex.spring_stiffness(620);
  const d = ex.spring_damping(620, 0.35);
  assert.ok(Math.abs(k - Math.pow((2 * Math.PI) / 0.62, 2)) < 0.05);
  assert.ok(Math.abs(d - ((1 - 0.35) * 4 * Math.PI) / 0.62) < 0.05);
  assert.equal(ex.spring_eval(0, k, d), 0);
  assert.ok(Math.abs(ex.spring_eval(1.8, k, d) - 1.0) < 0.01);

  // 1-click GLB, SVG, and BLD exports
  ex.apply_preset(st, 0);
  const glb = rdU8(ex.export_glb_bytes(st));
  const gv = new DataView(glb.buffer, glb.byteOffset, glb.byteLength);
  assert.equal(gv.getUint32(0, true), 0x46546c67, "GLB magic header");
  assert.equal(gv.getUint32(4, true), 2, "GLB version 2");
  assert.equal(gv.getUint32(8, true), glb.length, "GLB total byte length");
  const jlen = gv.getUint32(12, true);
  const parsed = JSON.parse(DEC.decode(glb.slice(20, 20 + jlen)));
  assert.equal(parsed.asset.version, "2.0");
  assert.equal(parsed.accessors.length, 3);

  const svg = rdStr(ex.export_svg_str(st));
  assert.ok(svg.includes("<svg") && svg.includes("</svg>"));
  const bld = rdStr(ex.export_bld_str(st));
  assert.ok(bld.includes("BuildLang 2.1.0") && bld.includes("fn main()"));
});

test("Dual-target BuildLang GLSL IR & native 1920x640 ecosystem-showcase.png", () => {
  const glsl = fs.readFileSync(path.join(ROOT, "system/bld/v9_shader_ir.glsl"), "utf8");
  assert.ok(glsl.includes("#version 450") && glsl.includes("km_mix_channel_f32") && glsl.includes("cauchy_water_ior_f32"));

  const png = fs.readFileSync(path.join(ROOT, "docs/media/ecosystem-showcase.png"));
  assert.deepEqual(Array.from(png.slice(0, 8)), [137, 80, 78, 71, 13, 10, 26, 10]);
  const dv = new DataView(png.buffer, png.byteOffset, png.byteLength);
  assert.equal(dv.getUint32(16, false), 1920, "PNG width must be 1920");
  assert.equal(dv.getUint32(20, false), 640, "PNG height must be 640");
});

test("v9 typography hygiene, zero local paths, zero stale versions, and file/function size gates", () => {
  const pages = ["index.html", "playground/index.html", "models.html", "README.md"];
  for (const rel of pages) {
    const txt = fs.readFileSync(path.join(ROOT, rel), "utf8");
    assert.ok(!txt.includes("\u2014"), `${rel} must not contain em-dash`);
    assert.ok(!txt.includes("\u2013"), `${rel} must not contain en-dash`);
    assert.ok(!/[A-Z]:\\|H:\/rd-lab-vault|D:\/site-v9/.test(txt), `${rel} must not leak local paths`);
  }
  const readme = fs.readFileSync(path.join(ROOT, "README.md"), "utf8");
  assert.ok(!readme.includes("1.15.0"), "README must not contain stale BuildLang 1.15.0");
  assert.ok(!readme.includes("cmmns` 3.11.0"), "README must not contain stale CMMNS 3.11.0");
  assert.ok(readme.includes("BuildLang v2.1.0") && readme.includes("docs/media/ecosystem-showcase.png"));

  const volvelle = fs.readFileSync(path.join(ROOT, "world/site/apianus-volvelle.js"), "utf8");
  assert.ok(!volvelle.includes("D Dorian \u00b7 120Hz"), "apianus-volvelle must not have middle-dot strip");

  const rtLines = fs.readFileSync(path.join(ROOT, "system/wasm/bld-web-runtime.js"), "utf8").split(/\r?\n/);
  assert.ok(rtLines.length <= 300, `bld-web-runtime.js LOC (${rtLines.length}) exceeds 300`);
  const cssLines = fs.readFileSync(path.join(ROOT, "world/site/v9-masterpiece.css"), "utf8").split(/\r?\n/);
  assert.ok(cssLines.length <= 300, `v9-masterpiece.css LOC (${cssLines.length}) exceeds 300`);
});
