#!/usr/bin/env python3
"""Nhận ảnh Codex vẽ: kiểm tra rồi đưa vào game. Dùng: nap_codex.py <thư mục out> <thư mục game>
Ảnh không đạt thì KHÔNG đưa vào (game giữ bản cũ) và ghi lý do vào PHAN_HOI.md cạnh thư mục out."""
import json,sys
from pathlib import Path
from PIL import Image,ImageStat
LAP='ngoi gach daong san voiVang voiTrang voiXanh xm rom phen coi go vo cau coNen dat bun'.split()
LA='laTan laTre laCau laChuoi bui co luaXanh luaChin toi'.split()
MAT=[f'{n}_{e}' for n in 'ti ba teo him bi suu lam truong lang babi'.split() for e in 'thuong cuoi so buon noi'.split()]
def tim(d,n): return next((p for e in('.png','.jpg','.jpeg','.webp') if (p:=d/(n+e)).exists()),None)
def lech(a,b): return sum(abs(x-y) for x,y in zip(a,b))/len(a)
def noi(im):  # đường nối ở mép so với chênh lệch bình thường giữa hai hàng cạnh nhau
    g=im.convert('L').resize((256,256),Image.LANCZOS);W=256;px=g.tobytes();row=lambda y:px[y*W:y*W+W];col=lambda x:px[x::W]
    r=0
    for f in(row,col):
        thuong=sorted(lech(f(i),f(i+1)) for i in range(W-1)); r=max(r,lech(f(W-1),f(0))/max(thuong[-4],1.5))
    return r
def toi_goc(im):
    s=im.convert('L').resize((9,9),Image.BOX);p=s.tobytes();goc=(p[0]+p[8]+p[72]+p[80])/4;return goc/max(1,sum(p)/81)
def main(out,game):
    out,game=Path(out),Path(game);A=game/'assets';man={'tex':[],'face':[]};rp=[]
    def xet(d,n,loai):
        p=tim(out/d,n)
        if not p: rp.append((n,'thiếu','chưa có file'));return
        try: im=Image.open(p);im.load()
        except Exception as e: rp.append((n,'lỗi',f'không mở được: {e}'));return
        loi=[]
        if im.width!=im.height or im.width<512: loi.append(f'kích thước {im.width}x{im.height}, cần vuông 1024')
        if loai=='la':
            if 'A' not in im.getbands(): loi.append('không có nền trong suốt')
            else:
                a=im.getchannel('A');h=a.histogram();t=sum(h);trong=sum(h[:20])/t
                if not .12<trong<.93: loi.append(f'phần trong suốt {trong:.0%}, bất thường')
        if loai=='lap':
            k=noi(im);g=toi_goc(im)
            if k>1.25: loi.append(f'mép không nối liền (độ lệch {k:.1f}, cần dưới 1.25)')
            if not .82<g<1.18: loi.append(f'góc sáng tối không đều ({g:.2f})')
        if loi: rp.append((n,'chưa đạt','; '.join(loi)));return
        im=im.resize((1024,1024),Image.LANCZOS) if im.width!=1024 else im
        k='face' if loai=='mat' else 'tex';(A/k).mkdir(parents=True,exist_ok=True)
        f=n+('.png' if loai=='la' else '.jpg');(im if loai=='la' else im.convert('RGB')).save(A/k/f,**({'optimize':True} if loai=='la' else {'quality':88}));man[k].append(f);rp.append((n,'đạt',''))
    for n in LAP: xet('tex',n,'lap')
    for n in LA: xet('tex',n,'la')
    for n in MAT: xet('face',n,'mat')
    A.mkdir(parents=True,exist_ok=True);(A/'manifest.json').write_text(json.dumps(man),encoding='utf-8')
    dat=sum(r[1]=='đạt' for r in rp);t=[f'# Kết quả nhận hàng: {dat}/{len(rp)} đạt','','| File | Kết quả | Cần sửa |','|---|---|---|']+[f'| {a} | {b} | {c} |' for a,b,c in rp]
    (out.parent/'PHAN_HOI.md').write_text('\n'.join(t)+'\n',encoding='utf-8');print(t[0]);[print(*r) for r in rp if r[1] in('chưa đạt','lỗi')]
if len(sys.argv)<3: sys.exit(__doc__)
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
main(*sys.argv[1:3])
