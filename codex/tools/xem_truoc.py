"""Tạo ảnh xem trước cho các nhóm có trong codex/out. Chạy bằng Python và Pillow."""
from pathlib import Path

from PIL import Image, ImageDraw

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
PRE = OUT / "preview"
MAIN = "ti ba teo babi lam him bi suu truong lang".split()
OTHER = "ban dl dn co nhai".split()
EXP = "thuong cuoi so buon".split()
CHAR = "ti ba teo babi lam him bi truong lang ban suu dl co".split()
FRINGE = "ti him teo bi suu lam ban ba babi dl nhai".split()
BEARD = ["lang", "babi"]
GREEN = (191, 219, 193)
LANCZOS = Image.Resampling.LANCZOS


def jpg(image, name):
    image.save(PRE / f"{name}.jpg", quality=93, subsampling=0, optimize=True)


def guides(face):
    # Bản kiểm tra dùng vạch mờ. Tệp gốc luôn giữ nguyên.
    card = face.convert("RGB").resize((512, 512), LANCZOS)
    pen = ImageDraw.Draw(card, "RGBA")
    line = (35, 110, 183, 115)
    for x in (.38, .50, .62):
        pen.line((round(x * 512), 0, round(x * 512), 511), fill=line)
    for y in (.30, .38, .48, .59, .69, .80):
        pen.line((0, round(y * 512), 511, round(y * 512)), fill=line)
    for y in (.41, .45):
        for x in (.38, .62):
            pen.line((round((x - .06) * 512), round(y * 512),
                      round((x + .06) * 512), round(y * 512)), fill=(35, 110, 183, 60))
    for y, bounds in ((.48, (.32, .44, .56, .68)), (.69, (.42, .58))):
        for x in bounds:
            xx, yy = round(x * 512), round(y * 512)
            pen.line((xx, yy - 5, xx, yy + 5), fill=(16, 82, 137, 215), width=2)
    return card


def mat_va_toc():
    # Hai nhóm năm cột, mỗi nhóm bốn hàng biểu cảm. Cuối bảng là năm mặt thường.
    overview = Image.new("RGB", (5 * 360, 9 * 344))
    for index, name in enumerate(MAIN + OTHER):
        states = EXP if name in MAIN else ["thuong"]
        row = Image.new("RGB", (512 * len(states), 512))
        for i, state in enumerate(states):
            with Image.open(OUT / "face" / f"{name}_{state}.png") as face:
                row.paste(guides(face), (i * 512, 0))
                crop = face.crop((242, 268, 782, 784)).resize((360, 344), LANCZOS)
                overview.paste(crop, (index % 5 * 360, (index // 5 * 4 + i) * 344))
                if i == 0:
                    head = face.convert("RGBA")
        jpg(row, "mat_" + name)
        if name in FRINGE:
            with Image.open(OUT / "toc" / f"mai_{name}.png") as hair:
                head.alpha_composite(hair, (0, 0))
        if name in BEARD:
            with Image.open(OUT / "toc" / f"rau_{name}.png") as beard:
                head.alpha_composite(beard.resize((140, 280), LANCZOS), (442, 743))
        if name in FRINGE or name in BEARD:
            jpg(head.convert("RGB"), "dau_" + name)
    jpg(overview, "bieu_cam_2A")


def material():
    for folder, names in (("toc", ["den", "chay", "bac"]), ("da", ["tre", "gia"])):
        for name in names:
            with Image.open(OUT / folder / f"{name}.jpg") as source:
                side = 512
                rows = 1 if folder == "toc" else 3
                tile = source.resize((side, side), LANCZOS)
                sheet = Image.new("RGB", (3 * side, rows * side))
                for y in range(rows):
                    for x in range(3):
                        sheet.paste(tile, (side * x, side * y))
                jpg(sheet, f"{folder}_{name}_lap")
    sheet = Image.new("RGB", (1536, 1024), GREEN)
    for i, name in enumerate(FRINGE):
        with Image.open(OUT / "toc" / f"mai_{name}.png") as im:
            patch = im.resize((512, 256), LANCZOS)
            sheet.paste(patch, (i % 3 * 512, i // 3 * 256), patch)
    for i, name in enumerate(BEARD):
        with Image.open(OUT / "toc" / f"rau_{name}.png") as im:
            patch = im.resize((128, 256), LANCZOS)
            sheet.paste(patch, (1088 + i * 256, 768), patch)
    jpg(sheet, "toc_cat_nen")


def bang_dang():
    # Mười bảng đơn ở năm hàng trên, ba bảng đôi ở hàng dưới cùng.
    sheet = Image.new("RGB", (2304, 5 * 768 + 512))
    for i, name in enumerate(CHAR):
        with Image.open(OUT / "char" / f"{name}.jpg") as im:
            if i < 10:
                dims, pos = (1152, 768), (i % 2 * 1152, i // 2 * 768)
            else:
                dims, pos = (768, 512), ((i - 10) * 768, 3840)
            sheet.paste(im.resize(dims, LANCZOS), pos)
    jpg(sheet, "tong_hop_2A")


def phan_2a():
    PRE.mkdir(parents=True, exist_ok=True)
    mat_va_toc()
    material()
    bang_dang()


if __name__ == "__main__":
    phan_2a()
