"""Live-tree contracts for the Flywheel-first Retro Systems Lab release."""

from __future__ import annotations

import hashlib
import json
import struct
from html.parser import HTMLParser
from pathlib import Path
from urllib.parse import urlsplit

from ident_markup import without_idents


ROOT = Path(__file__).resolve().parents[1]
PILLAR_PAGES = (
    "flywheel.html",
    "engine-revival.html",
    "brender-archival.html",
)
LAB_PAGES = (
    "engine-revival.html",
    "brender-archival.html",
)
LAB_LINKS = set(LAB_PAGES) | {"/playground/?room=shader#shader"}
MEDIA_MANIFEST = ROOT / "media" / "retro-systems-lab" / "manifest.json"


class _References(HTMLParser):
    def __init__(self) -> None:
        super().__init__()
        self.references: list[str] = []
        self.images: list[dict[str, str | None]] = []

    def handle_starttag(self, tag: str, attrs: list[tuple[str, str | None]]) -> None:
        values = dict(attrs)
        for attribute in ("href", "src"):
            value = values.get(attribute)
            if value:
                self.references.append(value)
        if tag == "img":
            self.images.append(values)


# 2026-10-26: the React home moved to workshop.html when the home became the world's entrance (index.html).
def _local_path(reference: str) -> Path | None:
    parsed = urlsplit(reference)
    if parsed.scheme or parsed.netloc or reference.startswith(("mailto:", "#")):
        return None
    relative = parsed.path.lstrip("/")
    if not relative:
        relative = "index.html"
    if relative.endswith("/"):
        relative += "index.html"
    return ROOT / relative


def _sha256(path: Path) -> str:
    return hashlib.sha256(path.read_bytes()).hexdigest()


def _png_dimensions(path: Path) -> tuple[int, int]:
    payload = path.read_bytes()
    assert payload.startswith(b"\x89PNG\r\n\x1a\n"), path
    return struct.unpack(">II", payload[16:24])


def test_product_and_retro_pillar_routes_resolve_with_reciprocal_navigation() -> None:
    # 2026-12-01: retro.html moved to kind="moved" in site-src/world/addresses.json -> /playground/?room=shader#shader
    ledger = json.loads((ROOT / "site-src/world/addresses.json").read_text(encoding="utf-8"))
    retro_row = next(r for r in ledger["rows"] if r["path"] == "/retro.html")
    assert retro_row["kind"] == "moved" and retro_row["to"] == "/playground/?room=shader#shader"
    for relative in PILLAR_PAGES:
        page = ROOT / relative
        assert page.is_file(), relative
        source = page.read_text(encoding="utf-8")
        parser = _References()
        parser.feed(source)

        unresolved = sorted(
            reference
            for reference in parser.references
            if (target := _local_path(reference)) is not None and not target.is_file()
        )
        assert not unresolved, f"{relative} has unresolved local references: {unresolved}"

        if relative in LAB_PAGES:
            assert (LAB_LINKS - {relative}) <= set(parser.references), relative
        if parser.images:
            assert all(image.get("alt", "").strip() for image in parser.images), relative


def test_home_bundle_is_atomic_and_all_referenced_assets_exist() -> None:
    source = (ROOT / "workshop.html").read_text(encoding="utf-8")
    parser = _References()
    parser.feed(source)

    bundles = [
        reference
        for reference in parser.references
        if reference.startswith("/assets/index-")
    ]
    assert len(bundles) == 2, bundles
    assert {Path(urlsplit(reference).path).suffix for reference in bundles} == {".js", ".css"}
    assert all((_local_path(reference) or Path()).is_file() for reference in bundles)


def test_flywheel_primary_page_uses_the_current_release_route() -> None:
    source = without_idents((ROOT / "flywheel.html").read_text(encoding="utf-8"))
    registry = json.loads((ROOT / "system/systems.json").read_text(encoding="utf-8"))
    flywheel = next(system for system in registry["systems"] if system["id"] == "flywheel")

    assert flywheel["entryCommand"] == "pip install flywheel-verify"
    release_section = source[source.index('<section class="mv" id="next-release"'):]
    release_section = release_section[: release_section.index("</section>")]
    # 2026-09-25 round 3: the companion products share #companions; Service Desk keeps its row id.
    service_desk_section = source[source.index('<section class="mv" id="companions"'):]
    service_desk_section = service_desk_section[: service_desk_section.index("</section>")]
    # 2026-09-28: refresh the current release, retaining dated corrections and add-ons.
    # 2026-11-21: 2.0.0 is the current release; the page keeps earlier releases as history.
    assert 'href="#next-release">2.0.0 release</a>' in source or 'href="#next-release">1.9.0 release</a>' in source
    assert "0.6 candidate" not in source
    assert "Install the Python engine from PyPI" in release_section
    assert "/releases/download/v2.0.0/SHA256SUMS.txt" in release_section or "/releases/download/v1.9.0/SHA256SUMS.txt" in release_section
    assert "a91b9bc71862f89b72c1a4655576134bbd0cd0d762128c9b05a1f186304a2881" not in release_section
    assert "The installer is unsigned" in release_section
    assert "pip install flywheel-verify" in source
    assert "flywheel up" in source
    assert "Windows desktop: 2.0.0" in source or "Windows desktop: 1.9.0" in source
    assert "Flywheel-Setup-2.0.0-x64.exe" in source or "Flywheel-Setup-1.9.0-x64.exe" in source
    assert "/releases/download/v2.0.0" in source or "/releases/download/v1.9.0" in source
    assert "/releases/download/v1.1.0" not in source
    assert "Flywheel-Setup-0.6.0-x64.exe" not in source
    assert "Service Desk Incident Environment 0.1.0" in service_desk_section
    assert "flywheel_env_service_desk_incident-0.1.0-py3-none-any.whl" in service_desk_section
    assert "flywheel_env_service_desk_incident-0.1.0.tar.gz" in service_desk_section
    assert "service-desk-incident-env e2e --out ./incident-runs" in service_desk_section
    assert "service-desk-incident-env verify RETURNED_ARTIFACT_DIR --recompute --json" in service_desk_section
    assert "Windows Server runner and a stub model" in release_section
    # 2026-10-23 plain-copy rewrite: setup needs stay; caveat lines were cut.
    assert "Index needs Git" in release_section
    assert "Telos was not in the build that the installed-app check ran on" in release_section
    assert "Known issues" in release_section
    assert "flywheel-desktop" not in source
    assert "v0.2.2" not in source
    assert "v0.3.10" not in source


def test_retro_media_manifest_matches_public_artifacts() -> None:
    manifest = json.loads(MEDIA_MANIFEST.read_text(encoding="utf-8"))
    assert manifest["schema"] == "harperz9-retro-systems-lab-media/v1"

    records = manifest["media"]
    assert {record["id"] for record in records} == {
        "retro-play-capture",
        "engine-preserve-capture",
        "brender-verify-capture",
        "retro-crossover-capture",
        "engine-revival-card",
        "brender-archival-card",
    }
    for record in records:
        path = ROOT / record["href"].lstrip("/")
        assert path.is_file(), record["href"]
        assert path.stat().st_size == record["bytes"], record["id"]
        assert path.stat().st_size <= record["byteBudget"], record["id"]
        assert _sha256(path) == record["sha256"], record["id"]
        assert record["alt"].strip(), record["id"]
        assert record["caption"].strip(), record["id"]
        assert record["provenance"].strip(), record["id"]
        assert record["sourceFiles"], record["id"]
        assert record["limitations"], record["id"]
        assert "does not prove" in " ".join(record["limitations"]).lower(), record["id"]
        if path.suffix == ".png":
            assert _png_dimensions(path) == (record["width"], record["height"])


def test_retro_release_surfaces_do_not_expose_owner_local_paths() -> None:
    payload = "\n".join(
        (ROOT / relative).read_text(encoding="utf-8")
        for relative in (*PILLAR_PAGES, "media/retro-systems-lab/manifest.json")
    ).lower()
    for blocked in ("c:/", "c:\\", "/users/zain", "file://"):
        assert blocked not in payload
