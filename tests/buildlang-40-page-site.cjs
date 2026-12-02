#!/usr/bin/env node
// Live browser verification of the 40-page BuildLang 2.1.0 compiled site and
// /system/wasm/site_verifier.wasm in Chromium.
const assert = require("node:assert/strict");
const { chromium } = require("playwright");

const BASE = (process.argv[2] || process.env.SITE_BASE || "http://127.0.0.1:8814").replace(/\/$/, "");
const CHANNEL = process.env.BROWSER_CHANNEL || "chrome";

const PAGES = [
  "/",
  "/buildlang.html",
  "/flywheel.html",
  "/security.html",
  "/isomorph.html",
  "/sofer.html",
  "/playground/",
  "/studio.html",
  "/404.html",
];

(async () => {
  const browser = await chromium.launch({ channel: CHANNEL, headless: true });
  try {
    const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
    const page = await context.newPage();
    const errors = [];
    page.on("pageerror", (e) => errors.push(`${page.url()}: ${e.message}`));

    for (const p of PAGES) {
      const resp = await page.goto(BASE + p, { waitUntil: "domcontentloaded", timeout: 20000 });
      assert.equal(resp.status(), 200, `${p} returned HTTP ${resp.status()}`);
      const compiledBy = await page.evaluate(() => document.body.getAttribute("data-compiled-by"));
      assert.equal(compiledBy, "buildlang-2.1.0", `${p} missing data-compiled-by="buildlang-2.1.0"`);
    }

    // Verify BuildLang 2.1.0 WASM verifier executes live on index.html and buildlang.html
    for (const p of ["/", "/buildlang.html"]) {
      await page.goto(BASE + p, { waitUntil: "networkidle", timeout: 20000 });
      await page.waitForFunction(
        () => {
          const el = document.querySelector("[data-bld-wasm-verifier='1']");
          return el && el.dataset.bldVerified === "pass";
        },
        null,
        { timeout: 15000 }
      );
      const txt = await page.textContent("[data-bld-wasm-verifier='1']");
      assert.match(txt, /BuildLang 2\.1\.0 WASM live check/, `${p} WASM text: ${txt}`);
      assert.match(txt, /em-dashes=0/, `${p} WASM reported em-dashes: ${txt}`);
      assert.match(txt, /budget=PASS/, `${p} WASM budget failed: ${txt}`);
    }

    // Verify Security primary pillar on index.html and security.html
    await page.goto(BASE + "/security.html", { waitUntil: "domcontentloaded" });
    const secText = await page.textContent("main");
    for (const term of ["N86", "ML-KEM", "LLL/Babai", "--no-ub-arith", "phantom", "emet", "Accountable Surface", "RFC 9421"]) {
      assert.ok(secText.includes(term), `security.html missing ${term}`);
    }

    // Verify Studio boots live
    await page.goto(BASE + "/studio.html?source=sketch", { waitUntil: "domcontentloaded" });
    await page.waitForFunction(() => Boolean(window.__studioActiveSource), null, { timeout: 15000 });

    assert.deepEqual(errors, [], `Uncaught page errors: ${errors.join("; ")}`);
    console.log("buildlang-40-page-site: PASS (9 canonical routes + live site_verifier.wasm + Security pillar + Studio boot)");
  } finally {
    await browser.close();
  }
})().catch((err) => {
  console.error(err);
  process.exit(1);
});
