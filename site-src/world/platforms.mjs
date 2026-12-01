// platforms.mjs: the front door's landmarks and the work under each, built into index.html by
// scripts/build-world-home.mjs, and the menu every generated page carries (scripts/studies-shell.mjs).
//
// Landmarks keep their place (DESIGN-RULES.md, author 2026-11-09: "Yes"). Their order is the author's, 2026-11-09,
// verbatim: "BuildLang, Flywheel, Engine, Game, Site, Everything". The third word is shown as The Playground (author,
// 2026-11-11: "the playground is the rendering engine. It's the engine."); its id, anchors and hue key are unchanged. The same six lead the menu on every page, in that
// order, and the home sets them down in that order.
//
// Display marks (the author, 2026-10-29: "THE COMMONS (THECMMNS) | THE PLAYGROUND (THEPLYGRND) THE FLYWHEEL
// (THEFLYWHEEL)"; 2026-11-02: "ARTICULATE (ARTIQL8)" and "BLDLNG and RSRCH works.") are names on the page only; no
// repo, package or path changes with them.
//
// No version or date is written here by hand. Each row names its release source (site-src/world/release-sources.mjs);
// scripts/fetch-releases.mjs reads the releases into releases.json, and this module turns them into the version,
// the install line and the Verified line. tests/test_front_door_platforms.py checks the shape and the voice.
import { existsSync, readFileSync } from "node:fs";
import { REGISTRY_NAMES } from "./release-sources.mjs";

const RELEASES = new URL("./releases.json", import.meta.url);
const R = existsSync(RELEASES) ? JSON.parse(readFileSync(RELEASES, "utf8")) : { checkedAt: null, products: {} };
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
export const longDate = (iso) => { const [y, m, d] = iso.split("-").map(Number); return `${d} ${MONTHS[m - 1]} ${y}`; };
export const CHECKED = R.checkedAt ? longDate(R.checkedAt.slice(0, 10)) : "not yet checked";

// What each pull request behind a row without a release adds, in the words of its own title and body.
const PR_SHOWS = {
  "HarperZ9/raw-native#239": "adds the fight timeline and its match against the game's JavaScript engine",
  "HarperZ9/raw-native#242": "adds hit volumes and the timing of telegraphed strikes",
  "HarperZ9/buildlang#135": "adds the game's rules module, written in BuildLang",
  "HarperZ9/buildlang#158": "records 40 of 40 combat traces matching the game's own corpus",
};

// The Verified line says only what the fetch saw: the GitHub release, the registry, a download, a merge.
function verifiedFor(id) {
  const p = R.products[id];
  if (!p) return null;
  const parts = [];
  if (p.github) {
    const g = p.github;
    let s = `version ${g.version} is the latest GitHub release of ${g.repo} (${longDate(g.published)})`;
    if (p.registry) {
      const reg = REGISTRY_NAMES[p.registry.kind];
      s += p.registry.version === g.version ? ` and the current ${reg} version of ${p.registry.name}` : `; ${reg} still lists ${p.registry.name} ${p.registry.version}`;
    }
    if (g.asset) s += g.asset.attached ? `, and ${g.asset.name} is attached to it` : `; ${g.asset.name} is not attached to it`;
    parts.push(s);
  }
  if (p.prs) {
    const merged = p.prs.filter((x) => x.merged), open = p.prs.filter((x) => !x.merged);
    const name = (x) => `${x.repo.split("/")[1]} #${x.number}`;
    // A pull request number alone tells a reader nothing; PR_SHOWS says what each one adds, from its title and body.
    const shows = (x) => PR_SHOWS[`${x.repo}#${x.number}`];
    if (merged.length && merged.every(shows)) parts.push(`${merged.length} pull requests are merged on main: ${merged.map((x) => `${name(x)} ${shows(x)}`).join("; ")}`);
    else if (merged.length) parts.push(`${merged.map(name).join("; ")} ${merged.length === 1 ? "is" : "are"} merged on main`);
    if (open.length) parts.push(`${open.map(name).join("; ")} ${open.length === 1 ? "is" : "are"} still open`);
  }
  return parts.join(". ") + ".";
}
const versionOf = (id) => R.products[id]?.github?.version || null;
const fill = (s, id) => (s ? s.replace("{v}", versionOf(id) || "") : s);

// Each piece of work: what it does for the visitor, where to see it, how to run it now, and its source.
const ROWS = {
  buildlang: { hue: "bldlng", product: "BuildLang",
    try: "#w-buildlang", what: "A compiled language where a function's type lists what it may touch. The compiler proves the laws you write beside the code, ships 8 verified 2026 SOTA native kernels (FA4 2.05x, H_64 NVFP4 +19.66 dB, 0.140 ms 1M PLATO/NSA, 608 B Titans/KDA), burns universe CHECK-FAILS down to 150, and builds native programs through C (AGPL-3.0-only core; MIT universe and suite).",
    see: ["/buildlang.html", "The registry, laws and the C path"], more: ["https://github.com/HarperZ9/buildlang/blob/main/docs/GETTING_STARTED.md", "The language guide"],
    run: "curl -fsSL https://github.com/HarperZ9/buildlang/releases/download/v{v}/install.sh | sh", note: "Windows PowerShell: irm https://github.com/HarperZ9/buildlang/releases/download/v{v}/install.ps1 | iex", repo: "https://github.com/HarperZ9/buildlang" },
  flywheel: { hue: "theflywheel", product: "Flywheel",
    try: "#w-flywheel", what: "An OSI MIT-licensed AI workstation and coding harness that you host yourself. It runs any model, hosted or local, behind one interface, with a desktop assistant, a coding agent, Data Forge proof-carrying distillation (1,792.8 rows/s, RFC 6962 Merkle Dataset Cards), and local model forge (JFC3P-14B-Oracle v5 66/84 Arm C = 78.57%, JFC3P-Titan-1M v2). What sets it apart: every step is kept as a [[receipt]]: a record of each step's inputs, output and hashes that anyone can recheck offline, not a log of what the model claimed.",
    see: ["/flywheel.html#demo-flywheel", "Watch a check, a tamper and a refusal"], more: ["/flywheel.html", "Flywheel"],
    run: "pip install flywheel-verify", then: "flywheel up", repo: "https://github.com/HarperZ9/flywheel" },
  "raw-native": { hue: "theplygrnd", product: "The native renderer",
    try: "#w-engine", what: "The OSI MIT-licensed part of The Playground that renders frames in C++ on Direct3D 12, Vulkan and WebGPU (9 of 9 bit-exact C++ to BuildLang renderer modules, superframe #161), released as raw-native. It draws each frame twice, on the CPU reference and on the GPU, and certifies whether they agree. Its light comes from [[radiance cascades]]: light gathered by rings of probes, each ring reaching farther at coarser detail, an approximation checked against a traced reference.",
    see: ["/playground/#native", "Render the frame, then check it"], more: ["/playground/#low-water", "The game made with it"],
    run: "Download raw-native-{v}-windows-x64.zip from the release", runIsProse: true, repo: "https://github.com/HarperZ9/superframe/tree/main/native" },
  superframe: { hue: "theplygrnd", product: "Superframe",
    try: "#w-engine", what: "The OSI MIT-licensed core of The Playground (relicensed via superframe #162). One seed, written in plain words, comes back as paint, living type, lines, carved material, sound and touch. It is [[deterministic]]: the same words and seed give the same bytes on every run, not just a similar picture.",
    see: ["/playground/#superframe", "One recipe in every medium"], more: ["/world/superframe/room/index.html", "The assistive room"],
    run: "git clone https://github.com/HarperZ9/superframe", then: "npm run make", note: "Node 24 or later", repo: "https://github.com/HarperZ9/superframe" },
  "low-water": { hue: "game", product: "Low Water",
    try: "#w-low-water", what: "A narrative game in five eras, made with The Playground as its full-scale demonstration.",
    see: ["/playground/#low-water", "Low Water"], more: ["/playground/#native", "The renderer under it"] },
  site: { product: "This site",
    what: "Ten places, each a medium with the laws it draws on.",
    see: ["#p-light", "The places"], more: ["/world/universe/proto/index.html", "The map"], repo: "https://github.com/HarperZ9/HarperZ9.github.io" },
  cmmns: { hue: "thecmmns", product: "CMMNS", name: "THE COMMONS", mark: "THECMMNS",
    try: "#w-commons", what: "A browser extension that shows where a reply comes from, how it argues, and whether a fact-checker has looked at the claim.",
    see: ["/cmmns.html#try", "Try it on your own words"], more: ["https://harperz9.github.io/cmmns/how-it-works.html", "How each sign is read"],
    run: "Download cmmns-chrome-{v}.zip, then Load unpacked", runIsProse: true, repo: "https://github.com/HarperZ9/cmmns" },
  articulate: { hue: "artiql8", product: "Articulate", name: "ARTICULATE", mark: "ARTIQL8",
    try: "#w-articulate", what: "Names each writing pattern in your prose with the line it is on, on your own computer.",
    see: ["/repo-explainers/articulate.html", "How it works, animated"], more: ["/articulate.html", "Articulate"],
    run: "pip install articulate-writing", then: "articulate check notes.md", repo: "https://github.com/HarperZ9/flywheel/tree/main/packages/articulate" },
  research: { hue: "rsrch", product: "Essays and papers", name: "RESEARCH", mark: "RSRCH",
    try: "#w-writing", what: "Essays, papers and the experiments behind them, each written down before it ran, nulls included.",
    see: ["/experiments/", "Every experiment, nulls included"], more: ["/research.html", "Papers and essays"] },
};

// The six landmarks. `href` is where the menu sends a reader, always the product's own page; `sub` is the second
// level the menu lists under the word; `rows` is the work the home sets under each.
export const LANDMARKS = [
  { id: "buildlang", hue: "bldlng", word: "BuildLang", mark: "BLDLNG", href: "/buildlang.html", tech: "glyphcell", def: "[[BuildLang]] means the language, its compiler buildc and its package registry; it is not a build system.", rows: ["buildlang"] },
  // the checking platforms sit together: Flywheel seals and rechecks, CMMNS reads public claims, Articulate checks
  // the words that leave; each keeps its own name and mark
  { id: "flywheel", hue: "theflywheel", word: "Flywheel", mark: "THEFLYWHEEL", href: "/flywheel.html", sub: [["/cmmns.html", "CMMNS"], ["/articulate.html", "Articulate"]], tech: "light", def: "[[Flywheel]] is an AI workstation and coding harness for any model, with runs you can recheck. CMMNS, which reads public replies, and Articulate, which checks prose, sit beside it. Each one shows its evidence and leaves the decision to you.", rows: ["flywheel", "cmmns", "articulate"] },
  { id: "engine", hue: "theplygrnd", word: "The Playground", mark: "THEPLAYGRND", href: "/playground/", sub: [["/playground/#estuary", "Estuary"], ["/playground/#native", "Native renderer"], ["/playground/#superframe", "Superframe"], ["/playground/#workbench", "All creative engines"], ["/playground/#low-water", "Low Water"]], tech: "nightlights", def: "[[The Playground]] is a rendering engine and unified creative field that turns one description into picture, weave, type, world and sound.", rows: ["raw-native", "superframe"] },
  { id: "game", hue: "game", word: "Game", href: "/playground/#low-water", tech: "chladni", def: "Low Water, the game made with The Playground.", rows: ["low-water"] },
  { id: "site", hue: "brass", word: "Site", href: "/#site", tech: "swarm", def: "This site, built with The Playground.", rows: ["site"] },
  { id: "everything", hue: "brass", word: "Everything", href: "/floor.html", tech: "rope", def: "Every piece of work, current and past, with its status.", rows: ["research"] },
];

// After the six, the rest of the hand's places, also in a fixed order.
export const MENU_AFTER = [
  ["/models.html", "rope", "Models"],
  ["/tools.html", "rope", "Tools & Repos"],
  ["/person.html", "rope", "About"],
  ["/architecture.html", "rope", "Architecture"],
  ["/world/universe/proto/index.html", "rope", "Map"],
  ["/publications.html", "swarm", "Writing"],
  ["/explainers.html", "sound", "Films"],
  ["/security.html", "rope", "Security"],
  ["/hire.html", "rope", "Work"],
  ["/cv.html", "rope", "CV"],
];
export const MENU = [...LANDMARKS.map((l) => [l.href, l.tech, l.word, l.sub || []]), ...MENU_AFTER];

// Every piece of work in landmark order, each with its generated version and Verified line.
export const PLATFORMS = LANDMARKS.flatMap((l) => l.rows.map((id) => {
  const r = ROWS[id], version = versionOf(id);
  return { id, landmark: l.id, ...r, version, releaseUrl: R.products[id]?.github?.url || null, run: fill(r.run, id), note: fill(r.note, id), verified: verifiedFor(id) };
}));
