"""Kiểm tra tranh, màn chiếu và biểu tượng ở kích thước sử dụng."""
from pathlib import Path
from PIL import Image
out=Path(__file__).resolve().parents[1]/'out'
art=out/'art'
prev=out/'preview'
prev.mkdir(exist_ok=True,parents=True)
for name in ('bia','tranh_tuong','phong_phim'):
    im=Image.open(art/(name+'.jpg'))
    assert im.format=='JPEG' and im.mode=='RGB'
    assert im.size==((1920,1080) if name=='bia' else (1024,1024))
    if name=='phong_phim':
        tiled=Image.new('RGB',(3072,3072))
        for i in range(3):
            for j in range(3):
                tiled.paste(im,(1024*i,1024*j))
        tiled.save(prev/'phong_phim_3x3.jpg',quality=95)
icon=Image.open(art/'bieu_tuong.png')
assert icon.size==(1024,1024) and icon.mode=='RGBA' and icon.getchannel('A').getextrema()==(0,255)
sheet=Image.new('RGB',(600,300))
for j,bg in enumerate([(30,31,40),(226,226,204)]):
    sheet.paste(bg,(300*j,0,300*j+300,300))
    for size,y in [(224,8),(32,250)]:
        a=icon.resize((size,size),Image.Resampling.LANCZOS)
        sheet.paste(a,(300*j+(300-size)//2,y),a)
sheet.save(prev/'bieu_tuong.png')
print('4/4')
