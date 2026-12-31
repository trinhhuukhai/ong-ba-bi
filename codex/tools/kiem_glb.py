#!/usr/bin/env python3
"""Kiểm tra mô hình GLB của PHẦN 5. Dùng: kiem_glb.py <thư mục out> [thư mục game]
Chỉ cần Python. Có thư mục game thì chép file đạt vào game/assets/model."""
import json,shutil,struct,sys
from pathlib import Path
CHAN=['than','dau','chan_1','chan_2','chan_3','chan_4','duoi']
# tên: (chiều cao m, tam giác tối đa, node bắt buộc). Chiều cao None = không xét
M={'trau':(None,16000,CHAN),'cho':(None,6000,CHAN),'ga':(.42,3000,['than','dau']),'ga_trong':(.55,3000,['than','dau']),
 'cay_da':(10,24000,[]),'cay_nhan':(5,4000,[]),'cay_xoan':(6.6,4000,[]),'cay_cau':(6.6,4000,[]),'bui_chuoi':(3.4,4000,[]),'bui_tre':(7,4000,[]),
 'khom_lua':(.85,160,[]),'xe_dap':(1.05,14000,['xe','banh_truoc','banh_sau']),'den_dau':(.28,5000,['thuy_tinh'])}
M.update({n:(None,5000,[]) for n in 'den_pin phich am_tich coi_da quang_ganh dieu_cay giuong tu_tho cho_ban_nuoc chum gieng'.split()})
M.update({n+'_xa':(M[n][0],300,[]) for n in 'cay_da cay_nhan cay_xoan cay_cau bui_chuoi bui_tre'.split()})
def doc(p):
    b=p.read_bytes();ma,ver,_=struct.unpack('<4sII',b[:12])
    if ma!=b'glTF' or ver!=2: raise ValueError('không phải GLB 2.0')
    n,_=struct.unpack('<II',b[12:20]);return json.loads(b[20:20+n]),len(b)
def xem(n,p):
    g,size=doc(p);cao,tran,can=M[n];loi=[];tam=0;lo=[9e9]*3;hi=[-9e9]*3;ns=g.get('nodes',[]);acc=g.get('accessors',[])
    def di(i,o):
        nonlocal tam;q=ns[i];ten=q.get('name',i)
        if 'matrix' in q or any(abs(a-b)>1e-3 for a,b in zip(q.get('rotation',[0,0,0,1]),[0,0,0,1])) or any(abs(a-1)>1e-3 for a in q.get('scale',[1])): loi.append(f'node {ten} chưa áp dụng xoay hoặc tỉ lệ')
        o=[a+b for a,b in zip(o,q.get('translation',[0,0,0]))]
        if 'mesh' in q:
            for r in g['meshes'][q['mesh']]['primitives']:
                v=acc[r['attributes']['POSITION']];tam+=(acc[r['indices']] if 'indices' in r else v)['count']//3
                for k in range(3): lo[k]=min(lo[k],v['min'][k]+o[k]);hi[k]=max(hi[k],v['max'][k]+o[k])
                if 'TEXCOORD_0' not in r['attributes']: loi.append(f'node {ten} chưa có UV')
        for c in q.get('children',[]): di(c,o)
    for i in g['scenes'][g.get('scene',0)]['nodes']: di(i,[0,0,0])
    ten={q.get('name') for q in ns};thieu=[c for c in can if c not in ten]
    if thieu: loi.append('thiếu node '+', '.join(thieu))
    if tam>tran: loi.append(f'{tam} tam giác, tối đa {tran}')
    if size>4<<20: loi.append(f'nặng {size/2**20:.1f} MB, tối đa 4')
    co=[b-a for a,b in zip(lo,hi)]
    if cao and abs(co[1]/cao-1)>.08: loi.append(f'cao {co[1]:.2f} m, cần {cao}')
    if abs(lo[1])>.03*max(1,co[1]): loi.append(f'đáy ở {lo[1]:.2f} m, phải sát đất')
    xau=[e for e in g.get('extensionsRequired',[]) if 'draco' in e.lower() or 'meshopt' in e.lower()]
    if xau: loi.append('không dùng nén '+', '.join(xau))
    if any('uri' in a and not a['uri'].startswith('data:') for a in g.get('images',[])): loi.append('ảnh phải nhúng trong file')
    return loi,f"{tam} tam giác, {co[0]:.2f} x {co[1]:.2f} x {co[2]:.2f} m, {size/1024:.0f} KB, node: {', '.join(str(t) for t in ten)[:120]}"
if len(sys.argv)<2: sys.exit(__doc__)
try: sys.stdout.reconfigure(encoding='utf-8')
except Exception: pass
out=Path(sys.argv[1])/'model';dich=Path(sys.argv[2])/'assets'/'model' if len(sys.argv)>2 else None;dat=0
for n in M:
    p=out/(n+'.glb')
    if not p.exists(): print('thiếu   ',n);continue
    try: loi,tin=xem(n,p)
    except Exception as e: loi,tin=[f'không đọc được: {e}'],''
    print('CHƯA ĐẠT' if loi else 'đạt     ',n,'|',tin,'|','; '.join(loi));dat+=not loi
    if dich and not loi: dich.mkdir(parents=True,exist_ok=True);shutil.copy(p,dich/p.name)
print(f'{dat}/{len(M)} đạt')
