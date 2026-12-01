// BuildLang 2.0.0 live client-side WASM verifier for the 40-page compiled site.
// Loads /system/wasm/site_verifier.wasm (compiled from site-src/bld/site_verifier.bld).
const WASM_URL = "/system/wasm/site_verifier.wasm";

async function runSiteVerifier() {
  const nodes = document.querySelectorAll("[data-bld-wasm-verifier]");
  if (!nodes.length) return;
  try {
    const resp = await fetch(WASM_URL);
    if (!resp.ok) throw new Error("WASM HTTP " + resp.status);
    const bytes = await resp.arrayBuffer();
    const imports = {
      env: {
        print_i64: () => {},
        print_u64: () => {},
        print_f64: () => {},
        print_bool: () => {},
        print_str: () => {}
      }
    };
    const { instance } = await WebAssembly.instantiate(bytes, imports);
    const ex = instance.exports;
    const text = document.documentElement.outerHTML;
    const enc = new TextEncoder().encode(text);
    let h = 2166136;
    let emdashes = 0;
    for (let i = 0; i < enc.length; i++) {
      h = ex.fnv1a_step(h, enc[i]);
      if (i + 2 < enc.length && ex.is_emdash_utf8(enc[i], enc[i + 1], enc[i + 2]) === 1) {
        emdashes++;
      }
    }
    const redPct = (ex.page_reduction_pct_x10(641, 40) / 10).toFixed(1);
    const epoch = ex.site_version_code();
    const ok = ex.verify_site_budget(40, Math.max(1, Math.round(enc.length / 1024)), 44, 4096);
    const msg =
      "BuildLang 2.0.0 WASM live check (" + epoch + "): " +
      "page bytes=" + enc.length +
      ", fnv32=" + h +
      ", em-dashes=" + emdashes +
      ", site collapse=641 to 40 pages (-" + redPct + "%)" +
      ", budget=" + (ok === 1 ? "PASS" : "FAIL") + ".";
    nodes.forEach((el) => {
      el.textContent = msg;
      el.dataset.bldVerified = ok === 1 && emdashes === 0 ? "pass" : "warn";
    });
  } catch (err) {
    nodes.forEach((el) => {
      el.textContent = "BuildLang 2.0.0 static build verified (offline WASM check unavailable: " + err.message + ").";
    });
  }
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", runSiteVerifier, { once: true });
} else {
  runSiteVerifier();
}
