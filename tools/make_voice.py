"""Sinh lồng tiếng từ js/lines.js bằng Piper (vi_VN-vais1000, CC BY 4.0) chạy offline, chỉnh giọng theo nhân vật,
và xuất khẩu hình (js/moi.js) đúng thời điểm từng âm. Cần: pip install piper-tts onnx soundfile, ffmpeg, node.
Cách chạy: python3 -I tools/make_voice.py game <thư mục giọng Piper> <thư mục tạm>"""
import sys,json,subprocess,os,re,numpy as np
from piper_tts import PiperVoice,SynthesisConfig
from concurrent.futures import ThreadPoolExecutor
root,model,tmp=sys.argv[1:4]; os.makedirs(tmp,exist_ok=True); os.makedirs(root+'/voice',exist_ok=True)
L=json.loads(subprocess.check_output(['node','--input-type=module','-e',f"import {{LINES}} from '{root}/js/lines.js';console.log(JSON.stringify(LINES))"]))
# giọng: (tỉ lệ cao độ, tốc độ nói, bộ lọc thêm)
V={'me':(.97,.93,'equalizer=f=220:t=q:w=1:g=2'),'me2':(1.0,.9,''),'ti':(1.17,.95,''),'ba':(.92,.84,'tremolo=f=5.2:d=0.07,equalizer=f=3000:t=q:w=1:g=-2'),
'teo':(1.13,1.04,''),'him':(1.22,1.0,''),'bi':(1.28,.94,''),'suu':(1.18,1.0,''),'dan':(1.24,1.0,''),'co':(1.3,.8,'aecho=0.8:0.6:60|130:0.35|0.2,highpass=f=300'),
'co45':(1.28,.88,''),'na':(1.24,.84,''),'cun':(1.26,.88,''),'gai':(1.3,.9,''),'nhai':(1.25,.88,''),'con':(1.24,1.0,''),
'lam':(.76,1.05,'equalizer=f=150:t=q:w=1:g=3'),'truong':(.72,1.08,'equalizer=f=140:t=q:w=1:g=3'),'lang':(.7,.86,'tremolo=f=5:d=0.12'),'dl':(.78,1.04,''),'dn':(1.02,1.02,''),'ban':(.98,1.02,''),
'loa':(.8,.92,'highpass=f=500,lowpass=f=2600,acrusher=bits=8:mode=log:aa=1:mix=0.35,volume=5dB,aecho=0.8:0.7:180|390|640:0.4|0.25|0.14'),
'babi':(.7,.8,'equalizer=f=120:t=q:w=1:g=4,aecho=0.9:0.5:70|140:0.16|0.09'),'ba45':(.75,.9,'equalizer=f=130:t=q:w=1:g=3')}
onnx=[f for f in os.listdir(model) if f.endswith('.onnx')][0]; tts=PiperVoice.load(f'{model}/{onnx}',include_alignments=True)
# âm vị espeak → nhóm môi (xem js/khauhinh.js)
NH={**dict.fromkeys('mbp','m'),**dict.fromkeys('fv','f'),**dict.fromkeys('tɗnlszcɲʃʂɾʈdr','t'),**dict.fromkeys('kŋxɣhɡ','k'),'a':'a','ɐ':'A','æ':'a','ɑ':'a','ɛ':'e','e':'E','i':'i','ɪ':'i','j':'i','y':'y','ɯ':'y','ə':'q','ɤ':'q','ʌ':'q','ɔ':'O','ɒ':'O','o':'o','u':'u','ʊ':'u','w':'u'}
NA=set('aAeEiyqOou')
def khau(al,sr):  # [(âm, mẫu)] → [(nhóm môi, giây)]
    out=[];cho=0.;tu=None
    for ph,n in al:
        d=n/sr
        if ph in '.,!?;:…—-^$_': out.append(['_',d+cho]);cho=0.;tu=None
        elif ph==' ': cho+=d;tu=None
        elif ph in NH:
            c=NH[ph]
            if ph in 'ŋk' and tu in('o','O','u'): c='m'      # ông, không, cũng, học, ốc: ngậm môi ở cuối
            out.append([c,d+cho]);cho=0.;tu=c if c in NA else None
        elif ph in 'ˈˌ': cho+=d
        elif out: out[-1][1]+=d                              # dấu thanh, trường độ: giữ hình môi đang có
    return out
import soundfile as sf
new=[]
for k,(w,t) in L.items():
    p,sp,_=V[w]; key=f'{sp/p:.4f}|{t}'; old=f'{tmp}/{k}.txt'
    if os.path.exists(old) and open(old,encoding='utf-8').read()==key and os.path.exists(f'{tmp}/{k}.kh.json'): continue   # câu không đổi thì giữ bản cũ
    new.append(k); xs=[];kh=[]
    for c in tts.synthesize(t.replace('…',','),SynthesisConfig(length_scale=p/sp,noise_scale=.5,noise_w_scale=.65),include_alignments=True):
        sr=c.sample_rate
        if xs: xs.append(np.zeros(int(sr*.16),np.float32)); kh.append(['_',.16])
        xs.append(c.audio_float_array); kh+=khau([(a.phoneme,int(a.num_samples)) for a in c.phoneme_alignments],sr)
    sf.write(f'{tmp}/{k}.raw.wav',np.concatenate(xs),sr); json.dump(kh,open(f'{tmp}/{k}.kh.json','w')); open(old,'w',encoding='utf-8').write(key)
SR=sf.info(f'{tmp}/{next(iter(L))}.raw.wav').samplerate; print('tạo mới',len(new),'câu:',*new[:12])
def fx(k):
    p,_,f=V[L[k][0]]; c=[f'asetrate={int(SR*p)}','aresample=24000']+([f] if f else [])+['loudnorm=I=-18:TP=-2:LRA=7','aresample=24000','silenceremove=start_periods=1:start_threshold=-48dB','apad=pad_dur=0.12']
    subprocess.run(['ffmpeg','-v','error','-y','-i',f'{tmp}/{k}.raw.wav','-af',','.join(c),'-ac','1',f'{tmp}/{k}.wav'],check=True)
with ThreadPoolExecutor(4) as ex: list(ex.map(fx,[k for k in L if k in new or not os.path.exists(f'{tmp}/{k}.wav')]))
# gộp theo chương thành sprite mp3 để tải nhanh
G={}
for k in L: G.setdefault({'c':'d2','i':'d0','e':'e','f':'e','h':'e','m':'m'}.get(k[0],k.split('_')[0]),[]).append(k)
idx={}
for g,ks in G.items():
    buf=[];t=0
    for k in ks:
        x,sr=sf.read(f'{tmp}/{k}.wav'); buf+=[x,np.zeros(int(sr*.25))]; idx[k]=[g,round(t/sr,3),round(len(x)/sr,3)]; t+=len(x)+int(sr*.25)
    sf.write(f'{tmp}/{g}.wav',np.concatenate(buf),sr); subprocess.run(['ffmpeg','-v','error','-y','-i',f'{tmp}/{g}.wav','-c:a','libmp3lame','-b:a','40k','-write_xing','0',f'{root}/voice/{g}.mp3'],check=True)
# khẩu hình theo thời gian của tệp đã chỉnh giọng: chia tỉ lệ cao độ, trừ đoạn im đã cắt ở đầu
B36='0123456789abcdefghijklmnopqrstuvwxyz';M={}
for k in L:
    p,_,f=V[L[k][0]]; vang=re.search(r'aecho=[\d.]+:[\d.]+:([\d|]+)',f); vang=max(map(int,vang.group(1).split('|')))/1000 if vang else 0; raw=sf.info(f'{tmp}/{k}.raw.wav').duration/p; cat=max(0,raw+.12+vang-sf.info(f'{tmp}/{k}.wav').duration)
    s='';t=-cat;done=0
    for c,d in json.load(open(f'{tmp}/{k}.kh.json')):
        t+=d/p; n=round(t*100)-done
        if n<=0: continue
        done+=n
        while n>0: q=min(n,35); s+=c+B36[q]; n-=q
    M[k]=s
open(root+'/js/moi.js','w').write('// Sinh tự động bởi tools/make_voice.py: câu → chuỗi (nhóm môi, độ dài 1/100 giây hệ 36)\nexport const KH='+json.dumps(M,separators=(',',':'))+';\n')
open(root+'/js/voices.js','w').write('// Sinh tự động: câu → [tệp, giây bắt đầu, độ dài]\nexport const VOICES='+json.dumps(idx,separators=(',',':'))+';\n')
print(len(idx),'câu',round(sum(v[2] for v in idx.values())),'giây',{g:os.path.getsize(f'{root}/voice/{g}.mp3')//1024 for g in G})
