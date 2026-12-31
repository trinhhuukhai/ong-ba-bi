"""Run with Python 3 and Pillow. Paths are relative to this file's parent project."""
from io import BytesIO
import sys
from PIL import Image, ImageChops, ImageStat

from xem_truoc import TEX, A, B, tao_anh

SIZE = (1024, 1024)


def jpeg_tables():
    buf = BytesIO()
    Image.new("RGB", (8, 8)).save(buf, "JPEG", quality=90)
    buf.seek(0)
    with Image.open(buf) as im:
        return im.quantization


def edges(im):
    w, h = im.size
    dx = ImageChops.difference(im.crop((0, 0, 1, h)), im.crop((w-1, 0, w, h)))
    dy = ImageChops.difference(im.crop((0, 0, w, 1)), im.crop((0, h-1, w, h)))
    return tuple(round(sum(ImageStat.Stat(d).mean) / 3, 2) for d in (dx, dy))


def validate(file, name, tables):
    with Image.open(file) as im:
        im.load()
        if im.size != SIZE:
            raise ValueError(f"size {im.size}")
        if name in A:
            if im.format != "JPEG" or im.mode != "RGB":
                raise ValueError("expected RGB JPEG")
            if im.quantization != tables:
                raise ValueError("JPEG tables do not match Pillow quality 90")
            print(f"OK {file.name}   RGB edge MAE x,y = {edges(im)}")
            return
        if im.format != "PNG" or im.mode != "RGBA":
            raise ValueError("expected RGBA PNG")
        alpha = im.getchannel("A")
        hist = alpha.histogram()
        if hist[0] < 1024 or sum(hist[240:]) < 1024:
            raise ValueError("missing substantial transparent or opaque pixels")
        if name in ("bui", "co", "luaXanh", "luaChin") and alpha.getbbox()[3] != 1024:
            raise ValueError("base does not touch lower edge")
        if name in ("laCau", "laChuoi"):
            if alpha.getpixel((0, 512)) < 128:
                raise ValueError("petiole misses left edge at mid-height")
            if alpha.getbbox()[2] != 1024:
                raise ValueError("tip does not reach right edge")
        if name == "laTan":
            left, top, right, bottom = alpha.point(lambda p: 255 if p >= 128 else 0).getbbox()
            if not all(0.83 <= side / 1024 <= 0.87 for side in (right-left, bottom-top)):
                raise ValueError("canopy diameter should be about 85%")
        if name == "laTre" and alpha.crop((507, 732, 518, 739)).getextrema()[1] < 128:
            raise ValueError("bamboo base missing near (50%, 72%)")
        if name == "toi":
            left = im.crop((0, 0, 1, im.height))
            right = im.crop((im.width-1, 0, im.width, im.height))
            if left.tobytes() != right.tobytes():
                raise ValueError("horizontal RGBA mismatch")
        print(f"OK {file.name}   alpha={alpha.getextrema()}   clear={hist[0]/1024**2:.1%}")


def run():
    expected = {n + (".jpg" if n in A else ".png"): n for n in A+B}
    actual = {f.name for f in TEX.glob("*") if f.is_file()}
    errors = [f"unexpected file {f}" for f in sorted(actual - expected.keys())]
    tables = jpeg_tables()
    for filename, name in expected.items():
        if filename not in actual:
            errors.append(f"missing {filename}")
            continue
        try:
            validate(TEX / filename, name, tables)
        except (OSError, ValueError, SyntaxError) as e:
            errors.append(f"{filename} - {e}")
    if errors:
        print(*errors, sep="\n", file=sys.stderr)
        return 1
    tao_anh()
    print(f"{len(expected)}/26 files passed. Review all previews visually for pattern and scale.")
    return 0


if __name__ == "__main__":
    sys.exit(run())
