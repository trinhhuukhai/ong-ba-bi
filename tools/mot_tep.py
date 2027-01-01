"""Gói cả trò chơi vào MỘT tệp html, bấm đúp là chơi trên mọi trình duyệt máy tính, không cần mạng, không cần cài.
Cần Node (npx tải esbuild). Chạy: python3 tools/mot_tep.py <tệp ra.html>"""
import base64,mimetypes,pathlib,re,subprocess,sys
G=pathlib.Path(__file__).resolve().parent.parent/'game';ra=pathlib.Path(sys.argv[1]).resolve();b64=lambda f:base64.b64encode(f.read_bytes()).decode()
kieu={'.webp':'image/webp','.jpg':'image/jpeg','.woff2':'font/woff2','.mp3':'audio/mpeg','.json':'application/json','.bin':'application/octet-stream'}
js=subprocess.run(['npx','--yes','esbuild@0.25.5',str(G/'js/main.js'),'--bundle','--format=iife','--target=es2021,safari15,chrome100,firefox100','--minify-whitespace','--minify-syntax','--charset=utf8','--legal-comments=inline'],check=True,capture_output=True).stdout.decode()
css=re.sub(r'url\(([^)#:]+)\)',lambda m:f"url(data:{kieu[pathlib.Path(m[1]).suffix]};base64,{b64(G/m[1])})",(G/'style.css').read_text())
L=[f for d in('assets','nguoi','vat','voice') for f in sorted((G/d).rglob('*')) if f.suffix in kieu]
# mỗi tệp nằm trong một thẻ chữ; cần tới mới giải mã rồi bỏ thẻ cho nhẹ bộ nhớ
tep=''.join(f'<script type="text/plain" data-t="{f.relative_to(G).as_posix()}" data-k="{kieu[f.suffix]}">{b64(f)}</script>\n' for f in L)
lay="""<script>NHE=false;(()=>{const D={},U={};TEP=p=>{if(U[p])return U[p];const e=D[p]??document.querySelector('script[data-t="'+p+'"]');if(!e)return p;const t=atob(e.textContent),a=new Uint8Array(t.length);for(let i=0;i<t.length;i++)a[i]=t.charCodeAt(i);e.remove();return U[p]=URL.createObjectURL(new Blob([a],{type:e.dataset.k}))}})()</script>"""
s=(G/'index.html').read_text()
def doi(a,b):
    global s;assert s.count(a)==1,a;s=s.replace(a,b)
doi('<link rel="stylesheet" href="style.css">','<style>'+css+'</style>');doi('<link rel="icon" href="assets/art/bieu_tuong.webp">',f'<link rel="icon" href="data:image/webp;base64,{b64(G/"assets/art/bieu_tuong.webp")}">')
s,n=re.subn(r'<script>NHE=.*?</script>','',s);assert n==1
doi('<script type="module" src="js/main.js"></script>',tep+lay+'\n<script>'+js+'</script>')
ra.write_text(s);print(len(L),'tệp',round(ra.stat().st_size/1048576,1),'MB',ra)
