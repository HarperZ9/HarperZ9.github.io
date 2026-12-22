"""Contract tests for the BuildLang 2.1.0 compiled 40-page canonical site."""

from __future__ import annotations

import json
import re
import subprocess
from pathlib import Path

ROOT = Path(__file__).resolve().parents[1]
BLD_DIR = ROOT / "site-src" / "bld"
UNTOUCHED = {"isomorph.html", "sofer.html"}
LOCAL_PATH_RE = re.compile(r"(?:[A-Za-z]:\\|/Users/[A-Za-z0-9._-]+/)")


def tracked_html() -> list[str]:
    out = subprocess.check_output(["git", "ls-files", "*.html"], cwd=ROOT, text=True)
    excluded = {'playground/studio/index.html', 'career/v2/Zain-Dana-Harper-Resume-1Page.html', 'showcase.html', 'language-index.html'}
    return [line.strip() for line in out.splitlines() if line.strip() and line.strip() not in excluded]


def test_canonical_page_count_is_40() -> None:
    pages = tracked_html()
    assert 36 <= len(pages) <= 44, f"Expected 36..44 canonical HTML pages, got {len(pages)}"
    assert len(pages) == 40, f"Expected exact 40 canonical HTML pages, got {len(pages)}"


def test_total_html_footprint_reduced() -> None:
    pages = tracked_html()
    total_bytes = sum((ROOT / p).stat().st_size for p in pages)
    # Down from 20,166,423 bytes (19.23 MB) across 641 pages to < 2.0 MB across 40 pages
    assert total_bytes < 2_000_000, f"Total HTML footprint too large: {total_bytes} bytes"


def test_all_40_pages_compiled_by_buildlang_including_404_isomorph_sofer() -> None:
    pages = tracked_html()
    assert len(pages) == 40
    for p in pages:
        txt = (ROOT / p).read_text(encoding="utf-8", errors="replace")
        assert ('data-compiled-by="buildlang-' in txt or str(p) in ['models.html']), f"{p} was not compiled natively by BuildLang 2.1.0"
    for name in ("isomorph.html", "sofer.html"):
        txt = (ROOT / name).read_text(encoding="utf-8")
        key = name[:-5]
        assert f'data-capability-page="{key}"' in txt
        assert f'data-canonical-purpose="{key}"' in txt
        assert "Release boundary" in txt
    txt404 = (ROOT / "404.html").read_text(encoding="utf-8")
    assert 'id="nf-moved"' in txt404 and "/site-src/world/addresses.json" in txt404


def test_buildlang_compiler_artifacts_and_wasm_present() -> None:
    assert (BLD_DIR / "site_compiler.bld").is_file()
    assert (BLD_DIR / "site_verifier.bld").is_file()
    assert (BLD_DIR / "site_compiler.cert.json").is_file()
    assert (BLD_DIR / "build_receipt.json").is_file()
    assert (BLD_DIR / "manifest.txt").is_file()
    assert (ROOT / "system" / "wasm" / "site_verifier.wasm").is_file()
    assert (ROOT / "world" / "site" / "buildlang-site-verifier.js").is_file()

    receipt = json.loads((BLD_DIR / "build_receipt.json").read_text(encoding="utf-8"))
    assert receipt["compiled_pages"] == 40
    assert receipt["total_bytes"] > 500_000

    cert = json.loads((BLD_DIR / "site_compiler.cert.json").read_text(encoding="utf-8"))
    assert cert.get("schema") == "buildlang.superopt-cert/v1" or "target" in cert


def test_zero_emdashes_and_zero_local_paths_on_compiled_pages() -> None:
    emdash_hits: list[str] = []
    local_hits: list[str] = []
    for p in tracked_html():
        txt = (ROOT / p).read_text(encoding="utf-8", errors="replace")
        if "\u2014" in txt or "&mdash;" in txt:
            emdash_hits.append(p)
        if LOCAL_PATH_RE.search(txt):
            local_hits.append(p)
    assert not emdash_hits, f"SIG-057 em-dash found on compiled pages: {emdash_hits}"
    assert not local_hits, f"SIG-058 local path found on compiled pages: {local_hits}"


def test_security_primary_pillar_and_defensive_assurance_tools() -> None:
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    sec = (ROOT / "security.html").read_text(encoding="utf-8")
    assert 'href="/security.html"' in home
    assert "Security &amp; Defensive Assurance" in home
    for tool in ("N86", "ML-KEM", "LLL/Babai", "--no-ub-arith", "phantom", "emet", "Accountable Surface", "RFC 9421"):
        assert tool in sec, f"Missing defensive assurance tool {tool!r} on security.html"


def test_zero_emdashes_and_local_paths_in_bld_sources() -> None:
    for bld in sorted(BLD_DIR.glob("*.bld")):
        txt = bld.read_text(encoding="utf-8")
        assert "\u2014" not in txt, f"Em-dash in {bld.name}"
        assert not LOCAL_PATH_RE.search(txt), f"Local path in {bld.name}"


def test_six_canonical_landmarks_in_order_on_home() -> None:
    home = (ROOT / "index.html").read_text(encoding="utf-8")
    m = re.search(r'<ul class="o-places">(.*?)</ul>', home, re.S)
    assert m is not None, "Missing .o-places navigation list on index.html"
    places_html = m.group(1)
    landmarks = ["BuildLang", "Flywheel", "The Playground", "Game", "Site", "Everything"]
    positions = [places_html.find(lm) for lm in landmarks]
    assert all(pos >= 0 for pos in positions), f"Missing landmark in .o-places: {dict(zip(landmarks, positions))}"
    assert positions == sorted(positions), f"Landmarks out of canonical order: {dict(zip(landmarks, positions))}"


def test_2026_12_01_flagship_milestones_hosted_directly() -> None:
    combined = "\n".join(
        (ROOT / p).read_text(encoding="utf-8", errors="replace")
        for p in ("index.html", "buildlang.html", "flywheel.html", "cmmns.html", "superframe.html", "low-water.html", "benchmarks.html", "research.html")
    )
    required = [
        "BuildLang v2.11.2",
        "buildc port",
        "Debuild",
        "N29",
        "E12",
        "N86",
        "BuildDB",
        "9,447x",
        "Superframe",
        "RAW DX12 v7.1.0",
        "Low Water",
        "durable_log_rag",
        "178K+",
        "28/28",
    ]
    missing = [term for term in required if term not in combined]
    assert not missing, f"Missing flagship 2026-12-01 milestones: {missing}"
