"""Gói thư mục game/ để đăng lên trang chỉ nhận tệp chữ, ảnh, âm thanh: lưới .bin đổi thành .json (base64).
Chạy: python3 tools/goi_web.py <thư mục ra>"""
import base64,json,pathlib,re,shutil,sys
goc=pathlib.Path(__file__).resolve().parent.parent/'game';ra=pathlib.Path(sys.argv[1]).resolve()
if ra.exists() and any(ra.iterdir()):sys.exit(f'{ra} đang có tệp, hãy chọn thư mục trống')
shutil.copytree(goc,ra,dirs_exist_ok=True,ignore=lambda d,n:['nhe'] if pathlib.Path(d)==goc else [])
for f in sorted(ra.rglob('*.bin')):
    f.with_suffix('.json').write_text(json.dumps({'b64':base64.b64encode(f.read_bytes()).decode()}));f.unlink()
i=ra/'index.html';s=re.sub(r'<script>NHE=.*?</script>','<script>NHE=false</script>',i.read_text());k='<link rel="stylesheet"';assert s.count(k)==1;i.write_text(s.replace(k,'<script>LUOI_CHU=1</script>\n'+k))
t=[f for f in ra.rglob('*') if f.is_file()];print(len(t),'tệp',round(sum(f.stat().st_size for f in t)/1048576,1),'MB')
