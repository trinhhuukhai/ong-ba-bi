# python ghep.py <thư mục cảnh> <thư mục chữ> <tiếng.wav> <ra.mp4> [giây lẻ để xem thử, ...]: dựng trailer 1920x1080, 24 khung/giây
import sys,os,re,json,subprocess,functools,numpy as np
from PIL import Image,ImageFilter
D=os.path.dirname(os.path.abspath(__file__));CA,CH,AM,RA=sys.argv[1:5];XEM=[float(x) for x in sys.argv[5].split(',')]if len(sys.argv)>5 else None
FPS=24;DAI=113.5;SO={};BIA=os.environ.get('BIA',D+'/../../game/assets/art/bia.jpg')
S=[(m,float(a),float(b))for m,a,b in re.findall(r"canh\('(\w+)',([\d.]+),([\d.]+)",open(D+'/canh.js',encoding='utf-8').read())]
VAO={'bong':1.1,'lang':.5,'dem1':.25,'goi':.12,'bai':.35,'bunhin':.25,'chum':.9,'cuaso':.6};RA_={'vang':.5,'dep':.0}
L=json.load(open(D+'/loi.json',encoding='utf-8'));V=json.loads(re.search(r'VOICES=(\{.*?\});?\s*$',open(os.environ.get('GAME',D+'/../../game')+'/js/voices.js',encoding='utf-8').read(),re.S|re.M).group(1))
PD=[]
for i,c in enumerate(L):PD.append([c[3]-.05,c[3]+(min(c[2],V[c[0]][2])-c[1])/c[4]+.38,f'pd{i}'])
for a,b in zip(PD,PD[1:]):a[1]=min(a[1],b[0]-.02)
em=lambda x:max(0.,min(1.,x))**2*(3-2*max(0.,min(1.,x)))
@functools.lru_cache(64)
def chu(t):
    a=np.asarray(Image.open(f'{CH}/{t}.png').convert('RGBA'),np.float32);al=a[...,3:]/255;ys=np.where(al.max((1,2))>0)[0];y0,y1=ys[0],ys[-1]+1;return a[y0:y1,:,:3],al[y0:y1],y0,y1
def dat(F,t,k):
    if k<=0:return
    c,al,a,b=chu(t);al=al*k;F[a:b]=F[a:b]*(1-al)+c*al
@functools.lru_cache(1)
def bia():return Image.open(BIA).convert('RGB')
# miệng chum: nhìn từ trong ra, vành đất nung bắt chút sáng
def _chum():
    y,x=np.mgrid[0:804,0:1920].astype(np.float32);u=(x-985)/890;v=(y-372)/452;g=np.arctan2(v,u);r=np.sqrt(u*u+v*v)*(1+.010*np.sin(g*5+1)+.006*np.sin(g*13));s=lambda a,b:np.clip((r-a)/(b-a),0,1);m=s(.955,.985);m=m*m*(3-2*m);vanh=np.exp(-((r-1.0)/.022)**2)*(.45+.55*np.clip(-v,0,1));return m[...,None],vanh[...,None]*np.array([46,34,27],np.float32)
CHUM=_chum()
# sáu đôi mắt quanh tên trò chơi
MAT=[(430,395),(1500,360),(300,640),(1610,610),(505,872),(1432,884)]
def mat(F,t):
    for i,(x,y) in enumerate(MAT):
        k=em((t-92.5-i*.13)*9)*(1-em((t-95.55)*14));
        if 94.1+i*.03<t<94.22+i*.03:k=0
        if k<=0:continue
        for dx in(-15,15):
            X,Y=x+dx,y;yy,xx=np.mgrid[Y-44:Y+44,X-44:X+44].astype(np.float32);q=((xx-X)/8.5)**2+((yy-Y)/5.2)**2;d=np.hypot(xx-X,yy-Y);a=(np.clip(1.25-q,0,1)+.34*np.exp(-(d/17)**2))[...,None]*k;F[Y-44:Y+44,X-44:X+44]=np.minimum(255,F[Y-44:Y+44,X-44:X+44]+a*np.array([255,214,140],np.float32))
def khung(n):
    t=n/FPS;F=np.zeros((1080,1920,3),np.float32)
    for m,a,b in S:
        if a-1e-6<=t<b-1e-6:
            i=int(round((t-a)*FPS));so=SO.setdefault(m,len([f for f in os.listdir(f'{CA}/{m}')if f.endswith('.jpg')]));assert i<so+2,(m,i,so);p=f'{CA}/{m}/{min(i,so-1):04d}.jpg'
            if not os.path.exists(p):
                if XEM is None:raise SystemExit('thiếu '+p)
                j=sorted(os.listdir(f'{CA}/{m}'))if os.path.isdir(f'{CA}/{m}')else[];p=f'{CA}/{m}/{j[-1]}'if j else None
            if p:
                h=np.asarray(Image.open(p).convert('RGB'),np.float32)
                if m=='chum':h=h*(1-CHUM[0])+CHUM[1]*em((t-a)/1.5)
                if m in VAO:h=h*em((t-a)/VAO[m]+.02)
                if RA_.get(m):h=h*em((b-t)/RA_[m])
                F[138:942]=h
            break
    dat(F,'the1',em((t-51.62)*9)*(t<54.3)*(t<52.9));dat(F,'the2',(52.9<=t<54.3)*em((54.3-t)*6));dat(F,'the3',float(72.44<=t<72.98));dat(F,'the4',float(73.02<=t<73.58));dat(F,'the5',float(81.68<=t<82.34))
    if 90.5<=t<96.35:
        k=1-em((t-95.75)*2);dat(F,'ten',em((t-90.6)*1.3)*k);dat(F,'duoi',em((t-93.1)*1.5)*k);mat(F,t)
    if t>=107.7:
        u=t-107.7;z=1.0+.0075*u;w,h=1920/z,1080/z;cx,cy=1920*.60,1080*.52;x0=max(0,min(1920-w,cx-w*.60));y0=max(0,min(1080-h,cy-h*.52));im=np.asarray(bia().resize((1920,1080),Image.BICUBIC,box=(x0,y0,x0+w,y0+h)),np.float32);gr=np.clip(1-np.linspace(0,1.9,1920),0,1)[None,:,None];F=im*(1-.45*gr)*em(u*1.15)
        dat(F,'kt',em((u-.35)*1.3));dat(F,'kp',em((u-1.0)*1.3));dat(F,'kn',em((u-1.9)*1.2));F*=em((DAI-.12-t)/1.1)
    for a,b,i in PD:
        if a<=t<b:dat(F,i,1.)
    return np.clip(F+.5,0,255).astype(np.uint8)
if XEM:
    o=Image.new('RGB',(1920,540*((len(XEM)+1)//2)))
    for i,t in enumerate(XEM):o.paste(Image.fromarray(khung(round(t*FPS))).resize((960,540)),(960*(i%2),540*(i//2)))
    o.save(RA,quality=90);raise SystemExit
N=int(DAI*FPS);a,b=int(os.environ.get('TU',0)),int(os.environ.get('DEN',N))
c=['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','rgb24','-s','1920x1080','-r',str(FPS),'-i','-']+(['-i',AM,'-af','volume=1.4dB,alimiter=limit=0.88:attack=3:release=80:level=0','-c:a','aac','-b:a','256k','-t',str(DAI)]if AM!='-'else[])+['-vf','scale=out_color_matrix=bt709:out_range=tv','-c:v','libx264','-preset','slow','-crf',os.environ.get('CRF','19'),'-pix_fmt','yuv420p','-colorspace','bt709','-color_primaries','bt709','-color_trc','bt709','-g','48','-movflags','+faststart',RA]
p=subprocess.Popen(c,stdin=subprocess.PIPE)
for n in range(a,b):p.stdin.write(khung(n).tobytes())
p.stdin.close();sys.exit(p.wait())
