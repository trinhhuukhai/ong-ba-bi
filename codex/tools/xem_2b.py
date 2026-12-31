"""Tạo bản lát và bản nền xanh để kiểm tra 37 ảnh Phần 2B. Chạy với Python và Pillow."""
from pathlib import Path
from PIL import Image

OUT = Path(__file__).resolve().parents[1] / "out"
PRE = OUT / "preview"
VAI = """phinTrang nauNon detKim hoaNhi vangUa xanhLa camNau xanhXam kaki theDen
xanhNhat nauSong nauDo thoNau tuiRach luaDen xanhThan xam xanhBac trangNga""".split()
KHAN_MU = "muCoi muVai khanDo khanNhung".split()
ANH_CAT = "nonLa nonLa_trong nonMe depNhua guoc depLop the_den the_bac the_chay".split()
NEN = (191, 219, 193)
LOC = Image.Resampling.LANCZOS


def luu(im, ten):
    im.save(PRE / f"{ten}.jpg", quality=94, subsampling=0, optimize=True)


def lat(nhom, ten):
    with Image.open(OUT / nhom / f"{ten}.jpg") as source:
        vien = source.resize((512, 512), LOC)
    anh = Image.new("RGB", (1536, 1536))
    for i in range(9):
        anh.paste(vien, (512 * (i % 3), 512 * (i // 3)))
    luu(anh, f"{nhom}_{ten}")


def xem():
    PRE.mkdir(parents=True, exist_ok=True)
    bo_vai = Image.new("RGB", (5 * 384, 4 * 384))
    for i, ten in enumerate(VAI):
        lat("vai", ten)
        with Image.open(OUT / "vai" / f"{ten}.jpg") as im:
            bo_vai.paste(im.resize((384, 384), LOC), (384 * (i % 5), 384 * (i // 5)))
    luu(bo_vai, "bang_vai_2B")
    for ten in KHAN_MU:
        lat("do", ten)
    for ten in ["dinh_den", "dinh_bac"]:
        lat("toc", ten)

    cat = Image.new("RGB", (2400, 2400), NEN)
    for i, ten in enumerate(ANH_CAT):
        thu_muc = "toc" if ten.startswith("the_") else "do"
        with Image.open(OUT / thu_muc / f"{ten}.png") as im:
            nen = Image.new("RGB", im.size, NEN)
            nen.paste(im, mask=im.getchannel("A"))
            cat.paste(nen.resize((768, 768), LOC), (16 + 800 * (i % 3), 16 + 800 * (i // 3)))
    luu(cat, "toc_do_2B")
    mat = Image.new("RGB", (2048, 1024))
    for i, ten in enumerate(("mongmat_tre", "mongmat_gia")):
        with Image.open(OUT / "da" / f"{ten}.jpg") as im:
            mat.paste(im, (1024 * i, 0))
    luu(mat, "mongmat_2B")


if __name__ == "__main__":
    xem()
