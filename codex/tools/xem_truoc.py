"""Chạy python tools/xem_truoc.py từ codex/ để tạo các ảnh xem trước Phần 1."""
from pathlib import Path

from PIL import Image, ImageChops

ROOT = Path(__file__).resolve().parents[1]
TEX = ROOT / "out" / "tex"
PRE = ROOT / "out" / "preview"
A = "ngoi gach daong san voiVang voiTrang voiXanh xm rom phen coi go vo cau coNen dat bun".split()
B = "laTan laTre laCau laChuoi bui co luaXanh luaChin toi".split()
BG = (191, 219, 193)
ROWS = (A[:4], A[4:8], A[8:12], A[12:], B[:4], B[4:])


def lat(im, n):
    w, h = im.size
    tile = Image.new("RGB", (w * 3, h * 3))
    for y in range(3):
        for x in range(3):
            tile.paste(im, (x * w, y * h))
    tile.save(PRE / f"{n}_3x3.jpg", quality=88, optimize=True)
    if n == "daong":
        # Năm hàng đá là số lẻ. Mô phỏng cách dịch nửa viên sau mỗi lượt lát dọc.
        shifted = ImageChops.offset(im, round(w / 6), 0)
        for x in range(3):
            tile.paste(shifted, (x * w, h))
        tile.resize((1536, 1536), Image.Resampling.LANCZOS).save(
            PRE / "daong_lech_nua_vien.jpg", quality=92, optimize=True
        )


def nen_xanh(im, n):
    bg = Image.new("RGB", im.size, BG)
    bg.paste(im, mask=im.getchannel("A"))
    bg.save(PRE / f"{n}_bg.jpg", quality=95, subsampling=0)
    return bg


def tao_anh():
    PRE.mkdir(parents=True, exist_ok=True)
    width = 2560
    height = sum(width // len(row) for row in ROWS)
    sheet = Image.new("RGB", (width, height))
    y = 0
    for row in ROWS:
        side = width // len(row)
        for x, name in enumerate(row):
            with Image.open(TEX / (name + (".jpg" if name in A else ".png"))) as im:
                if name in A:
                    lat(im, name)
                    sample = im
                else:
                    sample = nen_xanh(im, name)
                thumb = sample.resize((side, side), Image.Resampling.LANCZOS)
                sheet.paste(thumb, (x * side, y))
        y += side
    sheet.save(PRE / "tong_hop_1.jpg", quality=95, subsampling=0)


if __name__ == "__main__":
    tao_anh()
