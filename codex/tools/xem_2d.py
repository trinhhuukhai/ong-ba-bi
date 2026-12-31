"""Xem bốn nét mặt trên một hàng. Đối chiếu với PNG gốc phần 2A nếu có."""
from pathlib import Path
from PIL import Image
import sys

root=Path(__file__).resolve().parents[1]
out=root/'out'
preview=out/'preview'
preview.mkdir(exist_ok=True,parents=True)
original=Path(sys.argv[1]) if len(sys.argv)>1 else root.parent/'game/assets/face'
colors={'ban':'cf9c70','dl':'b07848','dn':'c49268','co':'9c7c60','nhai':'b48a64','khach':'a87248'}
for name,tone in colors.items():
    row=Image.new('RGB',(4*480,480))
    for j,expr in enumerate(['thuong','cuoi','so','buon']):
        stem=name+'_'+expr
        reference=(j==0 and name!='khach')
        if reference:
            path=original/(stem+'.png')
            if not path.exists():
                path=original/(stem+'.jpg')
        else:
            path=out/'face'/(stem+'.png')
        with Image.open(path) as im:
            if not reference:
                assert im.format=='PNG' and im.mode=='RGB' and im.size==(1024,1024),stem
                for box in [(0,0,61,1024),(0,0,1024,61),(963,0,1024,1024),(0,963,1024,1024)]:
                    assert im.crop(box).getextrema()==tuple((v,v) for v in bytes.fromhex(tone)),stem
            row.paste(im.convert('RGB').resize((480,480),Image.Resampling.LANCZOS),(j*480,0))
    row.save(preview/f'mat_{name}.jpg',quality=97,subsampling=0)
    print(name)
