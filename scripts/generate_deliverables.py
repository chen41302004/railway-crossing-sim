"""
Master Orchestrator for generating fully-aligned embedded deliverables:
  1. 微控制器與實習_鄉間平交道智慧柵欄系統_期末報告.docx
  2. 微控制器與實習_鄉間平交道智慧柵欄系統_期末簡報.pptx
Reuses existing report_assets/state0_safe.png, state2_danger.png, and demo_qr.png.
Performs strict content/Timer/Fail-Safe/IEEE/overlap audits and overwrites Downloads copies.
"""

from pathlib import Path
import shutil
import sys

from PIL import Image
from docx import Document
from pptx import Presentation

from build_docx import build_final_report
from build_pptx import build_final_presentation

PROJECT_ROOT = Path(__file__).resolve().parent.parent
ASSETS_DIR = PROJECT_ROOT / "report_assets"
DOWNLOADS_DIR = Path(r"C:\Users\88691\Downloads")

DEMO_URL = "https://railway-crossing-sim.vercel.app"
DOCX_FILENAME = "微控制器與實習_鄉間平交道智慧柵欄系統_期末報告.docx"
PPTX_FILENAME = "微控制器與實習_鄉間平交道智慧柵欄系統_期末簡報.pptx"

FORBIDDEN_TERMS = [
    "正式",
    "25000",
    "25 ms",
    "約 1.3 秒",
    "20 ms 步進",
    "毫秒級零卡死",
    "6 / 6",
    "String prevLine1",
    "dur >= 116",
    "dur>=116",
]


def collect_docx_text(doc: Document) -> str:
    chunks: list[str] = []
    for p in doc.paragraphs:
        chunks.append(p.text)
    for t in doc.tables:
        for row in t.rows:
            for cell in row.cells:
                chunks.append(cell.text)
    for sec in doc.sections:
        for hf in (sec.header, sec.footer, sec.first_page_header, sec.first_page_footer):
            for p in hf.paragraphs:
                chunks.append(p.text)
            for t in hf.tables:
                for row in t.rows:
                    for cell in row.cells:
                        chunks.append(cell.text)
    return "\n".join(chunks)


def verify_docx(docx_path: Path) -> None:
    doc = Document(str(docx_path))
    full_text = collect_docx_text(doc)

    for bad in FORBIDDEN_TERMS:
        if bad in full_text:
            raise RuntimeError(f"DOCX still contains deprecated/forbidden term: {bad!r}")

    required_terms = [
        "微控制器與實習",
        "中信科技大學 機械工程系｜機械三忠 41302002 陳昶元",
        "高阻抗壓電式無源蜂鳴器",
        "低阻抗電磁線圈式須搭配電晶體驅動模組",
        "外部獨立 5V / 1A 穩壓電源模組（含共地接線）",
        "149 mA",
        "40% 安全裕度",
        "Timer0 → millis()",
        "Timer1 → Servo.h (D9",
        "Timer2 → tone() (D8",
        "49.7 天",
        "void setup()",
        "enterState(IDLE, millis());",
        'const char* prevLine1 = "";',
        "strcmp(prevLine1, line1) == 0",
        "stableBtn",
        "else if (dur >= 118)",
        "void updateLCD(const char* line1, const char* line2)",
        "bool stepServo(unsigned long now, int target, unsigned long intervalMs)",
        "if (dist <= 25) { manualTest = false; enterState(CLOSED, now); }",
        "if (manualTest && now - tStage >= 3000 && dist > 55)",
        "T8",
        "DS40002061B",
        "2026 年 12 月",
    ]
    for req in required_terms:
        if req not in full_text:
            raise RuntimeError(f"DOCX missing required revision text: {req!r}")

    # Verify code block: independent lines, Consolas 9.0pt, NO tone() inside case CLOSED body
    code_para_count = 0
    in_closed = False
    for t in doc.tables:
        if len(t.rows) == 2 and "crossing_fsm_millis.ino" in t.cell(0, 0).text:
            paras = t.cell(1, 0).paragraphs
            code_para_count = len(paras)
            for p in paras:
                txt = p.text
                if "case CLOSED:" in txt:
                    in_closed = True
                elif "case RESET:" in txt:
                    in_closed = False
                if in_closed and "tone(BUZZER_PIN" in txt:
                    raise RuntimeError("Found tone() still inside case CLOSED loop!")
                if p.runs and not (9.0 <= p.runs[0].font.size.pt <= 9.5):
                    raise RuntimeError(f"Code font size out of 9.0-9.5pt range: {p.runs[0].font.size.pt}")
                if p.runs and p.runs[0].font.name != "Consolas":
                    raise RuntimeError(f"Code font name mismatch: {p.runs[0].font.name}")

    if code_para_count < 110:
        raise RuntimeError(f"Expected >= 110 independent code lines (with updateLCD & stepServo), got {code_para_count}")

    inline_count = len(doc.inline_shapes)
    if inline_count < 4:
        raise RuntimeError(f"Expected >= 4 embedded images in DOCX, found {inline_count}")

    print(
        f"[DOCX VERIFY PASS] {docx_path.name}: size={docx_path.stat().st_size:,} B, "
        f"paragraphs={len(doc.paragraphs)}, tables={len(doc.tables)}, "
        f"code_lines={code_para_count}, inline_images={inline_count}, forbidden=0"
    )


def verify_pptx(pptx_path: Path) -> None:
    prs = Presentation(str(pptx_path))
    slide_count = len(prs.slides)
    if slide_count != 10:
        raise RuntimeError(f"Expected exactly 10 slides, found {slide_count}")

    all_text_parts: list[str] = []
    total_pics = 0
    total_overlaps = 0
    out_of_bounds = []
    max_w = prs.slide_width
    max_h = prs.slide_height
    tol = 45720

    for s_idx, slide in enumerate(prs.slides, start=1):
        slide_pics = 0
        slide_texts: list[str] = []
        tbs = []
        for sh in slide.shapes:
            if sh.shape_type == 13:
                slide_pics += 1
                total_pics += 1
            if sh.shape_type == 17:
                tbs.append(sh)
            if sh.has_text_frame:
                slide_texts.append(sh.text_frame.text)
                all_text_parts.append(sh.text_frame.text)
            if sh.has_table:
                for row in sh.table.rows:
                    for cell in row.cells:
                        slide_texts.append(cell.text)
                        all_text_parts.append(cell.text)
            right = sh.left + sh.width
            bottom = sh.top + sh.height
            if sh.left < -tol or sh.top < -tol or right > max_w + tol or bottom > max_h + tol:
                out_of_bounds.append((s_idx, sh.name))

        if s_idx == 1:
            if slide_pics != 1:
                raise RuntimeError(f"Slide 1 expected 1 picture, got {slide_pics}")
            url_count = "\n".join(slide_texts).count(DEMO_URL)
            if url_count != 1:
                raise RuntimeError(f"Slide 1 expected URL once, found {url_count}")

        for i in range(len(tbs)):
            for j in range(i + 1, len(tbs)):
                a, b = tbs[i], tbs[j]
                if (
                    a.left < b.left + b.width
                    and a.left + a.width > b.left
                    and a.top < b.top + b.height
                    and a.top + a.height > b.top
                ):
                    total_overlaps += 1
                    print(f"  [OVERLAP] Slide {s_idx}: {a.text[:18]!r} vs {b.text[:18]!r}")

    full_text = "\n".join(all_text_parts)
    for bad in FORBIDDEN_TERMS:
        if bad in full_text:
            raise RuntimeError(f"PPTX still contains deprecated/forbidden term: {bad!r}")

    for req in (
        "無源蜂鳴器",
        "外部獨立 5V / 1A 穩壓電源模組",
        "邏輯端 149 mA",
        "40% 裕度",
        "Timer0 → millis()",
        "49.7 天溢位免疫",
        "單次觸發 tone()",
        "dur>=118",
        "const char*",
        "*圖示為簡化原型示意，實機 SG90 紅線改接外接 5V/1A 並共地",
        "（對應書面報告 T1–T8 完整檢核）",
        "7 / 7",
        "Fail-Safe 與實車覆寫",
        "41302002",
    ):
        if req not in full_text:
            raise RuntimeError(f"PPTX missing required revision text: {req!r}")

    if out_of_bounds:
        raise RuntimeError(f"Out-of-bounds shapes: {out_of_bounds}")
    if total_overlaps > 0:
        raise RuntimeError(f"Detected {total_overlaps} textbox overlaps")

    print(
        f"[PPTX VERIFY PASS] {pptx_path.name}: size={pptx_path.stat().st_size:,} B, "
        f"slides={slide_count}, pictures={total_pics}, slide1_url_count=1, "
        f"out_of_bounds=0, textbox_overlaps=0, forbidden=0"
    )


def main() -> int:
    state0_img = ASSETS_DIR / "state0_safe.png"
    state2_img = ASSETS_DIR / "state2_danger.png"
    qr_img = ASSETS_DIR / "demo_qr.png"

    for p in (state0_img, state2_img, qr_img):
        if not p.exists():
            print(f"[ERROR] Missing existing asset: {p}", file=sys.stderr)
            return 1
        with Image.open(p) as im:
            print(f"[REUSE ASSET] {p.name}: {im.size[0]}x{im.size[1]} px ({p.stat().st_size:,} B)")

    docx_out = PROJECT_ROOT / DOCX_FILENAME
    pptx_out = PROJECT_ROOT / PPTX_FILENAME

    build_final_report(docx_out, state0_img, state2_img, qr_img, DEMO_URL)
    build_final_presentation(pptx_out, state0_img, state2_img, qr_img, DEMO_URL)

    verify_docx(docx_out)
    verify_pptx(pptx_out)

    DOWNLOADS_DIR.mkdir(parents=True, exist_ok=True)
    locked: list[Path] = []
    for src in (docx_out, pptx_out):
        dst = DOWNLOADS_DIR / src.name
        try:
            shutil.copy2(src, dst)
            print(f"[OVERWROTE] {dst} ({dst.stat().st_size:,} B)")
        except PermissionError:
            locked.append(dst)
            print(f"[LOCKED] {dst} (目前由 Word/PowerPoint 開啟中，請關閉後再覆蓋)")

    if locked:
        print("DELIVERABLES_BUILT_BUT_DOWNLOADS_LOCKED")
        return 0

    print("SINGLE_SOURCE_OF_TRUTH_DELIVERABLES_SUCCESS")
    return 0


if __name__ == "__main__":
    raise SystemExit(main())
