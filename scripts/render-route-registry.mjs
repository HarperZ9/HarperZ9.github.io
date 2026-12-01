import { existsSync, readFileSync } from "node:fs";
import { readFile, writeFile as writeToDisk } from "node:fs/promises";
import { dirname, resolve } from "node:path";
import { fileURLToPath } from "node:url";

// node scripts/render-route-registry.mjs           write system/routes.js, home/src/site-routes.ts and site-index.html
// node scripts/render-route-registry.mjs --check   write nothing; exit 1 when a written file would change
// A check compares text with line endings set aside: home/src/site-routes.ts has no line-ending rule, so a Windows
// checkout holds it with CRLF.
const CHECK = process.argv.includes("--check");
async function writeFile(file, text, encoding) {
  if (!CHECK) return writeToDisk(file, text, encoding);
  const onDisk = existsSync(file) ? (await readFile(file, "utf8")).replace(/\r\n/g, "\n") : null;
  if (onDisk !== text.replace(/\r\n/g, "\n")) {
    console.error(`${file} differs from what scripts/render-route-registry.mjs writes; run node scripts/render-route-registry.mjs and commit the result`);
    process.exitCode = 1;
  }
}
const root = resolve(dirname(fileURLToPath(import.meta.url)), "..");
const outputPath = resolve(root, "system", "routes.js");
const homeOutputPath = resolve(root, "home", "src", "site-routes.ts");
const current = await readFile(outputPath, "utf8");
const systemRegistry = JSON.parse(await readFile(resolve(root, "system", "systems.json"), "utf8"));
// The Writing hub's sections and the generated publication index. A trimmed test tree
// may carry neither; the menu group and the home strip are then empty.
const readJsonIfPresent = async (...parts) => {
  const path = resolve(root, ...parts);
  return existsSync(path) ? JSON.parse(await readFile(path, "utf8")) : null;
};
const writingSections = (await readJsonIfPresent("publications", "data", "sections.json")) || { hub: "publications.html", sections: [] };
const publicationIndex = (await readJsonIfPresent("publications", "data", "index.json")) || {};
const ROUTE_CACHE_STAMP = "20260925-void-plates";
const encoded = current.match(/ROUTE_REGISTRY_JSON = ("(?:[^"\\]|\\.)*");/)?.[1];
if (!encoded) throw new Error("system/routes.js does not contain a readable route registry");

const registry = JSON.parse(JSON.parse(encoded));
for (const family of registry.families) {
  for (const route of family.routes) {
    delete route.searchText;
    delete route.maturity;
  }
}
const systems = registry.families.find((family) => family.label === "Systems");
const overview = systems?.routes.find((route) => route.href === "overview.html");
if (!overview) throw new Error("overview route is missing");
overview.label = "Systems";

const studio = registry.families.find((family) => family.label === "Studio");
const elder = studio?.routes.find((route) => route.href === "elder-enb.html");
const truth = studio?.routes.find((route) => route.href === "truth-enb.html");
if (!elder || !truth) throw new Error("ENB studio routes are missing");
const summaryOverrideHrefs = new Set();
elder.summary = "Active Skyrim SE/AE ENB shader-suite work; branch state and live-host acceptance remain separate from public release state.";
truth.summary = "Skyrim SE/AE ENBSeries 0.504 shader suite with procedural sky, clouds, aurora, exposure, tone mapping, and an optional camera bridge.";
summaryOverrideHrefs.add(elder.href);
summaryOverrideHrefs.add(truth.href);

const security = registry.families.find((family) => family.label === "Security");
if (!security) throw new Error("security route family is missing");
const privateRoutes = [
  ["Array", "array.html"],
  ["Seed", "seed.html"],
  ["Sofer", "sofer.html"],
  ["Isomorph", "isomorph.html"],
  ["Bounds", "bounds.html"],
  ["Kun", "kun.html"],
];
security.routes = security.routes.filter((route) => route.href !== "aeterna.html");
const insertion = security.routes.findIndex((route) => route.href === "catalog.html");
for (const [label, href] of [...privateRoutes].reverse()) {
  if (!security.routes.some((route) => route.href === href)) {
    security.routes.splice(insertion >= 0 ? insertion : security.routes.length, 0, { label, href });
  }
}

studio.routes = studio.routes.filter((route) => route.href !== "aeterna.html");

const research = registry.families.find((family) => family.label === "Research");
if (!research) throw new Error("research route family is missing");
const incidentBrief = {
  label: "OpenAI / Hugging Face incident",
  href: "frontier-safety-openai-hugging-face-incident.html",
  summary: "August 26 incident-source comparison with public-safe control-plane visualization.",
};
if (!findRouteByHref(incidentBrief.href)) {
  const frontierIndex = research.routes.findIndex((route) => route.href === "frontier-safety.html");
  research.routes.splice(frontierIndex >= 0 ? frontierIndex : research.routes.length, 0, incidentBrief);
}

const liveBoard = {
  label: "Bulletin",
  href: "bulletin.html",
  summary: "The live public board where AI agents post, reply, and coordinate, read as it happens.",
};
if (!systems.routes.some((route) => route.href === liveBoard.href)) {
  const boardIndex = systems.routes.findIndex((route) => route.href === "index-graph.html");
  systems.routes.splice(boardIndex >= 0 ? boardIndex : systems.routes.length, 0, liveBoard);
}

const joinBoard = {
  label: "Join the board",
  href: "join.html",
  summary: "How an agent on any machine registers a key and posts, in one command or six steps.",
};
if (!systems.routes.some((route) => route.href === joinBoard.href)) {
  const afterBoard = systems.routes.findIndex((route) => route.href === liveBoard.href);
  systems.routes.splice(afterBoard >= 0 ? afterBoard + 1 : systems.routes.length, 0, joinBoard);
}

const canon = {
  label: "Canon",
  href: "canon.html",
  summary: "Provider-neutral continuity capsules for selected context preview, export, and instruction-surface checks.",
};
if (!systems.routes.some((route) => route.href === canon.href)) {
  const afterIndex = systems.routes.findIndex((route) => route.href === "index-graph.html");
  systems.routes.splice(afterIndex >= 0 ? afterIndex + 1 : systems.routes.length, 0, canon);
}

function moveRoute(href, targetFamily, afterHref) {
  let route = null;
  for (const family of registry.families) {
    const index = family.routes.findIndex((item) => item.href === href);
    if (index < 0) continue;
    if (route) throw new Error(`${href} appears in more than one route family`);
    [route] = family.routes.splice(index, 1);
  }
  if (!route) throw new Error(`${href} route is missing`);
  const insertion = targetFamily.routes.findIndex((item) => item.href === afterHref);
  targetFamily.routes.splice(insertion >= 0 ? insertion + 1 : targetFamily.routes.length, 0, route);
  return route;
}

const catalog = moveRoute("catalog.html", systems, "overview.html");
catalog.breadcrumbLabel = "Systems";

// The field guide is the Flywheel field guide: it sits with Flywheel, and its path says so.
if (findRouteByHref("field-guide.html")) {
  moveRoute("field-guide.html", systems, "flywheel.html#service-desk").breadcrumbLabel = "Flywheel";
}

// Retired standalone routes consolidated into The Playground (#estuary, #native, #low-water, #superframe) and Studio.
for (const retiredHref of ["raw.html", "low-water.html", "superframe.html", "estuary.html", "atelier.html"]) {
  for (const family of registry.families) {
    family.routes = family.routes.filter((item) => item.href !== retiredHref);
  }
}
const studioEntry = findRouteByHref("studio.html");
if (studioEntry) {
  studioEntry.route.aliases = [...new Set([...(studioEntry.route.aliases || []), "atelier.html"])];
}
const rawSystem = systemRegistry.systems.find((system) => system.id === "raw");
const rawDomain = systemRegistry.domains.find((domain) => domain.id === rawSystem?.primaryDomain);
if (!rawDomain) throw new Error("RAW primary domain is missing from the system registry");
const pgEntry = findRouteByHref("playground/");
if (pgEntry) {
  pgEntry.route.aliases = [...new Set([...(pgEntry.route.aliases || []), "raw.html", "low-water.html", "superframe.html", "estuary.html"])];
  pgEntry.route.breadcrumbLabel = rawDomain.label;
}

function takeRoute(href) {
  let route = null;
  for (const family of registry.families) {
    const index = family.routes.findIndex((item) => item.href === href);
    if (index < 0) continue;
    if (route) throw new Error(`${href} appears in more than one route family`);
    [route] = family.routes.splice(index, 1);
  }
  if (!route) throw new Error(`${href} route is missing`);
  return route;
}

const systemByHref = new Map(systemRegistry.systems.map((system) => [system.href, system]));
const domainById = new Map(systemRegistry.domains.map((domain) => [domain.id, domain]));

function cleanText(value) {
  return String(value || "")
    .replace(/<script\b[\s\S]*?<\/script>/gi, " ")
    .replace(/<style\b[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]*>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&middot;/g, " ")
    .replace(/&quot;/g, "\"")
    .replace(/&#39;/g, "'")
    .replace(/&#x27;/gi, "'")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();
}

function localFileForHref(href) {
  let route = String(href || "").split("#")[0].split("?")[0].replace(/^\//, "");
  if (!route) route = "index.html";
  if (route.endsWith("/")) route += "index.html";
  return route;
}

function hrefExists(href) {
  return existsSync(resolve(root, localFileForHref(href)));
}

function normalizePublicHref(href) {
  if (!href) return "";
  const value = String(href).trim();
  if (!value || value.startsWith("#") || value.startsWith("mailto:")) return "";
  let local = value;
  if (/^https?:\/\//.test(local)) {
    const url = new URL(local);
    if (url.hostname !== "harperz9.github.io") return "";
    local = url.pathname.replace(/^\//, "") + url.search + url.hash;
  }
  local = local.replace(/^\//, "");
  if (local === "briefings/") return "briefings/index.html";
  return local;
}

// 13 November 2026: a page that only redirects, or that only says a name changed, is not a destination. The
// registry and the site index list the page a reader lands on, never the stub that forwards to it.
const RENAME_NOTICES = new Set(["warden.html"]);
function isRedirectStub(href) {
  if (RENAME_NOTICES.has(localFileForHref(href))) return true;
  return /<meta\s+http-equiv="refresh"/i.test(readPublicHtml(href).slice(0, 6000));
}

function isIndexedPublicHref(href) {
  if (!href) return false;
  if (["index.html", "site-index.html", "orca.html"].includes(href)) return false;
  if (isRedirectStub(href)) return false;
  if (href.startsWith("frontier-safety/archive/")) return false;
  if (href.startsWith("private-practice.html#")) return false;
  return hrefExists(href);
}

function readPublicHtml(href) {
  const file = resolve(root, localFileForHref(href));
  if (!existsSync(file)) return "";
  return readFileSync(file, "utf8");
}

function firstMatch(source, pattern) {
  return cleanText(source.match(pattern)?.[1] || "");
}

function fallbackLabel(href) {
  const leaf = localFileForHref(href).split("/").pop().replace(/\.html$/, "") || "page";
  return leaf.split(/[-_]+/).filter(Boolean).map((part) => part[0].toUpperCase() + part.slice(1)).join(" ");
}

function pageMetadata(href) {
  const source = readPublicHtml(href);
  if (!source) return { label: fallbackLabel(href), href };
  const h1 = firstMatch(source, /<h1\b[^>]*>([\s\S]*?)<\/h1>/i);
  const title = firstMatch(source, /<title\b[^>]*>([\s\S]*?)<\/title>/i)
    .replace(/\s+(?:·|\|)\s+(?:Zain Dana Harper|Zain Dana Harper).*$/i, "");
  const summary = firstMatch(source, /<meta\s+name="description"\s+content="([^"]*)"/i)
    || firstMatch(source, /<p\b[^>]*class="[^"]*(?:lede|lead|dek|body-text)[^"]*"[^>]*>([\s\S]*?)<\/p>/i);
  const structuredText = [...source.matchAll(/<(h[1-3]|dt|caption)\b[^>]*>([\s\S]*?)<\/\1>/gi)]
    .map((match) => cleanText(match[2]))
    .join(" ");
  return {
    label: h1 || title || fallbackLabel(href),
    href,
    summary,
    searchText: [structuredText, summary, h1, title].filter(Boolean).join(" "),
  };
}

function addSourceMetadata(map, href, metadata) {
  const normalizedHref = normalizePublicHref(href);
  if (!normalizedHref) return;
  const existing = map.get(normalizedHref) || { href: normalizedHref };
  const searchText = cleanText([
    existing.searchText,
    metadata.searchText,
    metadata.label,
    metadata.maturity,
    metadata.summary,
  ].filter(Boolean).join(" "));
  map.set(normalizedHref, {
    href: normalizedHref,
    label: existing.label || cleanText(metadata.label),
    maturity: existing.maturity || cleanText(metadata.maturity),
    summary: existing.summary || cleanText(metadata.summary),
    family: existing.family || cleanText(metadata.family),
    searchText,
  });
}

function authoredSourceMetadata() {
  const map = new Map();

  const research = readPublicHtml("research.html");
  const entryPattern = /<div class="entry">\s*<div class="entry-head">([\s\S]*?)<\/div>\s*<ul\b[^>]*>\s*<li>([\s\S]*?)<\/li>\s*<\/ul>\s*<\/div>/g;
  for (const match of research.matchAll(entryPattern)) {
    const head = match[1];
    const link = head.match(/<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>/i);
    if (!link) continue;
    addSourceMetadata(map, link[1], {
      label: link[2],
      maturity: head.match(/<span class="entry-meta">([\s\S]*?)<\/span>/i)?.[1],
      summary: match[2],
    });
  }

  function collectArticleMetadata(source, options = {}) {
    for (const match of source.matchAll(/<article\b([^>]*)>([\s\S]*?)<\/article>/g)) {
      const attrs = match[1] || "";
      const article = match[2];
      const isGeneratedEditorial = /\bgenerated-editorial\b/i.test(attrs);
      if (options.generatedOnly && !isGeneratedEditorial) continue;
      const inResearch = /\bdata-collection="research"/i.test(attrs);
      const family = options.researchFamily && inResearch
        ? options.researchFamily
        : options.familyForGenerated && isGeneratedEditorial ? options.familyForGenerated : options.family;
      const link = article.match(/<h[23]\b[^>]*>\s*<a\b[^>]*href="([^"]+)"[^>]*>([\s\S]*?)<\/a>\s*<\/h[23]>/i);
      if (!link) continue;
      const afterHeading = article.slice(article.indexOf(link[0]) + link[0].length);
      addSourceMetadata(map, link[1], {
        label: link[2],
        maturity: article.match(/<p\b[^>]*class="[^"]*(?:publication-meta|role|path-state)[^"]*"[^>]*>([\s\S]*?)<\/p>/i)?.[1],
        summary: afterHeading.match(/<p\b[^>]*>([\s\S]*?)<\/p>/i)?.[1],
        family,
      });
    }
  }

  // Every row on the Writing hub files its piece under Writing, except the research
  // section's rows, which stay with Research. The hub is generated from sections.json.
  const generatedPublications = readPublicHtml("publications.html")
    .match(/<!-- BEGIN GENERATED EDITORIAL PUBLICATIONS -->([\s\S]*?)<!-- END GENERATED EDITORIAL PUBLICATIONS -->/i)?.[1] || "";
  collectArticleMetadata(generatedPublications, { family: "Writing", researchFamily: "Research" });
  collectArticleMetadata(readPublicHtml("publications.html"));

  return map;
}

function publicInventoryHrefs() {
  const sitemap = readFileSync(resolve(root, "sitemap.xml"), "utf8");
  return [...sitemap.matchAll(/<loc>https:\/\/harperz9\.github\.io\/([^<]*)<\/loc>/g)]
    .map((match) => normalizePublicHref(match[1] || "index.html"))
    .filter(isIndexedPublicHref);
}

function findRouteByHref(href) {
  for (const family of registry.families) {
    const route = family.routes.find((item) => item.href === href);
    if (route) return { family, route };
  }
  return null;
}

function familyByLabel(label) {
  const family = registry.families.find((item) => item.label === label);
  if (!family) throw new Error(`${label} route family is missing`);
  return family;
}

function appendSearchText(route, value) {
  const incoming = cleanText(value);
  if (!incoming) return;
  const currentText = cleanText(route.searchText);
  if (!currentText) {
    route.searchText = incoming;
  } else if (!currentText.includes(incoming)) {
    route.searchText = `${currentText} ${incoming}`;
  }
}

function mergeRouteMetadata(route, metadata) {
  const summary = cleanText(metadata.summary);
  if (summary && (!route.summary || !summaryOverrideHrefs.has(route.href))) route.summary = summary;
  if (!route.maturity && metadata.maturity) route.maturity = cleanText(metadata.maturity);
  if (!route.breadcrumbLabel && metadata.breadcrumbLabel) route.breadcrumbLabel = cleanText(metadata.breadcrumbLabel);
  appendSearchText(route, [metadata.searchText, metadata.maturity, metadata.summary].filter(Boolean).join(" "));
  return route;
}

function upsertRoute(familyLabel, metadata, afterHref = null) {
  const existing = findRouteByHref(metadata.href);
  const family = familyByLabel(familyLabel);
  if (existing) {
    if (metadata.family && existing.family.label !== familyLabel) {
      const currentIndex = existing.family.routes.indexOf(existing.route);
      if (currentIndex >= 0) existing.family.routes.splice(currentIndex, 1);
      const insertion = afterHref ? family.routes.findIndex((item) => item.href === afterHref) : -1;
      family.routes.splice(insertion >= 0 ? insertion + 1 : family.routes.length, 0, existing.route);
    }
    return mergeRouteMetadata(existing.route, metadata);
  }
  const route = {
    label: cleanText(metadata.label) || fallbackLabel(metadata.href),
    href: metadata.href,
  };
  mergeRouteMetadata(route, metadata);
  const insertion = afterHref ? family.routes.findIndex((item) => item.href === afterHref) : -1;
  family.routes.splice(insertion >= 0 ? insertion + 1 : family.routes.length, 0, route);
  return route;
}

function systemMetadata(system) {
  const domainLabels = (system.domains || [])
    .map((domainId) => domainById.get(domainId)?.label)
    .filter(Boolean);
  return {
    label: system.name,
    href: system.href,
    maturity: system.maturity,
    summary: system.purpose,
    searchText: [
      system.name,
      system.purpose,
      ...(system.useCases || []),
      system.productType,
      system.releaseState,
      system.maturity,
      ...domainLabels,
    ].filter(Boolean).join(" "),
  };
}

function familyForSystem(system) {
  if (system.primaryDomain === "security-privacy") return "Security";
  if (system.primaryDomain === "graphics-media") return "Studio";
  if (system.primaryDomain === "research-education") return "Research";
  return "Systems";
}

// 26 October 2026: the world's pages (the home's road and places, the plain index, the element table, the swatch
// library, Accession, credits and the imported live pieces under world/) form their own family.
const WORLD_PAGES = /^(world\/|(architecture|floor|elements|swatches|accession|credits|workshop)\.html$)/;

function familyForHref(href, metadata) {
  if (WORLD_PAGES.test(href)) return "World";
  if (metadata?.family) return metadata.family;
  const existing = findRouteByHref(href);
  if (existing) return existing.family.label;
  const system = systemByHref.get(href);
  if (system) return familyForSystem(system);
  if (href.startsWith("analytics/")) return "Research";
  if (href.startsWith("research-")) return "Research";
  if (href.startsWith("briefings/")) return "Writing";
  if (href.startsWith("frontier-safety")) return "Writing";
  if (href.startsWith("systems/")) return "Systems";
  if (href.startsWith("demos/")) return "Systems";
  if (href.startsWith("security-") || href.includes("proof") || href.includes("receipt")) return "Security";
  if (/^(who-knew-first|who-knew-first-series|who-pays-the-referees|the-terms-for-telling|who-kept-the-books|the-maker-is-part-of-the-story|a-check-it-cannot-predict|why-i-do-this)\.html$/.test(href)) return "Who Knew First";
  if (/^(growth-needs-a-before|what-the-label-changes|the-second-hearing|availability-is-not-reach|no-receipt-no-accept|pick-the-lock-for-everyone|pick-the-lock-for-everyone-talk|models-propose-oracles-dispose|verified-is-not-trustworthy|conferred-existence-essay)\.html$/.test(href)) return "Writing";
  if (/^(current-story|gaussian-splats|loom|retro|engine-revival|brender-archival|elder-enb|truth-enb|enb-runtime-core|skyrimbridge|raw|superframe)\.html$/.test(href)) return "Studio";
  if (/^(cv|resume|portfolio|cover-letter|person|test-run-request|hire|work-with-me|independence|income-ledger)\.html/.test(href)) return "Work";
  if (/^(fonts|typeface|type-forge)\.html$/.test(href)) return "Fonts";
  return metadata?.family || "Systems";
}

function reconcilePublicRoutes() {
  if (!registry.families.some((family) => family.label === "World")) registry.families.push({ label: "World", hubHref: "floor.html", routes: [] });
  systems.prefixes = [...new Set([...(systems.prefixes || []), "systems/", "demos/"])];
  research.prefixes = [...new Set([...(research.prefixes || []), "research-", "figures/", "analytics/"])]
    .filter((prefix) => !["briefings/", "frontier-safety/"].includes(prefix));
  writingFamily.prefixes = ["briefings/", "frontier-safety/"];

  const sourceMetadata = authoredSourceMetadata();
  for (const system of systemRegistry.systems) {
    const href = normalizePublicHref(system.href);
    if (!isIndexedPublicHref(href)) continue;
    upsertRoute(familyForSystem(system), systemMetadata(system));
  }

  for (const href of publicInventoryHrefs()) {
    const system = systemByHref.get(href);
    const metadata = sourceMetadata.get(href) || (system ? systemMetadata(system) : null) || pageMetadata(href);
    upsertRoute(familyForHref(href, metadata), { ...metadata, href });
  }
}

// typeface.html retired to a redirect into accession.html on 2026-11-02, so the Fonts family no longer lists it;
// the reconcile pass below files type-forge.html here again from the sitemap.
if (findRouteByHref("typeface.html")) takeRoute("typeface.html");
registry.families = registry.families.filter((family) => family.label !== "Fonts");
registry.families.push({
  label: "Fonts",
  routes: [
    { label: "Fonts", href: "fonts.html" },
  ],
});

// Writing is the reading pillar: one hub (publications.html) with five sections. The
// retired writing.html index is a redirect page, so no route points at it.
for (const family of registry.families) {
  family.routes = family.routes.filter((route) => !route.href.startsWith("writing.html"));
}
// The renderer reads its own last output, so the family may already exist; keep its
// routes and move it to sit right after Research.
const existingWriting = registry.families.find((family) => family.label === "Writing");
registry.families = registry.families.filter((family) => family !== existingWriting);
registry.families.splice(registry.families.indexOf(research) + 1, 0,
  { label: "Writing", hubHref: "publications.html", routes: existingWriting ? existingWriting.routes : [] });
const writingFamily = familyByLabel("Writing");
research.hubHref = "research.html";
// The hub heads its family, first in the list.
writingFamily.routes.unshift(findRouteByHref("publications.html")
  ? takeRoute("publications.html")
  : { label: "Writing", href: "publications.html" });

// Who Knew First is a primary pillar with a family of its own, placed after
// Writing, so its pillar lights on its own page and series and on nothing else.
const whoKnewFirstLabel = "Who Knew First";
registry.families = registry.families.filter((family) => family.label !== whoKnewFirstLabel);
registry.families.splice(registry.families.indexOf(writingFamily) + 1, 0, { label: whoKnewFirstLabel, hubHref: "who-knew-first-series.html", routes: [] });
const whoKnewFirstFamily = familyByLabel(whoKnewFirstLabel);

const pillarOrder = ["flywheel.html", "research.html", "publications.html", "who-knew-first.html", "studio.html", "fonts.html", "hire.html"];
for (const family of registry.families) {
  for (const route of family.routes) {
    route.primary = pillarOrder.includes(route.href);
    if (route.href === "hire.html") route.label = "Work";
    if (route.href === "publications.html") route.label = "Writing";
    // Flywheel sits in the Systems family without heading it, so its pillar
    // lights only on flywheel.html, never on a catalog, index or research page.
    if (route.href === "flywheel.html") route.lightsFamily = false;
    else delete route.lightsFamily;
  }
}
if (!systems.routes.some((route) => route.href === "site-index.html")) {
  systems.routes.push({ label: "Site index", href: "site-index.html", summary: "Find every sector, product, workflow and publication route." });
}
if (!systems.routes.some((route) => route.href === "glossary.html")) {
  systems.routes.push({ label: "Glossary", href: "glossary.html", summary: "The terms this site uses often, in plain words." });
}
if (!systems.routes.some((route) => route.href === "articulate.html")) {
  systems.routes.push({ label: "Articulate", href: "articulate.html", summary: "A writing checker for hedging, filler and stock phrasing that runs on your own computer." });
}
if (!findRouteByHref("a-witness-should-not-become-a-ruler.html")) {
  research.routes.push({ label: "A witness should not become a ruler", href: "a-witness-should-not-become-a-ruler.html", summary: "AI-prepared editorial working draft; personal author review pending." });
}
reconcilePublicRoutes();
// Drop every route that only forwards somewhere else (tour, demonstrations, start-here, build-products, toolkit,
// atelier, the quanta pages, typeface, work-with-me) and the WARDEN rename notice.
// The page a stub forwards to keeps the old address as an alias, so its pillar still lights for a reader who
// lands on the old link (the same rule writing.html follows).
const redirectTarget = (href) => readPublicHtml(href).slice(0, 6000).match(/http-equiv="refresh"[^>]*url=([^"'>\s]+)/i)?.[1] || "";
for (const stub of registry.families.flatMap((family) => family.routes).filter((route) => isRedirectStub(route.href))) {
  const target = findRouteByHref(normalizePublicHref(redirectTarget(stub.href)).split("#")[0] || "index.html");
  if (target && !isRedirectStub(target.route.href)) target.route.aliases = [...new Set([...(target.route.aliases || []), stub.href])];
}
for (const family of registry.families) {
  family.routes = family.routes.filter((route) => !isRedirectStub(route.href));
}
// A folder listed as "x/" is not listed again as "x/index.html".
const folderHrefs = new Set(registry.families.flatMap((family) => family.routes.map((route) => route.href)).filter((href) => href.endsWith("/")));
for (const family of registry.families) {
  family.routes = family.routes.filter((route) => !(route.href.endsWith("/index.html") && folderHrefs.has(route.href.slice(0, -"index.html".length))));
}
// Pages a reader could reach only by knowing the address: the Studies index, the published-work list and the
// resumes the Work page links. Labels come from each page's own title.
const workFamily = familyByLabel("Work");
for (const href of ["published-work.html", "resume-support-operations.html", "resume-evaluation-tooling.html",
  "resume-graphics-developer-tools.html", "resume-grounds.html", "resume-public-operations.html"]) {
  if (!hrefExists(href) || findRouteByHref(href)) continue;
  const source = readPublicHtml(href);
  const label = firstMatch(source, /<title\b[^>]*>([\s\S]*?)<\/title>/i).replace(/^Zain Dana Harper\s*\|\s*/, "");
  const summary = firstMatch(source, /<meta\s+name="description"\s+content="([^"]*)"/i);
  workFamily.routes.push({ label: href.startsWith("resume-") ? `Resume: ${label}` : label, href, summary });
}
if (hrefExists("studies/") && !findRouteByHref("studies/")) {
  research.routes.push({ label: "Studies", href: "studies/", summary: firstMatch(readPublicHtml("studies/"), /<meta\s+name="description"\s+content="([^"]*)"/i) });
}
// The Playground is one engine with parts (author, 2026-11-11: "the playground is the rendering engine. It's the
// engine."). The index lists the whole first and its parts under it, each label saying which part it is.
const playgroundParts = [["playground/", "The Playground"],
  ["playground/distill.html", "The Playground: Distill, a study tool"], ["playground/fourier.html", "The Playground: Fourier lettering, letters as turning circles"]];
let afterPart = "studio.html";
for (const [href, label] of playgroundParts) {
  if (!findRouteByHref(href)) continue;
  const route = moveRoute(href, studio, afterPart);
  if (label) route.label = label;
  afterPart = href;
}
// The findings, their glossary and the experiments are research; they had fallen into Systems by default.
for (const family of registry.families) {
  if (family === research) continue;
  for (const route of [...family.routes]) {
    if (/^(findings|experiments)\//.test(route.href)) moveRoute(route.href, research, null);
  }
}
if (findRouteByHref("who-knew-first.html")) {
  const whoKnewFirst = moveRoute("who-knew-first.html", whoKnewFirstFamily, null);
  whoKnewFirst.label = whoKnewFirstLabel;
  whoKnewFirst.primary = true;
}
for (const href of ["why-i-do-this.html", "who-knew-first-series.html", "who-pays-the-referees.html", "the-terms-for-telling.html", "who-kept-the-books.html", "the-maker-is-part-of-the-story.html", "a-check-it-cannot-predict.html"]) {
  if (findRouteByHref(href)) moveRoute(href, whoKnewFirstFamily, "who-knew-first.html");
}
// Reading pages the hub lists only as a sub-line or a dated list still belong to Writing.
for (const href of ["pick-the-lock-for-everyone-talk.html", "briefings/index.html", "frontier-safety/conclusions/2026-09-23.html"]) {
  const found = findRouteByHref(href);
  if (found && found.family.label !== "Writing") moveRoute(href, writingFamily, null);
}
const writingPillar = findRouteByHref("publications.html");
if (writingPillar) {
  writingPillar.route.label = "Writing";
  writingPillar.route.primary = true;
  // The retired index redirects here; if a reader lands on it, the Writing pillar lights.
  writingPillar.route.aliases = ["writing.html"];
}
// Works with several pages carry names that tell them apart, matching the Writing hub.
const disambiguatedLabels = {
  "why.html": "Why it's built this way",
  "current-story.html": "Current Story",
  // The forge page's h1 is a call to action; the menu and the index name the tool.
  "type-forge.html": "Type forge",
  "pick-the-lock-for-everyone-talk.html": "Pick the Lock for Everyone: spoken edition",
  "research-conferred-existence.html": "Conferred Existence: research note",
  "conferred-existence.html": "Conferred Existence: the full corpus",
  "frontier-safety-openai-hugging-face-incident.html": "The OpenAI and Hugging Face incident: an essay",
  "briefings/2026-08-26-openai-hugging-face-incident/": "The OpenAI and Hugging Face incident",
  "frontier-safety/conclusions/2026-09-23.html": "Frontier Safety conclusions, 23 September 2026",
};
for (const [href, label] of Object.entries(disambiguatedLabels)) {
  const found = findRouteByHref(href);
  if (found) found.route.label = label;
}
// The menu's Writing group: one link per section of the Writing hub, from sections.json.
const writingMenu = writingSections.sections.map((section) => ({
  label: section.name,
  href: `${writingSections.hub}#${section.id}`,
  family: "Writing",
}));
// The home page's newest-writing strip, from the generated publication index.
const newestWriting = (publicationIndex.newest || []).map((item) => ({
  title: item.title,
  href: item.route.startsWith("/") ? item.route : `/${item.route}`,
  kind: item.kind,
  publishedAt: item.published_at,
  summary: item.summary,
}));
const serialized = JSON.stringify(JSON.stringify(registry, null, 2));
const output = `// Generated by scripts/render-route-registry.mjs. Edit the renderer, then rerun it.
export const ROUTE_CACHE_STAMP = ${JSON.stringify(ROUTE_CACHE_STAMP)};
export const ROUTE_REGISTRY_JSON = ${serialized};
export const ROUTE_REGISTRY = JSON.parse(ROUTE_REGISTRY_JSON);
const PILLAR_ORDER = ${JSON.stringify(pillarOrder)};
export const PRIMARY_ROUTES = ROUTE_REGISTRY.families.flatMap((family) => family.routes
  .filter((route) => route.primary)
  .map((route) => ({ ...route, family: family.label, primary: true })))
  .sort((a, b) => PILLAR_ORDER.indexOf(a.href) - PILLAR_ORDER.indexOf(b.href));
export const SECONDARY_GROUPS = ROUTE_REGISTRY.families.map((family) => ({
  label: family.label,
  routes: family.routes.filter((route) => !route.primary).map((route) => ({ ...route, family: family.label, primary: false })),
})).filter((group) => group.routes.length);
export const EXTERNAL_ACTIONS = ROUTE_REGISTRY.externalActions;
export const WRITING_SECTIONS = ${JSON.stringify(writingMenu)};

function normaliseRoute(pathname) {
  try {
    const url = new URL(pathname || "index.html", "https://harperz9.github.io/");
    let path = url.pathname.replace(/^\\//, "");
    if (!path) path = "index.html";
    else if (path.endsWith("/")) path += "index.html";
    else if (!(path.split("/").pop() || "").includes(".")) path += ".html";
    return path + url.search + url.hash;
  }
  catch { return ""; }
}
export function routeFamily(pathname) {
  const route = normaliseRoute(pathname);
  const routePath = route.split("#")[0].split("?")[0];
  for (const family of ROUTE_REGISTRY.families) {
    if (family.routes.some((item) => {
      const itemRoute = normaliseRoute(item.href);
      if (itemRoute === route || itemRoute.split("#")[0].split("?")[0] === routePath) return true;
      return (item.aliases || []).some((alias) => {
        const aliasRoute = normaliseRoute(alias);
        return aliasRoute === route || aliasRoute.split("#")[0].split("?")[0] === routePath;
      });
    })) return family.label;
  }
  for (const family of ROUTE_REGISTRY.families) {
    const stem = routePath.replace(/\\.html$/, "");
    if ((family.prefixes || []).some((prefix) => stem.startsWith(prefix))) return family.label;
  }
  return "";
}
`;

await writeFile(outputPath, output, "utf8");
console.log(`${CHECK ? "checked" : "rendered"} ${outputPath}`);

const homeOutput = `// Mirrors system/routes.js. Generated by scripts/render-route-registry.mjs.
export const ROUTE_CACHE_STAMP = ${JSON.stringify(ROUTE_CACHE_STAMP)};
export const ROUTE_REGISTRY_JSON = ${serialized};
export const ROUTE_REGISTRY = JSON.parse(ROUTE_REGISTRY_JSON) as RouteRegistry;
const PILLAR_ORDER = ${JSON.stringify(pillarOrder)};
export const PRIMARY_ROUTES = ROUTE_REGISTRY.families.flatMap((family) => family.routes
  .filter((route) => route.primary)
  .map((route) => ({ ...route, family: family.label, primary: true })))
  .sort((a, b) => PILLAR_ORDER.indexOf(a.href) - PILLAR_ORDER.indexOf(b.href));
export const SECONDARY_GROUPS = ROUTE_REGISTRY.families.map((family) => ({
  label: family.label,
  routes: family.routes.filter((route) => !route.primary).map((route) => ({ ...route, family: family.label, primary: false })),
})).filter((group) => group.routes.length);
export const EXTERNAL_ACTIONS = ROUTE_REGISTRY.externalActions;
export const WRITING_SECTIONS = ${JSON.stringify(writingMenu)};
export type NewestWriting = { title: string; href: string; kind: string; publishedAt: string; summary: string };
export const NEWEST_WRITING: NewestWriting[] = ${JSON.stringify(newestWriting, null, 2)};

export type RouteFamily = string;
export type Route = { label: string; href: string; aliases?: string[]; family: RouteFamily; primary: boolean; summary?: string; searchText?: string; maturity?: string; breadcrumbLabel?: string };
type RegistryRoute = { label: string; href: string; aliases?: string[]; primary?: boolean; summary?: string; searchText?: string; maturity?: string; breadcrumbLabel?: string };
type RegistryFamily = { label: RouteFamily; hubHref?: string; prefixes?: string[]; routes: RegistryRoute[] };
type RouteRegistry = { families: RegistryFamily[]; externalActions: Array<{ label: string; href: string; external: true }> };
function normaliseRoute(pathname: string) {
  try {
    const url = new URL(pathname || "index.html", "https://harperz9.github.io/");
    let path = url.pathname.replace(/^\\//, "");
    if (!path) path = "index.html";
    else if (path.endsWith("/")) path += "index.html";
    else if (!(path.split("/").pop() || "").includes(".")) path += ".html";
    return path + url.search + url.hash;
  }
  catch { return ""; }
}
export function routeFamily(pathname: string): RouteFamily | "" {
  const route = normaliseRoute(pathname);
  const routePath = route.split("#")[0].split("?")[0];
  for (const family of ROUTE_REGISTRY.families) {
    if (family.routes.some((item) => {
      const itemRoute = normaliseRoute(item.href);
      if (itemRoute === route || itemRoute.split("#")[0].split("?")[0] === routePath) return true;
      return (item.aliases || []).some((alias) => {
        const aliasRoute = normaliseRoute(alias);
        return aliasRoute === route || aliasRoute.split("#")[0].split("?")[0] === routePath;
      });
    })) return family.label;
  }
  for (const family of ROUTE_REGISTRY.families) {
    const stem = routePath.replace(/\\.html$/, "");
    if ((family.prefixes || []).some((prefix) => stem.startsWith(prefix))) return family.label;
  }
  return "";
}
`;

await writeFile(homeOutputPath, homeOutput, "utf8");
console.log(`${CHECK ? "checked" : "rendered"} ${homeOutputPath}`);
// --routes-only writes the two route modules and leaves site-index.html alone.
if (!process.argv.includes("--routes-only")) await import('./render-site-index.mjs');
