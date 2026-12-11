"""
Word (.docx) Final Report Generator for:
微控制器與實習 — 鄉間平交道智慧柵欄系統（Arduino Uno 非阻塞控制與互動式硬體模擬）
"""

from pathlib import Path
from docx import Document
from docx.enum.table import WD_ALIGN_VERTICAL, WD_TABLE_ALIGNMENT
from docx.enum.text import WD_ALIGN_PARAGRAPH
from docx.oxml import OxmlElement, parse_xml
from docx.oxml.ns import nsdecls, qn
from docx.shared import Cm, Pt, RGBColor

# Unified Color Palette
HEX_NAVY = "1E3A8A"
HEX_TEAL = "0F766E"
HEX_RED = "DC2626"
HEX_GREEN = "16A34A"
HEX_AMBER = "B45309"
HEX_CREAM = "F9F7F2"
HEX_SLATE_BG = "F1F5F9"
HEX_BORDER = "CBD5E1"
HEX_CALLOUT_BG = "EFF6FF"
HEX_WARN_BG = "FFFBEB"
HEX_TEAL_BG = "F0FDFA"

RGB_NAVY = RGBColor(0x1E, 0x3A, 0x8A)
RGB_TEAL = RGBColor(0x0F, 0x76, 0x6E)
RGB_RED = RGBColor(0xDC, 0x26, 0x26)
RGB_GREEN = RGBColor(0x16, 0xA3, 0x4A)
RGB_INK = RGBColor(0x1E, 0x29, 0x3B)
RGB_MUTED = RGBColor(0x47, 0x55, 0x69)
RGB_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
RGB_AMBER = RGBColor(0x92, 0x40, 0x0E)

FONT_ZH = "Microsoft JhengHei"
FONT_EN = "Arial"
FONT_CODE = "Consolas"

FULL_AUTHOR_LINE = "中信科技大學 機械工程系｜機械三忠 41302002 陳昶元"


def set_run_font(
    run,
    size_pt=10.5,
    bold=False,
    italic=False,
    color=RGB_INK,
    latin_font=FONT_EN,
    zh_font=FONT_ZH,
):
    """Apply explicit ASCII + EastAsia font attributes so Windows Word renders Microsoft JhengHei."""
    run.font.size = Pt(size_pt)
    run.bold = bold
    run.italic = italic
    run.font.color.rgb = color
    run.font.name = latin_font
    rpr = run._r.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    rfonts.set(qn("w:ascii"), latin_font)
    rfonts.set(qn("w:hAnsi"), latin_font)
    rfonts.set(qn("w:eastAsia"), zh_font)
    rfonts.set(qn("w:cs"), latin_font)


def set_cell_shading(cell, fill_hex: str):
    tc_pr = cell._tc.get_or_add_tcPr()
    shd = parse_xml(f'<w:shd {nsdecls("w")} w:fill="{fill_hex}"/>')
    tc_pr.append(shd)


def set_cell_margins(cell, top=95, bottom=95, left=130, right=130):
    tc_pr = cell._tc.get_or_add_tcPr()
    tc_mar = OxmlElement("w:tcMar")
    for side, val in (("top", top), ("bottom", bottom), ("left", left), ("right", right)):
        node = OxmlElement(f"w:{side}")
        node.set(qn("w:w"), str(val))
        node.set(qn("w:type"), "dxa")
        tc_mar.append(node)
    tc_pr.append(tc_mar)


def set_table_borders(table, color=HEX_BORDER, sz="4", val="single"):
    tbl_pr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:left w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:insideH w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:insideV w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f"</w:tblBorders>"
    )
    tbl_pr.append(borders)


def set_table_top_border_only(table, color=HEX_BORDER, sz="6"):
    tbl_pr = table._tbl.tblPr
    borders = parse_xml(
        f'<w:tblBorders {nsdecls("w")}>'
        f'  <w:top w:val="single" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:bottom w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'  <w:left w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'  <w:right w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'  <w:insideH w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f'  <w:insideV w:val="none" w:sz="0" w:space="0" w:color="auto"/>'
        f"</w:tblBorders>"
    )
    tbl_pr.append(borders)


def set_cell_borders(cell, color=HEX_NAVY, sz="8", val="single", left_sz=None, left_color=None):
    tc_pr = cell._tc.get_or_add_tcPr()
    l_sz = left_sz or sz
    l_col = left_color or color
    borders = parse_xml(
        f'<w:tcBorders {nsdecls("w")}>'
        f'  <w:top w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:bottom w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f'  <w:left w:val="{val if left_sz is None else "single"}" w:sz="{l_sz}" w:space="0" w:color="{l_col}"/>'
        f'  <w:right w:val="{val}" w:sz="{sz}" w:space="0" w:color="{color}"/>'
        f"</w:tcBorders>"
    )
    tc_pr.append(borders)


def set_row_cant_split(row):
    tr_pr = row._tr.get_or_add_trPr()
    tr_pr.append(OxmlElement("w:cantSplit"))


def set_row_header(row):
    tr_pr = row._tr.get_or_add_trPr()
    tr_pr.append(OxmlElement("w:tblHeader"))


def set_row_height_at_least(row, cm_height: float):
    tr_pr = row._tr.get_or_add_trPr()
    tr_h = OxmlElement("w:trHeight")
    tr_h.set(qn("w:val"), str(int(cm_height * 567)))
    tr_h.set(qn("w:hRule"), "atLeast")
    tr_pr.append(tr_h)


def set_paragraph_bottom_border(paragraph, color=HEX_NAVY, sz="12"):
    p_pr = paragraph._p.get_or_add_pPr()
    p_bdr = parse_xml(
        f'<w:pBdr {nsdecls("w")}>'
        f'  <w:bottom w:val="single" w:sz="{sz}" w:space="4" w:color="{color}"/>'
        f"</w:pBdr>"
    )
    p_pr.append(p_bdr)


def add_field(paragraph, field_name: str, size_pt=9, color=RGB_NAVY):
    run = paragraph.add_run()
    set_run_font(run, size_pt=size_pt, bold=True, color=color, latin_font=FONT_EN)
    fld_begin = OxmlElement("w:fldChar")
    fld_begin.set(qn("w:fldCharType"), "begin")
    instr = OxmlElement("w:instrText")
    instr.set(qn("xml:space"), "preserve")
    instr.text = f" {field_name} "
    fld_sep = OxmlElement("w:fldChar")
    fld_sep.set(qn("w:fldCharType"), "separate")
    fld_end = OxmlElement("w:fldChar")
    fld_end.set(qn("w:fldCharType"), "end")
    run._r.append(fld_begin)
    run._r.append(instr)
    run._r.append(fld_sep)
    run._r.append(fld_end)


def add_section_heading(doc: Document, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(14)
    p.paragraph_format.space_after = Pt(6)
    p.paragraph_format.keep_with_next = True
    set_paragraph_bottom_border(p, color=HEX_NAVY, sz="12")
    r_bar = p.add_run("▎")
    set_run_font(r_bar, size_pt=14, bold=True, color=RGB_TEAL)
    r_txt = p.add_run(title)
    set_run_font(r_txt, size_pt=14, bold=True, color=RGB_NAVY)
    return p


def add_subheading(doc: Document, title: str):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(10)
    p.paragraph_format.space_after = Pt(4)
    p.paragraph_format.keep_with_next = True
    r = p.add_run(title)
    set_run_font(r, size_pt=11.5, bold=True, color=RGB_TEAL)
    return p


def add_body(doc: Document, text: str, space_after=6):
    p = doc.add_paragraph()
    p.paragraph_format.space_before = Pt(0)
    p.paragraph_format.space_after = Pt(space_after)
    p.paragraph_format.line_spacing = 1.38
    r = p.add_run(text)
    set_run_font(r, size_pt=10.5, color=RGB_INK)
    return p


def add_bullet(doc: Document, lead: str, detail: str):
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.55)
    p.paragraph_format.first_line_indent = Cm(-0.35)
    p.paragraph_format.space_before = Pt(1)
    p.paragraph_format.space_after = Pt(3.5)
    p.paragraph_format.line_spacing = 1.32
    r_dot = p.add_run("▪  ")
    set_run_font(r_dot, size_pt=10, bold=True, color=RGB_TEAL)
    r_lead = p.add_run(lead)
    set_run_font(r_lead, size_pt=10.5, bold=True, color=RGB_NAVY)
    r_det = p.add_run(detail)
    set_run_font(r_det, size_pt=10.5, color=RGB_INK)
    return p


def add_ieee_reference(
    doc: Document,
    index_tag: str,
    author_org: str,
    quoted_title: str,
    doc_meta: str,
    url: str,
    accessed: str = "擷取日期：2026 年 12 月",
):
    """Standard IEEE reference entry with hanging indent, doc ID, URL, and access date."""
    p = doc.add_paragraph()
    p.paragraph_format.left_indent = Cm(0.95)
    p.paragraph_format.first_line_indent = Cm(-0.95)
    p.paragraph_format.space_before = Pt(1.5)
    p.paragraph_format.space_after = Pt(4.5)
    p.paragraph_format.line_spacing = 1.30

    r_idx = p.add_run(f"{index_tag} ")
    set_run_font(r_idx, size_pt=9.8, bold=True, color=RGB_NAVY, latin_font=FONT_CODE)
    r_auth = p.add_run(f"{author_org}, ")
    set_run_font(r_auth, size_pt=9.8, color=RGB_INK, latin_font=FONT_EN)
    r_title = p.add_run(f'"{quoted_title}," ')
    set_run_font(r_title, size_pt=9.8, italic=True, color=RGB_INK, latin_font=FONT_EN)
    r_meta = p.add_run(f"{doc_meta}. [Online]. Available: ")
    set_run_font(r_meta, size_pt=9.8, color=RGB_INK, latin_font=FONT_EN)
    r_url = p.add_run(url)
    set_run_font(r_url, size_pt=9.2, color=RGB_TEAL, latin_font=FONT_CODE)
    r_acc = p.add_run(f" ({accessed}).")
    set_run_font(r_acc, size_pt=9.5, color=RGB_MUTED, latin_font=FONT_EN)
    return p


def add_callout_box(
    doc: Document,
    title: str,
    lines: list[str],
    fill_hex=HEX_CALLOUT_BG,
    border_hex=HEX_NAVY,
    title_rgb=RGB_NAVY,
):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    cell = tbl.cell(0, 0)
    cell.width = Cm(16.6)
    set_cell_shading(cell, fill_hex)
    set_cell_margins(cell, top=110, bottom=110, left=180, right=160)
    set_cell_borders(cell, color=border_hex, sz="4", val="dashed", left_sz="24", left_color=border_hex)
    set_row_cant_split(tbl.rows[0])

    p0 = cell.paragraphs[0]
    p0.paragraph_format.space_before = Pt(0)
    p0.paragraph_format.space_after = Pt(4)
    r0 = p0.add_run(title)
    set_run_font(r0, size_pt=10.5, bold=True, color=title_rgb)

    for idx, line in enumerate(lines):
        p = cell.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(2.5 if idx < len(lines) - 1 else 0)
        p.paragraph_format.line_spacing = 1.3
        r = p.add_run(line)
        set_run_font(r, size_pt=9.8, color=RGB_INK)

    spacer = doc.add_paragraph()
    spacer.paragraph_format.space_before = Pt(0)
    spacer.paragraph_format.space_after = Pt(4)


def add_photo_placeholder_box(doc: Document, title: str, subtitle: str):
    tbl = doc.add_table(rows=1, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    row = tbl.rows[0]
    set_row_cant_split(row)
    set_row_height_at_least(row, 4.6)

    cell = tbl.cell(0, 0)
    cell.width = Cm(16.6)
    cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_cell_shading(cell, HEX_CREAM)
    set_cell_margins(cell, top=180, bottom=180, left=200, right=200)
    set_cell_borders(cell, color=HEX_NAVY, sz="10", val="dashed")

    p0 = cell.paragraphs[0]
    p0.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p0.paragraph_format.space_before = Pt(0)
    p0.paragraph_format.space_after = Pt(6)
    r0 = p0.add_run(title)
    set_run_font(r0, size_pt=12, bold=True, color=RGB_NAVY)

    p1 = cell.add_paragraph()
    p1.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p1.paragraph_format.space_before = Pt(0)
    p1.paragraph_format.space_after = Pt(0)
    p1.paragraph_format.line_spacing = 1.3
    r1 = p1.add_run(subtitle)
    set_run_font(r1, size_pt=9.5, color=RGB_MUTED)

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)


def add_styled_table(
    doc: Document,
    headers: list[str],
    rows_data: list[list[str]],
    col_widths_cm: list[float],
    code_cols: set[int] | None = None,
    center_cols: set[int] | None = None,
):
    code_cols = code_cols or set()
    center_cols = center_cols or set()
    tbl = doc.add_table(rows=len(rows_data) + 1, cols=len(headers))
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    set_table_borders(tbl, color=HEX_BORDER, sz="4")

    hdr_row = tbl.rows[0]
    set_row_header(hdr_row)
    set_row_cant_split(hdr_row)
    for c_idx, h_text in enumerate(headers):
        cell = hdr_row.cells[c_idx]
        cell.width = Cm(col_widths_cm[c_idx])
        cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
        set_cell_shading(cell, HEX_NAVY)
        set_cell_margins(cell, top=100, bottom=100, left=100, right=100)
        p = cell.paragraphs[0]
        p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx in center_cols else WD_ALIGN_PARAGRAPH.LEFT
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        r = p.add_run(h_text)
        set_run_font(r, size_pt=9.5, bold=True, color=RGB_WHITE)

    for r_idx, r_vals in enumerate(rows_data):
        row = tbl.rows[r_idx + 1]
        set_row_cant_split(row)
        bg = HEX_SLATE_BG if r_idx % 2 == 1 else "FFFFFF"
        for c_idx, val in enumerate(r_vals):
            cell = row.cells[c_idx]
            cell.width = Cm(col_widths_cm[c_idx])
            cell.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
            set_cell_shading(cell, bg)
            set_cell_margins(cell, top=80, bottom=80, left=100, right=100)
            p = cell.paragraphs[0]
            p.alignment = WD_ALIGN_PARAGRAPH.CENTER if c_idx in center_cols else WD_ALIGN_PARAGRAPH.LEFT
            p.paragraph_format.space_before = Pt(0)
            p.paragraph_format.space_after = Pt(0)
            p.paragraph_format.line_spacing = 1.24
            r = p.add_run(val)
            is_pass = val.strip().startswith("PASS")
            txt_color = RGB_GREEN if is_pass else (RGB_NAVY if c_idx == 0 else RGB_INK)
            set_run_font(
                r,
                size_pt=9.1,
                bold=(c_idx == 0 or is_pass),
                color=txt_color,
                latin_font=FONT_CODE if c_idx in code_cols else FONT_EN,
            )

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)
    return tbl


def add_figure(doc: Document, img_path: Path, caption: str, width_cm: float = 15.8):
    p_img = doc.add_paragraph()
    p_img.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_img.paragraph_format.space_before = Pt(6)
    p_img.paragraph_format.space_after = Pt(3)
    p_img.paragraph_format.keep_with_next = True
    run = p_img.add_run()
    run.add_picture(str(img_path), width=Cm(width_cm))

    p_cap = doc.add_paragraph()
    p_cap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_cap.paragraph_format.space_before = Pt(0)
    p_cap.paragraph_format.space_after = Pt(8)
    r_cap = p_cap.add_run(caption)
    set_run_font(r_cap, size_pt=9.2, bold=True, color=RGB_MUTED)


def add_code_block(doc: Document, title: str, code_lines: list[str], font_size_pt: float = 9.0):
    """Render each source code line as its own paragraph with Consolas 9.0pt and preserved 2-space indentation."""
    tbl = doc.add_table(rows=2, cols=1)
    tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    tbl.autofit = False
    set_table_borders(tbl, color="334155", sz="4")

    c0 = tbl.cell(0, 0)
    c0.width = Cm(16.6)
    set_cell_shading(c0, HEX_NAVY)
    set_cell_margins(c0, top=70, bottom=70, left=140, right=140)
    set_row_cant_split(tbl.rows[0])
    p0 = c0.paragraphs[0]
    p0.paragraph_format.space_before = Pt(0)
    p0.paragraph_format.space_after = Pt(0)
    r0 = p0.add_run(title)
    set_run_font(r0, size_pt=9.5, bold=True, color=RGB_WHITE, latin_font=FONT_CODE)

    c1 = tbl.cell(1, 0)
    c1.width = Cm(16.6)
    set_cell_shading(c1, HEX_CREAM)
    set_cell_margins(c1, top=95, bottom=95, left=140, right=110)

    for idx, line in enumerate(code_lines):
        p = c1.paragraphs[0] if idx == 0 else c1.add_paragraph()
        p.paragraph_format.space_before = Pt(0)
        p.paragraph_format.space_after = Pt(0)
        p.paragraph_format.line_spacing = 1.16

        display_text = line if line != "" else " "
        r = p.add_run(display_text)
        t_el = r._r.find(qn("w:t"))
        if t_el is not None:
            t_el.set(qn("xml:space"), "preserve")

        stripped = line.lstrip()
        is_case = stripped.startswith("case ")
        is_func = stripped.startswith(("void ", "int ", "bool ", "enum ", "#include"))
        is_comment = stripped.startswith("//")
        set_run_font(
            r,
            size_pt=font_size_pt,
            bold=(is_case or is_func),
            color=RGB_NAVY if (is_case or is_func) else (RGB_TEAL if is_comment else RGB_INK),
            latin_font=FONT_CODE,
            zh_font=FONT_ZH,
        )

    sp = doc.add_paragraph()
    sp.paragraph_format.space_before = Pt(0)
    sp.paragraph_format.space_after = Pt(4)


def build_final_report(
    output_path: Path,
    state0_img: Path,
    state2_img: Path,
    qr_img: Path,
    demo_url: str,
):
    doc = Document()

    normal_style = doc.styles["Normal"]
    normal_style.font.name = FONT_EN
    normal_style.font.size = Pt(10.5)
    normal_style.font.color.rgb = RGB_INK
    rpr = normal_style.element.get_or_add_rPr()
    rfonts = rpr.find(qn("w:rFonts"))
    if rfonts is None:
        rfonts = OxmlElement("w:rFonts")
        rpr.insert(0, rfonts)
    rfonts.set(qn("w:ascii"), FONT_EN)
    rfonts.set(qn("w:hAnsi"), FONT_EN)
    rfonts.set(qn("w:eastAsia"), FONT_ZH)

    sec0 = doc.sections[0]
    sec0.page_width = Cm(21.0)
    sec0.page_height = Cm(29.7)
    sec0.top_margin = Cm(2.0)
    sec0.bottom_margin = Cm(2.0)
    sec0.left_margin = Cm(2.2)
    sec0.right_margin = Cm(2.2)
    sec0.different_first_page_header_footer = True

    # Running Header (Pages 2+, Right-Aligned)
    header = sec0.header
    hp = header.paragraphs[0]
    hp.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    hp.paragraph_format.space_after = Pt(4)
    set_paragraph_bottom_border(hp, color=HEX_NAVY, sz="6")
    hr = hp.add_run("微控制器與實習 期末專題報告｜鄉間平交道智慧柵欄系統")
    set_run_font(hr, size_pt=9.0, color=RGB_MUTED)

    # Running Footer (Pages 2+, Left-Aligned Author + Right-Aligned Auto Page Number)
    footer = sec0.footer
    fp_empty = footer.paragraphs[0]
    fp_empty.paragraph_format.space_before = Pt(0)
    fp_empty.paragraph_format.space_after = Pt(0)
    ftbl = footer.add_table(rows=1, cols=2, width=Cm(16.6))
    ftbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    ftbl.autofit = False
    set_table_top_border_only(ftbl, color=HEX_BORDER, sz="6")

    fc_left = ftbl.cell(0, 0)
    fc_left.width = Cm(12.2)
    set_cell_margins(fc_left, top=60, bottom=0, left=0, right=60)
    fpl = fc_left.paragraphs[0]
    fpl.alignment = WD_ALIGN_PARAGRAPH.LEFT
    fpl.paragraph_format.space_before = Pt(0)
    fpl.paragraph_format.space_after = Pt(0)
    fr_auth = fpl.add_run(FULL_AUTHOR_LINE)
    set_run_font(fr_auth, size_pt=8.8, color=RGB_MUTED)

    fc_right = ftbl.cell(0, 1)
    fc_right.width = Cm(4.4)
    set_cell_margins(fc_right, top=60, bottom=0, left=60, right=0)
    fpr = fc_right.paragraphs[0]
    fpr.alignment = WD_ALIGN_PARAGRAPH.RIGHT
    fpr.paragraph_format.space_before = Pt(0)
    fpr.paragraph_format.space_after = Pt(0)
    fr_p1 = fpr.add_run("第 ")
    set_run_font(fr_p1, size_pt=8.8, color=RGB_MUTED)
    add_field(fpr, "PAGE", size_pt=8.8, color=RGB_NAVY)
    fr_p2 = fpr.add_run(" 頁 / 共 ")
    set_run_font(fr_p2, size_pt=8.8, color=RGB_MUTED)
    add_field(fpr, "NUMPAGES", size_pt=8.8, color=RGB_NAVY)
    fr_p3 = fpr.add_run(" 頁")
    set_run_font(fr_p3, size_pt=8.8, color=RGB_MUTED)

    # =========================================================================
    # PAGE 1: COVER PAGE
    # =========================================================================
    banner_tbl = doc.add_table(rows=2, cols=1)
    banner_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    banner_tbl.autofit = False
    bc0 = banner_tbl.cell(0, 0)
    bc0.width = Cm(16.6)
    set_cell_shading(bc0, HEX_NAVY)
    set_cell_margins(bc0, top=140, bottom=140, left=200, right=200)
    bp0 = bc0.paragraphs[0]
    bp0.paragraph_format.space_before = Pt(0)
    bp0.paragraph_format.space_after = Pt(0)
    br0 = bp0.add_run("微控制器與實習  期末專題報告")
    set_run_font(br0, size_pt=13, bold=True, color=RGB_WHITE)

    bc1 = banner_tbl.cell(1, 0)
    bc1.width = Cm(16.6)
    set_cell_shading(bc1, HEX_TEAL)
    set_cell_margins(bc1, top=40, bottom=40, left=200, right=200)
    bp1 = bc1.paragraphs[0]
    bp1.paragraph_format.space_before = Pt(0)
    bp1.paragraph_format.space_after = Pt(0)
    br1 = bp1.add_run("MICROCONTROLLER PRACTICE FINAL PROJECT  •  FAIL-SAFE FSM & DIGITAL TWIN")
    set_run_font(br1, size_pt=8.5, bold=True, color=RGB_WHITE, latin_font=FONT_CODE)

    p_title = doc.add_paragraph()
    p_title.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_title.paragraph_format.space_before = Pt(22)
    p_title.paragraph_format.space_after = Pt(6)
    rt = p_title.add_run("鄉間平交道智慧柵欄系統")
    set_run_font(rt, size_pt=26, bold=True, color=RGB_NAVY)

    p_sub = doc.add_paragraph()
    p_sub.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_sub.paragraph_format.space_before = Pt(0)
    p_sub.paragraph_format.space_after = Pt(14)
    rs = p_sub.add_run("Arduino Uno 非阻塞控制與互動式硬體模擬")
    set_run_font(rs, size_pt=14, bold=True, color=RGB_TEAL)

    p_hero = doc.add_paragraph()
    p_hero.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_hero.paragraph_format.space_before = Pt(4)
    p_hero.paragraph_format.space_after = Pt(4)
    p_hero.add_run().add_picture(str(state0_img), width=Cm(14.8))

    p_hcap = doc.add_paragraph()
    p_hcap.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_hcap.paragraph_format.space_before = Pt(0)
    p_hcap.paragraph_format.space_after = Pt(14)
    rhc = p_hcap.add_run("系統互動式 2.5D 硬體接線與即時狀態模擬概念圖（零腳位衝突架構）")
    set_run_font(rhc, size_pt=9.2, color=RGB_MUTED)

    meta_tbl = doc.add_table(rows=1, cols=2)
    meta_tbl.alignment = WD_TABLE_ALIGNMENT.CENTER
    meta_tbl.autofit = False
    set_table_borders(meta_tbl, color=HEX_NAVY, sz="6")

    mc_left = meta_tbl.cell(0, 0)
    mc_left.width = Cm(11.6)
    mc_left.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_cell_shading(mc_left, HEX_CREAM)
    set_cell_margins(mc_left, top=140, bottom=140, left=170, right=130)

    info_rows = [
        ("課程名稱：", "微控制器與實習"),
        ("學校作者：", FULL_AUTHOR_LINE),
        ("核心平台：", "Arduino Uno R3（ATmega328P / Timer0-1-2 零衝突狀態機）"),
        ("報告日期：", "2026 年 12 月"),
        ("線上系統：", demo_url),
    ]
    for idx, (k, v) in enumerate(info_rows):
        p = mc_left.paragraphs[0] if idx == 0 else mc_left.add_paragraph()
        p.paragraph_format.space_before = Pt(2)
        p.paragraph_format.space_after = Pt(3)
        rk = p.add_run(k)
        set_run_font(rk, size_pt=10.0, bold=True, color=RGB_NAVY)
        rv = p.add_run(v)
        set_run_font(
            rv,
            size_pt=9.8 if "http" not in v else 9.2,
            bold=(idx in (0, 1)),
            color=RGB_TEAL if "http" in v else RGB_INK,
            latin_font=FONT_CODE if "http" in v else FONT_EN,
        )

    mc_right = meta_tbl.cell(0, 1)
    mc_right.width = Cm(5.0)
    mc_right.vertical_alignment = WD_ALIGN_VERTICAL.CENTER
    set_cell_shading(mc_right, "FFFFFF")
    set_cell_margins(mc_right, top=100, bottom=100, left=100, right=100)

    p_qr = mc_right.paragraphs[0]
    p_qr.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_qr.paragraph_format.space_before = Pt(0)
    p_qr.paragraph_format.space_after = Pt(3)
    p_qr.add_run().add_picture(str(qr_img), width=Cm(3.4))

    p_qrlbl = mc_right.add_paragraph()
    p_qrlbl.alignment = WD_ALIGN_PARAGRAPH.CENTER
    p_qrlbl.paragraph_format.space_before = Pt(0)
    p_qrlbl.paragraph_format.space_after = Pt(0)
    rql = p_qrlbl.add_run("掃描體驗線上互動接線模擬器")
    set_run_font(rql, size_pt=8.8, bold=True, color=RGB_NAVY)

    doc.add_page_break()

    # =========================================================================
    # SECTION 1: 設計動機與專題目標
    # =========================================================================
    add_section_heading(doc, "一、設計動機與專題目標")

    add_body(
        doc,
        "台灣鄉間支線與農路交會處存在多處視野受限之小型平交道。傳統簡易平交道常因缺乏漸進式預警機制、僅依賴單一警示燈或人工巡檢，加上用路人無法即時得知列車距離與柵欄動態，容易發生搶越平交道或誤闖淨空區之重大工安事故。另一方面，在微控制器與實習課程原型開發階段，初學者常使用阻塞式 delay() 函式控制燈號閃爍與馬達延遲，導致程式在等待期間完全喪失對感測器與緊急手動按鈕的即時反應能力。",
    )
    add_body(
        doc,
        "針對上述實務痛點，本專題設計一套以 Arduino Uno R3 為核心之「鄉間平交道智慧柵欄系統」，整合超音波列車測距、三色 LED 號誌、5V 無源壓電蜂鳴器、SG90 伺服柵欄、I2C 1602 LCD 雙行字幕顯示、INPUT_PULLUP 手動測試按鈕與獨立 5V/1A 共地供電架構，並同步建置 Web 互動式 2.5D 硬體模擬與接線藍圖平台，達成以下四大專題目標：",
    )

    add_bullet(doc, "1. 零腳位與硬體計時器零衝突規劃：", "透過 I2C 介面節省 LCD 佔用腳位，嚴格規劃 D2–D9 與 A4–A5，同時完成 ATmega328P Timer0/1/2 資源零衝突驗證與邏輯端 149 mA／動力端 600 mA 分離供電設計。")
    add_bullet(doc, "2. 有界逾時非阻塞與 Fail-Safe 狀態機：", "採 60 ms 採樣節流 ＋ 6 ms（6000 us）有界逾時（Bounded Timeout）非阻塞排程，確保單次阻塞遠低於 18 ms 伺服步進週期，並落實 49.7 天溢位安全、狀態切換單次觸發 tone() 與二次列車搶佔保護。")
    add_bullet(doc, "3. 三段式聲光與文字雙重人因防護：", "整合綠／黃／紅號誌、無源蜂鳴器多頻警示與 1602 LCD Dirty-Flag 防閃爍雙行提示（SAFE TO PASS / TRAIN COMING / DANGER! STOP / SAFE CHECK 2.0s），搭配 5 cm 遲滯緩衝與 2 秒安全確認延遲。")
    add_bullet(doc, "4. 單一事實來源之 Web 數位雙生模擬器：", "建立線上互動模擬網頁（https://railway-crossing-sim.vercel.app），與韌體 100% 同步支援 Fail-Safe 復歸中斷、實車優先覆寫、程式碼同步高亮與 2x 高清工程圖匯出。")

    # =========================================================================
    # SECTION 2: 系統架構與元件清單（BOM）
    # =========================================================================
    add_section_heading(doc, "二、系統架構與元件清單（BOM）")

    add_body(
        doc,
        "本系統依機電控制分層原則劃分為「感測與人工輸入層」、「微控制器非阻塞決策核心」與「聲光文字執行輸出層」三大子系統：HC-SR04 超音波感測器以 60 ms 採樣節流 ＋ 6 ms（6000 us）有界逾時偵測軌道列車距離（並濾除 < 2 cm 盲區雜訊），搭配 D5 手動測試開關提供現場檢修觸發；Arduino Uno R3 依據目前狀態與 Fail-Safe 優先權更新有限狀態機（FSM），同步輸出 PWM 以 18 ms/° 平順放下（耗時約 1.62 秒）與 26 ms/° 緩慢升起（耗時約 2.34 秒）控制 SG90 柵欄，並透過 I2C 更新 1602 LCD 字幕及驅動三色 LED 與無源蜂鳴器。",
    )

    add_subheading(doc, "2.1 系統硬體元件規格與選用清單（BOM）")

    bom_headers = ["項次", "元件名稱與型號", "工作電壓 / 電流", "使用腳位", "數量", "工程選用理由"]
    bom_rows = [
        [
            "1",
            "Arduino Uno R3\n(ATmega328P, 16MHz)",
            "5V 邏輯 / 約 50 mA\n單腳 ≤ 20 mA",
            "D2–D9, A4, A5\n5V, GND",
            "1 片",
            "具備三組硬體計時器（Timer0/1/2）與 I2C(A4/A5)，穩定執行非阻塞狀態機。",
        ],
        [
            "2",
            "HC-SR04 超音波模組\n(40 kHz 測距)",
            "5V DC\n約 15 mA",
            "D6 (TRIG)\nD7 (ECHO)",
            "1 顆",
            "非接觸式測距（2–400 cm），配合 6000 us（~102 cm）有界逾時兼顧精度與即時性。",
        ],
        [
            "3",
            "SG90 微型伺服馬達\n(TowerPro 9g, 180°)",
            "4.8–6.0V\n堵轉峰值 600 mA",
            "D9 (PWM 橘線)\n5V 紅 / GND 棕",
            "1 顆",
            "18 ms/° 平順放下（90°→0° 約 1.62 秒）、26 ms/° 緩慢升起（0°→90° 約 2.34 秒）。",
        ],
        [
            "4",
            "I2C 1602 LCD 顯示器\n(含 PCF8574 轉接板)",
            "5V DC\n約 40 mA（含背光）",
            "A4 (SDA)\nA5 (SCL)",
            "1 組",
            "I2C 僅佔 2 支腳（省下 4–6 支數位腳），高對比雙行文字即時引導用路人。",
        ],
        [
            "5",
            "5mm 紅／黃／綠 LED\n＋ 220Ω 1/4W 電阻",
            "Vf ≈ 2.0V\n單顆約 13.6 mA",
            "D2(綠) D3(黃)\nD4(紅) + GND",
            "LED 各 1 顆（共 3 顆）；220Ω 電阻 3 顆",
            "標準交通三色號誌配置；串聯 220Ω 電阻限流約 14 mA 保護 MCU 數位腳位。",
        ],
        [
            "6",
            "5V 無源壓電蜂鳴器模組\n(Passive Buzzer)",
            "5V DC\n約 30 mA",
            "D8 (SIG)\nGND 共地",
            "1 顆",
            "限採高阻抗壓電式無源蜂鳴器（直推不傷 D8）；若改用低阻抗電磁線圈式須搭配電晶體驅動模組。支援 tone() 區分 880/1200 Hz。",
        ],
        [
            "7",
            "4 腳微動測試按鈕\n＋ 迷你麵包板／杜邦線",
            "5V 內部上拉\n微安級",
            "D5 (SIG)\nGND",
            "1 組",
            "支援維護人員手動觸發封閉測試；搭配 INPUT_PULLUP 簡化接線防浮接。",
        ],
        [
            "8",
            "外部獨立 5V / 1A 穩壓電源模組（含共地接線）",
            "5V DC\n1000 mA",
            "SG90 紅線 ＋\n全系統共地 GND",
            "1 組",
            "承載 SG90 600 mA 堵轉峰值（保留 40% 裕度），與 Uno 邏輯電源分離防止欠壓重啟。",
        ],
    ]
    add_styled_table(
        doc,
        bom_headers,
        bom_rows,
        col_widths_cm=[1.0, 3.2, 2.3, 2.3, 2.4, 5.4],
        code_cols={3},
        center_cols={0},
    )

    # =========================================================================
    # SECTION 3: 硬體接線設計與零腳位衝突規劃
    # =========================================================================
    add_section_heading(doc, "三、硬體接線設計與零腳位衝突規劃")

    add_body(
        doc,
        "為避免實作階段發生腳位重複占用、硬體計時器衝突或序列埠上傳干擾，本系統將全部 10 條訊號線與分離式共地供電迴路系統化分配於 D2–D9 及 A4–A5，確保硬體接線、韌體常數定義與網頁互動藍圖 100% 一致且零腳位衝突：",
    )

    add_subheading(doc, "3.1 Arduino Uno 完整零腳位衝突對照表")

    pin_headers = ["Arduino 腳位", "對應模組與腳位", "線色", "訊號型態", "功能說明與工程備註"]
    pin_rows = [
        ["D2", "綠燈 LED（陽極 → 220Ω → GND）", "安全綠", "Digital OUT", "狀態 0 平時通行常亮；串聯 220Ω 限流接地。"],
        ["D3", "黃燈 LED（陽極 → 220Ω → GND）", "琥珀黃", "Digital OUT", "狀態 1 450 ms 閃爍；僅用 digitalWrite() 與 Timer2 零衝突。"],
        ["D4", "紅燈 LED（陽極 → 220Ω → GND）", "警示紅", "Digital OUT", "狀態 2 240 ms 快閃；狀態 3 500 ms 緩閃警示。"],
        ["D5", "手動測試按鈕（另一端接 GND）", "訊號紫", "INPUT_PULLUP", "啟用內部上拉：未按 HIGH、按下導通 GND 為 LOW。"],
        ["D6", "HC-SR04 超音波 TRIG", "天藍色", "Digital OUT", "每 60 ms 送出 10 μs 高電位觸發 40 kHz 超音波。"],
        ["D7", "HC-SR04 超音波 ECHO", "青綠色", "Pulse IN", "6 ms（6000 us）有界逾時讀取脈寬，逾時歸 999、dur>=118 精準濾除 <2 cm。"],
        ["D8", "5V 無源壓電蜂鳴器（Passive）", "洋紅色", "Timer2 tone()", "限採高阻抗壓電式無源蜂鳴器（直推不傷 D8）；若改用低阻抗電磁線圈式須搭配電晶體驅動模組。"],
        ["D9 (PWM ~)", "SG90 伺服馬達（橘線 Signal）", "橘色線", "Timer1 PWM", "18 ms/° 放下（約 1.62 秒）、26 ms/° 升起（約 2.34 秒）。"],
        ["A4 (SDA)", "I2C 1602 LCD SDA", "深藍線", "I2C Data", "PCF8574 資料線（位址 0x27/0x3F），節省數位腳。"],
        ["A5 (SCL)", "I2C 1602 LCD SCL", "靛紫線", "I2C Clock", "I2C 同步時脈腳，搭配 Dirty-Flag 避免清屏閃爍。"],
        ["5V (邏輯)", "HC-SR04 / LCD VCC（邏輯端 149 mA）", "電源紅", "Logic +5V", "SG90 紅線實機改接獨立外部 5V/1A（承載 600 mA 峰值）。"],
        ["GND", "麵包板負極軌與外部 5V 負極", "共地黑", "Common GND", "全系統與外部 5V/1A 電源務必共地，確保 PWM 基準一致。"],
    ]
    add_styled_table(
        doc,
        pin_headers,
        pin_rows,
        col_widths_cm=[2.2, 4.3, 1.5, 2.3, 6.3],
        code_cols={0, 3},
        center_cols={0, 2},
    )

    add_subheading(doc, "3.2 系統接線藍圖與關鍵狀態運作實景（2x 高清輸出）")
    add_body(
        doc,
        "下圖 3-1 與圖 3-2 係由本專案互動式 2.5D 硬體接線模擬系統匯出之 2x 高解析度工程接線圖，分別呈現平時通行（狀態 0）與異常封閉（狀態 2）之完整硬體接線與元件即時連動狀態：",
    )

    add_figure(
        doc,
        state0_img,
        "圖 3-1  系統總接線圖與狀態 0（平時通行）：綠燈常亮、SG90 柵欄升起 90°、蜂鳴器靜音、LCD 顯示 SAFE TO PASS / GATE OPEN",
        width_cm=15.8,
    )
    add_figure(
        doc,
        state2_img,
        "圖 3-2  狀態 2（柵欄放下封閉）：紅燈快閃、SG90 柵欄平順放下至 0°（約 1.62 秒）、蜂鳴器連續聲波、LCD 顯示 DANGER! STOP / GATE CLOSED",
        width_cm=15.8,
    )

    add_subheading(doc, "3.3 關鍵硬體防護與系統總功耗量化預算")
    add_callout_box(
        doc,
        "【關鍵工程設計一】LED 220Ω 限流電阻計算與 INPUT_PULLUP 防浮接機制",
        [
            "• 220Ω 限流保護：Arduino Uno 單支數位 I/O 建議輸出電流 ≤ 20 mA。以一般 5mm LED 正向壓降 Vf ≈ 2.0V 估算，串聯 220Ω 電阻後流經電流 I = (5V − 2.0V) / 220Ω ≈ 13.6 mA（系統單一時間僅點亮一顆號誌燈，估列 14 mA），兼顧高亮度顯示與晶片長時運作壽命。",
            "• INPUT_PULLUP 內部上拉防浮接：手動測試按鈕直接跨接於 D5 與 GND，並於 setup() 啟用 pinMode(5, INPUT_PULLUP)。晶片內部約 20kΩ–50kΩ 上拉電阻使未按下時穩定維持 HIGH(5V)，徹底消除腳位懸空浮接（Floating）雜訊；按下導通接地時讀值立即拉低為 LOW(0V)，節省外接電阻並搭配 50 ms 防彈跳與下降緣旗標避免連跳。",
        ],
        fill_hex=HEX_CALLOUT_BG,
        border_hex=HEX_NAVY,
        title_rgb=RGB_NAVY,
    )
    add_callout_box(
        doc,
        "【關鍵工程設計二】系統總功耗量化預算與 SG90 獨立 5V/1A 分離共地設計",
        [
            "• 未分離前之峰值總功耗：綜合各模組於最嚴苛滿載封閉瞬間之工作電流加總：峰值總電流 ≈ Uno (50 mA) + HC-SR04 (15 mA) + I2C 1602 LCD (40 mA) + LED (14 mA) + Buzzer (30 mA) + SG90 堵轉峰值 (600 mA) ≈ 749 mA，明顯超出標準 USB 2.0 埠 500 mA 上限，若由 Uno 單一供電將引發欠壓復位（Brown-out Reset）。",
            "• 分離供電後之定量負載分配：分離供電後，Arduino Uno USB 邏輯端僅承擔 149 mA（50+15+40+14+30 mA，遠低於 USB 500 mA 上限）；外部 5V/1A 動力端專責 SG90 600 mA 峰值負載（保留 40% 安全裕度）。",
            "• 共地規範與圖示註記：實機部署時務必將外部 5V/1A 負極、SG90 棕線與 Arduino Uno GND 確實「共地（Common Ground）」，確保 D9 PWM 訊號參考電位一致。（註：圖 3-1／3-2 係簡化原型接線示意，實機滿載時 SG90 紅線應改接外部獨立 5V/1A 穩壓電源模組。）",
        ],
        fill_hex=HEX_WARN_BG,
        border_hex=HEX_AMBER,
        title_rgb=RGB_AMBER,
    )

    # =========================================================================
    # SECTION 4: 軟體架構與 millis() 非阻塞狀態機設計
    # =========================================================================
    add_section_heading(doc, "四、軟體架構與 millis() 非阻塞狀態機設計")

    add_body(
        doc,
        "在多工機電系統中，若使用傳統 delay(500) 撰寫號誌閃爍或柵欄延遲，CPU 在等待期間將完全停滯而漏接列車與按鈕訊號；反之，若在主迴圈無節制呼叫無逾時上限之 pulseIn()，超音波無回波時亦會造成長達 1 秒之隱性阻塞。因此本專題採用「60 ms 採樣節流 ＋ 6 ms（6000 us）有界逾時（Bounded Timeout）非阻塞排程，確保單次阻塞遠低於 18 ms 伺服步進週期」，並搭配硬體計時器資源隔離、49.7 天溢位安全運算、enterState() 單次觸發清理與鐵道 Fail-Safe 優先權，確保系統無衝突、無殘留、無盲區。",
    )

    add_callout_box(
        doc,
        "【硬體資源與長期運轉驗證】ATmega328P 硬體計時器（Timer）零衝突驗證與 49.7 天溢位安全",
        [
            "• 三組硬體計時器零衝突配置：ATmega328P 內建三組硬體 Timer 精準分工——Timer0 → millis() / micros() 系統時基、Timer1 → Servo.h (D9 伺服馬達 PWM)、Timer2 → tone() (D8 無源蜂鳴器方波)。雖然呼叫 tone() 占用 Timer2 會停用 D3 與 D11 之硬體 analogWrite() PWM 功能，但本系統 D3 黃燈僅使用 digitalWrite() 純數位開關控制，D11 則未使用，故三組硬體計時器完全零衝突。",
            "• 49.7 天溢位免疫（Rollover-Safe）：Arduino millis() 回傳 32 位元無號整數 unsigned long（上限 2^32 − 1 = 4,294,967,295 ms ≈ 49.7 天）。本程式所有時間判斷皆採無號數相減 (now - prev >= interval)，依二補數模數運算特性，即使系統長期運轉跨過 49.7 天歸零溢位點，差值結果依然完全正確，無須重啟。",
        ],
        fill_hex=HEX_TEAL_BG,
        border_hex=HEX_TEAL,
        title_rgb=RGB_TEAL,
    )

    add_subheading(doc, "4.1 四狀態轉移條件與週邊連動對照表")

    fsm_headers = ["狀態碼", "狀態名稱", "LED 號誌", "SG90 角度與步進", "無源蜂鳴器", "I2C 1602 LCD 字幕", "轉移觸發條件（含 Fail-Safe）"]
    fsm_rows = [
        [
            "狀態 0",
            "IDLE\n平時通行",
            "綠燈常亮\n(D2 HIGH)",
            "90° 升起\n(開放通行)",
            "靜音\n(noTone)",
            "SAFE TO PASS\nGATE OPEN",
            "dist ≤ 50 cm 或 D5 邊緣觸發\n→ enterState(WARNING)",
        ],
        [
            "狀態 1",
            "WARNING\n列車預警",
            "黃燈閃爍\n(450 ms)",
            "維持 90°\n(警示準備)",
            "880 Hz 間歇\n(450 ms)",
            "TRAIN COMING\nSLOW DOWN",
            "dist ≤ 25 cm（解除手動、實車接管）或手動滿 2s → CLOSED；非手動且 dist > 55 cm → IDLE",
        ],
        [
            "狀態 2",
            "CLOSED\n柵欄封閉",
            "紅燈快閃\n(240 ms)",
            "18 ms/° 平順放下\n(90°→0° 約 1.62 秒)",
            "1200 Hz 連續\n(enterState 單次觸發)",
            "DANGER! STOP\nGATE CLOSED",
            "須滿足 dist > 55 cm（手動模式另須滿 3s），方允許 enterState(RESET)",
        ],
        [
            "狀態 3",
            "RESET\n通過復歸",
            "紅燈緩閃\n(500 ms)",
            "延遲 2 秒後 26 ms/°\n緩慢升回 90° (約 2.34 秒)",
            "靜音\n(解除警報)",
            "SAFE CHECK 2.0s\n→ GATE OPENING",
            "復歸期間若偵測 dist ≤ 50 cm 立即中斷並強制切回狀態 2（Fail-Safe）；延遲滿 2s 且達 90° → IDLE",
        ],
    ]
    add_styled_table(
        doc,
        fsm_headers,
        fsm_rows,
        col_widths_cm=[1.4, 1.9, 1.9, 2.5, 1.8, 3.0, 4.1],
        code_cols={5},
        center_cols={0},
    )

    add_subheading(doc, "4.2 核心韌體實作（含 setup()、零堆積 Dirty-Flag 與步進函式）")
    add_body(
        doc,
        "下列可直接於 Arduino IDE 複製編譯之完整核心韌體程式（crossing_fsm_millis.ino）落實六項工業級嵌入式設計：（1）補齊完整 setup() 並呼叫 enterState(IDLE, millis())，確保開機首幀 D2 綠燈正確點亮；（2）updateLCD() 改採 const char* 零堆積指標搭配 strcmp() 比對，徹底避免 AVR 2 KB SRAM 動態記憶體碎片化，為 49.7 天長時運轉奠定記憶體安全基礎；（3）D5 升級為 50 ms 穩定型防彈跳（Stable Debounce），有效抵抗瞬間電磁雜訊（EMI）誤觸發；（4）enterState() 單次觸發 tone() 防轟炸 Timer2 並設 blinkOn = true 防初期黑燈；（5）readDistanceCm() 採 60 ms 節流、6000 us 有界逾時、dur == 0 歸 999 與 dur >= 118（2.006 cm，轉型 int 確為 2 cm）盲區濾除；（6）完整落實實車覆寫手動測試與狀態 3 二次列車 Fail-Safe 搶佔：",
        space_after=4,
    )

    code_lines = [
        "#include <Servo.h>",
        "#include <LiquidCrystal_I2C.h>",
        "#include <string.h>",
        "",
        "const int LED_G = 2, LED_Y = 3, LED_R = 4, BTN_PIN = 5;",
        "const int TRIG_PIN = 6, ECHO_PIN = 7, BUZZER_PIN = 8, SERVO_PIN = 9;",
        "enum State { IDLE = 0, WARNING = 1, CLOSED = 2, RESET = 3 };",
        "Servo gateServo;",
        "LiquidCrystal_I2C lcd(0x27, 16, 2);",
        "State state = IDLE;",
        "int gateAngle = 90, lastDist = 999;",
        "bool manualTest = false, blinkOn = true;",
        "bool lastRawBtn = HIGH, stableBtn = HIGH;",
        "unsigned long tBlink = 0, tServo = 0, tReset = 0;",
        "unsigned long tSonar = 0, tDebounce = 0, tStage = 0;",
        'const char* prevLine1 = "";',
        'const char* prevLine2 = ""; // 零堆積指標，避免 AVR 2 KB SRAM 碎片化',
        "",
        "// 零堆積 Dirty-Flag 防閃爍更新：僅在字幕變更時寫入 I2C LCD",
        "void updateLCD(const char* line1, const char* line2) {",
        "  if (strcmp(prevLine1, line1) == 0 && strcmp(prevLine2, line2) == 0) return;",
        "  prevLine1 = line1; prevLine2 = line2;",
        "  lcd.clear();",
        "  lcd.setCursor(0, 0); lcd.print(line1);",
        "  lcd.setCursor(0, 1); lcd.print(line2);",
        "}",
        "",
        "// 非阻塞步進：18 ms/度 放下約 1.62 秒；26 ms/度 升起約 2.34 秒",
        "bool stepServo(unsigned long now, int target, unsigned long intervalMs) {",
        "  if (gateAngle == target) return true;",
        "  if (now - tServo >= intervalMs) {",
        "    tServo = now;",
        "    gateAngle += (gateAngle < target) ? 1 : -1;",
        "    gateServo.write(gateAngle);",
        "  }",
        "  return (gateAngle == target);",
        "}",
        "",
        "// 狀態切換清理函式：重置 blinkOn=true 防黑燈，單次觸發 tone() 防轟炸 Timer2",
        "void enterState(State next, unsigned long now) {",
        "  digitalWrite(LED_G, LOW); digitalWrite(LED_Y, LOW); digitalWrite(LED_R, LOW);",
        "  noTone(BUZZER_PIN);",
        "  blinkOn = true; tBlink = now; tStage = now; tServo = now;",
        "  if (next == IDLE)    { digitalWrite(LED_G, HIGH); }",
        "  if (next == WARNING) { digitalWrite(LED_Y, HIGH); tone(BUZZER_PIN, 880); }",
        "  if (next == CLOSED)  { digitalWrite(LED_R, HIGH); tone(BUZZER_PIN, 1200); }",
        "  if (next == RESET)   { digitalWrite(LED_R, HIGH); tReset = now; }",
        "  state = next;",
        "}",
        "",
        "// 完整硬體初始化：確保開機首幀 D2 綠燈正確點亮且直接可編譯",
        "void setup() {",
        "  pinMode(LED_G, OUTPUT); pinMode(LED_Y, OUTPUT); pinMode(LED_R, OUTPUT);",
        "  pinMode(TRIG_PIN, OUTPUT); pinMode(ECHO_PIN, INPUT);",
        "  pinMode(BUZZER_PIN, OUTPUT); pinMode(BTN_PIN, INPUT_PULLUP);",
        "  gateServo.attach(SERVO_PIN);",
        "  gateServo.write(90);",
        "  lcd.init();",
        "  lcd.backlight();",
        "  enterState(IDLE, millis());",
        "}",
        "",
        "// 60 ms 採樣節流 + 6 ms (6000 us) 有界逾時 (< 18 ms 伺服週期)",
        "// dur==0 歸 999 防死結；dur>=118 (2.006 cm) 精準濾除 < 2 cm 盲區雜訊",
        "int readDistanceCm(unsigned long now) {",
        "  if (now - tSonar < 60) return lastDist;",
        "  tSonar = now;",
        "  digitalWrite(TRIG_PIN, LOW); delayMicroseconds(2);",
        "  digitalWrite(TRIG_PIN, HIGH); delayMicroseconds(10);",
        "  digitalWrite(TRIG_PIN, LOW);",
        "  unsigned long dur = pulseIn(ECHO_PIN, HIGH, 6000);",
        "  if (dur == 0) lastDist = 999;",
        "  else if (dur >= 118) lastDist = (int)(dur * 0.034 / 2.0);",
        "  return lastDist;",
        "}",
        "",
        "void loop() {",
        "  unsigned long now = millis(); // unsigned long 相減免疫 49.7 天溢位",
        "  int dist = readDistanceCm(now);",
        "  // 50 ms 穩定型防彈跳 (Stable Debounce)：連續穩定滿 50 ms 才更新，抗 EMI 雜訊",
        "  bool rawBtn = digitalRead(BTN_PIN);",
        "  if (rawBtn != lastRawBtn) { lastRawBtn = rawBtn; tDebounce = now; }",
        "  if ((now - tDebounce >= 50) && (rawBtn != stableBtn)) {",
        "    stableBtn = rawBtn;",
        "    if (stableBtn == LOW && state == IDLE) {",
        "      manualTest = true; enterState(WARNING, now);",
        "    }",
        "  }",
        "",
        "  switch (state) {",
        "    case IDLE: // 狀態 0【平時通行】",
        '      updateLCD("SAFE TO PASS", "GATE OPEN");',
        "      if (dist <= 50) enterState(WARNING, now);",
        "      break;",
        "",
        "    case WARNING: // 狀態 1【列車接近預警】",
        "      if (now - tBlink >= 450) {",
        "        tBlink = now; blinkOn = !blinkOn;",
        "        digitalWrite(LED_Y, blinkOn ? HIGH : LOW);",
        "        if (blinkOn) tone(BUZZER_PIN, 880); else noTone(BUZZER_PIN);",
        "      }",
        '      updateLCD("TRAIN COMING", "SLOW DOWN");',
        "      // 實車優先：一旦偵測 dist<=25 立刻清除 manualTest 轉實車接管",
        "      if (dist <= 25) { manualTest = false; enterState(CLOSED, now); }",
        "      else if (manualTest && now - tStage >= 2000) enterState(CLOSED, now);",
        "      else if (!manualTest && dist > 55) enterState(IDLE, now);",
        "      break;",
        "",
        "    case CLOSED: // 狀態 2【柵欄放下封閉】(tone 已於 enterState 單次觸發)",
        "      if (now - tBlink >= 240) {",
        "        tBlink = now; blinkOn = !blinkOn;",
        "        digitalWrite(LED_R, blinkOn ? HIGH : LOW);",
        "      }",
        "      stepServo(now, 0, 18); // 18 ms/度 平順放下 (約 1.62 秒)",
        '      updateLCD("DANGER! STOP", "GATE CLOSED");',
        "      // 實車仍在軌道 (dist<=55) 時絕不因手動計時滿 3s 誤觸復歸",
        "      if (manualTest && now - tStage >= 3000 && dist > 55) {",
        "        manualTest = false; enterState(RESET, now);",
        "      } else if (!manualTest && dist > 55) {",
        "        enterState(RESET, now);",
        "      }",
        "      break;",
        "",
        "    case RESET: // 狀態 3【列車通過復歸】",
        "      // Fail-Safe 二次列車搶佔：復歸中偵測 dist<=50 立即中止並切回封閉",
        "      if (dist <= 50) { enterState(CLOSED, now); break; }",
        "      if (now - tBlink >= 500) {",
        "        tBlink = now; blinkOn = !blinkOn;",
        "        digitalWrite(LED_R, blinkOn ? HIGH : LOW);",
        "      }",
        "      if (now - tReset < 2000) {",
        '        updateLCD("SAFE CHECK 2.0s", "WAIT FOR CLEAR");',
        "      } else {",
        '        updateLCD("TRAIN PASSED", "GATE OPENING");',
        "        if (stepServo(now, 90, 26)) enterState(IDLE, now); // 約 2.34 秒",
        "      }",
        "      break;",
        "  }",
        "}",
    ]
    add_code_block(
        doc,
        "crossing_fsm_millis.ino  —  完整可編譯核心韌體（零堆積 Dirty-Flag、穩定防彈跳與 Fail-Safe）",
        code_lines,
        font_size_pt=9.0,
    )

    # =========================================================================
    # SECTION 5: 系統功能驗證與互動展示
    # =========================================================================
    add_section_heading(doc, "五、系統功能驗證與互動展示")

    add_subheading(doc, "5.1 韌體狀態機邏輯與 Web 數位雙生模擬器驗證結果")
    add_body(
        doc,
        "本節 T1–T8 檢核表為「韌體狀態機邏輯與 Web 數位雙生模擬器（https://railway-crossing-sim.vercel.app）」之完整軟體模擬與端到端互動驗證結果。透過瀏覽器逐項實測四狀態轉移、超音波距離門檻、INPUT_PULLUP 按鈕、Fail-Safe 二次列車搶佔與實車覆寫手動測試，全程確認 Console 零報錯且畫面標註清晰無重疊：",
    )

    val_headers = ["測試項次", "模擬測試情境與操作條件", "預期系統行為", "模擬器端到端實測結果", "判定"]
    val_rows = [
        [
            "T1",
            "系統初始化（狀態 0 平時通行）",
            "綠燈常亮、SG90 維持 90°、蜂鳴器靜音、LCD 顯示 SAFE TO PASS / GATE OPEN。",
            "D2 HIGH 綠燈亮、柵欄 90° 垂直開啟、LCD 與 case IDLE 高亮同步正確。",
            "PASS",
        ],
        [
            "T2",
            "狀態 1 切換（或距離滑桿移至 40 cm）",
            "enterState() 清除綠燈並立即點亮黃燈，450 ms 閃爍＋間歇音、LCD 顯示 TRAIN COMING / SLOW DOWN。",
            "切換首幀即亮黃燈無黑燈殘留，間歇聲波規律閃動，case WARNING 同步高亮。",
            "PASS",
        ],
        [
            "T3",
            "狀態 2 切換（或距離滑桿移至 ≤ 25 cm）",
            "紅燈 240 ms 快閃、SG90 以 18 ms/° 平順放下至 0°（約 1.62 秒）、單次觸發連續聲波、LCD 顯示 DANGER! STOP / GATE CLOSED。",
            "柵欄以約 1.62 秒平順降至 0° 且不遮擋標籤，紅燈、連續聲波與 LCD 雙行字幕連動吻合。",
            "PASS",
        ],
        [
            "T4",
            "列車通過復歸（由狀態 2 移至 > 55 cm）",
            "紅燈 500 ms 緩閃並先顯示 SAFE CHECK 2.0s / WAIT FOR CLEAR，滿 2 秒切 TRAIN PASSED / GATE OPENING 以 26 ms/°（約 2.34 秒）升回 90°。",
            "LCD 依序顯示 SAFE CHECK 2.0s → GATE OPENING，歷時約 2.34 秒升回 90° 自動切回狀態 0。",
            "PASS",
        ],
        [
            "T5",
            "手動測試按鈕（D5 / INPUT_PULLUP）",
            "未按顯示 HIGH(5V)；按下拉低至 LOW(0V) 觸發下降緣防彈跳，依序走完預警（2s）→ 封閉（3s）→ 復歸。",
            "點擊面板或 SVG 畫布按鈕均即時觸發 D5 LOW，穩定走完完整防護測試流程。",
            "PASS",
        ],
        [
            "T6",
            "杜邦線懸停高亮與 4 子系統切換",
            "懸停單條杜邦線或腳位表列時聚焦單線並顯示虛線說明卡；4 子系統切換過濾清晰。",
            "單線訊號流動動畫與虛線說明框精準顯示，4 子系統聚焦與非相關模組淡化正確。",
            "PASS",
        ],
        [
            "T7",
            "2x 高清 PNG 匯出功能驗證",
            "點擊右上角匯出鈕產出 2480×1552 px 高清圖，可供直接貼入期末報告 Word 檔。",
            "成功下載高清 PNG（約 1.06 MB），紅燈光暈與蜂鳴聲波銳利清晰，Console 0 錯誤。",
            "PASS",
        ],
        [
            "T8",
            "Fail-Safe 二次列車搶佔與實車覆寫手動測試",
            "（1）狀態 3 復歸期間滑桿拉回 ≤ 50 cm 立即中止升起回狀態 2；（2）手動測試期間拉至 ≤ 25 cm 立即清除手動旗標並鎖定封閉至 > 55 cm。",
            "瀏覽器實測：狀態 3 拉至 ≤ 50 cm 瞬間搶佔切回狀態 2；手動測試中拉至 ≤ 25 cm 逾 3.5 秒仍穩鎖狀態 2，拉回 > 55 cm 後才復歸，Console 0 錯誤。",
            "PASS",
        ],
    ]
    add_styled_table(
        doc,
        val_headers,
        val_rows,
        col_widths_cm=[1.3, 3.5, 5.1, 5.2, 1.5],
        center_cols={0, 4},
    )

    add_subheading(doc, "5.2 實體硬體組裝與實測紀錄（預留區）")
    add_body(
        doc,
        "為嚴格區分軟體模擬驗證與實體電控量測結果，本節預留實體模型組裝完成後之實拍影像區與現場電氣量測勾選表，待實際完成麵包板接線與機構組裝後直接補入紀錄：",
        space_after=4,
    )

    add_photo_placeholder_box(
        doc,
        "待補：實體麵包板接線與平交道模型實拍照片",
        "（實體組裝完成後請直接於此虛線框貼入實拍照片，建議同時呈現 Arduino Uno R3、迷你麵包板三色 LED、SG90 柵欄臂、獨立 5V 電源與 I2C 1602 LCD 實體運作畫面）",
    )

    hw_headers = ["檢核項次", "實體硬體檢核項目", "量測標準與確認要點", "實測勾選"]
    hw_rows = [
        [
            "H1",
            "分離供電與共地壓降確認",
            "Uno USB 邏輯端約 149 mA、SG90 改接獨立 5V/1A（600 mA 峰值）並與 Uno 共地；滿載量測 Uno 5V ≥ 4.8V 無重啟。",
            "☐ 通過\n☐ 待調校",
        ],
        [
            "H2",
            "SG90 實體柵欄轉角與時序校正",
            "確認 90° 開啟不干涉機構、0° 封閉平穩到位，實測放下約 1.62 秒、升起約 2.34 秒且無堵轉異音。",
            "☐ 通過\n☐ 待調校",
        ],
        [
            "H3",
            "I2C 位址（0x27 / 0x3F）與無源蜂鳴器確認",
            "掃描 PCF8574 位址並調校 LCD 對比；確認無源蜂鳴器可清晰區分 880 Hz 間歇與 1200 Hz 連續方波。",
            "☐ 通過\n☐ 待調校",
        ],
        [
            "H4",
            "HC-SR04 實體測距與 Fail-Safe 實測",
            "實測 50/25/>55 cm 門檻、< 2 cm 盲區防誤觸、無回波逾時歸 999 cm 與復歸期間二次列車強制封閉。",
            "☐ 通過\n☐ 待調校",
        ],
    ]
    add_styled_table(
        doc,
        hw_headers,
        hw_rows,
        col_widths_cm=[1.5, 4.0, 8.7, 2.4],
        center_cols={0, 3},
    )

    # =========================================================================
    # SECTION 6: 結論、問題反思與未來展望
    # =========================================================================
    add_section_heading(doc, "六、結論、問題反思與未來展望")

    add_subheading(doc, "6.1 專題結論")
    add_body(
        doc,
        "本專題成功完成「鄉間平交道智慧柵欄系統」之軟硬體整合規劃、Fail-Safe 非阻塞狀態機設計與 Web 互動數位雙生模擬平台建置，並達成網頁模擬器、韌體程式與工程文件 100% 單一事實來源同步。在硬體面，完成 I2C 節省腳位、220Ω 限流、INPUT_PULLUP 防浮接、無源蜂鳴器選型及邏輯 149 mA／動力 600 mA 分離共地供電規劃；在軟體面，驗證 Timer0/1/2 零衝突與 49.7 天溢位安全，結合 60 ms 節流＋6 ms 有界逾時、盲區雜訊濾除、Dirty-Flag 顯示與二次列車搶佔保護，建立高可靠度之平交道防護架構。",
    )

    add_subheading(doc, "6.2 實作除錯與工程反思")
    add_bullet(doc, "電源分離與蜂鳴器阻抗匹配：", "未分離前全系統峰值電流達 749 mA 已超出 USB 2.0 的 500 mA 上限；將 SG90 獨立至外部 5V/1A 並共地後，Uno 邏輯端降至 149 mA、動力端保留 40% 安全裕度；同時限採高阻抗壓電式無源蜂鳴器保護 D8 腳位，避免低阻抗電磁線圈過流。")
    add_bullet(doc, "零堆積 SRAM 安全與抗 EMI 防彈跳：", "於僅有 2 KB SRAM 的 ATmega328P 上，以 const char* 零堆積指標搭配 strcmp() 取代動態 String 徹底避免記憶體碎片化，使 49.7 天長時運轉具備完整底層依據；按鈕採 50 ms 穩定型防彈跳（Stable Debounce），確保連續穩定滿 50 ms 才觸發，有效過濾瞬間 EMI 電磁雜訊。")
    add_bullet(doc, "底層計時器、精準盲區與 Fail-Safe 紀律：", "將 tone() 移至 enterState() 單次觸發避免重複重置 Timer2；pulseIn() 逾時縮至 6000 us（6 ms < 18 ms 伺服週期）並以 dur >= 118（2.006 cm）精準濾除 < 2 cm 盲區雜訊與無回波死結；透過實車優先覆寫與復歸中二次列車搶佔，全面消除狀態轉移安全死角。")

    add_subheading(doc, "6.3 未來展望與工業自動化延伸應用")
    add_bullet(doc, "雙向雙感測器測速與防滯留偵測：", "未來可於平交道兩側配置雙組超音波或紅外線光電開關，精準判別列車行進方向與車速，並於淨空區加裝地磁／光柵感測器偵測拋錨車輛以自動通報緊急停車。")
    add_bullet(doc, "物聯網遠端監控與備援電力：", "將核心升級為 ESP32 結合 Wi-Fi / MQTT 或 LoRaWAN，即時回傳設備健康狀態與告警紀錄至雲端戰情室，並整合太陽能板與鋰電池 UPS 模組確保偏鄉停電時仍可正常防護。")
    add_bullet(doc, "遷移至智慧工廠安全聯鎖場域：", "本專題所建立之「硬體計時器零衝突＋有界逾時狀態機＋Fail-Safe 搶佔優先權」架構，可直接延伸應用於 AGV 無人搬運車通道管制、機械手臂安全光柵門禁聯鎖及智慧倉儲出入口監控系統。")

    # =========================================================================
    # SECTION 7: 參考資料（標準 IEEE 格式）
    # =========================================================================
    add_section_heading(doc, "七、參考資料")

    add_ieee_reference(
        doc,
        "[1]",
        "Microchip Technology Inc.",
        "ATmega48A/PA/88A/PA/168A/PA/328/P megaAVR Data Sheet",
        "Document DS40002061B, 2020",
        "https://www.microchip.com/en-us/product/ATmega328P",
    )
    add_ieee_reference(
        doc,
        "[2]",
        "ElecFreaks",
        "Ultrasonic Ranging Module HC-SR04 Datasheet",
        "Rev. 1.0, Technical Specification",
        "https://cdn.sparkfun.com/datasheets/Sensors/Proximity/HCSR04.pdf",
    )
    add_ieee_reference(
        doc,
        "[3]",
        "TowerPro Pte Ltd.",
        "SG90 9g Micro Servo Technical Specifications",
        "Model SG90-9G Datasheet",
        "http://www.ee.ic.ac.uk/pcheung/teaching/DE1_EE/stores/sg90_datasheet.pdf",
    )
    add_ieee_reference(
        doc,
        "[4]",
        "NXP Semiconductors",
        "PCF8574; PCF8574A Remote 8-bit I/O Expander for I2C-bus with Interrupt",
        "Product Data Sheet Rev. 5, May 2013",
        "https://www.nxp.com/docs/en/data-sheet/PCF8574_PCF8574A.pdf",
    )
    add_ieee_reference(
        doc,
        "[5]",
        "Arduino SA",
        "Arduino Official Documentation: millis(), tone(), and Servo Library Reference",
        "AVR Core Architecture Reference",
        "https://docs.arduino.cc/language-reference/en/functions/time/millis/",
    )

    doc.save(str(output_path))
    return output_path
