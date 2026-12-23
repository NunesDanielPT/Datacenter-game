# Engine loops cut from a real recording (Kenney, Starter Kit Racing, CC0): each combustion of the idle is a grain,
# laid down again at the rate each engine speed needs, so the exhaust keeps its own voice instead of turning into a chipmunk
import numpy as np, subprocess, sys, wave
from scipy.signal import butter, sosfiltfilt, sosfilt, find_peaks, resample_poly
SR=44100; H='/home/claude/art/snd/'; OUT=sys.argv[1]
def rd(f): return np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',H+f,'-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float)
def flt(x,f,t,o=2): return sosfiltfilt(butter(o,np.array(f)/(SR/2),t,output='sos'),x)
def save(k,x,rms=.16,q=4):
    x=x-x.mean(); x=x/np.sqrt((x**2).mean())*rms; x=np.tanh(x*1.15)/1.15; pk=np.abs(x).max(); x*=min(1,.95/pk); w=wave.open(f'/tmp/{k}.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/{k}.wav','-c:a','libvorbis','-q:a',str(q),f'{OUT}/{k}.ogg'],check=True); print(k,round(len(x)/SR,2),'pico',round(pk,2))
x=rd('k_engine.ogg'); x=flt(x,32,'high'); 
# marcas de cada explosão: energia dos graves-médios, período perto de 1/28 s
e=np.abs(flt(x,[60,700],'band')); e=flt(e,60,'low'); ac=np.correlate(e[:SR*4]-e.mean(),e[:SR*4]-e.mean(),'full')[SR*4-1:]; lo,hi=int(SR/40),int(SR/20); T=lo+np.argmax(ac[lo:hi]); print('período',SR/T,'Hz')
# segue as explosões uma a uma e acerta-as pelo grão médio
b=flt(x,[45,900],'band'); L=int(T*1.9); pos=[]; p=int(2*T)+np.argmax(e[int(2*T):int(3*T)])
while p<len(x)-3*T: w=int(T*.12); q=p-w+np.argmax(e[p-w:p+w]); pos.append(q); p=int(.75*(p+T)+.25*(q+T))
pos=np.array(pos)
for it in range(8):
    m=np.mean([b[q-T//4:q-T//4+L] for q in pos],0); w=int(T*.14); new=[]
    for q in pos: c=[np.dot(m,b[q+d-T//4:q+d-T//4+L]) for d in range(-w,w+1,6)]; new.append(q-w+6*int(np.argmax(c)))
    pos=np.array(new)
pos=pos[(pos>T)&(pos<len(x)-3*T)]; print('explosões',len(pos),'desvio',np.std(np.diff(pos))/T); good=pos; GL=int(T*2)
G=np.array([x[q-T//4:q-T//4+GL] for q in good]); CY=[G[k::4].mean(0) for k in range(4)]; AV=G.mean(0); print('parte coerente',np.sqrt((AV[:T]**2).mean()/(G[:,:T]**2).mean()))
def loop(fire,sec,pit=1.,odd=0.,jit=.004,tail=1.5,cyl=4,seed=1,bright=0.,coh=1.9):
    # fire: explosões por segundo; odd: desequilíbrio entre explosões (motor de dois cilindros); tail: comprimento do grão em períodos do original
    r=np.random.default_rng(seed); n=int(sec*fire/cyl)*cyl; N=int(round(n/fire*SR)); y=np.zeros(N); cg=1+r.normal(0,.07,cyl); L0=int(T*tail); src=x
    if pit!=1: src=None
    order=[]; 
    for i in range(n):
        h=1/(1+(fire/60)**2)*.6+.22; a=(CY[i%4]*.5+AV*.5)*coh+(G[r.integers(len(G))]-AV)*h; g=np.interp(np.arange(L0)*pit,np.arange(len(a)),a,right=0)
        at=max(60,int(T*.16/pit)); w=np.ones(L0); w[:at]=.5-.5*np.cos(np.pi*np.arange(at)/at); f0=max(1/fire*1.15*SR,L0*.45); f0=min(int(f0),L0-1); w[f0:]*=np.exp(-np.arange(L0-f0)/(SR*.010)); g=g*w*cg[i%cyl]*(1+r.normal(0,.03)); 
        off=odd if i%2 else 0; t=int(((i+off)/fire+r.normal(0,jit)/fire)*SR); idx=(t+np.arange(L0))%N; np.add.at(y,idx,g)
    # um pouco da gravação contínua por baixo, para o ar e a mecânica
    k=x[:len(x)-(len(x)%1)]; bed=np.tile(k,int(np.ceil((N+SR)/len(k))))[:N+SR//2]; f=np.linspace(0,1,SR//2); bed[:SR//2]=bed[:SR//2]*np.sqrt(f)+bed[N:N+SR//2]*np.sqrt(1-f); bed=flt(bed[:N],900,'high'); y=y+bed*.22*np.sqrt(np.mean(y**2)/np.mean(x**2))
    if bright: y=y+flt(y,1400,'high')*bright
    return flt(np.concatenate([y,y,y]),38,'high')[N:2*N]
n=int(6*SR); f=np.linspace(0,1,SR//2); y=x[SR//2:SR//2+n+SR//2].copy(); y[:SR//2]=y[:SR//2]*np.sqrt(f)+y[n:n+SR//2]*np.sqrt(1-f); save('car0',y[:n])  # ao ralenti é a própria gravação
for i,f in enumerate((28,46,74,112,160)):
  if i: save(f'car{i}',loop(f,3.2,pit=1+.06*i,tail=1.5-.13*i,bright=.25*i,seed=3+i))
for i,f in enumerate((36,62,100,150,215)): save(f'moto{i}',loop(f,3.0,pit=1.42+.07*i,odd=.25,tail=1.35-.12*i,cyl=2,bright=.5+.25*i,jit=.004,seed=21+i))
s=rd('k_skid.ogg'); n=len(s)-SR//3; f=np.linspace(0,1,SR//3); s[:SR//3]=s[:SR//3]*np.sqrt(f)+s[n:n+SR//3]*np.sqrt(1-f); save('skid',s[:n],.1)
# ---- ambientes: trânsito ao longe feito com passagens do próprio motor gravado, pássaros (ez-tree, MIT) e grilos
rng=np.random.default_rng(4)
def seamless(y,n,f=SR): a=y[:n].copy(); w=np.linspace(0,1,f); a[:f]=a[:f]*np.sqrt(w)+y[n:n+f]*np.sqrt(1-w); return a
n=36*SR; y=np.zeros(n)
for k in range(15):
    d=int(rng.uniform(5,9)*SR); f=rng.uniform(52,96); g=np.tile(loop(f,3.2,seed=60+k,tail=1.3),6)[:d+400]; u=np.linspace(-1,1,d); dop=np.interp(np.arange(d)*1.0+np.cumsum(-np.tanh(u*3)*.035),np.arange(len(g)),g); env=1/(1+(u*3.2)**2); v=flt(dop,rng.uniform(420,900),'low')*env*rng.uniform(.4,1); h=flt(rng.normal(0,1,d),[180,1300],'band')*env**1.6*.35*np.sqrt((v**2).mean())/.3; t=int(rng.uniform(0,n)); np.add.at(y,(t+np.arange(d))%n,v+h)
b=flt(rng.normal(0,1,n+SR),[45,260],'band'); y=y/np.sqrt((y**2).mean())+seamless(b,n)/np.sqrt((b**2).mean())*.45; save('a_rua',y,.09,2)
q=np.frombuffer(subprocess.run(['ffmpeg','-v','error','-i',H+'ambience.mp3','-ac','1','-ar',str(SR),'-f','f32le','-'],capture_output=True).stdout,'f4').astype(float); q=flt(q,900,'high'); save('a_aves',seamless(q[4*SR:],50*SR),.05,2)
n=20*SR; t=np.arange(n)/SR; y=np.zeros(n)
for k in range(7): f=rng.uniform(3900,5200); r=rng.integers(18,30)*1.0; c=rng.uniform(.5,1.1); per=round(n/SR*c)/(n/SR); on=np.clip(np.sin(2*np.pi*per*t+rng.uniform(0,6))*4,0,1); y+=np.sin(2*np.pi*np.round(f*20)/20*t)*np.maximum(0,np.sin(2*np.pi*r*t))**2*on*rng.uniform(.2,1)
save('a_noite',y,.05,2)
