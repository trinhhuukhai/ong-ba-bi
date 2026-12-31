#!/usr/bin/env python3
"""Nhận ảnh Codex vẽ: kiểm tra rồi đưa vào game. Dùng: nap_codex.py <thư mục out> <thư mục game>
Ảnh không đạt thì KHÔNG đưa vào (game giữ bản cũ) và ghi lý do vào KIEM_TRA.md cạnh thư mục out."""
import json,sys
from pathlib import Path
from PIL import Image
G=lambda s:s.split()
LAP=G('ngoi gach daong san voiVang voiTrang voiXanh xm rom phen coi go vo cau coNen dat bun')
LA=G('laTan laTre laCau laChuoi bui co luaXanh luaChin toi')
MAT=[f'{n}_{e}' for n in G('ti ba teo him bi suu lam truong lang babi') for e in G('thuong cuoi so buon')]+[f'{n}_thuong' for n in G('ban dl dn co nhai')]
TROI=G('sang trua chieu hoanghon xamtoi dem suong giong bao binhminh')
VAI=G('phinTrang nauNon detKim hoaNhi vangUa xanhLa camNau xanhXam kaki theDen xanhNhat nauSong nauDo thoNau tuiRach luaDen xanhThan xam xanhBac trangNga')
# phần, thư mục, tên, loại, cỡ (None = vuông). Loại: lap nối 4 mép, ngang nối trái phải, phu kín khung, la cắt nền, mat, tranh
KE=[('1','tex',n,'lap',None) for n in LAP]+[('1','tex',n,'la',None) for n in LA]\
 +[('2A','char',n,'tranh',(1536,1024)) for n in G('ti ba teo him bi suu lam truong lang ban dl co babi')]\
 +[('2A','face',n,'mat',None) for n in MAT]+[('2A','toc',n,'ngang',None) for n in G('den chay bac')]\
 +[('2A','toc','mai_'+n,'la',(1024,512)) for n in G('ti him teo bi suu lam ban ba babi dl nhai')]+[('2A','toc','rau_'+n,'la',(512,1024)) for n in G('lang babi')]\
 +[('2A','da',n,'lap',None) for n in G('tre gia')]\
 +[('2D','face',f'{n}_{e}','mat',None) for n in G('ban dl dn co nhai') for e in G('cuoi so buon')]+[('2D','face',f'khach_{e}','mat',None) for e in G('thuong cuoi so buon')]\
 +[('2C','troi',n,'troi',(2048,1024)) for n in TROI]+[('2C','anhsang',n,'tranh',(1536,864)) for n in G('sang trua chieu hoanghon dem binhminh trongnha matnguoi')]\
 +[('2B','vai',n,'lap',None) for n in VAI]\
 +[('2B','do',n,'la',None) for n in G('nonLa nonLa_trong nonMe depNhua guoc depLop')]+[('2B','do',n,'lap',None) for n in G('muCoi muVai khanDo khanNhung')]\
 +[('2B','toc',n,'la',None) for n in G('the_den the_bac the_chay')]+[('2B','toc',n,'lap',None) for n in G('dinh_den dinh_bac')]+[('2B','da',n,'phu',None) for n in G('mongmat_tre mongmat_gia')]\
 +[('3','do',n,'phu',c) for n,c in dict(tuTho=(1536,1024),tuAo=None,cuaBan=None,cuaSo=None,chieuHoa=(1024,1536),chanCong=None,dai=(1024,512),thungKeo=None,lich=(512,768),tranhGa=None).items()]+[('3','do','manTuyn','lap',None)]\
 +[('3','do',n,'ngang',None) for n in G('phich chumSanh voDat xoNhom amTich dongTre baoThoc')]+[('3','do',n,'la',None) for n in G('mamNhom nia quatNan giayKeo bienXe longBan')]\
 +[('3','canh',n,'la',None) for n in G('giayKeo depDut biVe chiaKhoa denDau denPin quaiBi voChai longVit keoKeo dayThung thuoc')]\
 +[('4','art','bia','tranh',(1920,1080)),('4','art','tranh_tuong','tranh',None),('4','art','phong_phim','lap',None),('4','art','bieu_tuong','la',None)]
def tim(d,n): return next((p for e in('.png','.jpg','.jpeg','.webp') if (p:=d/(n+e)).exists()),None)
def lech(a,b): return sum(abs(x-y) for x,y in zip(a,b))/len(a)
def noi(im,doc=True):  # đường nối ở mép so với chênh lệch bình thường giữa hai hàng cạnh nhau
    g=im.convert('L').resize((256,256),Image.LANCZOS);W=256;px=g.tobytes();row=lambda y:px[y*W:y*W+W];col=lambda x:px[x::W]
    r=0
    for f in((row,col) if doc else (col,)):
        thuong=sorted(lech(f(i),f(i+1)) for i in range(W-1)); r=max(r,lech(f(W-1),f(0))/max(thuong[-4],1.5))
    return r
def toi_goc(im):
    s=im.convert('L').resize((9,9),Image.BOX);p=s.tobytes();goc=(p[0]+p[8]+p[72]+p[80])/4;return goc/max(1,sum(p)/81)
def khuon_mat(im):  # đo khe môi và hai con ngươi: chỗ tối nhất trong vùng cho phép
    g=im.convert('L').resize((256,256),Image.LANCZOS);p=g.tobytes();hang=lambda y,a,b:sum(p[y*256+a:y*256+b])/(b-a)
    mieng=min(range(int(.63*256),int(.76*256)),key=lambda y:hang(y,int(.46*256),int(.54*256)))/256
    mat=[]
    for x0 in(.38,.62):
        ds=sorted((p[y*256+x],x,y) for y in range(int(.40*256),int(.56*256)) for x in range(int((x0-.07)*256),int((x0+.07)*256)))[:70]
        mat.append((sum(d[1] for d in ds)/len(ds)/256,sum(d[2] for d in ds)/len(ds)/256))
    return mieng,mat
def tb(im,hop): return Image.Image.resize(im.convert('RGB').crop(hop),(1,1),Image.BOX).getpixel((0,0))
def main(out,game):
    out,game=Path(out),Path(game);A=game/'assets';mf=A/'manifest.json';rp=[]
    cu=json.loads(mf.read_text(encoding='utf-8')) if mf.exists() else {}  # giữ ảnh đã nhận từ các nhánh trước
    man={k:(v if k=='mieng' else [f for f in v if (A/k/f).exists()]) for k,v in cu.items()}
    for phan,d,n,loai,co in KE:
        p=tim(out/d,n);ten=f'{d}/{n}'
        def ghi(kq,vi=''): rp.append((phan,ten,kq,vi))
        if not p: ghi('thiếu','chưa có file');continue
        try: im=Image.open(p);im.load()
        except Exception as e: ghi('lỗi',f'không mở được: {e}');continue
        loi=[];w,h=im.size;tw,th=co or (1024,1024)
        if abs(w/h-tw/th)>.02 or w<tw*.5: loi.append(f'kích thước {w}x{h}, cần {tw}x{th}')
        if loai=='la':
            if 'A' not in im.getbands(): loi.append('không có nền trong suốt')
            else:
                hs=im.getchannel('A').histogram();trong=sum(hs[:20])/sum(hs)
                if not .02<trong<.96: loi.append(f'phần trong suốt {trong:.0%}, bất thường')
        elif loai!='mat' and 'A' in im.getbands() and im.getchannel('A').getextrema()[0]<250: loi.append('có chỗ trong suốt, phải phủ kín khung')
        if loai in('lap','ngang'):
            k=noi(im,loai=='lap')
            if k>1.25: loi.append(f'mép không nối liền (độ lệch {k:.1f}, cần dưới 1.25)')
        if loai=='troi':
            k=noi(im,False)
            if k>1.6: loi.append(f'mép trái phải không nối liền (độ lệch {k:.1f}, cần dưới 1.6)')
        if loai=='mat':
            mieng,mat=khuon_mat(im)
            if abs(mieng-.69)>.022: loi.append(f'khe môi ở {mieng:.1%}, cần 69% (lệch không quá 2%)')
            for (x,y),x0,ten_ in zip(mat,(.38,.62),('trái','phải')):
                if abs(x-x0)>.03 or abs(y-.48)>.03: loi.append(f'con ngươi bên {ten_} ảnh ở ({x:.0%}, {y:.0%}), cần ({x0:.0%}, 48%)')
            if not loi: man.setdefault('mieng',{})[n]=round(mieng,4)
        if loai=='lap':
            g=toi_goc(im)
            if not .82<g<1.18: loi.append(f'góc sáng tối không đều ({g:.2f})')
        if loi: ghi('chưa đạt','; '.join(loi));continue
        if (w,h)!=(tw,th): im=im.resize((tw,th),Image.LANCZOS)
        if d not in('char','anhsang'):
            (A/d).mkdir(parents=True,exist_ok=True);f=n+('.webp' if loai=='la' else '.jpg')
            if loai=='la': im.save(A/d/f,quality=86,method=4)
            else: im.convert('RGB').save(A/d/f,quality=86)
            L=man.setdefault(d,[]);L.append(f) if f not in L else None
        ghi('đạt')
    A.mkdir(parents=True,exist_ok=True);mf.write_text(json.dumps(man),encoding='utf-8')
    t=['# Kết quả nhận hàng','','| Phần | Đạt | Chưa đạt | Còn thiếu |','|---|---|---|---|']
    for ph in dict.fromkeys(r[0] for r in rp):
        L=[r[2] for r in rp if r[0]==ph];t.append(f"| {ph} | {L.count('đạt')}/{len(L)} | {L.count('chưa đạt')+L.count('lỗi')} | {L.count('thiếu')} |")
    co_hang={r[0] for r in rp if r[2]!='thiếu'};t+=['','| Phần | File | Kết quả | Cần sửa |','|---|---|---|---|']+[f'| {a} | {b} | {c} | {e} |' for a,b,c,e in rp if a in co_hang]
    (out.parent/'KIEM_TRA.md').write_text('\n'.join(t)+'\n',encoding='utf-8');print('\n'.join(t[2:t.index('',2)]));[print(*r) for r in rp if r[2] in('chưa đạt','lỗi')]
if len(sys.argv)<3: sys.exit(__doc__)
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
main(*sys.argv[1:3])
