#!/usr/bin/env python3
"""Rebuild career/v2 compiled artifacts (.txt, .docx, _ATS.pdf, BuildTeX _Designed.pdf)
from updated career/v2/*.md sources, wire Forest Management & DNR into hire.html /
world/site/resume-switcher.js, and strip personal/author metadata for CI.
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
from pypdf import PdfReader
from reportlab.lib.colors import HexColor
from reportlab.lib.pagesizes import letter
from reportlab.lib.styles import ParagraphStyle, getSampleStyleSheet
from reportlab.lib.units import inch
from reportlab.pdfgen import canvas
from reportlab.platypus import HRFlowable, Paragraph, SimpleDocTemplate, Spacer

ROOT = Path(__file__).resolve().parent.parent
V2_DIR = ROOT / "career" / "v2"
RECEIPTS_DIR = V2_DIR / "buildtex-receipts"

TARGETS = [
    ("Zain-Dana-Harper-Resume-Forest-Management-DNR", "Forest Management & WA DNR", 2),
    ("Zain-Dana-Harper-Resume-Forestry-Trades-Lead", "Urban Forestry & Field Crew Leader", 1),
    ("Zain-Dana-Harper-Cover-Letter-Forestry-Trades-Lead", "Forestry & Forest Management Cover Letter", 1),
    ("Zain-Dana-Harper-CV", "Curriculum Vitae", 4),
]

SOURCE_EPOCH = 1792713600
FIT = [(10.0, 13.4), (10.0, 12.8), (10.0, 12.4)]


class _CleanCanvas(canvas.Canvas):
    def __init__(self, *args: Any, **kwargs: Any) -> None:
        kwargs["invariant"] = 1
        super().__init__(*args, **kwargs)
        self.setAuthor("")
        self.setCreator("")
        self.setSubject("")
        self.setTitle("")


def strip_md(text: str) -> str:
    text = re.sub(r"\*\*(.+?)\*\*", r"\1", text)
    text = re.sub(r"\*(.+?)\*", r"\1", text)
    text = re.sub(r"`([^`]+)`", r"\1", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    return text.strip()


def md_to_rl_xml(text: str) -> str:
    text = text.replace("&", "&amp;").replace("<", "&lt;").replace(">", "&gt;")
    text = re.sub(r"\*\*(.+?)\*\*", r"<b>\1</b>", text)
    text = re.sub(r"\*(.+?)\*", r"<i>\1</i>", text)
    text = re.sub(r"`([^`]+)`", r"<font name='Courier'>\1</font>", text)
    text = re.sub(r"\[([^\]]+)\]\(([^)]+)\)", r"\1 (\2)", text)
    return text.strip()


def parse_markdown(md_text: str) -> list[tuple[str, str]]:
    blocks: list[tuple[str, str]] = []
    for raw_line in md_text.splitlines():
        line = raw_line.strip()
        if not line:
            continue
        if line.startswith("# "):
            blocks.append(("h1", line[2:].strip()))
        elif line.startswith("## "):
            blocks.append(("h2", line[3:].strip()))
        elif line.startswith("### "):
            blocks.append(("h3", line[4:].strip()))
        elif line.startswith("- "):
            blocks.append(("li", line[2:].strip()))
        else:
            blocks.append(("p", line))
    return blocks


def write_txt(blocks: list[tuple[str, str]], out_path: Path) -> None:
    lines: list[str] = []
    for kind, text in blocks:
        clean = strip_md(text)
        if kind == "h1":
            lines.append(clean.upper())
            lines.append("=" * len(clean))
        elif kind == "h2":
            lines.append("")
            lines.append(clean.upper())
            lines.append("-" * len(clean))
        elif kind == "h3":
            lines.append("")
            lines.append(clean)
        elif kind == "li":
            lines.append(f"- {clean}")
        else:
            lines.append(clean)
    out_path.write_text("\n".join(lines).strip() + "\n", encoding="utf-8")


def repack_docx_deterministic(path: Path) -> None:
    tmp = path.with_suffix(".tmp.docx")
    dt = datetime.fromtimestamp(SOURCE_EPOCH, tz=timezone.utc).timetuple()[:6]
    with zipfile.ZipFile(path, "r") as zin, zipfile.ZipFile(tmp, "w", zipfile.ZIP_DEFLATED) as zout:
        for item in sorted(zin.infolist(), key=lambda i: i.filename):
            data = zin.read(item.filename)
            zi = zipfile.ZipInfo(filename=item.filename, date_time=dt)
            zi.compress_type = zipfile.ZIP_DEFLATED
            zout.writestr(zi, data)
    os.replace(tmp, path)


def add_md_runs(paragraph: Any, text: str, font_name: str = "Arial", size_pt: float = 10.5) -> None:
    tokens = re.split(r"(\*\*[^*]+\*\*|\*[^*]+\*|`[^`]+`)", text)
    for tok in tokens:
        if not tok:
            continue
        bold = False
        italic = False
        val = tok
        if tok.startswith("**") and tok.endswith("**"):
            bold = True
            val = tok[2:-2]
        elif tok.startswith("*") and tok.endswith("*"):
            italic = True
            val = tok[1:-1]
        elif tok.startswith("`") and tok.endswith("`"):
            val = tok[1:-1]
        run = paragraph.add_run(val)
        run.bold = bold
        run.italic = italic
        run.font.name = font_name
        run.font.size = Pt(size_pt)


def write_docx(blocks: list[tuple[str, str]], out_path: Path) -> None:
    doc = Document()
    doc.core_properties.author = ""
    doc.core_properties.last_modified_by = ""
    doc.core_properties.title = ""
    doc.core_properties.comments = ""
    for sec in doc.sections:
        sec.page_width = Inches(8.5)
        sec.page_height = Inches(11.0)
        sec.top_margin = Inches(0.65)
        sec.bottom_margin = Inches(0.65)
        sec.left_margin = Inches(0.7)
        sec.right_margin = Inches(0.7)

    for kind, text in blocks:
        if kind == "h1":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(2)
            r = p.add_run(strip_md(text))
            r.bold = True
            r.font.name = "Arial"
            r.font.size = Pt(16)
            r.font.color.rgb = RGBColor(0x14, 0x24, 0x33)
        elif kind == "h2":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(9)
            p.paragraph_format.space_after = Pt(3)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(strip_md(text).upper())
            r.bold = True
            r.font.name = "Arial"
            r.font.size = Pt(10.5)
            r.font.color.rgb = RGBColor(0x1B, 0x3B, 0x5A)
        elif kind == "h3":
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(6)
            p.paragraph_format.space_after = Pt(1)
            p.paragraph_format.keep_with_next = True
            r = p.add_run(strip_md(text))
            r.bold = True
            r.font.name = "Arial"
            r.font.size = Pt(10.5)
        elif kind == "li":
            p = doc.add_paragraph(style="List Bullet")
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(2)
            add_md_runs(p, text, size_pt=10.0)
        else:
            p = doc.add_paragraph()
            p.paragraph_format.space_before = Pt(1)
            p.paragraph_format.space_after = Pt(4)
            add_md_runs(p, text, size_pt=10.0)

    doc.save(out_path)
    repack_docx_deterministic(out_path)


def write_pdf(blocks: list[tuple[str, str]], out_path: Path, designed: bool = False) -> int:
    styles = getSampleStyleSheet()
    accent = HexColor("#1B3B5A") if designed else HexColor("#111111")
    muted = HexColor("#4A5568") if designed else HexColor("#333333")
    rule_col = HexColor("#2C5282") if designed else HexColor("#CCCCCC")

    s_h1 = ParagraphStyle(
        "H1", parent=styles["Normal"], fontName="Helvetica-Bold",
        fontSize=16 if designed else 15, leading=20, textColor=accent, spaceAfter=2,
    )
    s_h2 = ParagraphStyle(
        "H2", parent=styles["Normal"], fontName="Helvetica-Bold",
        fontSize=10.5, leading=13, textColor=accent, spaceBefore=8, spaceAfter=2, keepWithNext=True,
    )
    s_h3 = ParagraphStyle(
        "H3", parent=styles["Normal"], fontName="Helvetica-Bold",
        fontSize=10, leading=13, textColor=HexColor("#111111"), spaceBefore=5, spaceAfter=1, keepWithNext=True,
    )
    s_p = ParagraphStyle(
        "Body", parent=styles["Normal"], fontName="Helvetica",
        fontSize=9.6 if designed else 9.8, leading=12.8 if designed else 13.0,
        textColor=HexColor("#1A202C"), spaceAfter=3.5,
    )
    s_li = ParagraphStyle(
        "Bullet", parent=s_p, leftIndent=12, firstLineIndent=-8, spaceAfter=2.2,
    )
    s_meta = ParagraphStyle(
        "Meta", parent=s_p, fontSize=9.0, leading=11.5, textColor=muted, spaceAfter=5,
    )

    story: list[Any] = []
    for idx, (kind, text) in enumerate(blocks):
        xml = md_to_rl_xml(text)
        if kind == "h1":
            story.append(Paragraph(xml, s_h1))
            if designed:
                story.append(HRFlowable(width="100%", thickness=1.2, color=rule_col, spaceBefore=2, spaceAfter=4))
        elif kind == "h2":
            story.append(Paragraph(xml.upper(), s_h2))
            if designed:
                story.append(HRFlowable(width="100%", thickness=0.6, color=rule_col, spaceBefore=0, spaceAfter=3))
        elif kind == "h3":
            story.append(Paragraph(xml, s_h3))
        elif kind == "li":
            story.append(Paragraph(f"• {xml}", s_li))
        else:
            style = s_meta if idx <= 2 else s_p
            story.append(Paragraph(xml, style))
            if idx == 0:
                story.append(Spacer(1, 2))

    margin = 0.62 * inch if designed else 0.65 * inch
    doc = SimpleDocTemplate(
        str(out_path), pagesize=letter,
        leftMargin=margin, rightMargin=margin, topMargin=margin, bottomMargin=margin,
    )
    doc.build(story, canvasmaker=_CleanCanvas)
    return len(PdfReader(str(out_path)).pages)


def build_buildtex_ir(title: str, blocks: list[tuple[str, str]]) -> str:
    clean = lambda s: " ".join(strip_md(s).replace("{", "{{").replace("}", "}}").replace("\t", " ").split())
    lines = [
        "#buildlang.doc/v0",
        f"meta\ttitle\t{clean(title)}",
        "meta\tauthor\tZain Dana Harper",
        "theme\tpress-resume",
    ]
    for idx, (kind, text) in enumerate(blocks):
        if kind == "h1":
            lines.append(f"block\th1\t{clean(text)}")
        elif idx == 1 and kind == "p":
            lines.append(f"block\tsubtitle\t{clean(text)}")
        else:
            lines.append(f"block\t{kind}\t{clean(text)}")
    return "\n".join(lines) + "\n"


def try_buildtex(blocks: list[tuple[str, str]], stem: str, title: str, page_target: int, out_pdf: Path) -> tuple[bool, int]:
    bt_dir = Path(os.environ.get("BUILDLANG_TYPESET_DIR", "/tmp/buildlang/typeset"))
    if not bt_dir.exists():
        return False, 0
    ir_path = V2_DIR / f"{stem}_Designed.doc.tsv"
    try:
        if str(bt_dir) not in sys.path:
            sys.path.insert(0, str(bt_dir))
        from buildtex.build import build as buildtex_build  # type: ignore

        ir_path.write_text(build_buildtex_ir(f"Zain Dana Harper | {title}", blocks), encoding="utf-8", newline="\n")
        out_base = str(out_pdf.with_suffix(""))
        last_res: dict[str, Any] = {}
        for size, lead in (FIT if page_target == 1 else FIT[:1]):
            sets = [f"base.size={size}", f"base.leading={lead}", "emboss.deboss_finish=inked"]
            last_res = buildtex_build(str(ir_path), out_base, "press-resume", sets, html=False)
            if last_res.get("facts", {}).get("pages", 99) <= page_target:
                break
        if out_pdf.exists() and out_pdf.stat().st_size > 1000:
            pages = len(PdfReader(str(out_pdf)).pages)
            RECEIPTS_DIR.mkdir(parents=True, exist_ok=True)
            receipt = {
                "schema": "buildlang.buildtex-receipt",
                "stem": stem,
                "theme": "press-resume",
                "pages": pages,
                "sha256": hashlib.sha256(out_pdf.read_bytes()).hexdigest(),
                "built_utc": datetime.now(timezone.utc).strftime("%Y-%m-%dT%H:%M:%SZ"),
            }
            (RECEIPTS_DIR / f"{stem}.buildtex.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")
            return True, pages
    except Exception as exc:
        print(f"[INFO] BuildTeX fallback for {stem}: {exc}")
    finally:
        if ir_path.exists():
            ir_path.unlink()
    return False, 0


def wire_hire_html() -> None:
    hire_path = ROOT / "hire.html"
    if not hire_path.exists():
        return
    txt = hire_path.read_text(encoding="utf-8")
    marker = "Zain-Dana-Harper-Resume-Forest-Management-DNR"
    if marker not in txt:
        anchor = '<span class="ds-term">Urban Forestry &amp; Trades Lead</span>'
        dnr_li = (
            '    <li><span class="ds-term">Forest Management &amp; WA DNR (New)</span>'
            '<span class="ds-gloss">'
            '<a href="/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_Designed.pdf" download>Designed PDF</a>, '
            '<a href="/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR_ATS.pdf" download>ATS PDF</a>, '
            '<a href="/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.docx" download>DOCX</a>, '
            '<a href="/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.md" download>Markdown</a>, '
            '<a href="/career/v2/Zain-Dana-Harper-Resume-Forest-Management-DNR.txt" download>Plain text</a>'
            '</span></li>\n'
        )
        if anchor in txt:
            idx = txt.index(anchor)
            li_start = txt.rfind("    <li>", 0, idx)
            if li_start != -1:
                txt = txt[:li_start] + dnr_li + txt[li_start:]
                hire_path.write_text(txt, encoding="utf-8")
                print("[OK] Wired Forest Management & WA DNR row into hire.html")


def main() -> int:
    for stem, title, page_target in TARGETS:
        md_path = V2_DIR / f"{stem}.md"
        if not md_path.exists():
            print(f"[SKIP] Missing {md_path}")
            continue
        blocks = parse_markdown(md_path.read_text(encoding="utf-8"))
        write_txt(blocks, V2_DIR / f"{stem}.txt")
        write_docx(blocks, V2_DIR / f"{stem}.docx")
        ats_pages = write_pdf(blocks, V2_DIR / f"{stem}_ATS.pdf", designed=False)
        des_pdf = V2_DIR / f"{stem}_Designed.pdf"
        used_bt, des_pages = try_buildtex(blocks, stem, title, page_target, des_pdf)
        if not used_bt:
            des_pages = write_pdf(blocks, des_pdf, designed=True)
        print(f"[OK] {stem}: ATS={ats_pages}p, Designed={des_pages}p (buildtex={used_bt})")

    wire_hire_html()
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
