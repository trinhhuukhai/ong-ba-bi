"""Kiểm tra tên và kích cỡ ảnh, thử lặp, ghép tất cả ảnh vật dụng."""
from pathlib import Path
from PIL import Image

out=Path(__file__).resolve().parents[1]/'out'
preview=out/'preview'
preview.mkdir(exist_ok=True,parents=True)
rows='tuTho tuAo cuaBan cuaSo chieuHoa chanCong manTuyn dai thungKeo lich tranhGa phich chumSanh voDat xoNhom amTich dongTre baoThoc mamNhom nia quatNan giayKeo bienXe longBan'.split()
closeups='giayKeo depDut biVe chiaKhoa denDau denPin quaiBi voChai longVit keoKeo dayThung thuoc'.split()
sizes={'tuTho':(1536,1024),'chieuHoa':(1024,1536),'lich':(512,768),'dai':(1024,512)}
sheet=Image.new('RGB',(3072,3072),(192,219,193))
for i,name in enumerate(rows+closeups):
    directory='canh' if i>=24 else 'do'
    suffix='.png' if i>=18 else '.jpg'
    path=out/directory/(name+suffix)
    im=Image.open(path)
    assert im.size==sizes.get(name,(1024,1024)),path
    if i>=18:
        assert im.format=='PNG' and im.mode=='RGBA',path
        lo,hi=im.getchannel('A').getextrema()
        assert lo==0 and hi>192,path
        x,y,r,b=im.getchannel('A').point(lambda v:255 if v>44 else 0).getbbox()
        assert abs((x+r)/2-512)<6 and abs((y+b)/2-512)<6,path
        assert abs(max(r-x,b-y)/1024-(.95 if i<24 else .8))<.015,path
    else:
        assert im.format=='JPEG' and im.mode=='RGB',path
    if name=='manTuyn' or 11<=i<18:
        nx,ny=(3,3) if name=='manTuyn' else (2,1)
        tile=Image.new('RGB',(nx*1024,ny*1024))
        for x in range(nx):
            for y in range(ny):
                tile.paste(im,(x*1024,y*1024))
        tile.save(preview/('lap_'+name+'.jpg'),quality=94,subsampling=0)
    im.thumbnail((506,506),Image.Resampling.LANCZOS)
    sheet.paste(im,(i%6*512+(512-im.width)//2,i//6*512+(512-im.height)//2),im.getchannel('A') if i>=18 else None)
sheet.save(preview/'tong_hop_3.jpg',quality=96,subsampling=0)
print('36/36')
