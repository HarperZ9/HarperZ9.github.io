// Interactive Resume & Curriculum Vitae Track Switcher (DESIGN-RULES.md hairline ground).
// Loads verified Markdown tracks from /career/ and /career/v2/ and exposes working PDF/ATS/DOCX/MD/TXT downloads.

const TRACKS = [
  {
    id: "commercial-driving-fleet-ops",
    label: "Commercial Driving & Transit",
    summary: "Commercial Route Driver (14k-26k lb International + trailer, Non-CDL P&D) & Transit Operator Candidate: 11 yrs (2,500+ shifts) leading 5-6 crew, clean WA MVR (0 collisions/violations), 70+ lb MHE, 5 hubs & 6 corridors.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Commercial-Driving-Fleet-Ops.txt" },
      { label: "Cover Letter (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-Commercial-Driving-Fleet-Ops_Designed.pdf" }
    ]
  },
  {
    id: "forest-management-dnr",
    label: "Forest Management & DNR",
    summary: "WA DNR, silviculture & natural resources: 11 yrs (2,500+ shifts) leading 5-6 crew, 14k-26k lb International + trailer ops, 10 staff trained, community college workshops, and 5-framework compliance templates.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.txt" },
      { label: "Cover Letter (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-Forestry-Trades-Lead_Designed.pdf" }
    ]
  },
  {
    id: "forestry-field-ops",
    label: "Arboriculture & Field Ops",
    summary: "11 consecutive years (2,500+ shifts) leading 5-6 crew, 14k-26k lb truck + trailer staging, 100+ ft rigging (0 lost-time perimeter incidents), NATS Aerial Rescue (ANSI Z133/OSHA), Kubota Garden & PlantAmnesty Arbor Day stewardship, 10 staff trained.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Forestry-Trades-Lead.txt" },
      { label: "Grounds PDF", href: "/career/Zain-Dana-Harper-Resume-Grounds.pdf" }
    ]
  },
  {
    id: "systems-director",
    label: "Systems Director",
    summary: "Principal systems engineer & compiler author: BuildLang (7 targets, 20/20 SHA-256 parity, 37.73x speedup), BuildDB (9,447x compression), 168+ repos, 4,500+ tests, and 11-yr crew leadership.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Systems-Director.txt" },
      { label: "Cover Letter (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-AI-Eval-Systems-Direction_Designed.pdf" }
    ]
  },
  {
    id: "ai-eval-research",
    label: "AI Eval & Research",
    summary: "AI evaluation & verification architecture: Three-Plate Oracle (115/115 planted-defect recall, 0 false accepts), +79.16 pp repair gain, 17k+ crates.io DLP adoption, and 30 empirical studies.",
    md: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-AI-Eval-Research.txt" },
      { label: "Python Tooling PDF", href: "/career/Zain-Dana-Harper-Resume-Evaluation-Tooling-Python-Developer-Tools.pdf" }
    ]
  },
  {
    id: "graphics-creative-tech",
    label: "Graphics & Creative Tech",
    summary: "Real-time DX12/Vulkan/WebGPU rendering: RAW DX12 v7.8.1 (45 kernels, 600/600 hash-matched frames), Superframe v2.4.0, and Elder ENB (1,011,193 downloads, 181,597 unique users).",
    md: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Graphics-Creative-Tech.txt" },
      { label: "Graphics DevTools PDF", href: "/career/Zain-Dana-Harper-Resume-Graphics-Developer-Tools.pdf" }
    ]
  },
  {
    id: "support-devops-qa",
    label: "Support, DevOps & QA",
    summary: "Reproducible QA & release reliability: 41 merged upstream PRs across 34 open-source repos, 4,500+ automated tests, 0/500 storage fuzz corruptions, 10 staff trained, and 181k+ user support.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Support-DevOps-QA.txt" }
    ]
  },
  {
    id: "government-policy",
    label: "Government & Policy",
    summary: "Public stewardship & verifiable records: 11 yrs (2,500+ shifts) leading 5-6 crew, NATS Aerial Rescue (ANSI Z133/OSHA), Kubota Garden & PlantAmnesty Arbor Day stewardship, 5-framework GRC templates, The Commons (1,809 tests), and 148/148 WCAG AA charts.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Government-Policy.txt" },
      { label: "Cover Letter (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-Government-Policy_Designed.pdf" }
    ]
  },
  {
    id: "academic-fellowship",
    label: "Academic Fellowship",
    summary: "Cross-disciplinary researcher & educator: 30 studies across 13 fields, 13 Zenodo DOIs, 12 explicit null results (40%), 6 Lean 4 proofs, and community college / horticultural teaching.",
    md: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship_ATS.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-Resume-Academic-Fellowship.txt" },
      { label: "Statement (PDF)", href: "/career/v2/Zain-Dana-Harper-Cover-Letter-Academic-Fellowship_Designed.pdf" }
    ]
  },
  {
    id: "full-cv",
    label: "Full CV",
    summary: "Complete multi-domain Curriculum Vitae: 13 yrs programming, 11 yrs (2,500+ shifts) leading 5-6 crew & 14k-26k lb truck/trailer ops, 168+ repos, 41 merged PRs, 30 studies, and 42 credentials.",
    md: "/career/v2/Zain-Dana-Harper-CV.md",
    downloads: [
      { label: "Designed PDF", href: "/career/v2/Zain-Dana-Harper-CV_Designed.pdf" },
      { label: "ATS PDF", href: "/career/v2/Zain-Dana-Harper-CV_ATS.pdf" },
      { label: "Classic PDF", href: "/career/Zain-Dana-Harper-CV.pdf" },
      { label: "DOCX", href: "/career/v2/Zain-Dana-Harper-CV.docx" },
      { label: "Markdown", href: "/career/v2/Zain-Dana-Harper-CV.md" },
      { label: "Plain text", href: "/career/v2/Zain-Dana-Harper-CV.txt" }
    ]
  }
];

function escapeHtml(s) {
  return s
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;");
}

function formatInline(text) {
  let out = escapeHtml(text);
  out = out.replace(/\[([^\]]+)\]\((https?:\/\/[^)\s]+)\)/g, '<a href="$2" rel="noopener">$1</a>');
  out = out.replace(/\*\*([^*]+)\*\*/g, "<strong>$1</strong>");
  out = out.replace(/`([^`]+)`/g, "<code>$1</code>");
  return out;
}

function renderMarkdown(md) {
  const lines = md.replace(/\r\n/g, "\n").split("\n");
  const out = [];
  let inList = false;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      continue;
    }
    if (/^---+$/.test(line)) {
      if (inList) {
        out.push("</ul>");
        inList = false;
      }
      out.push("<hr>");
      continue;
    }
    if (line.startsWith("### ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push("<h4>" + formatInline(line.slice(4)) + "</h4>");
    } else if (line.startsWith("## ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push("<h3>" + formatInline(line.slice(3)) + "</h3>");
    } else if (line.startsWith("# ")) {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push("<h2>" + formatInline(line.slice(2)) + "</h2>");
    } else if (/^[-*]\s+/.test(line)) {
      if (!inList) {
        out.push("<ul>");
        inList = true;
      }
      out.push("<li>" + formatInline(line.replace(/^[-*]\s+/, "")) + "</li>");
    } else {
      if (inList) { out.push("</ul>"); inList = false; }
      out.push("<p>" + formatInline(line) + "</p>");
    }
  }
  if (inList) out.push("</ul>");
  return out.join("\n");
}

function mountSwitcher(root) {
  const defaultId = root.dataset.defaultTrack || "systems-director";
  const params = new URLSearchParams(window.location.search);
  const requested = params.get("track");
  let activeId = TRACKS.some((t) => t.id === requested) ? requested : defaultId;

  const tabsEl = root.querySelector("[data-rs-tabs]");
  const metaEl = root.querySelector("[data-rs-meta]");
  const dlEl = root.querySelector("[data-rs-downloads]");
  const bodyEl = root.querySelector("[data-rs-body]");
  if (!tabsEl || !metaEl || !dlEl || !bodyEl) return;

  const cache = new Map();

  async function selectTrack(id, pushUrl) {
    const track = TRACKS.find((t) => t.id === id) || TRACKS[0];
    activeId = track.id;

    tabsEl.querySelectorAll("button[data-track-id]").forEach((btn) => {
      const on = btn.dataset.trackId === track.id;
      btn.setAttribute("aria-selected", on ? "true" : "false");
      btn.classList.toggle("rs-active", on);
    });

    metaEl.textContent = track.summary;
    dlEl.innerHTML = track.downloads
      .map((d) => `<a href="${d.href}" download>${escapeHtml(d.label)}</a>`)
      .join(" &middot; ");

    bodyEl.setAttribute("aria-busy", "true");
    bodyEl.dataset.loadedTrack = track.id;
    try {
      let text = cache.get(track.md);
      if (!text) {
        const resp = await fetch(track.md);
        if (!resp.ok) throw new Error("HTTP " + resp.status);
        text = await resp.text();
        cache.set(track.md, text);
      }
      bodyEl.innerHTML = renderMarkdown(text);
      bodyEl.dataset.loadedState = "ready";
    } catch (err) {
      bodyEl.innerHTML = `<p>Could not preview Markdown inline (${escapeHtml(err.message)}). Use the direct download links above.</p>`;
      bodyEl.dataset.loadedState = "error";
    } finally {
      bodyEl.setAttribute("aria-busy", "false");
    }

    if (pushUrl && window.history && window.history.replaceState) {
      const u = new URL(window.location.href);
      u.searchParams.set("track", track.id);
      window.history.replaceState(null, "", u.toString());
    }
  }

  tabsEl.innerHTML = TRACKS.map(
    (t) =>
      `<button type="button" role="tab" data-track-id="${t.id}" aria-selected="${
        t.id === activeId ? "true" : "false"
      }" class="${t.id === activeId ? "rs-active" : ""}">${escapeHtml(t.label)}</button>`
  ).join("");

  tabsEl.addEventListener("click", (ev) => {
    const btn = ev.target.closest("button[data-track-id]");
    if (!btn) return;
    selectTrack(btn.dataset.trackId, true);
  });

  selectTrack(activeId, false);
}

function initAll() {
  document.querySelectorAll("[data-resume-switcher]").forEach(mountSwitcher);
}

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", initAll, { once: true });
} else {
  initAll();
}
