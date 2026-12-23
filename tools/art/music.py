# Background music written for the game and played by the sampled instruments of GeneralUser GS (S. Christian Collins)
import numpy as np, subprocess, sys, wave
import tinysoundfont as T
from scipy.signal import butter, sosfilt, fftconvolve
SR=44100; OUT=sys.argv[1]; SF=sys.argv[2]; ONLY=sys.argv[3:] 
NN={'C':0,'Db':1,'D':2,'Eb':3,'E':4,'F':5,'Gb':6,'G':7,'Ab':8,'A':9,'Bb':10,'B':11}
Q={'maj7':(0,4,7,11),'maj9':(0,4,7,11,14),'6':(0,4,7,9),'69':(0,4,7,9,14),'m7':(0,3,7,10),'m9':(0,3,7,10,14),'m6':(0,3,7,9),'7':(0,4,7,10),'9':(0,4,7,10,14),'13':(0,4,10,14,21),'7b9':(0,4,7,10,13),'m7b5':(0,3,6,10),'m':(0,3,7),'':(0,4,7),'sus':(0,5,7,10),'add9':(0,4,7,14),'dim':(0,3,6,9)}
def ch(s):
    r=s[:2] if s[1:2] in 'b' and len(s)>1 else s[:1]; return NN[r],Q[s[len(r):]]
def near(pcs,c):  # voz conduzida: cada nota na oitava mais perto do centro
    return sorted({min((p%12+12*o for o in range(2,9)),key=lambda n:abs(n-c-i*2.2+3)) for i,p in enumerate(pcs)})
class Song:
    def __init__(s,bpm,swing=0,seed=1): s.b=60/bpm; s.sw=swing; s.r=np.random.default_rng(seed); s.ev=[]; s.ins={}
    def inst(s,name,prog,vol,pan,rev,lo=None,hi=None): s.ins[name]=dict(prog=prog,vol=vol,pan=pan,rev=rev,lo=lo,hi=hi)
    def n(s,i,bt,note,ln,v,tight=.007):
        f=bt%1; 
        if s.sw and abs(f-.5)<.01: bt+=s.sw
        elif s.sw and abs(f-.25)<.01: bt+=s.sw*.5
        elif s.sw and abs(f-.75)<.01: bt+=s.sw*.5
        t=max(0,bt*s.b+s.r.normal(0,tight)); s.ev.append((i,t,t+max(.05,ln*s.b*.97),int(note),int(np.clip(v+s.r.normal(0,4),12,124))))
    def render(s,beats,tail=4.5):
        L=beats*s.b; N=int(L*SR); out=np.zeros((2,N+int(tail*SR))); wet=np.zeros_like(out)
        for k,d in s.ins.items():
            y=T.Synth(samplerate=SR); f=f"{SF}/{'drums' if d['prog']=='d' else 'p%03d'%d['prog']}.sf3"; sid=y.sfload(f); c=9 if d['prog']=='d' else 0
            ok=False
            for bk in ((128,0) if c==9 else (0,)):
                for pr in ((0,) if c==9 else (d['prog'],0)):
                    try: y.program_select(c,sid,bk,pr); ok=True; break
                    except Exception: pass
                if ok: break
            E=sorted([(a,1,n,v) for i,a,b,n,v in s.ev if i==k]+[(b,0,n,0) for i,a,b,n,v in s.ev if i==k],key=lambda q:(q[0],q[1])); X=[];t=0
            for a,on,n,v in E+[(L+tail,2,0,0)]:
                q=int(a*SR)-t
                if q>0: X.append(np.frombuffer(bytes(y.generate(q)),np.float32).copy().reshape(-1,2)); t+=q
                if on==1: y.noteon(c,n,v)
                elif on==0: y.noteoff(c,n)
            x=np.concatenate(X).T.astype(float)[:,:out.shape[1]]; x=np.pad(x,((0,0),(0,out.shape[1]-x.shape[1])))
            rms=np.sqrt((x**2).mean())+1e-9; print('  ',k,'rms %.4f'%rms,'notas',sum(1 for e in s.ev if e[0]==k)); fr=np.sqrt((x[:,:x.shape[1]//2205*2205].reshape(2,-1,2205)**2).mean((0,2))); ref=np.percentile(fr[fr>fr.max()*.08],85 if d['prog']!='d' else 90); x*=.085/ref*d['vol']
            if d['lo']: x=sosfilt(butter(2,d['lo']/(SR/2),'high',output='sos'),x)
            if d['hi']: x=sosfilt(butter(2,d['hi']/(SR/2),output='sos'),x)
            m=x.mean(0); st=.55; l=(x[0]*st+m*(1-st))*np.cos((d['pan']+1)*np.pi/4)*1.414; r=(x[1]*st+m*(1-st))*np.sin((d['pan']+1)*np.pi/4)*1.414; z=np.stack([l,r]); out+=z; wet+=z*d['rev']
        return out,wet,N
def verb(w,sec,dec,seed,hi=4200):
    r=np.random.default_rng(seed); n=int(sec*SR); t=np.arange(n)/SR; o=[]
    for c in (0,1): h=r.standard_normal(n)*np.exp(-t*dec); h[:int(.012*SR)]*=.2; h=sosfilt(butter(1,[180/(SR/2),hi/(SR/2)],'band',output='sos'),h); h/=np.sqrt((h**2).sum()); o.append(fftconvolve(w[c],h)[:w.shape[1]])
    return np.stack(o)
def finish(name,out,wet,N,rv=(1.8,3.2),amt=.5,tape=0,hiss=0,hi=None):
    y=out+verb(wet,rv[0],rv[1],5)*amt
    if tape:  # fita: agudos macios e um ligeiro ondular
        y=sosfilt(butter(1,tape/(SR/2),output='sos'),y); n=y.shape[1]; t=np.arange(n); w=t+(np.sin(t/SR*2*np.pi*.55)*22+np.sin(t/SR*2*np.pi*3.1)*2.2); y=np.stack([np.interp(w,t,c) for c in y])
    if hiss: r=np.random.default_rng(3); h=sosfilt(butter(1,[900/(SR/2),6500/(SR/2)],'band',output='sos'),r.standard_normal(y.shape)); c=(r.random(y.shape[1])<2.2/SR)*r.normal(0,1,y.shape[1]); c=fftconvolve(c,np.exp(-np.arange(200)/14))[:y.shape[1]]; y=y+(h*.0011+c*.012)*hiss
    y=sosfilt(butter(2,32/(SR/2),'high',output='sos'),y); z=y[:,:N].copy(); tl=y[:,N:]; z[:,:tl.shape[1]]+=tl  # a cauda cai no princípio: dá a volta sem corte
    z*=.13/np.sqrt((z**2).mean()); z=np.tanh(z*1.1)/1.1; z*=min(1,.9/np.abs(z).max()); w=wave.open(f'/tmp/m_{name}.wav','wb'); w.setnchannels(2); w.setsampwidth(2); w.setframerate(SR); w.writeframes((z.T*32767).astype('<i2').tobytes()); w.close()
    subprocess.run(['ffmpeg','-y','-loglevel','error','-i',f'/tmp/m_{name}.wav','-c:a','libvorbis','-q:a','3',f'{OUT}/m_{name}.ogg'],check=True); print(name,round(N/SR,1),'s pico',round(float(np.abs(z).max()),2))
def mel(s,i,b0,seq,v=84,oct=0):  # seq: (nota, tempos) seguidas; 0 é pausa
    b=b0
    for k,(n,l) in enumerate(seq):
        if n: s.n(i,b,n+oct,l*.96,v+(6 if (b-b0)%4==0 else 0)-(5 if l<=.5 else 0))
        b+=l
    return b
def P(txt):  # "e5:1.5 -:0.5 ..." em notas
    o=[]
    for w in txt.split():
        n,l=w.split(':'); l=float(l)
        if n=='-': o.append((0,l)); continue
        k=n[:-1]; p=NN[k[0].upper()+k[1:]]; o.append((p+12*(int(n[-1])+1),l))
    return o
def chk(name,chords,seq,b0=0):  # avisa se uma nota longa choca com o acorde
    b=b0; bad=0
    for n,l in seq:
        if n and l>=1: r,q=ch(chords[int(b//4)%len(chords)]); d=(n-r)%12; pc={x%12 for x in q}; 
        if n and l>=1 and d not in pc and any((d-x)%12==1 for x in pc) and not d==2: bad+=1; print('   choque',name,'compasso',int(b//4)+1,'nota',n,chords[int(b//4)%len(chords)])
        b+=l
    if abs(b-b0-round((b-b0)/4)*4)>1e-6: print('   compasso torto',name,b-b0)
W={}
def track(f): W[f.__name__]=f; return f
@track
def garagem():
    s=Song(76,.13,2); s.inst('ep',4,1.15,-.15,.55,hi=5200); s.inst('b',32,1.25,0,.12,hi=1800); s.inst('d','d',1.1,0,.3,hi=6500); s.inst('v',11,.62,.3,.9); s.inst('g',26,.55,.35,.6)
    A=['Dm9','G13','Cmaj9','Am9','Dm9','G13','Em7','A7b9']; B=['Fmaj9','Em7','Dm9','Cmaj9','Fmaj9','Em7','Dm9','G13']; F=A+A+B+A
    m1=P('-:1 a5:.5 c6:.5 e6:1 d6:1 b5:2 -:1 g5:1 g5:.5 a5:.5 b5:1 d6:1 c6:1 e5:2 -:2 -:1 a5:.5 c6:.5 f6:1 e6:1 d6:1.5 b5:.5 g5:2 b5:1 g5:1 e5:2 -:1 g5:.5 a5:.5 c6:1 a5:1'); m2=P('a5:1.5 g5:.5 a5:1 c6:1 b5:3 -:1 a5:1.5 f5:.5 a5:1 c6:1 b5:1 g5:3 a5:1.5 g5:.5 a5:1 e6:1 d6:2 b5:2 a5:1 c6:1 f6:1 e6:1 d6:2 b5:2')
    chk('garagem A',A,m1); chk('garagem B',B,m2)
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q[1:]],64); sp=8+(k%8)
        for at,ln,vv in ((0,1.4,62),(1.5,.4,48),(2.5,1.4,56)) if k%2==0 else ((0,2.2,60),(2.75,.9,50)): [s.n('ep',b+at+j*.012,x,ln,vv-j*2) for j,x in enumerate(v)]
        R=36+r if r<8 else 24+r; s.n('b',b,R,1.4,92); s.n('b',b+1.5,R+7 if k%2 else R,.45,74); s.n('b',b+2.5,R+12 if k%4==1 else R+7,.9,80); nr=ch(F[(k+1)%len(F)])[0]; nR=36+nr if nr<8 else 24+nr; s.n('b',b+3.5,nR+(1 if nR<=R else -1),.42,66)
        if k>1:
            for t in (0,2.5): s.n('d',b+t,36,.2,88 if t==0 else 74)
            for t in (1,3): s.n('d',b+t,38 if k>7 else 37,.2,66)
            for t in range(8): s.n('d',b+t/2,42,.1,44 if t%2 else 56)
            if k%4==3: s.n('d',b+3.75,38,.1,38)
        if k>=24 or 8<=k<16: 
            for at in (1,3): [s.n('g',b+at,x+12,.18,44) for x in v[-3:]]
    mel(s,'v',32,m1,70); mel(s,'v',64,m2,72); mel(s,'v',96,m1,68)
    finish('garagem',*s.render(128),amt=.55,tape=7500,hiss=.8)
@track
def rua():
    s=Song(116,0,3); s.inst('g',24,1.2,-.3,.45); s.inst('b',32,1.05,0,.15,hi=2400); s.inst('d','d',.62,.1,.35); s.inst('f',73,.72,.25,.8); s.inst('a',21,.55,.3,.7,hi=6000)
    A=['Gmaj7','Gmaj7','Am7','D9','Am7','D9','Gmaj7','E7b9']; B=['Cmaj7','Cm6','Bm7','E7b9','Am7','D9','Gmaj7','G7']; F=A+A+B+A
    m1=P('d6:1.5 b5:.5 g5:1 a5:1 b5:3 -:1 c6:1.5 a5:.5 e5:1 g5:1 f#5:3 -:1 e5:.5 g5:.5 c6:1 b5:1 a5:1 a5:1.5 gb5:.5 e5:2 d5:.5 g5:.5 b5:1 d6:2 b5:2 g#5:2'.replace('f#','gb').replace('g#','ab')); m2=P('e6:1.5 d6:.5 c6:1 b5:1 a5:1.5 g5:.5 eb5:2 d5:.5 gb5:.5 a5:1 b5:2 ab5:1.5 b5:.5 d6:2 c6:1.5 b5:.5 a5:1 c6:1 e6:1.5 d6:.5 a5:2 b5:3 d6:1 f6:2 d6:1 b5:1')
    chk('rua A',A,m1); chk('rua B',B,m2)
    pat=[(0,.9),(1,.4),(1.5,.9),(2.5,.4),(3,.8)],[(0.5,.9),(1.5,.4),(2,.9),(3,.4),(3.5,.4)]
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q[-3:]] if len(q)>4 else [r+x for x in q[1:]],62); R=36+r if r<9 else 24+r
        for at,l in pat[k%2]: [s.n('g',b+at+j*.01,x,l,70-(j*3)) for j,x in enumerate(v)]
        for at,x in ((0,R),(1.5,R+7),(2,R+7),(3.5,R)): s.n('b',b+at,x,.5 if at%1 else 1.3,86 if at in(0,2) else 66)
        for t in range(8): s.n('d',b+t/2,70,.1,58 if t%2==0 else 40)
        for t in ([0,1.5,3] if k%2==0 else [1,2.5]): s.n('d',b+t,37,.1,58)
        for t in (0,2): s.n('d',b+t,36,.1,50)
        if k>=16: [s.n('a',b+j*.008,x+12,3.6,42) for j,x in enumerate(v[:3])]
    mel(s,'f',32,m1,78); mel(s,'f',64,m2,82); mel(s,'a',96,m1,74); mel(s,'f',96,[(n and n+3 if 0 else n,l) for n,l in m1],56)
    finish('rua',*s.render(128),rv=(1.4,4),amt=.45)
@track
def passeio():
    s=Song(132,0,4); s.inst('g',24,1.1,-.35,.45); s.inst('b',32,1,0,.15,hi=2200); s.inst('a',21,.8,.2,.75,hi=6500); s.inst('m',105 if 0 else 25,.7,.4,.6); s.inst('v',40,.42,.35,.9,hi=6500)
    A=['Am','Am','Dm','Dm','E7b9'.replace('7b9','7'),'E7','Am','Am']; B=['F','F','C','C','G7','G7','C','E7']; F=A+A+B+A
    m1=P('e5:1 a5:1 b5:1 c6:2 b5:1 a5:1 d6:1 c6:1 a5:3 ab5:1 b5:1 d6:1 c6:1 b5:2 a5:3 -:3'); m2=P('c6:2 d6:1 c6:1 a5:2 g5:2 a5:1 e5:3 f5:1 g5:1 b5:1 d6:2 b5:1 c6:3 b5:2 ab5:1')
    for k,c in enumerate(F):
        b=k*3; r,q=ch(c); v=near([r+x for x in q[:4]],60)[-3:]; R=36+r if r<9 else 24+r; s.n('b',b,R if k%2==0 else R+7,1.6,86)
        for t in (1,2): [s.n('g',b+t+j*.012,x,.7,60-j*3) for j,x in enumerate(v)]
        s.n('g',b,v[0]-12 if v[0]>57 else v[0],.9,58)
        if k>=8:
            for j,t in enumerate((0,.5,1,1.5,2,2.5)): s.n('m',b+t,(v+[v[0]+12])[ [0,1,2,3,2,1][j] ]+12,.5,50)
        if k>=16: [s.n('v',b,x+12,2.9,46) for x in v[1:]]
    mel(s,'a',24,m1,80); mel(s,'a',48,m2,84); mel(s,'a',72,m1,84); mel(s,'v',72,[(n and n-12 if n>76 else n,l) for n,l in m1],54)
    N=96; s2=s; e=list(s.ev); 
    for i,a,b_,n,v in e: s.ev.append((i,a+N*s.b,b_+N*s.b,n,v))
    finish('passeio',*s.render(192),rv=(1.5,3.8),amt=.5)
@track
def loja():
    s=Song(100,.10,5); s.inst('ep',4,.9,-.25,.5); s.inst('b',32,1.05,0,.12,hi=2200); s.inst('d','d',.6,0,.3); s.inst('v',11,.8,.2,.75); s.inst('c',71,.5,-.3,.7)
    A=['Fmaj7','Dm7','Gm7','C9','Am7','D7b9','Gm7','C9']; B=['Bbmaj7','Bbm6','Am7','D7b9','Gm7','C9','Fmaj7','C9']; F=A+A+B+A
    m1=P('c6:1 a5:.5 f5:.5 g5:1 a5:1 c6:1.5 a5:.5 f5:2 d6:1 bb5:.5 g5:.5 a5:1 bb5:1 d6:1.5 bb5:.5 g5:2 e5:.5 g5:.5 c6:1 e6:1 d6:1 c6:1 a5:1 gb5:2 g5:1 bb5:1 d6:1 f6:1 e6:2 d6:1 bb5:1'); m2=P('d6:1.5 c6:.5 d6:1 f6:1 db6:1.5 bb5:.5 g5:2 c6:1.5 b5:.5 c6:1 e6:1 d6:1 c6:1 a5:2 bb5:.5 a5:.5 g5:1 bb5:1 d6:1 c6:1.5 d6:.5 e6:2 f6:3 -:1 -:4')
    chk('loja A',A,m1); chk('loja B',B,m2)
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q[1:]],65); R=36+r if r<8 else 24+r
        for at,l in ((0,.5),(1.5,.4),(2.5,.9)) if k%2 else ((.5,.4),(1.5,.9),(3,.6)): [s.n('ep',b+at+j*.008,x,l,58-j*2) for j,x in enumerate(v)]
        W5=[R,R+(q[1]),R+7,R+7+(2 if q[1]==4 else 3)]; [s.n('b',b+t,x,.85,82 if t%2==0 else 72) for t,x in enumerate(W5)]
        for t in range(4): s.n('d',b+t,51,.2,44); s.n('d',b+t+.5,51,.1,30)
        for t in (1,3): s.n('d',b+t,44,.1,48); s.n('d',b+t,37,.1,36)
        if k>=16: [s.n('c',b,x,3.7,40) for x in v[:2]]
    mel(s,'v',32,m1,74); mel(s,'v',64,m2,76); mel(s,'v',96,m1,74)
    finish('loja',*s.render(128),amt=.4)
@track
def armazem():
    s=Song(94,.05,6); s.inst('b',33,1.35,0,.08,hi=2600); s.inst('k',7,.62,.35,.25,lo=250); s.inst('d','d',1.25,0,.25); s.inst('g',28,.6,-.4,.3); s.inst('o',17,.5,-.15,.5); s.inst('h',61,.55,.1,.6)
    A=['Em7','Em7','A9','A9']*2; B=['Cmaj7','B7','Em7','Em7','Cmaj7','D9','Em7','B7']; F=A+A+B+A
    bl=[(0,0,.45),(.75,0,.2),(1.5,12,.2),(1.75,10,.3),(2.5,7,.4),(3.25,10,.2),(3.5,12,.4)],[(0,0,.45),(.75,0,.2),(1.25,3,.2),(1.5,4,.4),(2.5,7,.4),(3,5,.4),(3.5,3,.4)]
    riff=P('b5:.5 d6:.25 e6:.75 -:.5 d6:.5 b5:.5 a5:.5 g5:.5 e5:1 -:3 b5:.5 db6:.25 e6:.75 -:.5 g6:.5 e6:.5 db6:.5 a5:.5 b5:1 -:3'); rb=P('g5:1.5 b5:.5 e6:2 eb6:1.5 a5:.5 gb5:2 g5:.5 b5:.5 e6:3 -:4 e6:1.5 d6:.5 b5:2 c6:1 d6:1 e6:1 gb6:1 g6:3 e6:1 eb6:2 b5:2')
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q[1:]],67); R=28+r if r<8 else 28+r-12 if r>9 else 24+r; R=R if R>=28 else R+12
        for at,iv,l in bl[k%2]: x=iv if iv!=3 and iv!=4 else (q[1] if iv==4 else q[1]-1); s.n('b',b+at,R+x,l,98 if at==0 else 82,.004)
        for at in (.5,1.25,1.75,2.75,3.5) if k%2==0 else (.5,1.25,2.25,2.75,3.75): [s.n('k',b+at,x,.12,66,.004) for x in v[:3]]
        for t in range(16): 
            if t%4!=0: s.n('g',b+t/4,v[-1],.08,46+(10 if t%4==2 else 0),.004)
        for t in (0,.75,2.25,2.5) if k%2==0 else (0,1.75,2.5): s.n('d',b+t,36,.1,98,.003)
        for t in (1,3): s.n('d',b+t,38,.1,92,.003)
        for t in (1.75,2.25 if k%2 else 3.75): s.n('d',b+t,38,.05,34,.003)
        for t in range(16): s.n('d',b+t/4,46 if t==14 and k%2 else 42,.05,[66,36,52,36][t%4],.003)
        if k%8==0 and k: s.n('d',b,49,.5,70)
        if k>=8 and k%4<2 or 16<=k<24: [s.n('o',b,x-12,3.7,54) for x in v[:3]]
    mel(s,'h',32,riff+riff,78); mel(s,'o',64,rb,80,-12); mel(s,'h',64,rb,72); mel(s,'h',96,riff+riff,80)
    finish('armazem',*s.render(128),rv=(1.1,5),amt=.35)
@track
def edificio():
    s=Song(104,0,7); s.inst('m',12,.95,-.3,.55); s.inst('p',0,.85,.15,.5); s.inst('b',38 if 0 else 33,1.0,0,.08,hi=1500); s.inst('d','d',.75,0,.2,hi=9000); s.inst('w',89,.62,0,.8,hi=5000); s.inst('k',10,.42,.4,.9)
    A=['Dadd9','Dadd9','Bm7','Bm7','Gmaj7','Gmaj7','A','Asus']; B=['Gmaj7','A','Gbm7' if 0 else 'Gbm7','Bm7','Em7','Gmaj7','A','A']; F=A+A+B+A
    m1=P('gb5:1 a5:1 d6:1.5 e6:.5 d6:2 a5:2 b5:1 d6:1 gb6:1.5 e6:.5 d6:3 -:1 b5:1 d6:1 g6:1.5 gb6:.5 d6:2 b5:2 db6:1 e6:1 a6:1.5 e6:.5 d6:1 e6:3'); m2=P('b5:2 d6:1 gb6:1 e6:2 db6:2 a5:2 gb5:1 a5:1 d6:3 b5:1 g5:2 b5:1 e6:1 d6:2 b5:1 a5:1 db6:4 e6:2 a5:2')
    chk('edificio A',A,m1); chk('edificio B',B,m2)
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q],66); R=36+r if r<8 else 24+r; ar=[0,2,1,3,2,1,3,2]
        for j in range(8): x=(v+[v[0]+12,v[1]+12])[ar[(j+k)%8]%len(v)]; s.n('m',b+j/2,x,.45,62 if j%4==0 else 48)
        if k>=8:
            for at,l in ((0,1.4),(1.5,.9),(2.5,1.4)): [s.n('p',b+at,x-(12 if x>70 else 0),l,50) for x in v[:3]]
            for t in (0,1.5,2): s.n('b',b+t,R,.45 if t==1.5 else .8,84); 
            s.n('b',b+3.5,R+7,.4,68)
            for t in range(4): s.n('d',b+t,36,.1,74); s.n('d',b+t+.5,42,.1,46)
            for t in (1,3): s.n('d',b+t,39,.1,50)
        [s.n('w',b,x,3.9,50) for x in v]
        if k%4==3: s.n('k',b+3,v[-1]+12,1,46)
    mel(s,'p',32,m1,76); mel(s,'p',64,m2,80); mel(s,'p',96,m1,74); mel(s,'k',96,m1,44)
    finish('edificio',*s.render(128),rv=(2.2,2.8),amt=.5)
@track
def noite():
    s=Song(62,0,8); s.inst('p',0,1.2,-.05,.75,hi=5200); s.inst('w',48,.55,.1,.9,hi=3600); s.inst('b',32,.55,0,.3,hi=1200); s.inst('v',11,.3,.35,1)
    A=['Cmaj9','Em7','Am9','Fmaj9','Cmaj9','Em7','Dm9','Gsus']; B=['Am9','Em7','Fmaj9','Cmaj9','Dm9','Em7','Fmaj9','Gsus']; F=A+B+A
    m1=P('e5:2 g5:1 b5:1 b5:1.5 a5:.5 g5:2 c6:2 b5:1 g5:1 a5:3 -:1 e5:2 g5:1 d6:1 b5:3 g5:1 a5:1 f5:1 e5:1 d5:1 d5:3 -:1'); m2=P('c6:2 e6:1 d6:1 b5:3 g5:1 a5:1.5 g5:.5 a5:1 c6:1 g5:3 -:1 f5:1 a5:1 c6:1 d6:1 b5:2 g5:2 a5:2 g5:1 e5:1 d5:4')
    chk('noite A',A,m1); chk('noite B',B,m2)
    for k,c in enumerate(F):
        b=k*4; r,q=ch(c); v=near([r+x for x in q[1:]],60); R=36+r if r<9 else 24+r; s.n('b',b,R,3.6,60); ar=[R+12]+v
        for j,x in enumerate([ar[0],ar[1],ar[2],ar[-1],ar[2],ar[1],ar[2],ar[-1]]): s.n('p',b+j/2,x,1.6,44+(8 if j==0 else 0)-(j%2)*4,.012)
        if k>=4: [s.n('w',b,x,3.95,44) for x in v[:3]]
    mel(s,'p',0,[(n,l) for n,l in m1],66); mel(s,'p',32,m2,70); mel(s,'p',64,m1,62); mel(s,'v',64,m1,44)
    finish('noite',*s.render(96),rv=(2.8,2),amt=.7)
for k,f in W.items():
    if not ONLY or k in ONLY: print(k); f()
if not ONLY or 'torre' in ONLY: # sino da torre, a dar as horas
    y=T.Synth(samplerate=SR); sid=y.sfload(f'{SF}/p014.sf3'); y.program_select(0,sid,0,14); y.noteon(0,55,96); y.noteon(0,43,60); x=np.frombuffer(bytes(y.generate(int(4.5*SR))),np.float32).copy().reshape(-1,2).mean(1); h=verb(np.stack([x,x]),2.2,2.2,9,2600)[0]; x=sosfilt(butter(1,2600/(SR/2),output='sos'),x)*.6+h*1.1; x*=np.minimum(1,(len(x)-np.arange(len(x)))/SR); x=x/np.abs(x).max()*.6; w=wave.open('/tmp/torre.wav','wb'); w.setnchannels(1); w.setsampwidth(2); w.setframerate(SR); w.writeframes((x*32767).astype('<i2').tobytes()); w.close(); subprocess.run(['ffmpeg','-y','-loglevel','error','-i','/tmp/torre.wav','-c:a','libvorbis','-q:a','3',f'{OUT}/torre.ogg'],check=True); print('torre')
