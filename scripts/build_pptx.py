"""
PowerPoint (.pptx) 10-Slide Widescreen Presentation Generator for:
微控制器與實習 — 鄉間平交道智慧柵欄系統（Arduino Uno 非阻塞控制與互動式硬體模擬）
"""

from pathlib import Path
from PIL import Image
from pptx import Presentation
from pptx.dml.color import RGBColor
from pptx.enum.shapes import MSO_SHAPE
from pptx.enum.text import MSO_ANCHOR, PP_ALIGN
from pptx.oxml.xmlchemy import OxmlElement
from pptx.util import Inches, Pt

# Unified Engineering Color Palette
C_NAVY = RGBColor(0x1E, 0x3A, 0x8A)
C_NAVY_DARK = RGBColor(0x14, 0x28, 0x62)
C_TEAL = RGBColor(0x0F, 0x76, 0x6E)
C_CREAM = RGBColor(0xF9, 0xF7, 0xF2)
C_WHITE = RGBColor(0xFF, 0xFF, 0xFF)
C_RED = RGBColor(0xDC, 0x26, 0x26)
C_GREEN = RGBColor(0x16, 0xA3, 0x4A)
C_AMBER = RGBColor(0xD9, 0x77, 0x06)
C_PURPLE = RGBColor(0x6D, 0x28, 0xD9)
C_INK = RGBColor(0x1E, 0x29, 0x3B)
C_MUTED = RGBColor(0x47, 0x55, 0x69)
C_BORDER = RGBColor(0xCB, 0xD5, 0xE1)
C_SOFT_BLUE = RGBColor(0xEF, 0xF6, 0xFF)
C_SOFT_TEAL = RGBColor(0xF0, 0xFD, 0xFA)
C_SOFT_RED = RGBColor(0xFE, 0xF2, 0xF2)
C_SOFT_GREEN = RGBColor(0xF0, 0xFD, 0xF4)
C_SOFT_AMBER = RGBColor(0xFF, 0xFB, 0xEB)
C_SOFT_PURPLE = RGBColor(0xF5, 0xF3, 0xFF)
C_LIGHT_CYAN = RGBColor(0x99, 0xF6, 0xE4)
C_GOLD = RGBColor(0xFD, 0xE0, 0x47)
C_SLATE_LIGHT = RGBColor(0xF1, 0xF5, 0xF9)

FONT_ZH = "Microsoft JhengHei"
FONT_EN = "Arial"
FONT_CODE = "Consolas"

FULL_AUTHOR_LINE = "中信科技大學 機械工程系｜機械三忠 41302002 陳昶元"


def set_run_style(run, size_pt=14, bold=False, color=C_INK, font_name=FONT_ZH, ea_font=FONT_ZH):
    """Apply explicit Latin + East Asian typeface (<a:ea>) so Windows PowerPoint uses Microsoft JhengHei."""
    run.font.size = Pt(size_pt)
    run.font.bold = bold
    run.font.color.rgb = color
    run.font.name = font_name
    rpr = run._r.get_or_add_rPr()
    for tag in ("a:ea", "a:cs"):
        el = rpr.find(f"{{{rpr.nsmap['a']}}}{tag.split(':')[1]}")
        if el is None:
            el = OxmlElement(tag)
            rpr.append(el)
        el.set("typeface", ea_font if tag == "a:ea" else font_name)


def set_slide_bg(slide, color=C_CREAM):
    bg = slide.background
    fill = bg.fill
    fill.solid()
    fill.fore_color.rgb = color


def add_rect(
    slide,
    left,
    top,
    width,
    height,
    fill_color=C_WHITE,
    border_color=None,
    border_pt=1.0,
    rounded=False,
):
    shape_type = MSO_SHAPE.ROUNDED_RECTANGLE if rounded else MSO_SHAPE.RECTANGLE
    shape = slide.shapes.add_shape(shape_type, Inches(left), Inches(top), Inches(width), Inches(height))
    if rounded and shape.adjustments:
        shape.adjustments[0] = 0.08
    if fill_color is not None:
        shape.fill.solid()
        shape.fill.fore_color.rgb = fill_color
    else:
        shape.fill.background()
    if border_color is not None:
        shape.line.color.rgb = border_color
        shape.line.width = Pt(border_pt)
    else:
        shape.line.fill.background()
    return shape


def add_textbox(
    slide,
    left,
    top,
    width,
    height,
    text="",
    size_pt=14,
    bold=False,
    color=C_INK,
    align=PP_ALIGN.LEFT,
    valign=MSO_ANCHOR.TOP,
    font_name=FONT_ZH,
    line_spacing=1.22,
):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.vertical_anchor = valign
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    if text:
        lines = text.split("\n")
        for idx, line in enumerate(lines):
            p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
            p.alignment = align
            p.line_spacing = line_spacing
            r = p.add_run()
            r.text = line
            set_run_style(r, size_pt=size_pt, bold=bold, color=color, font_name=font_name)
    return tb


def add_bullets(
    slide,
    left,
    top,
    width,
    height,
    items: list[tuple[str, str]],
    size_pt=13.5,
    lead_color=C_NAVY,
    body_color=C_INK,
    bullet_char="▪ ",
    bullet_color=C_TEAL,
    space_after_pt=8,
):
    tb = slide.shapes.add_textbox(Inches(left), Inches(top), Inches(width), Inches(height))
    tf = tb.text_frame
    tf.word_wrap = True
    tf.margin_left = Inches(0.04)
    tf.margin_right = Inches(0.04)
    tf.margin_top = Inches(0.02)
    tf.margin_bottom = Inches(0.02)
    for idx, (lead, detail) in enumerate(items):
        p = tf.paragraphs[0] if idx == 0 else tf.add_paragraph()
        p.space_after = Pt(space_after_pt)
        p.line_spacing = 1.24
        rb = p.add_run()
        rb.text = bullet_char
        set_run_style(rb, size_pt=size_pt, bold=True, color=bullet_color)
        if lead:
            rl = p.add_run()
            rl.text = lead
            set_run_style(rl, size_pt=size_pt, bold=True, color=lead_color)
        rd = p.add_run()
        rd.text = detail
        set_run_style(rd, size_pt=size_pt, bold=False, color=body_color)
    return tb


def add_picture_fitted(slide, img_path: Path, box_l, box_t, box_w, box_h):
    with Image.open(img_path) as im:
        iw, ih = im.size
    aspect = iw / ih
    box_aspect = box_w / box_h
    if aspect >= box_aspect:
        w = box_w
        h = box_w / aspect
    else:
        h = box_h
        w = box_h * aspect
    x = box_l + (box_w - w) / 2
    y = box_t + (box_h - h) / 2
    return slide.shapes.add_picture(str(img_path), Inches(x), Inches(y), width=Inches(w), height=Inches(h))


def add_chrome(slide, title: str, section_tag: str, page_num: int, total_pages: int = 10):
    set_slide_bg(slide, C_CREAM)

    add_rect(slide, 0, 0, 13.333, 0.88, fill_color=C_NAVY)
    add_rect(slide, 0, 0.88, 13.333, 0.06, fill_color=C_TEAL)

    add_textbox(
        slide,
        0.48,
        0.14,
        9.6,
        0.60,
        title,
        size_pt=23,
        bold=True,
        color=C_WHITE,
        valign=MSO_ANCHOR.MIDDLE,
    )

    pill = add_rect(slide, 10.35, 0.21, 2.52, 0.44, fill_color=C_TEAL, rounded=True)
    pill.text_frame.word_wrap = False
    pill.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    p = pill.text_frame.paragraphs[0]
    p.alignment = PP_ALIGN.CENTER
    r = p.add_run()
    r.text = section_tag
    set_run_style(r, size_pt=11, bold=True, color=C_WHITE)

    add_rect(slide, 0.48, 6.96, 12.37, 0.015, fill_color=C_BORDER)
    add_textbox(
        slide,
        0.48,
        7.03,
        10.2,
        0.34,
        f"{FULL_AUTHOR_LINE}    •    微控制器與實習 期末專題",
        size_pt=10,
        color=C_MUTED,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        slide,
        11.2,
        7.03,
        1.65,
        0.34,
        f"{page_num:02d} / {total_pages:02d}",
        size_pt=10.5,
        bold=True,
        color=C_NAVY,
        align=PP_ALIGN.RIGHT,
        valign=MSO_ANCHOR.MIDDLE,
        font_name=FONT_CODE,
    )


def add_arrow_shape(slide, shape_type, left, top, width, height, fill_color=C_TEAL):
    arr = slide.shapes.add_shape(shape_type, Inches(left), Inches(top), Inches(width), Inches(height))
    arr.fill.solid()
    arr.fill.fore_color.rgb = fill_color
    arr.line.fill.background()
    return arr


def build_final_presentation(
    output_path: Path,
    state0_img: Path,
    state2_img: Path,
    qr_img: Path,
    demo_url: str,
):
    prs = Presentation()
    prs.slide_width = Inches(13.333)
    prs.slide_height = Inches(7.5)
    blank = prs.slide_layouts[6]

    # =========================================================================
    # SLIDE 1: COVER PAGE (Clean generous whitespace, NO cover QR, URL only on left)
    # =========================================================================
    s1 = prs.slides.add_slide(blank)
    set_slide_bg(s1, C_CREAM)

    add_rect(s1, 0, 0, 6.85, 7.5, fill_color=C_NAVY)
    add_rect(s1, 6.85, 0, 0.14, 7.5, fill_color=C_TEAL)
    add_rect(s1, 0, 6.82, 6.85, 0.68, fill_color=C_NAVY_DARK)

    course_pill = add_rect(s1, 0.60, 0.78, 4.15, 0.48, fill_color=C_TEAL, rounded=True)
    course_pill.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    cp = course_pill.text_frame.paragraphs[0]
    cp.alignment = PP_ALIGN.CENTER
    cr = cp.add_run()
    cr.text = "微控制器與實習  期末專題簡報"
    set_run_style(cr, size_pt=13.5, bold=True, color=C_WHITE)

    add_textbox(
        s1,
        0.60,
        1.64,
        5.90,
        1.78,
        "鄉間平交道\n智慧柵欄系統",
        size_pt=42,
        bold=True,
        color=C_WHITE,
        line_spacing=1.14,
    )
    add_textbox(
        s1,
        0.60,
        3.56,
        5.90,
        0.68,
        "Arduino Uno 非阻塞控制與互動式硬體模擬",
        size_pt=17.5,
        bold=True,
        color=C_LIGHT_CYAN,
    )
    add_rect(s1, 0.60, 4.38, 4.80, 0.035, fill_color=C_TEAL)

    add_textbox(
        s1,
        0.60,
        4.72,
        6.00,
        0.52,
        FULL_AUTHOR_LINE,
        size_pt=14.5,
        bold=True,
        color=C_GOLD,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_textbox(
        s1,
        0.60,
        5.36,
        5.90,
        0.38,
        "報告日期：2026 年 12 月",
        size_pt=13,
        color=RGBColor(0xCB, 0xD5, 0xE1),
    )

    add_textbox(
        s1,
        0.60,
        6.96,
        5.90,
        0.38,
        f"線上模擬器：{demo_url}",
        size_pt=11.5,
        bold=True,
        color=RGBColor(0xBA, 0xE6, 0xFD),
        font_name=FONT_CODE,
    )

    add_rect(s1, 7.36, 1.30, 5.56, 4.88, fill_color=C_WHITE, border_color=C_NAVY, border_pt=1.5, rounded=True)
    add_picture_fitted(s1, state0_img, 7.50, 1.46, 5.28, 3.88)
    add_textbox(
        s1,
        7.50,
        5.50,
        5.28,
        0.48,
        "2.5D 互動式硬體接線藍圖與 Fail-Safe 狀態機模擬",
        size_pt=12,
        bold=True,
        color=C_NAVY,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 2: 設計動機與系統核心特色
    # =========================================================================
    s2 = prs.slides.add_slide(blank)
    add_chrome(s2, "設計動機與系統核心特色", "01 專題背景", 2)

    add_rect(s2, 0.48, 1.22, 5.45, 5.46, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
    add_rect(s2, 0.48, 1.22, 5.45, 0.56, fill_color=C_SOFT_RED, border_color=C_RED, border_pt=1.0)
    add_textbox(
        s2,
        0.68,
        1.30,
        5.05,
        0.40,
        "傳統鄉間平交道與初學實作痛點",
        size_pt=16,
        bold=True,
        color=C_RED,
        valign=MSO_ANCHOR.MIDDLE,
    )
    add_bullets(
        s2,
        0.68,
        2.02,
        5.05,
        4.45,
        [
            ("欠缺漸進預警緩衝：", "簡易平交道常無黃燈緩衝階段，用路人反應時間不足易搶越軌道。"),
            ("阻塞式 delay() 卡死：", "閃燈與馬達延遲期間 CPU 停擺，無法即時讀取超音波或緊急按鈕。"),
            ("文字資訊回饋不足：", "僅靠單一蜂鳴聲難以判別狀態，缺乏清楚雙行 LCD 狀態字幕。"),
            ("接線腳位與供電風險：", "並列 LCD 佔腳過多，SG90 滿載峰值電流易導致 Uno 壓降重啟。"),
        ],
        size_pt=13.5,
        lead_color=C_INK,
        bullet_color=C_RED,
        space_after_pt=14,
    )

    features = [
        (
            1.22,
            C_NAVY,
            C_SOFT_BLUE,
            "01  腳位與 Timer0/1/2 零衝突 ＋ 分離供電",
            "D2–D9 與 I2C(A4/A5) 無衝突，Timer0/1/2 獨立分工；邏輯端 149 mA（USB）與 SG90 600 mA（外接 5V/1A）共地分離。",
        ),
        (
            3.12,
            C_TEAL,
            C_SOFT_TEAL,
            "02  有界逾時非阻塞 ＋ Fail-Safe 搶佔",
            "60 ms 採樣＋6 ms（6000 us）有界逾時、49.7 天溢位安全；支援復歸中二次列車搶佔與實車覆寫手動測試。",
        ),
        (
            5.02,
            C_GREEN,
            C_SOFT_GREEN,
            "03  單一事實來源 Web 數位雙生模擬",
            "網頁模擬器與韌體 100% 同步：2.5D 接線高亮、距離滑桿驗證、程式碼同步高亮與 2x 高清工程圖匯出。",
        ),
    ]
    for top_y, bar_col, bg_col, title, desc in features:
        add_rect(s2, 6.22, top_y, 6.62, 1.66, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
        add_rect(s2, 6.22, top_y, 0.16, 1.66, fill_color=bar_col)
        add_rect(s2, 6.56, top_y + 0.18, 4.90, 0.38, fill_color=bg_col, rounded=True)
        add_textbox(
            s2,
            6.68,
            top_y + 0.21,
            4.70,
            0.34,
            title,
            size_pt=13.8,
            bold=True,
            color=bar_col,
            valign=MSO_ANCHOR.MIDDLE,
        )
        add_textbox(
            s2,
            6.56,
            top_y + 0.68,
            6.05,
            0.85,
            desc,
            size_pt=12.4,
            color=C_INK,
            line_spacing=1.26,
        )

    # =========================================================================
    # SLIDE 3: 系統總架構與元件規格（BOM — 含無源蜂鳴器 & BOM #8 獨立 5V/1A 電源）
    # =========================================================================
    s3 = prs.slides.add_slide(blank)
    add_chrome(s3, "系統總架構與元件規格（BOM）", "02 系統架構", 3)

    stages = [
        (0.48, C_TEAL, "感測與輸入層", "HC-SR04 超音波 (D6/D7)\n手動測試按鈕 (D5 上拉)"),
        (4.82, C_NAVY, "微控制器決策核心", "Arduino Uno R3 (ATmega328P)\nTimer0/1/2 零衝突 ＋ Fail-Safe FSM"),
        (9.16, C_RED, "警示與執行輸出層", "三色 LED(D2–D4) • 無源蜂鳴(D8)\nSG90(D9) • I2C LCD(A4/A5)"),
    ]
    for lx, col, st_title, st_body in stages:
        add_rect(s3, lx, 1.12, 3.68, 1.16, fill_color=col, rounded=True)
        add_textbox(s3, lx + 0.16, 1.18, 3.36, 0.34, st_title, size_pt=14, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER)
        add_textbox(s3, lx + 0.16, 1.54, 3.36, 0.66, st_body, size_pt=11.2, color=RGBColor(0xE2, 0xE8, 0xF0), align=PP_ALIGN.CENTER, line_spacing=1.20)

    add_arrow_shape(s3, MSO_SHAPE.RIGHT_ARROW, 4.26, 1.52, 0.46, 0.34, fill_color=C_NAVY)
    add_arrow_shape(s3, MSO_SHAPE.RIGHT_ARROW, 8.60, 1.52, 0.46, 0.34, fill_color=C_NAVY)

    bom_cards = [
        ("Arduino Uno R3", "D2–D9, A4, A5", C_NAVY, "5V / 50 mA（1 片）\nTimer0/1/2 零衝突主控核心。"),
        ("HC-SR04 超音波感測器", "D6 TRIG / D7 ECHO", C_TEAL, "5V / 15 mA（1 顆）\n60 ms 採樣＋6 ms(6000 us)有界逾時，濾除 <2 cm。"),
        ("SG90 微型伺服馬達", "D9 (Timer1 PWM)", C_AMBER, "5V / 堵轉峰值 600 mA（1 顆）\n18 ms/° 放下（1.62s）、26 ms/° 升起（2.34s）。"),
        ("I2C 1602 LCD 顯示器", "A4 SDA / A5 SCL", C_NAVY, "5V / 40 mA，0x27/0x3F（1 組）\nPCF8574 僅佔 2 腳，Dirty-Flag 刷新防閃爍。"),
        ("三色 LED + 220Ω 電阻", "D2綠 / D3黃 / D4紅", C_GREEN, "LED 各 1 顆（共 3）；220Ω 電阻 3 顆\n單顆限流約 14 mA，D3 僅用 digitalWrite()。"),
        ("無源蜂鳴器 & 測試按鈕", "D8 tone / D5 上拉", C_PURPLE, "5V 無源蜂鳴器（支援 tone() 多頻方波）\n＋ D5 INPUT_PULLUP 50 ms 防彈跳微動開關。"),
    ]
    for idx, (name, pin, accent, spec) in enumerate(bom_cards):
        col_i = idx % 3
        row_i = idx // 3
        cx = 0.48 + col_i * 4.20
        cy = 2.46 + row_i * 1.84
        add_rect(s3, cx, cy, 3.96, 1.68, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
        add_rect(s3, cx, cy, 3.96, 0.08, fill_color=accent)
        add_textbox(s3, cx + 0.14, cy + 0.14, 3.68, 0.32, name, size_pt=13.5, bold=True, color=C_NAVY)
        pill = add_rect(s3, cx + 0.14, cy + 0.50, 2.45, 0.30, fill_color=C_SLATE_LIGHT, rounded=True)
        pill.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        pp = pill.text_frame.paragraphs[0]
        pp.alignment = PP_ALIGN.LEFT
        pr = pp.add_run()
        pr.text = f"  {pin}"
        set_run_style(pr, size_pt=10, bold=True, color=accent, font_name=FONT_CODE)
        add_textbox(s3, cx + 0.14, cy + 0.86, 3.68, 0.74, spec, size_pt=10.8, color=C_INK, line_spacing=1.20)

    # Bottom BOM #8 Card: External Independent 5V/1A Regulated Power Supply Module
    add_rect(s3, 0.48, 6.18, 12.36, 0.64, fill_color=C_SOFT_AMBER, border_color=C_AMBER, border_pt=1.3, rounded=True)
    add_rect(s3, 0.48, 6.18, 0.15, 0.64, fill_color=C_AMBER)
    add_textbox(
        s3,
        0.74,
        6.24,
        11.96,
        0.52,
        "BOM #8｜外部獨立 5V / 1A 穩壓電源模組（含共地接線，1 組）：專責承載 SG90 600 mA 堵轉峰值（保留 40% 裕度），與 Uno USB 149 mA 邏輯端分離並共地 GND 防欠壓重啟。",
        size_pt=11.2,
        bold=True,
        color=RGBColor(0x92, 0x40, 0x0E),
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 4: 硬體接線總覽：平時通行狀態
    # =========================================================================
    s4 = prs.slides.add_slide(blank)
    add_chrome(s4, "硬體接線總覽：平時通行狀態（狀態 0）", "03 硬體接線", 4)

    add_rect(s4, 0.45, 1.18, 8.45, 5.52, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.4, rounded=True)
    add_picture_fitted(s4, state0_img, 0.55, 1.28, 8.25, 5.32)

    add_rect(s4, 9.10, 1.18, 3.76, 5.52, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
    add_rect(s4, 9.10, 1.18, 3.76, 0.50, fill_color=C_NAVY)
    add_textbox(s4, 9.26, 1.24, 3.44, 0.38, "關鍵腳位無衝突配置", size_pt=14.5, bold=True, color=C_WHITE, valign=MSO_ANCHOR.MIDDLE)

    pin_badges = [
        ("D2 / D3 / D4", C_GREEN, "綠 / 黃 / 紅 LED（各串 220Ω）"),
        ("D5", C_PURPLE, "手動按鈕（INPUT_PULLUP）"),
        ("D6 / D7", C_TEAL, "HC-SR04 超音波 TRIG / ECHO"),
        ("D8 (Timer2)", RGBColor(0xBE, 0x18, 0x5D), "5V 無源蜂鳴器（tone 方波）"),
        ("D9 (Timer1)", C_AMBER, "SG90 伺服柵欄橘線訊號"),
        ("A4 / A5", C_NAVY, "I2C 1602 LCD（SDA / SCL）"),
    ]
    for i, (p_code, p_col, p_desc) in enumerate(pin_badges):
        py = 1.78 + i * 0.56
        bp = add_rect(s4, 9.26, py, 1.32, 0.38, fill_color=p_col, rounded=True)
        bp.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        bpp = bp.text_frame.paragraphs[0]
        bpp.alignment = PP_ALIGN.CENTER
        bpr = bpp.add_run()
        bpr.text = p_code
        set_run_style(bpr, size_pt=9.5, bold=True, color=C_WHITE, font_name=FONT_CODE)
        add_textbox(s4, 10.66, py, 2.12, 0.40, p_desc, size_pt=10.2, bold=True, color=C_INK, valign=MSO_ANCHOR.MIDDLE)

    add_rect(s4, 9.26, 5.18, 3.44, 0.74, fill_color=C_SOFT_GREEN, border_color=C_GREEN, border_pt=1.2, rounded=True)
    add_textbox(
        s4,
        9.38,
        5.25,
        3.20,
        0.60,
        "● 狀態 0：綠燈常亮 • 柵欄 90°\nLCD：SAFE TO PASS / GATE OPEN",
        size_pt=10.3,
        bold=True,
        color=C_GREEN,
        line_spacing=1.22,
    )
    add_textbox(
        s4,
        9.26,
        6.02,
        3.44,
        0.58,
        "*圖示為簡化原型示意，實機 SG90 紅線改接外接 5V/1A 並共地",
        size_pt=9.3,
        color=C_MUTED,
        line_spacing=1.22,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 5: 硬體安全亮點（含 149mA+600mA 分離數據 & Timer0/1/2 零衝突條）
    # =========================================================================
    s5 = prs.slides.add_slide(blank)
    add_chrome(s5, "硬體安全與可靠度設計亮點", "04 工程細節", 5)

    highlights = [
        (
            0.48,
            1.14,
            C_NAVY,
            C_SOFT_BLUE,
            "① I2C 1602 LCD 極致節省腳位",
            "僅佔用 A4 (SDA) 與 A5 (SCL)",
            [
                ("節省 4–6 支數位腳：", "相較傳統並列接法，完整保留數位腳給感測與執行器。"),
                ("零堆積 Dirty-Flag：", "以 const char* + strcmp() 防閃爍，避免 2 KB SRAM 碎片化。"),
            ],
        ),
        (
            6.85,
            1.14,
            C_GREEN,
            C_SOFT_GREEN,
            "② LED 220Ω 限流安全設計",
            "I = (5V − 2.0V) / 220Ω ≈ 13.6 mA",
            [
                ("保護 ATmega328P：", "單腳電流遠低於 20 mA 建議上限，兼顧亮度與壽命。"),
                ("麵包板共地匯流：", "3 顆 220Ω 色碼電阻（紅紅棕金）整齊回接負極軌。"),
            ],
        ),
        (
            0.48,
            3.72,
            C_PURPLE,
            C_SOFT_PURPLE,
            "③ INPUT_PULLUP 內部上拉防浮接",
            "D5 未按 HIGH(5V) ／ 按下 LOW(0V)",
            [
                ("抗雜訊免外接電阻：", "啟用內部 20–50kΩ 上拉電阻，按鈕另一端直接接地。"),
                ("下降緣防連跳：", "50 ms 防彈跳＋manualTest 旗標，實車偵測優先覆寫。"),
            ],
        ),
        (
            6.85,
            3.72,
            C_AMBER,
            C_SOFT_AMBER,
            "④ 分離式 5V/1A 供電與共地設計",
            "邏輯端 149 mA（USB）＋ 動力端 600 mA（外接 5V/1A）",
            [
                ("定量功耗依據：", "未分離峰值 ~749 mA > USB 500 mA；分離後外接 5V/1A 保留 40% 裕度。"),
                ("強制共地原則：", "外部 5V 負極、SG90 棕線與 Uno GND 共地，確保 PWM 準確。"),
            ],
        ),
    ]
    for hx, hy, hcol, hbg, htitle, hformula, hbullets in highlights:
        add_rect(s5, hx, hy, 6.00, 2.38, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
        add_rect(s5, hx, hy, 0.15, 2.38, fill_color=hcol)
        add_textbox(s5, hx + 0.30, hy + 0.12, 5.55, 0.36, htitle, size_pt=15, bold=True, color=hcol)
        fbox = add_rect(s5, hx + 0.30, hy + 0.54, 5.46, 0.38, fill_color=hbg, border_color=hcol, border_pt=0.9, rounded=True)
        fbox.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        fp = fbox.text_frame.paragraphs[0]
        fp.alignment = PP_ALIGN.CENTER
        fr = fp.add_run()
        fr.text = hformula
        set_run_style(fr, size_pt=10.8, bold=True, color=hcol, font_name=FONT_CODE)
        add_bullets(
            s5,
            hx + 0.30,
            hy + 1.02,
            5.48,
            1.28,
            hbullets,
            size_pt=11.3,
            lead_color=C_NAVY,
            bullet_color=hcol,
            space_after_pt=5,
        )

    # Bottom Engineering Bar: ATmega328P Timer0 / Timer1 / Timer2 Zero-Conflict Proof
    add_rect(s5, 0.48, 6.26, 12.37, 0.56, fill_color=C_SOFT_TEAL, border_color=C_TEAL, border_pt=1.3, rounded=True)
    add_textbox(
        s5,
        0.68,
        6.32,
        11.98,
        0.44,
        "★ ATmega328P 硬體計時器零衝突驗證：Timer0 → millis()  ｜  Timer1 → Servo.h (D9)  ｜  Timer2 → tone() (D8，D3 黃燈僅用 digitalWrite 零干擾)",
        size_pt=11.4,
        bold=True,
        color=C_TEAL,
        align=PP_ALIGN.CENTER,
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 6: millis() 非阻塞與 Fail-Safe 狀態機流程
    # =========================================================================
    s6 = prs.slides.add_slide(blank)
    add_chrome(s6, "millis() 非阻塞與 Fail-Safe 狀態機流程", "05 軟體架構", 6)

    nodes = [
        (0.60, 1.18, C_GREEN, C_SOFT_GREEN, "狀態 0：平時通行（IDLE）", "綠燈常亮 • SG90 90° 開啟\n蜂鳴靜音 • LCD：SAFE TO PASS"),
        (8.18, 1.18, C_AMBER, C_SOFT_AMBER, "狀態 1：列車預警（WARNING）", "黃燈 450 ms 閃爍 • 880 Hz 間歇音\n維持 90° • LCD：TRAIN COMING"),
        (8.18, 3.54, C_RED, C_SOFT_RED, "狀態 2：柵欄封閉（CLOSED）", "紅燈 240 ms 快閃 • 1200 Hz 單次觸發\n18 ms/° 放下（1.62s）• DANGER! STOP"),
        (0.60, 3.54, C_NAVY, C_SOFT_BLUE, "狀態 3：通過復歸（RESET）", "SAFE CHECK 2.0s → 26 ms/° 升起（2.34s）\n★ 若 dist ≤ 50 cm 強制回狀態 2（Fail-Safe）"),
    ]
    for nx, ny, ncol, nbg, ntitle, ndesc in nodes:
        add_rect(s6, nx, ny, 4.55, 1.48, fill_color=nbg, border_color=ncol, border_pt=2.0, rounded=True)
        add_rect(s6, nx, ny, 4.55, 0.42, fill_color=ncol)
        add_textbox(s6, nx + 0.12, ny + 0.03, 4.30, 0.36, ntitle, size_pt=13.2, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
        add_textbox(s6, nx + 0.10, ny + 0.50, 4.35, 0.90, ndesc, size_pt=11.1, bold=True, color=C_INK, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE, line_spacing=1.24)

    add_arrow_shape(s6, MSO_SHAPE.RIGHT_ARROW, 5.42, 1.76, 2.48, 0.32, fill_color=C_AMBER)
    add_textbox(s6, 5.22, 1.38, 2.88, 0.32, "dist ≤ 50 cm 或 D5 邊緣觸發", size_pt=10.5, bold=True, color=C_AMBER, align=PP_ALIGN.CENTER, font_name=FONT_CODE)

    add_arrow_shape(s6, MSO_SHAPE.DOWN_ARROW, 10.28, 2.74, 0.34, 0.72, fill_color=C_RED)
    add_textbox(s6, 10.70, 2.86, 2.20, 0.48, "dist ≤ 25 cm (實車接管)\n或手動測試滿 2s", size_pt=10.2, bold=True, color=C_RED, font_name=FONT_CODE)

    add_arrow_shape(s6, MSO_SHAPE.LEFT_ARROW, 5.42, 3.92, 2.48, 0.28, fill_color=C_NAVY)
    add_textbox(s6, 5.22, 3.60, 2.88, 0.28, "dist > 55 cm (手動須滿 3s)", size_pt=10.0, bold=True, color=C_NAVY, align=PP_ALIGN.CENTER, font_name=FONT_CODE)

    add_arrow_shape(s6, MSO_SHAPE.RIGHT_ARROW, 5.42, 4.38, 2.48, 0.28, fill_color=C_RED)
    add_textbox(s6, 5.20, 4.70, 2.92, 0.30, "Fail-Safe：復歸中 dist ≤ 50 cm 強制封閉", size_pt=9.8, bold=True, color=C_RED, align=PP_ALIGN.CENTER, font_name=FONT_CODE)

    add_arrow_shape(s6, MSO_SHAPE.UP_ARROW, 2.70, 2.74, 0.34, 0.72, fill_color=C_GREEN)
    add_textbox(s6, 3.12, 2.86, 2.20, 0.48, "安全延遲 2s 完成\n且升回 90° (2.34s)", size_pt=10.2, bold=True, color=C_GREEN, font_name=FONT_CODE)

    # Bottom Two Hardcore Embedded Reliability Cards
    add_rect(s6, 0.60, 5.24, 5.88, 1.54, fill_color=C_SOFT_BLUE, border_color=C_NAVY, border_pt=1.2, rounded=True)
    add_textbox(
        s6,
        0.78,
        5.33,
        5.52,
        1.36,
        "✓ enterState() 單次觸發 tone() ＋ blinkOn=true 清理\n避免迴圈重複轟炸重置 Timer2，切換首幀即點亮目標 LED 杜絕黑燈與燈號殘留；實車 ≤25 cm 強制覆寫手動測試。",
        size_pt=11.1,
        bold=True,
        color=C_NAVY,
        line_spacing=1.26,
    )
    add_rect(s6, 6.84, 5.24, 5.88, 1.54, fill_color=C_SOFT_TEAL, border_color=C_TEAL, border_pt=1.2, rounded=True)
    add_textbox(
        s6,
        7.02,
        5.33,
        5.52,
        1.36,
        "✓ 49.7 天溢位免疫 ＋ 零堆積 SRAM ＋ < 2 cm 盲區濾除\nconst char* 零堆積防碎片、50 ms 穩定防彈跳抗 EMI；6 ms 有界逾時，dur==0 歸 999、dur>=118 精準濾除盲區。",
        size_pt=11.0,
        bold=True,
        color=C_TEAL,
        line_spacing=1.26,
    )

    # =========================================================================
    # SLIDE 7: 異常封閉狀態驗證
    # =========================================================================
    s7 = prs.slides.add_slide(blank)
    add_chrome(s7, "異常封閉狀態驗證（狀態 2：列車接近）", "06 封閉驗證", 7)

    add_rect(s7, 0.45, 1.18, 8.45, 5.52, fill_color=C_WHITE, border_color=C_RED, border_pt=1.6, rounded=True)
    add_picture_fitted(s7, state2_img, 0.55, 1.28, 8.25, 5.32)

    add_rect(s7, 9.10, 1.18, 3.76, 0.54, fill_color=C_RED, rounded=True)
    add_textbox(s7, 9.22, 1.24, 3.52, 0.42, "狀態 2 危險封閉即時連動", size_pt=14.5, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)

    danger_cards = [
        ("紅燈快閃警示（D4）", C_RED, C_SOFT_RED, "240 ms 週期快閃；enterState() 設 blinkOn=true 首幀即亮且清除黃燈。"),
        ("SG90 柵欄放下（D9）", C_AMBER, C_SOFT_AMBER, "18 ms/° 平順放下至 0°（90°→0° 耗時約 1.62 秒），復歸 26 ms/°（2.34 秒）。"),
        ("無源蜂鳴器警報（D8）", RGBColor(0xBE, 0x18, 0x5D), C_SOFT_RED, "enterState 單次觸發 Timer2 1200 Hz 連續警報，畫面顯示紅色擴散聲波。"),
        ("I2C LCD 字幕（A4/A5）", C_NAVY, C_SOFT_BLUE, "Dirty-Flag 防閃爍即時刷新：\nDANGER! STOP / GATE CLOSED"),
    ]
    for i, (ct, cc, cbg, cd) in enumerate(danger_cards):
        cy = 1.88 + i * 1.22
        add_rect(s7, 9.10, cy, 3.76, 1.08, fill_color=cbg, border_color=cc, border_pt=1.2, rounded=True)
        add_textbox(s7, 9.26, cy + 0.07, 3.44, 0.30, ct, size_pt=12.5, bold=True, color=cc)
        add_textbox(s7, 9.26, cy + 0.42, 3.44, 0.60, cd, size_pt=10.5, color=C_INK, line_spacing=1.18)

    # =========================================================================
    # SLIDE 8: 韌體邏輯與 Web 數位雙生模擬驗證（7 / 7 全數 PASS）
    # =========================================================================
    s8 = prs.slides.add_slide(blank)
    add_chrome(s8, "韌體邏輯與 Web 數位雙生模擬驗證", "07 系統驗證", 8)

    rows_v = [
        ["模擬測試項目", "觸發條件", "Web 數位雙生端到端實測結果", "判定"],
        ["狀態 0：平時通行", "初始化 / 距離 > 55 cm", "綠燈亮、柵欄 90° 開啟、蜂鳴靜音、LCD 顯示 SAFE TO PASS", "PASS"],
        ["狀態 1：列車預警", "距離滑桿 ≤ 50 cm", "切換清理綠燈且首幀即亮黃燈（450 ms 閃）、TRAIN COMING", "PASS"],
        ["狀態 2：柵欄封閉", "距離滑桿 ≤ 25 cm", "紅燈快閃、18 ms/° 放下至 0°（約 1.62 秒）、DANGER! STOP", "PASS"],
        ["狀態 3：安全復歸", "由狀態 2 移至 > 55 cm", "SAFE CHECK 2.0s → GATE OPENING（2.34 秒升回 90° 自動切回綠燈）", "PASS"],
        ["手動測試按鈕", "按下 D5（INPUT_PULLUP）", "50 ms 邊緣防彈跳，依序走完預警（2s）→ 封閉（3s）→ 復歸", "PASS"],
        ["Fail-Safe 與實車覆寫", "復歸 ≤50cm / 手動中 ≤25cm", "復歸立即中斷回封閉；實車接管解除手動旗標，直到 >55cm 才復歸", "PASS"],
        ["互動與 2x PNG 匯出", "杜邦線懸停 / 匯出高清圖", "單線高亮與虛線說明卡無重疊，成功匯出 2480×1552 高清圖", "PASS"],
    ]

    tbl_shape = s8.shapes.add_table(len(rows_v), 4, Inches(0.50), Inches(1.12), Inches(12.33), Inches(4.64))
    tbl = tbl_shape.table
    col_w = [2.25, 2.50, 6.48, 1.10]
    for ci, w in enumerate(col_w):
        tbl.columns[ci].width = Inches(w)

    for ri, row_vals in enumerate(rows_v):
        for ci, val in enumerate(row_vals):
            cell = tbl.cell(ri, ci)
            cell.vertical_anchor = MSO_ANCHOR.MIDDLE
            cell.fill.solid()
            if ri == 0:
                cell.fill.fore_color.rgb = C_NAVY
            elif ci == 3:
                cell.fill.fore_color.rgb = C_SOFT_GREEN
            elif ri == 6:
                cell.fill.fore_color.rgb = C_SOFT_BLUE
            else:
                cell.fill.fore_color.rgb = C_WHITE if ri % 2 == 1 else C_SLATE_LIGHT
            p = cell.text_frame.paragraphs[0]
            p.alignment = PP_ALIGN.CENTER if ci in (0, 3) else PP_ALIGN.LEFT
            r = p.add_run()
            r.text = val
            if ri == 0:
                set_run_style(r, size_pt=12, bold=True, color=C_WHITE)
            elif ci == 3:
                set_run_style(r, size_pt=11.5, bold=True, color=C_GREEN, font_name=FONT_CODE)
            elif ci == 0:
                set_run_style(r, size_pt=11.5, bold=True, color=C_RED if ri == 6 else C_NAVY)
            else:
                set_run_style(r, size_pt=10.8, bold=(ri == 6 and ci == 2), color=C_INK)

    kpis = [
        (0.50, 7.55, C_GREEN, "7 / 7  核心模擬情境全數 PASS（對應書面報告 T1–T8 完整檢核）"),
        (8.22, 4.61, C_NAVY, "Console 0 錯誤 • 2x 高清圖直接支援報告"),
    ]
    for kx, kw, kcol, ktxt in kpis:
        kb = add_rect(s8, kx, 5.88, kw, 0.42, fill_color=kcol, rounded=True)
        kb.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        kp = kb.text_frame.paragraphs[0]
        kp.alignment = PP_ALIGN.CENTER
        kr = kp.add_run()
        kr.text = ktxt
        set_run_style(kr, size_pt=11.2, bold=True, color=C_WHITE)

    add_rect(s8, 0.50, 6.40, 12.33, 0.46, fill_color=C_SOFT_AMBER, border_color=C_AMBER, border_pt=1.1, rounded=True)
    add_textbox(
        s8,
        0.68,
        6.45,
        11.98,
        0.36,
        "▸ 下一步實體整合：已預留 5V 外接共地與 I2C 位址確認檢核，待實體模型組裝後補入實拍",
        size_pt=11.6,
        bold=True,
        color=RGBColor(0x92, 0x40, 0x0E),
        valign=MSO_ANCHOR.MIDDLE,
    )

    # =========================================================================
    # SLIDE 9: 現場 LIVE DEMO 引導頁（超大 QR CODE）
    # =========================================================================
    s9 = prs.slides.add_slide(blank)
    add_chrome(s9, "現場 Live Demo — 線上互動模擬體驗", "08 現場互動", 9)

    add_rect(s9, 0.72, 1.22, 4.75, 5.46, fill_color=C_WHITE, border_color=C_NAVY, border_pt=2.2, rounded=True)
    add_picture_fitted(s9, qr_img, 1.07, 1.42, 4.05, 4.05)
    add_textbox(
        s9,
        0.88,
        5.62,
        4.42,
        0.42,
        "請使用手機相機掃描 QR Code",
        size_pt=16,
        bold=True,
        color=C_NAVY,
        align=PP_ALIGN.CENTER,
    )
    add_textbox(
        s9,
        0.88,
        6.08,
        4.42,
        0.38,
        "免安裝 App • 開啟網頁立即動手模擬",
        size_pt=12.5,
        bold=True,
        color=C_TEAL,
        align=PP_ALIGN.CENTER,
    )

    add_textbox(s9, 5.90, 1.24, 6.85, 0.44, "線上互動系統網址（Vercel 雲端部署）", size_pt=16, bold=True, color=C_NAVY)

    url_box = add_rect(s9, 5.90, 1.78, 6.92, 0.78, fill_color=C_NAVY, rounded=True)
    url_box.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
    up = url_box.text_frame.paragraphs[0]
    up.alignment = PP_ALIGN.CENTER
    ur = up.add_run()
    ur.text = demo_url
    set_run_style(ur, size_pt=18.5, bold=True, color=C_GOLD, font_name=FONT_CODE)

    demo_steps = [
        ("STEP 1", C_TEAL, "拖曳「列車距離滑桿（5–80 cm）」", "實測 ≤50 cm 預警、≤25 cm 1.62 秒放下，以及復歸中拉回 ≤50 cm Fail-Safe 搶佔。"),
        ("STEP 2", C_PURPLE, "點擊「手動按鈕觸發」並嘗試實車覆寫", "測試中拉至 ≤25 cm 立即解除手動旗標強制封閉，直到 >55 cm 才允許復歸。"),
        ("STEP 3", C_NAVY, "懸停杜邦線 & 檢視即時高亮程式碼", "滑鼠移過導線查看腳位與 Timer 分工，同步對照下方 switch-case 執行區塊。"),
    ]
    for i, (st_tag, st_col, st_head, st_desc) in enumerate(demo_steps):
        sy = 2.84 + i * 1.32
        add_rect(s9, 5.90, sy, 6.92, 1.14, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
        badge = add_rect(s9, 6.08, sy + 0.24, 1.22, 0.64, fill_color=st_col, rounded=True)
        badge.text_frame.vertical_anchor = MSO_ANCHOR.MIDDLE
        sp = badge.text_frame.paragraphs[0]
        sp.alignment = PP_ALIGN.CENTER
        sr = sp.add_run()
        sr.text = st_tag
        set_run_style(sr, size_pt=12.5, bold=True, color=C_WHITE, font_name=FONT_CODE)
        add_textbox(s9, 7.48, sy + 0.14, 5.18, 0.36, st_head, size_pt=13.8, bold=True, color=C_NAVY)
        add_textbox(s9, 7.48, sy + 0.54, 5.18, 0.52, st_desc, size_pt=11.5, color=C_INK, line_spacing=1.20)

    # =========================================================================
    # SLIDE 10: 結論與 Q&A
    # =========================================================================
    s10 = prs.slides.add_slide(blank)
    add_chrome(s10, "結論、未來展望與 Q&A", "09 總結展望", 10)

    pillars = [
        (0.48, C_NAVY, "硬體與計時器零衝突", "腳位與 Timer0/1/2 零衝突；邏輯 149 mA 與外接 5V/1A（600 mA）共地分離。"),
        (4.71, C_TEAL, "有界逾時 ＋ Fail-Safe", "6 ms 有界逾時、49.7 天溢位免疫、盲區濾除與二次列車搶佔／實車覆寫防護。"),
        (8.94, C_GREEN, "單一事實來源數位雙生", "Web 模擬器、韌體程式碼與期末報告 100% 同步驗證，支援 2x 高清圖輸出。"),
    ]
    for px, pcol, pt, pd in pillars:
        add_rect(s10, px, 1.22, 3.92, 2.38, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
        add_rect(s10, px, 1.22, 3.92, 0.48, fill_color=pcol)
        add_textbox(s10, px + 0.16, 1.28, 3.60, 0.36, pt, size_pt=14.8, bold=True, color=C_WHITE, align=PP_ALIGN.CENTER, valign=MSO_ANCHOR.MIDDLE)
        add_textbox(s10, px + 0.22, 1.88, 3.48, 1.54, pd, size_pt=12.4, color=C_INK, line_spacing=1.32)

    add_rect(s10, 0.48, 3.90, 7.22, 2.82, fill_color=C_WHITE, border_color=C_BORDER, border_pt=1.2, rounded=True)
    add_rect(s10, 0.48, 3.90, 0.16, 2.82, fill_color=C_TEAL)
    add_textbox(s10, 0.80, 4.04, 6.72, 0.40, "未來延伸與工業自動化應用", size_pt=16, bold=True, color=C_NAVY)
    add_bullets(
        s10,
        0.80,
        4.54,
        6.72,
        2.08,
        [
            ("雙向感測與防滯留：", "雙側感測器判別車速方向，並加裝淨空區障礙物偵測。"),
            ("物聯網與備援電力：", "升級 ESP32 雲端 MQTT 遠端告警，整合太陽能與鋰電 UPS。"),
            ("遷移至智慧工廠：", "延伸應用於 AGV 通道管制、機械手臂安全光柵門禁聯鎖。"),
        ],
        size_pt=12.6,
        lead_color=C_TEAL,
        bullet_color=C_NAVY,
        space_after_pt=9,
    )

    add_rect(s10, 7.96, 3.90, 4.90, 2.82, fill_color=C_NAVY, rounded=True)
    add_textbox(s10, 8.18, 4.08, 2.80, 0.50, "感謝聆聽", size_pt=23, bold=True, color=C_WHITE)
    add_textbox(s10, 8.18, 4.62, 2.80, 0.52, "Q & A", size_pt=26, bold=True, color=C_GOLD, font_name=FONT_EN)
    add_textbox(
        s10,
        8.18,
        5.32,
        2.80,
        1.16,
        "中信科技大學 機械工程系｜\n機械三忠 41302002 陳昶元",
        size_pt=11.2,
        bold=True,
        color=RGBColor(0xE2, 0xE8, 0xF0),
        line_spacing=1.35,
    )
    add_rect(s10, 11.06, 4.24, 1.60, 1.98, fill_color=C_WHITE, rounded=True)
    add_picture_fitted(s10, qr_img, 11.14, 4.32, 1.44, 1.44)
    add_textbox(s10, 11.08, 5.84, 1.56, 0.30, "線上模擬器", size_pt=9.5, bold=True, color=C_NAVY, align=PP_ALIGN.CENTER)

    prs.save(str(output_path))
    return output_path
