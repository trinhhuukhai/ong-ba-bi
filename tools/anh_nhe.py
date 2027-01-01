"""Bộ ảnh nhẹ cho điện thoại: mọi ảnh trong game/ thu về cạnh dài tối đa 512, để ở game/nhe/. Cần Pillow. Chạy: python3 tools/anh_nhe.py
Chỉ dựng lại ảnh có gốc mới hơn."""
import pathlib
from concurrent.futures import ThreadPoolExecutor
from PIL import Image
G=pathlib.Path(__file__).resolve().parent.parent/'game';N=G/'nhe'
L=[f for f in sorted(G.rglob('*')) if f.suffix in('.jpg','.webp','.png') and N not in f.parents]
def mot(f):
    ra=N/f.relative_to(G)
    if ra.exists() and ra.stat().st_mtime>=f.stat().st_mtime:return
    ra.parent.mkdir(parents=True,exist_ok=True);im=Image.open(f);im.load();r=f.relative_to(G).parts
    canh=1024 if 'troi' in r else 512;k=min(1,canh/max(im.size));im=im.resize((max(1,round(im.width*k)),max(1,round(im.height*k))),Image.LANCZOS) if k<1 else im
    if f.suffix=='.jpg':im.convert('RGB').save(ra,quality=84,optimize=True)
    else:im.save(ra,quality=90 if f.stem.endswith('_n') else 84,method=5)
with ThreadPoolExecutor(4) as p:list(p.map(mot,L))
for f in list(N.rglob('*')):
    if f.is_file() and not (G/f.relative_to(N)).exists():f.unlink()
print(len(L),'ảnh',round(sum(f.stat().st_size for f in N.rglob('*') if f.is_file())/1048576,1),'MB')
