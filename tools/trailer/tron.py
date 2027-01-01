# python tron.py <nen.f32> <ra.wav>: lồng tiếng vào nhạc nền, nén nhạc khi có người nói, cân âm lượng
import sys,re,json,subprocess,os,numpy as np
from scipy.signal import butter,sosfilt,fftconvolve
from scipy.ndimage import maximum_filter1d,minimum_filter1d,uniform_filter1d
import soundfile as sf
SR=48000;G=os.path.join(os.path.dirname(os.path.abspath(__file__)),'../../game/')if len(sys.argv)<4 else sys.argv[3]
V=json.loads(re.search(r'VOICES=(\{.*?\});?\s*$',open(G+'js/voices.js',encoding='utf-8').read(),re.S|re.M).group(1))
nen=np.fromfile(sys.argv[1],np.float32).reshape(-1,2).astype(np.float64);N=len(nen);rs=np.random.default_rng(7)
# loi.json: mã câu, [cắt từ, tới], bắt đầu ở giây, nhịp (khớp với noi() trong canh.js), vang, âm lượng, lệch trái phải, kiểu, phụ đề
C=json.load(open(os.path.join(os.path.dirname(os.path.abspath(__file__)),'loi.json'),encoding='utf-8'))
kho={};giong=np.zeros((N,2));vang=np.zeros(N)
def bq(k,f,x,o=2):return sosfilt(butter(o,np.array(f)/(SR/2),k,output='sos'),x)
def doc(g):
    if g not in kho:kho[g]=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',G+f'voice/{g}.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True,check=True).stdout,np.float32)
    return kho[g]
for ma,a,b,t,nhip,rv,vol,pan,kieu,_ in C:
    g,s,d=V[ma];b=min(b,d+.06);y=doc(g)[int((s+a)*SR):int((s+b)*SR)].astype(np.float64).copy();f=int(.012*SR);y[:f]*=np.linspace(0,1,f);y[-f*2:]*=np.linspace(1,0,f*2)
    if nhip!=1:y=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-f','f64le','-ar',str(SR),'-ac','1','-i','-','-af',f'atempo={nhip}','-f','f64le','-'],input=y.tobytes(),capture_output=True,check=True).stdout,np.float64).copy()
    y=bq('highpass',75,y);e=np.sqrt(np.convolve(y**2,np.ones(2400)/2400,'same'));y=y*(np.maximum(e,1e-4)**-.28)          # nén nhẹ cho câu nhỏ câu to gần nhau
    if kieu=='loa':y=np.tanh(bq('bandpass',[420,3100],y)*6)
    if kieu=='xa':y=bq('lowpass',4200,bq('highpass',180,y))
    if kieu=='ong':y=y+.5*bq('lowpass',210,y)
    m=np.sqrt((y[np.abs(y)>.02*np.abs(y).max()]**2).mean());y*=.115*vol/m;i=int(t*SR);n=min(len(y),N-i);giong[i:i+n,0]+=y[:n]*min(1,1-pan);giong[i:i+n,1]+=y[:n]*min(1,1+pan);vang[i:i+n]+=y[:n]*rv
L=int(2.0*SR);w=np.exp(-np.arange(L)/SR*3.1)
for c in(0,1):ir=bq('lowpass',5200,rs.standard_normal(L)*w);ir[:int(.012*SR)]=0;ir/=np.sqrt((ir**2).sum());giong[:,c]+=.62*fftconvolve(vang,ir)[:N]
# nhạc lùi xuống khi có người nói
e=np.abs(giong).max(1);k=int(.03*SR);e=np.convolve(e,np.ones(k)/k,'same');hop=240;ev=e[::hop];o=np.zeros_like(ev);x=0
for i,v in enumerate(ev):x+=(v-x)*(.35 if v>x else .012);o[i]=x
du=1/(1+np.interp(np.arange(N),np.arange(len(o))*hop,o)*9);nen*=du[:,None]
# đoạn cắt đen: im phăng phắc
for a,b,g in[(11.95,12.35,.35),(36.72,37.15,.25),(64.72,65.1,.25),(81.75,82.4,.30),(90.25,90.45,.55),(103.62,105.9,.30)]:
    q=np.ones(N);i,j=int(a*SR),int(b*SR);q[i:j]=g;r=int(.08*SR);q[i-r:i]=np.linspace(1,g,r);q[j:j+r]=np.linspace(g,1,r);nen*=q[:,None]
x=nen*.72+giong;f=int(1.6*SR);x[-f:]*=np.linspace(1,0,f)[:,None];x=x-sosfilt(butter(2,28/(SR/2),'lowpass',output='sos'),x,axis=0)
p=np.abs(x).max(1);k=int(.005*SR);g=np.minimum(1,.90/np.maximum(maximum_filter1d(p,2*k+1),1e-6));g=uniform_filter1d(minimum_filter1d(g,2*k+1),2*k+1);x*=g[:,None]   # chặn đỉnh, không méo
sf.write(sys.argv[2],np.clip(x,-.97,.97).astype(np.float32),SR,subtype='FLOAT')
if os.environ.get('XEM'):
    for a in range(0,N//SR,2):
        r=lambda z:20*np.log10(np.sqrt((z[a*SR:(a+2)*SR]**2).mean())+1e-6);print(f'{a:3d}s tổng {r(x):6.1f}  nền {r(nen*.72):6.1f}  lời {r(giong):6.1f}  đỉnh {np.abs(x[a*SR:(a+2)*SR]).max():.2f}')
