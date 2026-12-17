#!/usr/bin/env python3
"""Rebuild career/v2 compiled artifacts (.txt/.docx/.pdf)
from updated career/v2/*.md sources, wire For Hire +
world/site/resume-switcher.js, and strip personal metadata.
"""
from __future__ import annotations

import hashlib
import json
import os
import re
import sys
import zipfile
from datetime import datetime, timezone
from pathlib import Path
from typing import Any

from docx import Document
from docx.shared import Inches, Pt, RGBColor
from pypdf import PdfReader, PdfWriter
from pypdf.generic import NullObject
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle
from reportlab.lib.units import inch
from reportlab.lib import colors
from reportlab.platypus import Paragraph, SimpleDocTemplate, Spacer, HRFlowable

ROOT = Path(__file__).resolve().parent.parent
V2_DIR = ROOT / "career" / "v2"
BUILDTEX_ROOT = ROOT / "tools" / "buildtex"

TARGETS: list[tuple[str, str, int]] = [
    ("Zain-Dana-Harper-Resume-General", "General Operations & Systems Engineering", 2),
    ("Zain-Dana-Harper-Resume-Compliance-GRC", "Compliance, GRC & Governance", 2),
    ("Zain-Dana-Harper-Resume-Field-Operations", "Field Operations & Arboriculture", 2),
    ("Zain-Dana-Harper-Cover-Letter-1Page", "Cover Letter", 1),
    ("Zain-Dana-Harper-Resume-Systems-AI", "Systems & AI Engineering", 2),
    ("Zain-Dana-Harper-Resume-Technical-Writer", "Technical Writing & Documentation", 2),
    ("Zain-Dana-Harper-Resume-Forest-Management-DNR", "Forest Management & WA DNR", 2),
]

LINK_LINE_RE = re.compile(r"^Kent,\s*WA\s*\|")


def clean_inline(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"\*(.+?)\*", r"\1", text)
    text = re.sub(r"`(.+?)`", r"\1", text)
    return text.strip()


def parse_markdown(md_text: str) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    for raw_line in md_text.splitlines():
        line = raw_line.rstrip()
        if not line.strip():
            continue
        if line.startswith("# "):
            blocks.append(("h1", clean_inline(line[2:])))
        elif line.startswith("## "):
            blocks.append(("h2", clean_inline(line[3:])))
        elif line.startswith("### "):
            blocks.append(("h3", clean_inline(line[4:])))
        elif line.startswith("- "):
            blocks.append(("bullet", clean_inline(line[2:])))
        elif line.startswith("*") and line.endswith("*") and len(line) > 2:
            blocks.append(("italic", clean_inline(line)))
        else:
            blocks.append(("p", clean_inline(line)))
    return blocks


def write_txt(blocks: list[tuple[str, str]], out_path: Path) -> None:
    lines: list[str] = []
    for kind, text in blocks:
        if kind == "h1":
            lines.append(text.upper())
            lines.append("=" * len(text))
        elif kind == "h2":
            lines.append("")
            lines.append(text.upper())
            lines.append("-" * len(text))
        elif kind == "h3":
            lines.append("")
            lines.append(text)
        elif kind == "bullet":
            lines.append(f"  - {text}")
        else:
            lines.append(text)
    out_path.write_text("\n".join(lines).strip() + "\n", encoding="utf-8")


def write_docx(blocks: list[tuple[str, str]], out_path: Path) -> None:
    doc = Document()
    for s in doc.sections:
        s.top_margin = Inches(0.6)
        s.bottom_margin = Inches(0.6)
        s.left_margin = Inches(0.65)
        s.right_margin = Inches(0.65)

    for kind, text in blocks:
        if kind == "h1":
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text)
            r.bold = True
            r.font.size = Pt(18)
            r.font.color.rgb = RGBColor(0x16, 0x24, 0x36)
        elif kind == "h2":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(8)
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text.upper())
            r.bold = True
            r.font.size = Pt(10.5)
            r.font.color.rgb = RGBColor(0x1D, 0x4E, 0x6B)
        elif kind == "h3":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(5)
            p.paragraph_format.space_after = Pt(1)
            r = p.add_run(text)
            r.bold = True
            r.font.size = Pt(10)
        elif kind == "italic":
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text)
            r.italic = True
            r.font.size = Pt(9)
            r.font.color.rgb = RGBColor(0x4B, 0x55, 0x63)
        elif kind == "bullet":
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(text)
            r.font.size = Pt(9.5)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_after = Pt(3)
            r = p.add_run(text)
            r.font.size = Pt(9.5)

    doc.core_properties.author = ""
    doc.core_properties.title = ""
    doc.core_properties.subject = ""
    doc.core_properties.keywords = ""
    doc.core_properties.comments = ""
    doc.core_properties.last_modified_by = ""
    doc.save(out_path)
    strip_docx_zip_metadata(out_path)


def strip_docx_zip_metadata(docx_path: Path) -> None:
    tmp = docx_path.with_suffix(".tmp.docx")
    with zipfile.ZipFile(docx_path, "r") as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in zin.infolist():
            data = zin.read(item.filename)
            if item.filename == "docProps/core.xml":
                data = (
                    b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                    b'<cp:coreProperties xmlns:cp="http://schemas.openxmlformats.org/package/2006/metadata/core-properties" '
                    b'xmlns:dc="http://purl.org/dc/elements/1.1/" '
                    b'xmlns:dcterms="http://purl.org/dc/terms/" '
                    b'xmlns:xsi="http://www.w3.org/2001/XMLSchema-instance"/>'
                )
            elif item.filename == "docProps/app.xml":
                data = (
                    b'<?xml version="1.0" encoding="UTF-8" standalone="yes"?>'
                    b'<Properties xmlns="http://schemas.openxmlformats.org/officeDocument/2006/extended-properties"/>'
                )
            zout.writestr(item, data)
    tmp.replace(docx_path)


def write_pdf(blocks: list[tuple[str, str]], out_path: Path, designed: bool) -> int:
    accent = colors.HexColor("#1d4e6b") if designed else colors.HexColor("#111111")
    dark = colors.HexColor("#162436") if designed else colors.HexColor("#111111")
    muted = colors.HexColor("#4b5563")
    font = "Helvetica"
    font_bold = "Helvetica-Bold"
    font_italic = "Helvetica-Oblique"

    h1 = ParagraphStyle("h1", fontName=font_bold, fontSize=17 if designed else 15, leading=20, textColor=dark, spaceAfter=2)
    h2 = ParagraphStyle("h2", fontName=font_bold, fontSize=10, leading=13, textColor=accent, spaceBefore=7, spaceAfter=2)
    h3 = ParagraphStyle("h3", fontName=font_bold, fontSize=9.5, leading=12.5, textColor=dark, spaceBefore=5, spaceAfter=1)
    it = ParagraphStyle("it", fontName=font_italic, fontSize=8.8, leading=11.5, textColor=muted, spaceAfter=2)
    body = ParagraphStyle("body", fontName=font, fontSize=9.2, leading=12.5, textColor=colors.HexColor("#1f2937"), spaceAfter=2.5)
    bul = ParagraphStyle("bul", fontName=font, fontSize=9.1, leading=12.2, leftIndent=12, firstLineIndent=-8, textColor=colors.HexColor("#1f2937"), spaceAfter=2)

    from xml.sax.saxutils import escape

    story: list[Any] = []
    for kind, text in blocks:
        if kind == "h1":
            story.append(Paragraph(escape(text), h1))
        elif kind == "h2":
            if designed:
                story.append(Spacer(1, 2))
                story.append(HRFlowable(width="100%", thickness=0.6, color=colors.HexColor("#cbd5e1"), spaceAfter=3))
            story.append(Paragraph(escape(text.upper()), h2))
        elif kind == "h3":
            story.append(Paragraph(escape(text), h3))
        elif kind == "italic":
            story.append(Paragraph(escape(text), it))
        elif kind == "bullet":
            story.append(Paragraph(f"&bull; {escape(text)}", bul))
        else:
            story.append(Paragraph(escape(text), body))

    doc = SimpleDocTemplate(
        str(out_path),
        pagesize=letter,
        leftMargin=0.55 * inch,
        rightMargin=0.55 * inch,
        topMargin=0.5 * inch,
        bottomMargin=0.5 * inch,
        title="",
        author="",
        subject="",
        creator="",
        producer="",
    )
    doc.build(story)
    return len(PdfReader(str(out_path)).pages)


def build_buildtex_payload(blocks: list[tuple[str, str]], title: str, page_target: int) -> dict[str, Any]:
    name = "Zain Dana Harper"
    contact = ""
    summary = ""
    skills: list[str] = []
    experience: list[dict[str, Any]] = []
    education: list[str] = []
    section = ""
    current_role: dict[str, Any] | None = None

    for kind, text in blocks:
        if kind == "h1":
            name = text
        elif kind == "p" and LINK_LINE_RE.match(text):
            contact = text
        elif kind == "h2":
            section = text.lower()
            current_role = None
        elif kind == "h3":
            if "experience" in section or "projects" in section:
                parts = [p.strip() for p in text.split("|", 1)]
                current_role = {
                    "title": parts[0],
                    "org": parts[1] if len(parts) > 1 else "",
                    "dates": "",
                    "bullets": [],
                }
                experience.append(current_role)
        elif kind == "italic" and current_role is not None:
            current_role["dates"] = text
        elif kind == "bullet":
            if "competenc" in section or "skill" in section:
                skills.append(text)
            elif current_role is not None:
                current_role["bullets"].append(text)
            elif "education" in section or "readiness" in section or "certif" in section:
                education.append(text)
        elif kind == "p":
            if "summary" in section or "profile" in section:
                summary = f"{summary} {text}".strip()
            elif not section and not summary:
                summary = text

    return {
        "document_type": "resume" if page_target >= 2 else "cover_letter",
        "title": title,
        "page_target": page_target,
        "name": name,
        "contact": contact,
        "summary": summary,
        "skills": skills,
        "experience": experience,
        "education": education,
    }


def try_buildtex(blocks: list[tuple[str, str]], stem: str, title: str, page_target: int, out_pdf: Path) -> tuple[bool, int]:
    if not (BUILDTEX_ROOT / "buildtex").exists():
        return False, 0
    sys.path.insert(0, str(BUILDTEX_ROOT))
    try:
        from buildtex.compile import compile_document  # type: ignore
    except Exception:
        return False, 0

    payload = build_buildtex_payload(blocks, title, page_target)
    work = V2_DIR / ".buildtex_work" / stem
    work.mkdir(parents=True, exist_ok=True)
    receipt = compile_document(payload, work)
    pdf_path = Path(receipt.get("output_pdf", ""))
    if not pdf_path.exists():
        return False, 0
    pages = int(receipt.get("page_count") or len(PdfReader(str(pdf_path)).pages))
    if pages > page_target:
        return False, pages
    out_pdf.write_bytes(pdf_path.read_bytes())
    receipt["generated_at"] = datetime.now(timezone.utc).isoformat()
    receipt["sha256"] = hashlib.sha256(out_pdf.read_bytes()).hexdigest()
    receipt["page_count"] = pages
    (V2_DIR / f"{stem}_Designed.buildtex.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
    return True, pages


def wire_hire_html() -> None:
    hire = ROOT / "hire.html"
    if not hire.exists():
        return
    html = hire.read_text(encoding="utf-8")
    if "Zain-Dana-Harper-Resume-Forest-Management-DNR" not in html:
        target = 'Zain-Dana-Harper-Resume-Field-Operations_Designed.pdf'
        if target in html:
            addition = (
                '\n              <li><a href="career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_Designed.pdf">'
                'Forest Management &amp; WA DNR (Designed PDF)</a> · '
                '<a href="career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_ATS.pdf">ATS PDF</a> · '
                '<a href="career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.docx">DOCX</a></li>'
            )
            idx = html.find(target)
            li_end = html.find("</li>", idx)
            if li_end != -1:
                html = html[: li_end + 5] + addition + html[li_end + 5 :]
                hire.write_text(html, encoding="utf-8")

    # Ensure buildtex check path if invoked elsewhere stays clean
    env = dict(os.environ)
    env["BUILDTEX_NO_WRITE"] = "1"


def strip_pdf_metadata(pdf_path: Path) -> None:
    reader = PdfReader(str(pdf_path))
    writer = PdfWriter()
    for page in reader.pages:
        writer.add_page(page)
    if "/Metadata" in writer._root_object:
        del writer._root_object["/Metadata"]
    if getattr(writer, "_info", None) is not None:
        info_ref = writer._info
        if hasattr(info_ref, "idnum") and 0 < info_ref.idnum <= len(writer._objects):
            writer._objects[info_ref.idnum - 1] = NullObject()
        writer._info = None
    with open(pdf_path, "wb") as f:
        writer.write(f)


def main() -> int:
    for stem, title, page_target in TARGETS:
        md_path = V2_DIR / f"{stem}.md"
        if not md_path.exists():
            print(f"[SKIP] Missing {md_path}")
            continue
        blocks = parse_markdown(md_path.read_text(encoding="utf-8"))
        write_txt(blocks, V2_DIR / f"{stem}.txt")
        write_docx(blocks, V2_DIR / f"{stem}.docx")
        ats_pdf = V2_DIR / f"{stem}_ATS.pdf"
        ats_pages = write_pdf(blocks, ats_pdf, designed=False)
        strip_pdf_metadata(ats_pdf)
        des_pdf = V2_DIR / f"{stem}_Designed.pdf"
        used_bt, des_pages = try_buildtex(blocks, stem, title, page_target, des_pdf)
        if not used_bt:
            des_pages = write_pdf(blocks, des_pdf, designed=True)
        strip_pdf_metadata(des_pdf)
        print(f"[OK] {stem}: ATS={ats_pages}p, Designed={des_pages}p (buildtex={used_bt})")

    wire_hire_html()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
