"""Đối chiếu ảnh nguồn và ảnh mẫu, xem đường nối bầu trời. Chạy bằng Python và Pillow."""
from pathlib import Path

from PIL import Image

ROOT = Path(__file__).resolve().parents[1]
OUT = ROOT / "out"
PRE = OUT / "preview"
TROI = "sang trua chieu hoanghon xamtoi dem suong giong bao binhminh".split()
ANH = "sang trua chieu hoanghon dem binhminh trongnha matnguoi".split()


def save(im, name):
    im.save(PRE / (name + ".jpg"), quality=94, subsampling=0, optimize=True)


def main():
    PRE.mkdir(exist_ok=True, parents=True)
    sky = Image.new("RGB", (1920, 2400))
    for i, name in enumerate(TROI):
        with Image.open(OUT / "troi" / (name + ".jpg")) as im:
            assert im.size == (2048, 1024)
            preview = Image.new("RGB", (4096, 1024))
            preview.paste(im, (0, 0))
            preview.paste(im, (2048, 0))
            save(preview, "troi_" + name)
            sky.paste(im.resize((960, 480), Image.Resampling.LANCZOS), (i % 2 * 960, i // 2 * 480))
    save(sky, "tong_hop_2C")
    for name in ANH:
        preview = Image.new("RGB", (1536, 1728))
        for i, folder in enumerate((ROOT / "ref", OUT)):
            with Image.open(folder / "anhsang" / (name + ".jpg")) as im:
                assert im.size == (1536, 864)
                preview.paste(im, (0, 864 * i))
        save(preview, "anhsang_" + name)


if __name__ == "__main__":
    main()
