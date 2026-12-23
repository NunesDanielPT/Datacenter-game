# Street sounds made for the game: busker guitar (GeneralUser GS nylon), crowd chatter, twin-cylinder bikes, two-tone siren
import numpy as np, subprocess, sys, wave
from scipy.signal import lfilter, butter, fftconvolve, iirpeak
SR=44100; rng=np.random.default_rng(7); OUT=sys.argv[1]; SF=sys.argv[2]
def bp(x,lo,hi,o=2): b,a=butter(o,[lo/(SR/2),hi/(SR/2)],'band'); return lfilter(b,a,x)
def lp(x,f,o=2): b,a=butter(o,f/(SR/2)); return lfilter(b,a,x)
def hp(x,f,o=2): b,a=butter(o,f/(SR/2),'high'); return lfilter(b,a,x)
def circ(x,n):  # overlap the tail onto the head, so it loops
    y=x[:n].copy(); t=x[n:]; y[:len(t)]+=t; return y
def room(sec,dec,seed,bright=5000): r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; h=r.standard_normal(n)*np.exp(-t*dec); return lp(h,bright,1)/np.sqrt((h**2).sum())
def save(k,x,peak=.8,q=4):
    x=np.atleast_2d(x); x=x/np.abs(x).max()*peak; w=wave.open(f'/tmp/{k}.wav','wb'); w.setnchannels(x.shape[0]); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x.T*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/{k}.wav','-c:a','libvorbis','-q:a',str(q),f'{OUT}/{k}.ogg'],check=True); print(k,x.shape,round(x.shape[1]/SR,2),'rms',round(float(np.sqrt((x**2).mean())),3))
# ---- guitar: own tune in A minor, finger-picked
def guitar():
    import tinysoundfont as T
    s=T.Synth(samplerate=SR); sid=s.sfload(SF); s.program_select(0,sid,0,24)
    q=60/92/2; C=[[45,52,57,60,64],[41,48,53,57,60],[48,52,55,60,64],[43,50,55,59,62],[45,52,57,60,64],[50,53,57,62,65],[40,47,52,56,59],[45,52,57,60,64]]; PT=[0,2,3,4,3,2,3,2]
    M=[76,0,74,72,0,69,0,0,72,0,69,65,0,0,67,0,67,0,72,76,0,74,72,0,71,0,74,0,67,0,0,0,76,0,77,76,0,72,0,69,74,0,77,0,74,0,72,0,71,0,68,71,0,76,0,0,69]+[0]*7
    ev=[]
    for rep in range(3):
        for i in range(64):
            at=(rep*64+i+(.08 if i%2 else 0))*q; j=lambda: float(np.random.default_rng(i*31+5).normal(0,.006))
            c=C[i>>3]; ev.append((at+j(),c[PT[i%8]],78 if i%8==0 else 52+(i*7)%13,(5 if i%8==0 else 2.4)*q))
            if M[i]: ev.append((at+.012+j(),M[i],88+(i*5)%16,2.2*q))
    E=sorted([(a,1,n,v) for a,n,v,l in ev]+[(a+l,0,n,0) for a,n,v,l in ev]); out=[]; t=0
    for a,on,n,v in E:
        k=int(max(0,a)*SR)-t
        if k>0: out.append(np.frombuffer(bytes(s.generate(k)),np.float32).copy().reshape(-1,2)); t+=k
        s.noteon(0,n,v) if on else s.noteoff(0,n)
    x=np.concatenate(out); n=int(round(64*q*SR)); x=x[n:2*n].mean(1); h=room(.5,11,3,3500); wet=circ(fftconvolve(x,h),n); save('busk',x+wet*.22)
# ---- crowd: many voices, each with pulses, vowels and syllables, in a street with echo
VOW=[(730,1090,2440),(530,1840,2480),(390,1990,2550),(570,840,2410),(440,1020,2240),(300,870,2240),(640,1190,2390),(490,1350,1690)]
def voice(sec,f0,seed,fem):
    r=np.random.default_rng(seed); n=int(sec*SR); x=np.zeros(n); t=0.
    while t<sec-1:
        ph=.0; m=r.integers(3,11); base=f0*r.uniform(.92,1.12)
        for k in range(m):
            d=r.uniform(.1,.24)*(1.35 if k==m-1 else 1); L=int(d*SR); a=int(t*SR)
            if a+L>=n: break
            u=np.linspace(0,1,L); f=base*(1.12-.28*k/m)*(1+.05*np.sin(u*3.1*r.uniform(.5,1.6)+r.uniform(0,6)))*(1+.012*np.sin(2*np.pi*5.3*(t+u*d))); p=ph+np.cumsum(f)/SR; ph=p[-1]%1
            g=np.maximum(0,np.sin(2*np.pi*p))**3-.2+r.standard_normal(L)*.05
            v=VOW[r.integers(len(VOW))]; w=VOW[r.integers(len(VOW))]; y=np.zeros(L)
            for i,(A,B) in enumerate(zip(v,w)):
                for F,e in ((A,1-u),(B,u)): b,a_=iirpeak(min(F*(1.16 if fem else 1),9000)/(SR/2),7+i*3); y+=lfilter(b,a_,g)*e*[1,.95,.5][i]
            env=np.minimum(1,u*8)*np.minimum(1,(1-u)*5)*r.uniform(.6,1); x[a:a+L]+=y*env
            if r.random()<.45: c=int(r.uniform(.03,.07)*SR); q=bp(r.standard_normal(c+200),2500,7500)[200:]*np.hanning(c)*.1; x[a:a+c]+=q
            t+=d*r.uniform(.86,1.05)
        t+=r.uniform(.25,2.2)
    return x
def crowd():
    n=14*SR; X=np.zeros((2,n))
    for i in range(22):
        fem=i%2; x=circ(np.concatenate([voice(14.8,(205 if fem else 118)*np.random.default_rng(i).uniform(.88,1.18),100+i,fem),np.zeros(10)]),n); far=.25+.75*((i*7)%11)/10; x=np.roll(lp(x,6500-far*4300,1),i*9173)*(1.05-far*.8); pan=((i*5)%13)/12; X[0]+=x*np.cos(pan*1.5708); X[1]+=x*np.sin(pan*1.5708)
    for c in (0,1): X[c]+=.5*circ(fftconvolve(X[c],room(1.1,6,20+c,2600)),n)
    X=np.stack([hp(X[0],110),hp(X[1],110)]); save('crowd',X.mean(0),.75)
# ---- bikes: big twins ticking over, uneven beat, exhaust pipe resonances
def bikes():
    n=6*SR; out=np.zeros(n)
    for j,(rev,g,pipe) in enumerate([(7.5,1,92),(8.17,.6,104),(6.83,.55,84)]):
        r=np.random.default_rng(40+j); m=np.zeros(n+SR); K=round(rev*6); rev=K/6
        for k in range(K):
            for o,a in ((0,1),(315/720,.86)):
                at=int((k+o)/rev*SR+300+r.normal(0,45)); L=int(.03*SR); u=np.arange(L)/SR; m[at:at+L]+=a*r.uniform(.85,1.1)*(np.exp(-u*170)*np.sin(2*np.pi*58*u+.4)*1.6+np.exp(-u*240)*r.standard_normal(L)*.55)
        y=m.copy(); D=int(SR/pipe/2); 
        y=lfilter([1],np.r_[1,np.zeros(D-1),.42],m); y=lp(y,1500,1)+.35*bp(m,250,900,1)+.12*bp(m,1500,4200,1); out+=g*circ(y,n)
    t=np.arange(n)/SR; mech=bp(rng.standard_normal(n),2200,6000)*(.5+.5*np.sin(2*np.pi*7.5*4*t))**4*.05; x=np.tanh((out/np.abs(out).max()+mech)*1.9); x=x+.3*circ(fftconvolve(x,room(.35,14,9,2500)),n); save('bikes',hp(x,32),.8)
# ---- siren: two notes, horn-like, street echo
def siren():
    n=int(2.6*SR*2); t=np.arange(n)/SR; hi=((t%1.3)>=.65); f=lp(np.r_[np.full(4000,435.),np.where(hi,580.,435.)],22,1)[4000:]; p=np.cumsum(f); p=p/SR; p=p*(np.round(p[-1])/p[-1]); x=np.zeros(n)
    for k,a in enumerate((1,.62,.5,.3,.24,.14,.1,.06)): x+=a*np.sin(2*np.pi*p*(k+1)+k*.7)
    x=np.tanh(x*.9); x=bp(np.r_[x,x],330,3400,1)[n:]; e=circ(fftconvolve(x,room(.9,6.5,31,2600)),n); d=int(.13*SR); save('siren',x+.4*e+.18*np.roll(x,d),.7)
guitar(); crowd(); bikes(); siren()
