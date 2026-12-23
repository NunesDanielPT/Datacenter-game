# Gera as peças de uma pessoa (homem ou mulher): corpo, roupas, cabelos, barbas, óculos e chapéus, com pesos, expressões e versão leve
import struct, copy
exec(open('p1.py').read().split("p=Person(CF[who])")[0]); from dress import *; from hair import *
C=CF[who]; C['t']['expression/units/caucasian/mouth-corner-puller']=.25; f=C['f']
class PP(Person): pass
import person as PM
# ---- estilização repetível: os parâmetros ficam presos aos do rosto neutro ----
def base(extra={}):
  V,*_=OBJ; V=V.copy(); g='female' if f else 'male'
  for n,k in [(f'macrodetails/caucasian-{g}-young',1),(f'macrodetails/universal-{g}-young-averagemuscle-averageweight',1),(f'macrodetails/proportions/{g}-young-averagemuscle-averageweight-idealproportions',C['ideal'])]: apply(V,n,k)
  for k,v in {**C['t'],**{q:v+C['t'].get(q,0) for q,v in extra.items()}}.items():
    for n in ([k.replace('*',x) for x in 'lr'] if '*' in k else [k]): apply(V,n,v)
  return V*S
OBJ=load_obj(); p=Person(C); V0=base()
def stylize(V):
  sk_=p.sk; J=lambda n:V0[sk_['joints'][n]].mean(0); M=p.M; nk=J('neck03____head'); hw=sm(nk[1]-.02,nk[1]+.06,V0[:,1])*(M[:,2]>.02); k=C['head']; A=V+(V-nk)*(k-1)*hw[:,None]; B0=V0+(V0-nk)*(k-1)*hw[:,None]; dy=B0[:13380,1].min(); A[:,1]-=dy; B0[:,1]-=dy; ek=C.get('ek',1.3)
  for g_ in('helper-r-eye','helper-l-eye'):
    id=EY[g_]; c=(B0[id].max(0)+B0[id].min(0))/2; r=(B0[id].max(0)-B0[id].min(0)).max()/2; d0=B0-c; d=A-c; q=np.hypot(d0[:,0],d0[:,1]*1.15); w=(1-sm(r*.95,r*2.9,q))*(d0[:,2]>-r*1.4)*(M[:,2]>.5); sg=np.sign(c[0]); A[:,0]+=d[:,0]*(ek-1)*w+sg*.0035*w; A[:,1]+=d[:,1]*(ek-.9)*w; A[:,2]+=(d[:,2]*(ek-1)-r*(ek-1)*.62)*w
    B0[:,0]+=d0[:,0]*(ek-1)*w+sg*.0035*w; B0[:,1]+=d0[:,1]*(ek-.9)*w; B0[:,2]+=(d0[:,2]*(ek-1)-r*(ek-1)*.62)*w
  A[:]+=p.toon
  return A
EY={g:sorted({i for q,gg in zip(p.F,p.G) if gg==g for i in q}) for g in('helper-r-eye','helper-l-eye')}
VS=stylize(V0.copy()); print('erro estilo',abs(VS-p.V).max()); P=p.pose(p.V,p.M); PB=P[:13380]
def key(ex): return p.pose(stylize(base(ex)),p.M)-P
E='expression/units/caucasian/'
K_blink=key({E+'eye-left-closure':1,E+'eye-right-closure':1}); K_talk=key({E+'mouth-open':.55,E+'mouth-pursing':.15}); K_smile=key({E+'mouth-corner-puller':.7}); K_flat=key({E+'mouth-corner-puller':-.25})
g_='female' if f else 'male'
def macro(n,sub=None):
  V=base(); apply(V,n,S); 
  if sub: apply(V,sub,-S)
  return p.pose(stylize(V),p.M)-P
K_thin=macro(f'macrodetails/universal-{g_}-young-minmuscle-minweight',f'macrodetails/universal-{g_}-young-averagemuscle-averageweight')*.6; K_big=macro(f'macrodetails/universal-{g_}-young-averagemuscle-maxweight',f'macrodetails/universal-{g_}-young-averagemuscle-averageweight')*.5
eyec=(p.eyes[0][0]+p.eyes[1][0])/2; er=p.eyes[0][1]
def anchor(D): # tira o deslocamento da cabeça inteira: os olhos ficam onde estão
  d=np.min([np.linalg.norm(PB-c,axis=1) for c,_ in p.eyes],0); return D-D[:13380][(d<er*1.6)&(d>er*.9)].mean(0)
# variações de rosto, sem mexer nos olhos nem no couro cabeludo
de=np.min([np.linalg.norm((P-np.array(c))/[1.25,1,1],axis=1) for c,_ in p.eyes],0); mask=sm(er*1.5,er*3,de)*(1-sm(eyec[1]+.035,eyec[1]+.075,P[:,1]))*sm(-.02,.06,P[:,2]-.0)*(p.M[:,2]>.3)
FV={}
for n,ex in {'nariz':{'nose/nose-scale-depth-incr':.6,'nose/nose-hump-incr':.7,'nose/nose-scale-vert-incr':.35},'narizp':{'nose/nose-point-up':.6,'nose/nose-scale-vert-decr':.5,'nose/nose-scale-depth-decr':.4,'nose/nose-volume-incr':.4},'queixo':{'chin/chin-width-incr':.8,'chin/chin-height-incr':.6,'chin/chin-bones-incr':.5},'redondo':{'head/head-fat-incr':.55,'head/head-round':.5,'cheek/l-cheek-volume-incr':.6,'cheek/r-cheek-volume-incr':.6},'fino':{'head/head-triangular':.5,'chin/chin-width-decr':.6,'cheek/l-cheek-volume-decr':.6,'cheek/r-cheek-volume-decr':.6}}.items(): FV[n]=key(ex)*mask[:,None]
FV['afr']=anchor(macro(f'macrodetails/african-{g_}-young',f'macrodetails/caucasian-{g_}-young'))*mask[:,None]*.9; FV['asi']=anchor(macro(f'macrodetails/asian-{g_}-young',f'macrodetails/caucasian-{g_}-young'))*mask[:,None]*.9; FV['velho']=anchor(macro(f'macrodetails/caucasian-{g_}-old',f'macrodetails/caucasian-{g_}-young'))*mask[:,None]*.75
_BF0=[q for q,g in zip(p.F,p.G) if g=='body']; _E=np.array(sorted({(min(a,b),max(a,b)) for f_ in _BF0 for a,b in zip(f_,f_[1:]+f_[:1])})); _dg=np.zeros(13380); np.add.at(_dg,_E[:,0],1); np.add.at(_dg,_E[:,1],1); _dg=np.maximum(_dg,1)[:,None]
def _lap(X): Y=np.zeros_like(X); np.add.at(Y,_E[:,0],X[_E[:,1]]); np.add.at(Y,_E[:,1],X[_E[:,0]]); return X*.5+Y/_dg*.5
for n,k_,it in(('velho',.3,14),('nariz',.4,4),('afr',.38,10),('asi',.7,6),('queixo',.8,8),('fino',.7,10),('redondo',1,8)):
  X=FV[n][:13380]*k_
  for _ in range(it): X=_lap(X)
  FV[n]=FV[n]*k_; FV[n][:13380]=X
print({k:round(float(np.abs(v).max()),4) for k,v in {**FV,'blink':K_blink,'talk':K_talk,'thin':K_thin,'big':K_big}.items()})
PARTS=[]
from scipy.spatial import cKDTree
BF=[q for q,g in zip(p.F,p.G) if g=='body']; TB=cKDTree(PB); TI=np.nonzero(p.M[:13380][:,7:].sum(1)<.05)[0]; TT=cKDTree(PB[TI])
def near(X,A,W,k=6):
  d,i=TB.query(X,k); d2,i2=TT.query(X,k); to=W[:,7:].sum(1)<.12; d=np.where(to[:,None],d2,d); i=np.where(to[:,None],TI[i2],i); w=1/(d+1e-3)**2; w/=w.sum(1,keepdims=True); return (A[:13380][i]*w[...,None]).sum(1)
TBV=None
def torso(V):
  d,i=TT.query(V,4); w=1/(d+1e-3)**2; w/=w.sum(1,keepdims=True); M=(p.M[TI[i]]*w[...,None]).sum(1); M[:,7:]=0; return M/np.maximum(M.sum(1,keepdims=True),1e-6)
def part(tag,V,F,slot,W=None,shade=None,ids=None,keys=True,rough=.75,lod=.3,out=None):
  V=np.asarray(V,float); n=len(V)
  # faces viradas para fora
  if out is None:
    Q=np.array([(q[0],q[1],q[2]) for q in F]); c=V.mean(0); a=np.cross(V[Q[:,1]]-V[Q[:,0]],V[Q[:,2]]-V[Q[:,0]]); vol=((V[Q[:,0]]-c)*a).sum()
    if vol<0: F=[q[::-1] for q in F]
  elif out<0: F=[q[::-1] for q in F]
  N=normals(V,F); W=torso(V) if W is None and tag[0]=='o' else nearw(p,V,P) if W is None else W; D={}
  g_=(lambda K:ids[1]@K[ids[0]]) if isinstance(ids,tuple) else (lambda K:K[ids])
  if ids is not None: D={'thin':g_(K_thin),'big':g_(K_big),'blink':g_(K_blink),'talk':g_(K_talk),'smile':g_(K_smile),'flat':g_(K_flat),**{k:g_(v) for k,v in FV.items()}} if keys else {'thin':g_(K_thin),'big':g_(K_big)}
  elif keys: D={'thin':near(V,K_thin,W),'big':near(V,K_big,W)}
  PARTS.append(dict(tag=tag,V=V,F=F,N=N,W=W,slot=slot,sh=np.ones((n,3)) if shade is None else np.asarray(shade,float),D=D,r=rough,lod=lod))
def rig(n,b): W=np.zeros((n,len(p.B))); W[:,p.B.index(b)]=1; return W
hd=PB[p.M[:13380,2]>.8]
# ---- pele ----
sh=np.ones((13380,3)); warm=np.array([1.06,.74,.70])
def tint(c,r,k,to=warm):
  global sh; d=np.linalg.norm((PB-c)/np.array(r),axis=1); w=((1-sm(.15,1,d))*k)[:,None]; sh=sh*(1-w)+np.array(to)*w
nz=hd[(abs(hd[:,0])<.004)&(hd[:,1]<eyec[1]-.01)&(hd[:,1]>eyec[1]-.075)]; tip=nz[np.argmax(nz[:,2])]
W0=weights(); Lp=np.zeros(13380)
for k in W0:
  if k.startswith('oris'):
    for i,w in W0[k]:
      if i<13380: Lp[i]+=w
ly=PB[Lp>.7]; lc=ly.mean(0); lw=ly[:,0].max()
for s_ in(-1,1): tint([s_*.050,eyec[1]-.05,tip[2]-.055],[.032,.028,.05],.55); tint([s_*(abs(hd[:,0]).max()-.004),eyec[1]-.02,hd[:,2].mean()],[.02,.045,.05],.5)
tint(tip,[.02,.017,.03],.55)
wL=(1-sm(.55,1.05,np.hypot(PB[:,0]/(lw*1.02),(PB[:,1]-lc[1])/(.0125 if f else .0105))))*(PB[:,2]>ly[:,2].min()-.012); lipc=np.array([.90,.50,.50]) if f else np.array([.92,.66,.62]); sh=sh*(1-wL[:,None]*.8)+lipc*wL[:,None]*.8
# interior da boca escuro
bv=BVHTree.FromPolygons([tuple(q) for q in PB],BF); ins=np.zeros(13380,bool)
for i in np.nonzero((np.abs(PB[:,0])<lw*1.3)&(abs(PB[:,1]-lc[1])<.05)&(PB[:,2]>lc[2]-.08)&(PB[:,2]<lc[2]-.002))[0]:
  h=bv.ray_cast(Vector(PB[i]+np.array([0,0,.4])),Vector((0,0,-1))); ins[i]=h[0] is not None and h[0].z>PB[i,2]+.006
sh[ins]=[.30,.12,.12]
nky=p.J('neck01____head')[1]; kh=lambda q:(PB[q][:,1].mean()>nky-.075 and p.M[q][:,7:].sum()<.4*len(q)); fa=lambda q:p.M[q][:,[8,10,11,12]].sum()>.55*len(q); hand=lambda q:p.M[q][:,11:].sum()>.12*len(q)
el=[p.nj[i][1] for i in(0,1)]; upper=lambda q:any(np.linalg.norm(PB[q].mean(0)-e)<.12 for e in el)
Hf=[q for q in BF if kh(q)]; Hn=[q for q in BF if hand(q) and not kh(q)]; Hs=[q for q in BF if (fa(q) or upper(q)) and not hand(q) and not kh(q)]
for t,Fq,l in(('head',Hf,.22),('hands',Hn,.25),('arms',Hs,.35)):
  u=np.array(sorted({i for q in Fq for i in q})); m={v:i for i,v in enumerate(u)}; part(t,P[u],[[m[i] for i in q] for q in Fq],'skin',p.M[u],sh[u],u,t=='head',.55,l,1)
for g,sl,k in(('helper-upper-teeth','white',1),('helper-lower-teeth','white',1)):
  Fq=[q for q,gg in zip(p.F,p.G) if gg==g]; u=np.array(sorted({i for q in Fq for i in q})); m={v:i for i,v in enumerate(u)}; part('head',P[u],[[m[i] for i in q] for q in Fq],sl,rig(len(u),'head'),np.full((len(u),3),.8),u,True,.3,.3)
for g in(('helper-r-eyelashes-2','helper-l-eyelashes-2')):
  Fq=[q for q,gg in zip(p.F,p.G) if gg==g]; u=np.array(sorted({i for q in Fq for i in q})); m={v:i for i,v in enumerate(u)}; Fq=[[m[i] for i in q] for q in Fq]; X=P[u]; n=len(u); c=p.eyes[0 if 'r-' in g else 1][0]; 
  if not f: # homem: só uma linha fina de pestana
    rd=np.hypot(X[:,0]-c[0],X[:,1]-c[1]); lim=np.percentile(rd,45); X=c+(X-c)*np.where(rd>lim,lim/np.maximum(rd,1e-6),1)[:,None]*[1,1,1]
  N=normals(X,Fq)*.0009; part('head',np.concatenate([X+N,X-N]),Fq+[[i+n for i in q][::-1] for q in Fq],'dark',rig(2*n,'head'),np.full((2*n,3),.8),np.concatenate([u,u]),True,.6,.4,1)
for i in(0,1):
  c,r=p.eyes[i]; na,nr=36,30; V=[];F=[];sh_=[];ir=[]
  A=np.concatenate([np.linspace(0,16,4),[17,20,24,28,31,34,34.6,38,39],np.linspace(48,150,12)]); 
  for a in A:
    for k in range(na): t=2*np.pi*k/na; q=math.radians(a); b=1+(.045*math.cos(min(1,a/36)*math.pi/2)); V.append([r*math.sin(q)*math.cos(t),r*math.sin(q)*math.sin(t),r*math.cos(q)*b]); 
  for j,a in enumerate(A): col=[.012]*3 if a<=16 else [1.9]*3 if a<=24 else [1.25]*3 if a<=31 else [.35]*3 if a<=38 else [-1]*3; sh_+= [col]*na
  F=[[j*na+k,(j+1)*na+k,(j+1)*na+(k+1)%na,j*na+(k+1)%na] for j in range(len(A)-1) for k in range(na)]; V=np.array(V)+c; sh_=np.array(sh_); w=sh_[:,0]<0; sh_[w]=.96; J=next(k for k,a in enumerate(A) if a>38)
  part('head',V[:J*na+na],[q for q in F if max(q)<J*na],'eye',rig((J+1)*na,'head'),np.where(w[:J*na+na,None],.35,sh_[:J*na+na]),None,False,.05,.5); part('head',V[(J-1)*na:],[[i-(J-1)*na for i in q] for q in F if min(q)>=(J-1)*na],'white',rig(len(V)-(J-1)*na,'head'),np.concatenate([np.full((na,3),.55),np.full((len(V)-J*na,3),.97)]),None,False,.08,.5)
for i in(0,1): Vb,Fb=brow(p,P,i,*((.0125,.004,.0045,.004) if not f else (.0075,.006,.003,.003))); part('head',Vb,Fb,'hair',rig(len(Vb),'head'),np.full((len(Vb),3),.8),None,False,.7,.6)
def tube(P_,r,s=7,closed=False):
  P_=np.asarray(P_,float); n=len(P_); T=(np.roll(P_,-1,0)-np.roll(P_,1,0)) if closed else np.gradient(P_,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); V=[]
  for i in range(n):
    N=np.cross([0.03,.02,1.] if abs(T[i,2])<.8 else [0,1.,0],T[i]); N/=np.linalg.norm(N); B=np.cross(T[i],N); V+=[P_[i]+r*(N*math.cos(a)+B*math.sin(a)) for a in np.linspace(0,2*np.pi,s+1)[:-1]]
  return np.array(V),[[i*s+k,((i+1)%n)*s+k,((i+1)%n)*s+(k+1)%s,i*s+(k+1)%s] for i in range(n if closed else n-1) for k in range(s)]
# ---- roupa ----
wa=p.J('spine05____head')[1]; arm=lambda M:M[7:].sum(); short=lambda c,M:M[8]+M[10]+M[11:].sum()<.12
FR=6 if 'fast' in sys.argv else 38
pinn=lambda V:np.clip((V[:,1]-(nky-.03))/.03,0,1)*.9
def top(name,sl,nk=.006,infl=(.016,.012),grow=.10,hem=.09,stiff=8):
  return garment(p,name,lambda c,M:(c[1]>wa-(hem if not f else hem-.03) or arm(M)>.3) and (M[11:].sum()<.55 if sl else (M[8]+M[10]+M[11:].sum()<.30)) and c[1]<nky+nk,lambda V:infl[0]+infl[1]*(1-sm(wa+.05,wa+.33,V[:,1]))*(abs(V[:,0])<.2),grow,pinn,frames=FR,stiff=stiff)
def trims(tag,G,slot,sel,shade=1,**k):
  V,F,W=G; N=normals(V,F)
  for l in border(F):
    if len(l)<12: continue
    c=V[l].mean(0); q=sel(c)
    if q: B,FB=band(V,l,N,q,**k); _,ii=cKDTree(V[l]).query(B); part(tag,B,FB,slot,W[np.array(l)[ii]],np.full((len(B),3),shade),lod=.35)
neckl=lambda G:[l for l in border(G[1]) if G[0][l][:,1].mean()>wa+.25 and len(l)>12 and abs(G[0][l][:,0].mean())<.05][0]
hemy=lambda G:min(G[0][l][:,1].mean() for l in border(G[1]) if abs(G[0][l][:,0].mean())<.1)
def btn(bv,x,y,r=.0062):
  h=bv.ray_cast(Vector((x,y,.6)),Vector((0,0,-1)))[0]; a=np.linspace(0,2*np.pi,13)[:-1]; R=[np.stack([r*k*np.cos(a),r*k*np.sin(a),np.full(12,z)],1) for k,z in((1,-.003),(1,.0025),(.75,.004),(.2,.0028))]; V=np.concatenate(R)+np.array(h)+[0,0,.004]; F=[[j*12+k,j*12+(k+1)%12,(j+1)*12+(k+1)%12,(j+1)*12+k] for j in range(3) for k in range(12)]+[[36+k for k in range(12)]]; return V,F
bvh=lambda G:BVHTree.FromPolygons([tuple(q) for q in G[0]],G[1]); hems={}
sls=lambda c:abs(c[0])>.1
# T-shirt
G=top('tee',0); part('o3',G[0],G[1],'shirt',G[2],out=1,rough=.85); trims('o3',G,'shirt',lambda c:.018 if sls(c) else (.016 if c[1]<wa+.2 else .024),.9,out=.001,thick=.0045); hems[3]=hemy(G)
# Polo
G=top('polo',0,.010); part('o0',G[0],G[1],'shirt',G[2],out=1,rough=.85); trims('o0',G,'shirt',lambda c:.026 if sls(c) else (.014 if c[1]<wa+.2 else 0),.86,out=.001,thick=.005); l=neckl(G); Vc,Fc=collar(G[0],l,.018,.036,.020,.2); part('o0',Vc,Fc,'shirt',None,np.full((len(Vc),3),.86),rough=.85); part('o0',Vc-normals(Vc,Fc)*.0015,[q[::-1] for q in Fc],'shirt',None,np.full((len(Vc),3),.7),rough=.85); B=bvh(G); yt=G[0][l][:,1].min()-.004; Vs,Fs=strip(B,0,yt-.13,yt,.016,n=12); part('o0',Vs,Fs,'shirt',None,np.full((len(Vs),3),.86)); [part('o0',*btn(B,0,y),'white') for y in(yt-.035,yt-.08)]; hems[0]=hemy(G)
# Camisa
G=top('shirt',1,.012); part('o4',G[0],G[1],'shirt',G[2],out=1); trims('o4',G,'shirt',lambda c:.05 if sls(c) else (.018 if c[1]<wa+.2 else 0),.9,out=.001,thick=.006); l=neckl(G); Vc,Fc=collar(G[0],l); part('o4',Vc,Fc,'shirt',None,np.full((len(Vc),3),.92)); part('o4',Vc-normals(Vc,Fc)*.0015,[q[::-1] for q in Fc],'shirt',None,np.full((len(Vc),3),.75)); B=bvh(G); yt=G[0][l][:,1].min()-.004; hems[4]=hemy(G); Vs,Fs=strip(B,0,hems[4]+.004,yt,.017); part('o4',Vs,Fs,'shirt',None,np.full((len(Vs),3),.92)); [part('o4',*btn(B,0,y),'white') for y in np.linspace(hems[4]+.07,yt-.03,6)]
if not f or 1: # bolso
  x0,y0=-.085 if 0 else .078,nky-.19; h=B.ray_cast(Vector((x0,y0,.6)),Vector((0,0,-1)))
# Hoodie
G=top('hood',1,-.004,(.024,.014),.12,.10,14); part('o2',G[0],G[1],'shirt',G[2],out=1,rough=.95); trims('o2',G,'shirt',lambda c:.055 if sls(c) else (.055 if c[1]<wa+.2 else 0),.82,out=-.001,thick=.008); hems[2]=hemy(G)-.02; l=neckl(G); L=G[0][l]; c=L.mean(0); a=np.arctan2(L[:,0]-c[0],L[:,2]-c[2]); A=np.linspace(-math.pi,math.pi,49)[:-1]; o=np.argsort(a); per=lambda y:np.interp(A,np.concatenate([a[o]-2*np.pi,a[o],a[o]+2*np.pi]),np.tile(y[o],3)); R0=np.stack([per(L[:,k]) for k in range(3)],1); O=np.stack([np.sin(A),0*A,np.cos(A)],1); bk=(1-np.cos(A))/2; R=[]
for t in np.linspace(0,1,14): # capuz caído nas costas
  th=t*2*math.pi*.86; rr=.017+.030*bk; R.append(R0+O*(np.sin(th)*rr*(1+.9*bk)+.004)[:,None]+np.array([0,1,0])*((1-np.cos(th))*rr*.95-.012-bk*.020*math.sin(th/2))[:,None])
V=np.concatenate(R); F=[[j*48+k,j*48+(k+1)%48,(j+1)*48+(k+1)%48,(j+1)*48+k] for j in range(13) for k in range(48)]; part('o2',V,F,'shirt',None,np.full((len(V),3),.92),rough=.95); part('o2',V+normals(V,F)*-.003,[q[::-1] for q in F],'shirt',None,np.full((len(V),3),.65),rough=.95)
B=bvh(G); bck=B.ray_cast(Vector((0,nky-.10,-.8)),Vector((0,0,1)))[0]; a=np.linspace(0,1,9); Vh=[];Fh=[]
for i in range(9):
  for k in range(16): u=i/8;q=2*math.pi*k/16; w=.105*math.sin(math.pi*(.12+.80*(1-u)))**.8; Vh.append([math.cos(q)*w,nky+.015-u*.17,bck.z+.012-(.034*math.sin(math.pi*(.1+.85*u)))*(1.0+.8*max(0,-math.sin(q)))*(1 if math.sin(q)<0 else .3)*abs(math.sin(q))**.5])
Fh=[[i*16+k,i*16+(k+1)%16,(i+1)*16+(k+1)%16,(i+1)*16+k] for i in range(8) for k in range(16)]+[list(range(128,144))]; part('o2',Vh,Fh,'shirt',None,np.full((len(Vh),3),.94),rough=.95)
hh=hems[2]+.02; Vk=[];nx,ny=17,9
for j in range(ny):
  for i in range(nx):
    v=j/(ny-1);u=i/(nx-1)*2-1; w=.125-.045*sm(.35,1,v); y=hh+.045+v*.155; h=B.ray_cast(Vector((u*w,y,.6)),Vector((0,0,-1)))[0]; e=min(1,min((1-abs(u))/.10,(1-v)/.12,v/.12+.0)); Vk.append([u*w,y,h.z+.001+.009*max(0,e)**.5])
part('o2',Vk,[[j*nx+i,j*nx+i+1,(j+1)*nx+i+1,(j+1)*nx+i] for j in range(ny-1) for i in range(nx-1)],'shirt',None,np.full((nx*ny,3),.88),rough=.95,out=1)
for s in(-1,1):
  y0=G[0][l][:,1].min(); pts=[]
  for t in np.linspace(0,1,9): h=B.ray_cast(Vector((s*(.030+.006*t),y0-.006-t*.13,.6)),Vector((0,0,-1)))[0]; pts.append([s*(.030+.006*t),y0-.006-t*.13,h.z+.006])
  Vl,Fl=lock(pts,.0036,1,6,np.tile([0,0,1.],(9,1))); part('o2',Vl,Fl,'white',None,None,None,True,.8)
# Fato
G=top('suit',1,.0,(.020,.010),.045,.13,40); Vy=nky-.0; vb=wa+.10; inV=lambda c:c[2]>0 and c[1]>vb and abs(c[0])<(c[1]-vb)*.215
Fj=[q for q in G[1] if not inV(G[0][q].mean(0))]; X=G[0].copy(); 
for l in border(Fj): # borda limpa
  for i in l:
    if X[i,2]>0 and X[i,1]>vb-.01 and abs(X[i,0])<(X[i,1]-vb)*.215+.028: X[i,0]=np.sign(X[i,0] or 1)*max(.0,(X[i,1]-vb)*.215)
part('o1',X,Fj,'suit',G[2],out=1,rough=.8); part('o1',X-normals(X,Fj)*.004,[q[::-1] for q in Fj],'suit',G[2],np.full((len(X),3),.6),out=1,rough=.8,lod=.15); trims('o1',(X,Fj,G[2]),'suit',lambda c:.012 if sls(c) else 0,.8,out=.0,thick=.004); hems[1]=hemy((X,Fj,0)); B=BVHTree.FromPolygons([tuple(q) for q in G[0]],G[1])
l=max(border(Fj),key=lambda l:(X[l][:,1].max(),len(l))); L=X[l].copy()
for _ in range(5): L=(np.roll(L,1,0)+2*L+np.roll(L,-1,0))/4
TUBE_L=(L,G[2][l])
Fc=[q for q in BF if p.M[q][:,7:].sum()<.3*len(q) and wa+.03<PB[q][:,1].mean()<nky+.004 and PB[q][:,2].mean()>-.09]; u=np.array(sorted({i for q in Fc for i in q})); m={v:i for i,v in enumerate(u)}; Fc=[[m[i] for i in q] for q in Fc]; Xc=smooth_attr(Fc,len(u),P[u],10); part('o1',Xc+normals(Xc,Fc)*.008,Fc,'white',p.M[u],np.full((len(u),3),.96),u,False,out=1)
Fn=[q for q in BF if nky-.05<PB[q][:,1].mean()<nky+.012 and p.M[q][:,7:].sum()<.3*len(q)]; u,=[np.array(sorted({i for q in Fn for i in q}))]; m={v:i for i,v in enumerate(u)}; Fn=[[m[i] for i in q] for q in Fn]; Xn=smooth_attr(Fn,len(u),P[u],4); Xn=Xn+normals(Xn,Fn)*.007; l=max(border(Fn),key=lambda l:Xn[l][:,1].mean()+len(l)*1e-4); Vc,Fq=collar(Xn,l,.020,.036,.010,.16); part('o1',Vc,Fq,'white',None,np.full((len(Vc),3),.98)); part('o1',Vc-normals(Vc,Fq)*.0015,[q[::-1] for q in Fq],'white',None,np.full((len(Vc),3),.8))
ch=BVHTree.FromPolygons([tuple(q) for q in Xc+normals(Xc,Fc)*.008],Fc); ty=nky-.012; T=[];Ft=[]
prof=[(0,.017,.012),(.012,.019,.014),(.034,.011,.010),(.04,.012,.006),(.10,.017,.006),(.20,.024,.006),(.28,.029,.006),(.31,.0,.005)]
for d,w,z in prof:
  h=ch.ray_cast(Vector((0,ty-d,.6)),Vector((0,0,-1)))[0]; zz=(h.z if h else .1)+.010; T+= [[-w,ty-d,zz],[-w*.6,ty-d,zz+z],[w*.6,ty-d,zz+z],[w,ty-d,zz]]
if not f: part('o1',T,[[i*4+k,i*4+k+1,i*4+k+5,i*4+k+4][::-1] for i in range(7) for k in range(3)],'tie',None,rough=.6,out=1)
for s in(-1,1): # lapelas
  V=[]
  for t in np.linspace(0,1,15):
    y=vb+t*(nky-.028-vb); xe=(y-vb)*.215; w=.006+.052*math.sin(min(1,t*1.18)*math.pi/2) if t<.80 else .058-.030*(t-.80)/.2; w=w*(.45 if .80<t<.86 else 1)
    for k,(u_,z) in enumerate(((0,.004),(.12,.009),(.55,.010),(1,.005),(1,-.001))): x=xe+w*u_; h=B.ray_cast(Vector((s*x,y,.6)),Vector((0,0,-1)))[0]; V.append([s*x,y+.012*u_,(h.z if h else .1)+z])
  part('o1',V,[[i*5+k,i*5+k+1,i*5+k+6,i*5+k+5] for i in range(14) for k in range(4)],'suit',None,np.full((len(V),3),.82),out=1 if s>0 else -1,rough=.6)
for y in(vb-.012,vb-.10): part('o1',*btn(B,.012,y,.009),'dark')
for s in(-1,1):
  V=[[s*(.075+.055*u_),wa-.0+dy+u_*.006,B.ray_cast(Vector((s*(.075+.055*u_),wa+dy,.6)),Vector((0,0,-1)))[0].z+z] for u_ in np.linspace(-1,1,7) for dy,z in((-.022,.001),(-.020,.006),(.016,.006),(.018,.001))]; part('o1',V,[[i*4+k,i*4+k+1,i*4+k+5,i*4+k+4] for i in range(6) for k in range(3)],'suit',None,np.full((28,3),.8),out=-s)
for i in(0,1): # punhos brancos
  Fw=[q for q in BF if p.M[q][:,11+i].mean()>.25 and p.M[q][:,11+i].mean()<.80]; u=np.array(sorted({a for q in Fw for a in q})); m={v:k for k,v in enumerate(u)}; Fw=[[m[a] for a in q] for q in Fw]; part('o1',P[u]+normals(P[u],Fw)*.006,Fw,'white',p.M[u],None,u,False,out=1)
V,F=tube(TUBE_L[0]+np.array([0,.001,.002]),.0085,8,True); part('o1',V,F,'suit',np.repeat(TUBE_L[1],8,0),np.full((len(V),3),.8),rough=.8,lod=.5)
# Calças
pt=garment(p,'pants',lambda c,M:c[1]<wa+.035 and arm(M)<.2 and c[1]>.09,lambda V:(.006 if f else .010)+.014*(1-sm(.1,.8,V[:,1])),.05 if f else .085,lambda V:np.clip((V[:,1]-wa)/.03,0,1),frames=FR)
for o,h in hems.items(): Fp=[q for q in pt[1] if pt[0][q][:,1].mean()<h+.016]; u=np.array(sorted({i for q in Fp for i in q})); m={v:i for i,v in enumerate(u)}; hems[o]=(pt[0][u],[[m[i] for i in q] for q in Fp],pt[2][u])
hi=max(hems,key=lambda o:hems[o][0][:,1].max()); part('pants',*hems[hi][:2],'pants',hems[hi][2],out=1,rough=.88); PARTS[-1]['cut']={int(o):float(v[0][:,1].max()) for o,v in hems.items()}
trims('pants',pt,'pants',lambda c:.022 if c[1]<.4 else 0,.85,out=.001,thick=.005)
# Fato de banho: calções para ele, fato inteiro para ela; a pele que fica tapada não existe no modelo
leg=lambda M:M[3:7].sum(); cy=min(p.lj[0][0][1],p.lj[1][0][1])-.075; shx=abs(p.nj[0][0][0])
if f:
  ct=nky-.165; keep=lambda c,M:c[1]>cy-.045 and ((arm(M)<.25 and c[1]<ct) or (arm(M)<.7 and c[1]>=ct-.02 and shx*.34<abs(c[0])<shx*.74 and c[1]<nky+.05))
  sw=garment(p,'banho',keep,lambda V:np.full(len(V),.004),-.02,lambda V:np.clip((V[:,1]-(ct-.03))/.03,0,1)*.9,frames=FR,stiff=12)
else: sw=garment(p,'banho',lambda c,M:cy-.17<c[1]<wa+.055 and arm(M)<.2,lambda V:.008+.016*(1-sm(cy-.17,cy+.05,V[:,1])),.03,lambda V:np.clip((V[:,1]-(wa-.06))/.04,0,1),frames=FR)
part('o5',sw[0],sw[1],'shirt',sw[2],out=1,rough=.6); trims('o5',sw,'shirt',lambda c:.012 if f else (.018 if c[1]<cy else .026),.8,out=.001,thick=.003)
used=set(map(tuple,Hf+Hn+Hs)); bs=BVHTree.FromPolygons([tuple(q) for q in sw[0]],sw[1]); NB=normals(P[:13380],BF); hid=np.zeros(13380,bool)
for i in range(13380):
  if PB[i][1]<nky+.03: h=bs.ray_cast(Vector(PB[i]-NB[i]*.004),Vector(NB[i]),.07); hid[i]=h[0] is not None
Fb=[q for q in BF if tuple(q) not in used and not all(hid[i] for i in q)]; adj={}
u=np.array(sorted({i for q in Fb for i in q})); m={v:i for i,v in enumerate(u)}; Fb=[[m[i] for i in q] for q in Fb]; Xb=P[u]; Xs=smooth_attr(Fb,len(u),Xb,8); w=(sm(wa+.02,wa+.08,Xb[:,1])*(1-sm(nky-.09,nky-.05,Xb[:,1]))*(p.M[u][:,7:].sum(1)<.1))[:,None]; bd=cKDTree(Xb[sorted({i for l in border(Fb) for i in l})]).query(Xb)[0]; w=w*sm(.004,.05,bd)[:,None]; Xb=Xb*(1-w)+Xs*w
part('o5',Xb,Fb,'skin',p.M[u],sh[u],u,False,.55,.4,1); print('banho',len(Fb),hid.sum())
for i in(0,1):
  a,b,ls=shoe(p,i,P,0); part('shoes',*a,'sole',rig(len(a[0]),f'll{i}'),keys=False,rough=.7); part('shoes',*b,'shoe',rig(len(b[0]),f'll{i}'),keys=False,rough=.55)
  for q in ls: part('shoes',*q,'white',rig(len(q[0]),f'll{i}'),np.full((len(q[0]),3),.95),keys=False,lod=.0)
# ---- cabelos ----
hb,cb=p.B.index('head'),p.B.index('chest'); nk=p.J('neck03____head')[1]
def hair(tag,fn,stiff=False):
  random.seed(5); H=Hair(p,P); fn(H); V,F,T=H.out(); W=np.zeros((len(V),len(p.B))); k=np.zeros(len(V)) if stiff else sm(nk+.02,nk-.12,V[:,1])*.75; W[:,hb]=1-k; W[:,cb]=k; part(tag,V,F,'hair',W,np.clip(np.repeat(T[:,None],3,1),.5,1.4),None,False,.45,.3,1); print(tag,len(F))
gr=lambda az,el:.0011*math.sin(math.sin(az)*math.cos(el)*230+3*math.sin(math.cos(az)*9))
def sides(H,L=1.):
  for sd in(-1,1):
    for i in range(15): a0=sd*math.radians(62+i*7.5+random.uniform(-2,2)); lo=H.line(a0); e1=lo+math.radians(6+random.uniform(0,5)); e0=e1+math.radians(38+random.uniform(-5,5)); A=[dirv(a0+sd*.22*t,e0+(e1-e0)*t) for t in np.linspace(0,1,8)]; H.strand(A,[.004+(.0056*math.sin(t*math.pi)+.002)*L for t in np.linspace(0,1,8)],.0125*random.uniform(.8,1.1),.35)
def curto(H): # curto e despenteado, com a franja para a frente
  H.cap(lambda az,el:.008+.014*sm(.3,1.1,el),0,gr); sides(H)
  for e in range(5):
    n=[1,7,11,14,14][e]
    for i in range(n):
      el0=math.radians(86-e*14); az=2*math.pi*i/n+random.uniform(-.2,.2)+e*.3; a=dirv(az,el0); fw=np.array([a[0]*1.15+random.uniform(-.12,.12),.30,1.0]) if math.cos(az)>-.2 else np.array([a[0]*1.25,.25,-1.0]); b=a*.45+fw/np.linalg.norm(fw)*.62; b/=np.linalg.norm(b); lim=math.sin(H.line(math.atan2(b[0],b[2]))-.06); b[1]=max(b[1],lim); ds=[a*(1-t)+b*t for t in np.linspace(0,1,9)]; hh=random.uniform(.020,.032); H.strand(ds,[.005+hh*math.sin(min(1,t*1.5)*math.pi*.62)*(1-.35*t) for t in np.linspace(0,1,9)],.0165*random.uniform(.85,1.15),.5)
def preso(H,bun):
  H.cap(lambda az,el:.007+.006*sm(.2,1.0,el),1,lambda az,el:.0014*math.sin(az*40+el*6)); bk=np.array([0,.42,-1.]) if bun==2 else np.array([0,.80,-.75]); bk/=np.linalg.norm(bk)
  for i in range(46):
    az=-math.pi+2*math.pi*(i+.5)/46; lo=H.line(az,1)+.03; a=dirv(az,lo); q=[a*(1-t)+bk*t for t in np.linspace(0,1,9)]; H.strand(q,[.0015+.010*math.sin(min(1,t*2)*math.pi/2)+.004*t for t in np.linspace(0,1,9)],.0145*random.uniform(.85,1.1),.35)
  o,n=H.surf(bk); o=o+n*.016
  if bun==1:
    c=o+n*.030
    for i in range(16):
      a0=i*2.39996; ax=np.array([math.cos(a0),math.sin(a0)*.6,math.sin(a0*1.7)]); ax/=np.linalg.norm(ax); u=np.cross(ax,[.3,1,.2]); u/=np.linalg.norm(u); w=np.cross(ax,u); T=np.linspace(0,4.4,13); pts=[c+(u*math.cos(t)+w*math.sin(t))*(.034+.004*math.sin(t*2)) for t in T]; V,F=lock(pts,.0155,.6,7,np.array([u*math.cos(t)+w*math.sin(t) for t in T])); H.add(V,F)
  else:
    r=[]; 
    for i in range(17):
      a0=i*2.39996; rr=.021*math.sqrt(i/17); off=np.array([math.cos(a0)*rr,math.sin(a0)*rr,0]); L=.27*random.uniform(.85,1.05); T=np.linspace(0,1,13); pts=[o+off*(1+1.1*math.sin(t*2.6)*(1-t*.5))+np.array([.010*math.sin(t*5+i),-L*t**1.25+.016*math.sin(min(1,t*4)*math.pi),-.058*math.sin(min(1,t*2.2)*math.pi/2)+.030*t*t]) for t in T]; V,F=lock(pts,.0150,.75,7,np.tile([0,.2,-1.],(13,1))); H.add(V,F)
def caracois(H):
  H.cap(lambda az,el:.012+.012*sm(.2,1,el),f,None); n=230 if f else 170
  for i in range(n):
    y=1-(i+.5)/n*1.55; a=i*2.39996; r=math.sqrt(max(0,1-y*y)); az=math.atan2(math.sin(a)*r,math.cos(a)*r); el=math.asin(max(-1,min(1,y))); 
    if el<H.line(az,f)+.05: continue
    q,d=H.surf(dirv(az,el)); u=np.cross(d,[0,1,.01]); u/=np.linalg.norm(u)+1e-9; w=np.cross(d,u); R=random.uniform(.010,.0145); ph=random.uniform(0,6); hh=(.040 if f else .026)*(1+.3*max(0,y)); T=np.linspace(0,1,12); g=np.array([0,-.030 if f else -.012,0]); pts=[q+d*(.002+hh*t)+(u*math.cos(ph+t*8)+w*math.sin(ph+t*8))*R*(.6+.5*math.sin(t*math.pi))+g*t*t for t in T]; V,F=lock(pts,.0088,.8,6,np.array([u*math.cos(ph+t*8)+w*math.sin(ph+t*8) for t in T])); H.add(V,F)
hair('h0',curto,True); hair('h1',lambda H:H.swept(),True); hair('h2',lambda H:H.wavy(0)); hair('h3',lambda H:preso(H,1),True); hair('h4',caracois,True); hair('h5',lambda H:H.cap(lambda az,el:.0035,f,None,120,22),True); hair('h6',lambda H:preso(H,2))
# ---- barbas ----
bt=lambda X:sm(eyec[1]-.035,eyec[1]-.052,X[:,1]-.030*sm(.030,.070,abs(X[:,0])))
from scipy import sparse
def refine(F,n,k=2): # divide cada face em quatro, k vezes, e devolve a matriz que interpola os vértices
  A=sparse.identity(n,format='csr')
  for _ in range(k):
    m=A.shape[0]; ed={}; rows=[]; G=[]
    def e(a,b):
      q_=(min(a,b),max(a,b))
      if q_ not in ed: ed[q_]=m+len(rows); rows.append((q_,.5))
      return ed[q_]
    for fc in F:
      ms=[e(fc[i],fc[(i+1)%len(fc)]) for i in range(len(fc))]
      c=m+len(rows); rows.append((tuple(fc),1/len(fc))); G+=[[fc[i],ms[i],c,ms[i-1]] for i in range(len(fc))]
    r,c_,v=[],[],[]
    for i,(vs,w) in enumerate(rows): r+=[i]*len(vs); c_+=list(vs); v+=[w]*len(vs)
    A=sparse.vstack([sparse.identity(m,format='csr'),sparse.csr_matrix((v,(r,c_)),shape=(len(rows),m))])@A; F=G
  return A.tocsr(),F
def beard(tag,th,mst):
  cand=[q for q in Hf if PB[q][:,1].max()<eyec[1]+.03 and PB[q][:,2].max()>-.01 and p.M[q][:,2].mean()>.5 and not ins[q].any()]; u=np.array(sorted({i for q in cand for i in q})); mm={v:i for i,v in enumerate(u)}; A,Fr=refine([[mm[i] for i in q] for q in cand],len(u)); X=A@PB[u]
  hs=eyec[1]-lc[1]; cx,y=abs(X[:,0]),(X[:,1]-lc[1])/hs; cxn=cx/lw  # y em alturas olhos-boca, x em larguras de boca
  edge=np.interp(cxn,[0,.9,1.25,1.7,2.3,3.2],[-.20,-.16,.02,.30,.52,.80]); jaw=sm(edge+.03,edge-.05,y)*sm(-.02,.02,X[:,2]-hd[:,2].mean()+.004+.03*np.clip(y,0,1))*sm(0,.02,X[:,1]-nky-.055+np.clip((X[:,2]-.035)*1.3,0,.085))
  my=.30-.17*(cxn/1.25)**2; ml=sm(.115,.065,abs(y-my)/(1.08-.35*np.clip(cxn/1.25,0,1)))*sm(1.38,1.22,cxn)*(X[:,2]>lc[2]-.03)
  lips=1-sm(.92,1.12,np.hypot(cxn/1.08,y/.17)); m=np.maximum(jaw if mst!=2 else 0*jaw,ml if mst else 0*ml)*(1-lips)
  if mst==1: m=np.maximum(m,sm(.16,.08,abs(cxn-1.28))*sm(.32,.2,abs(y-.02))*(X[:,2]>lc[2]-.05)*(1-lips))
  Fq=[q for q in Fr if m[q].max()>.35]; k=np.array(sorted({i for q in Fq for i in q})); mm={v:i for i,v in enumerate(k)}; Fq=[[mm[i] for i in q] for q in Fq]; N=(A@normals(PB,BF)[u])[k]; g=np.array([.86+.22*math.sin(x[0]*900+x[1]*300)*math.sin(x[1]*500+x[2]*700) for x in X[k]]); V=X[k]+N*((m[k]*th-.0010)*(1+.25*(g-.86)*4))[:,None]; W=(A@p.M[u])[k]; W/=W.sum(1,keepdims=True)
  part(tag,V,Fq,'hair',W,np.repeat(np.clip(g,.6,1.15)[:,None],3,1),(u,A[k]),True,.8,.12,1)
if not f: beard('b1',.0032,1); beard('b2',.0068,2); beard('b3',.0135,1)
# ---- óculos ----
ez=max(c[2]+r for c,r in p.eyes)+.012; ear=abs(hd[:,0]).max()-.010
_BV=[BVHTree.FromPolygons([tuple(q) for q in PB+(D[:13380] if D is not None else 0)],BF) for D in [None,K_big,K_smile,*FV.values()]]
def fz(x,y): z=[h[0].z for h in (b.ray_cast(Vector((x,y,.6)),Vector((0,0,-1))) for b in _BV) if h[0] is not None]; return max(z) if z else -1
def fx(s,y,z): x=[abs(h[0].x) for h in (b.ray_cast(Vector((s*.6,y,z)),Vector((-s,0,0))) for b in _BV) if h[0] is not None]; return max(x) if x else 0
for g in(1,2,3):
  for i in(0,1):
    c,r=p.eyes[i]; sg=np.sign(c[0]); a=np.linspace(0,2*np.pi,41)[:-1]; ex=2 if g==1 else 5; ca,sa=np.cos(a),np.sin(a); rx,ry=(min(r*1.36,abs(c[0])-.0045),min(r*1.36,abs(c[0])-.0045)) if g==1 else (min(r*1.45,abs(c[0])-.006),r*1.18); L=np.stack([c[0]+sg*.002+rx*np.sign(ca)*abs(ca)**(2/ex),c[1]-.002+ry*np.sign(sa)*abs(sa)**(2/ex),ez-.010*np.maximum(0,ca*sg)**2-0*ca],1); need=[fz(x,y)-z for x,y,z in L]; out=max(0,max(need)+.0045); L[:,2]+=out; ez2=ez+out; V,F=tube(L,.0020 if g==1 else .0032,8,True); part(f'g{g}',V,F,'frame',rig(len(V),'head'),None,None,False,.3,.5)
    lens=np.concatenate([L,[L.mean(0)+[0,0,.002]]]); part(f'g{g}',lens,[[k,(k+1)%40,40] for k in range(40)],'lens' if g<3 else 'dark',rig(41,'head'),np.full((41,3),.4 if g==3 else 1),None,False,.05,1,1)
    e=L[np.argmax(L[:,0]*sg)]; pts=[e+[sg*.001,.004,-.001]]
    for dz,dy in((-.010,.005),(-.030,.007),(-.055,.008),(-.080,.008),(-.105,.004)):
      y=e[1]+dy; z=e[2]+dz; pts.append([sg*max(fx(sg,y,z)+.0035,abs(pts[-1][0])-.004),y,z])
    pts.append([pts[-1][0]*.985,e[1]-.022,e[2]-.122]); V,F=tube(pts,.0021,7); part(f'g{g}',V,F,'frame',rig(len(V),'head'),None,None,False,.3,.5)
  x=p.eyes[1][0][0]-p.eyes[1][1]*(1.42 if g==1 else 1.52); zb=max(ez2,fz(0,eyec[1]+.010)+.003,fz(x*.6,eyec[1]+.008)+.003); V,F=tube([[-x,eyec[1]+.004,ez2],[-x*.4,eyec[1]+.010,zb+.002],[x*.4,eyec[1]+.010,zb+.002],[x,eyec[1]+.004,ez2]],.0022,7); part(f'g{g}',V,F,'frame',rig(len(V),'head'),None,None,False,.3,.5)
# ---- chapéus ----
H=Hair(p,P); HB=eyec[1]+.052
def dome(tag,slot,th,yb,top=0,rib=None,shd=1,rough=.8,na=72,ne=22,out=.0):
  V=[];sh_=[]
  for j in range(ne+1):
    for i in range(na):
      az=2*math.pi*i/na; lo=math.asin(max(-.9,min(.9,(yb(az)-H.c[1])/.125))); u=j/ne; el=lo+(math.pi/2-lo)*u; q,d=H.surf(dirv(az,el)); t=th+top*math.sin(u*math.pi/2)**2; k=(rib(az,u) if rib else 0); v=q+d*(t+k); v[1]=max(v[1],yb(az)) if j==0 else v[1]; V.append(v); sh_.append(shd*(1+k*30))
  F=[[j*na+i,j*na+(i+1)%na,(j+1)*na+(i+1)%na,(j+1)*na+i] for j in range(ne) for i in range(na)]; V=np.array(V); 
  for _ in range(2): V[na:-na]=V[na:-na]*.5+.25*(V[2*na:]+V[:-2*na])
  part(tag,V,F,slot,rig(len(V),'head'),np.repeat(np.array(sh_)[:,None],3,1),None,False,rough,.35,1); return V[:na]
yb=lambda az:HB-.018*(1-math.cos(az))/2
# boné
R=dome('t1','cap',.013,yb,.010,lambda az,u:-.0016*math.exp(-(((az*6/(2*math.pi))%1-.5)/.035)**2)); a=np.linspace(-1.12,1.12,25); V=[]
for t,z in((0,0),(.5,0),(1,0),(1.02,-.003),(1,-.0055),(.5,-.0055),(0,-.0055)):
  for q in a: i=(q/(2*math.pi)*72)%72; b=R[int(i)]*(1-i%1)+R[(int(i)+1)%72]*(i%1); L=.078*math.cos(q/1.12*math.pi/2)**.55; V.append(b+np.array([math.sin(q)*.25,0,1])*L*t+[0,.002-.020*t**1.6-.010*(q/1.12)**2*t+z,0])
part('t1',V,[[j*25+i,j*25+i+1,(j+1)*25+i+1,(j+1)*25+i] for j in range(6) for i in range(24)],'cap',rig(len(V),'head'),np.full((len(V),3),.8),None,False,.8,.5)
V,F=lock([[H.c[0]+.012*math.cos(q)*math.sin(w),0,0] for q,w in[(0,0)]]*2+[[0,0,.001]],.001,1,4,np.tile([0,1.,0],(3,1)))
# gorro
R=dome('t2','cap',.016,lambda az:HB-.004-.030*(1-math.cos(az))/2,.022,lambda az,u:.0018*math.cos(az*60)); 
V,F=tube(np.stack([R[:,0]*1.02,R[:,1]+.014,R[:,2]*1.02],1),.0165,10,True); V[:,1]=np.where(True,V[:,1],0); part('t2',V,F,'cap',rig(len(V),'head'),np.full((len(V),3),.82),None,False,.9,.4); pc=np.array([0,H.top+.052,H.c[2]-.01]); n=260; V=[];F=[]
for i in range(150):
  y=1-2*(i+.5)/150; a_=i*2.39996; r=math.sqrt(1-y*y); d=np.array([math.cos(a_)*r,y,math.sin(a_)*r]); u=np.cross(d,[.2,1,.1]); u/=np.linalg.norm(u); w=np.cross(d,u); k=len(V); V+=[pc+u*.008+d*.012,pc-u*.004+w*.007+d*.012,pc-u*.004-w*.007+d*.012,pc+d*random.uniform(.030,.036)]; F+=[[k,k+1,k+3],[k+1,k+2,k+3],[k+2,k,k+3]]
part('t2',V,F,'white',rig(len(V),'head'),None,None,False,.95,.4,1)
# capacete de obra
R=dome('t3','helmet',.026,lambda az:HB+.004-.014*(1-math.cos(az))/2,.012,lambda az,u:.005*math.exp(-((math.sin(az)*math.cos(u*1.5))/.10)**2)*sm(.1,.3,u),1,.3); a=np.linspace(0,2*np.pi,72,endpoint=False); V=[]
for t,z in((0,0),(1,0),(1.03,-.004),(1,-.007),(0,-.007)):
  for q,b in zip(a,R): L=.018+.030*max(0,math.cos(q))**1.5; V.append(b+np.array([math.sin(q),0,math.cos(q)])*L*t+[0,.003-.006*t+z,0])
part('t3',V,[[j*72+i,j*72+(i+1)%72,(j+1)*72+(i+1)%72,(j+1)*72+i] for j in range(4) for i in range(72)],'helmet',rig(len(V),'head'),np.full((len(V),3),.95),None,False,.3,.5)
# auscultadores com microfone
ey=eyec[1]-.012; t=np.linspace(-1.45,1.45,23); rr=ear+.030; arcp=[[math.sin(q)*rr*1.0,ey+math.cos(q)*(H.top+.040-ey),H.c[2]+.004] for q in t]; V,F=tube(arcp,.0072,8); part('t4',V,F,'dark',rig(len(V),'head'),np.full((len(V),3),1.2),None,False,.4,.5)
for s in(-1,1):
  c=np.array([s*(ear+.012),ey,H.c[2]+.004]); a=np.linspace(0,2*np.pi,25)[:-1]; V=[]; 
  for x,r in((-.004,.020),(-.004,.034),(.008,.038),(.022,.034),(.026,.020),(.026,.002)): V+=[c+[s*x,r*1.12*math.cos(q),r*.92*math.sin(q)] for q in a]
  part('t4',V,[[j*24+k,j*24+(k+1)%24,(j+1)*24+(k+1)%24,(j+1)*24+k] for j in range(5) for k in range(24)],'dark',rig(len(V),'head'),np.concatenate([np.full((72,3),1),np.full((72,3),2.2)]),None,False,.45,.5)
V,F=tube([[-ear-.030,ey-.02,H.c[2]+.02],[-ear-.028,lc[1]+.0,lc[2]-.055],[-.052,lc[1]-.014,lc[2]-.004],[-.026,lc[1]-.016,lc[2]+.010]],.0024,7); part('t4',V,F,'dark',rig(len(V),'head'),None,None,False,.4,.5); V,F=tube([[-.034,lc[1]-.016,lc[2]+.008],[-.020,lc[1]-.016,lc[2]+.013],[-.010,lc[1]-.016,lc[2]+.015]],.0065,9); part('t4',V,F,'dark',rig(len(V),'head'),None,None,False,.9,.5)
# ---- exportar ----
SL=['skin','hair','shirt','suit','pants','shoe','sole','white','dark','eye','frame','lens','tie','cap','helmet']; KEYS=['thin','big','smile','flat',*FV]; GPU=['blink','talk']
def decim(V,F,r):
  if r>=1 or len(F)<40: return V,F,None
  if r<=0: return None
  o=mesh('d',V,F); m=o.modifiers.new('t','TRIANGULATE'); m=o.modifiers.new('d','DECIMATE'); m.ratio=r; e=o.evaluated_get(bpy.context.evaluated_depsgraph_get()).data; a=np.empty(len(e.vertices)*3,'f'); e.vertices.foreach_get('co',a); a=a.reshape(-1,3).astype(float); F2=[list(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); X=np.stack([a[:,0],a[:,2],-a[:,1]],1); _,i=cKDTree(V).query(X); return X,F2,i
J={'sh':[p.nj[i][0].tolist() for i in(0,1)],'el':[p.nj[i][1].tolist() for i in(0,1)],'hip':[p.lj[i][0].tolist() for i in(0,1)],'knee':[p.lj[i][1].tolist() for i in(0,1)],'neck':p.J('neck03____head').tolist(),'hat':float(HB)}
HDR={'joints':J,'slots':SL,'keys':KEYS,'gpu':GPU,'parts':[]}; BIN=bytearray(); tot=[0,0]
def tri(F): return np.array([(q[0],q[i],q[i+1]) for q in F for i in range(1,len(q)-1)])
for q in PARTS:
  for lod in(0,1):
    V,F,N,W,sh_=q['V'],q['F'],q['N'],q['W'],q['sh']; ix=None
    if lod:
      r=decim(V,F,q['lod'])
      if r is None: continue
      V,F,ix=r
      if ix is not None: N,W,sh_=normals(V,F),W[ix],sh_[ix]; 
    W=W.copy(); W2=np.zeros((len(V),11)); W2[:]=W[:,:11]; W2[:,8]+=W[:,11]; W2[:,10]+=W[:,12]; I=np.argsort(-W2,1)[:,:4]; w=np.take_along_axis(W2,I,1); w/=w.sum(1,keepdims=True); w8=np.round(w*255).astype(int); w8[:,0]+=255-w8.sum(1); T=tri(F); d={'t':q['tag'],'s':SL.index(q['slot']),'l':lod,'nv':len(V),'nt':len(T),'r':q['r'],'k':[k for k in KEYS if k in q['D'] and np.abs(q['D'][k]).max()>1e-4],'g':[k for k in GPU if not lod and k in q['D'] and np.abs(q['D'][k]).max()>1e-4]}
    if 'cut' in q: d['cut']=q['cut']
    tot[lod]+=len(T); B=np.round((V+[1.1,.1,1.1])/2.2*65535).astype('<u2').tobytes()+(np.round(N*127).astype('i1')).tobytes()+I.astype('u1').tobytes()+w8.astype('u1').tobytes()+np.clip(np.round(sh_*100),0,255).astype('u1').tobytes()
    for k in d['k']+d['g']: D=q['D'][k]; D=D if ix is None else D[ix]; B+=np.clip(np.round(D*2e5),-32767,32767).astype('<i2').tobytes()
    B+=T.astype('<u2').tobytes(); BIN+=B; BIN+=b'\0'*(-len(BIN)%4); HDR['parts'].append(d)
j=json.dumps(HDR).encode(); j+=b' '*(-len(j)%4); open(f'/tmp/glb/p_{who}.bin','wb').write(struct.pack('<I',len(j))+j+bytes(BIN)); print('ficheiro',(len(j)+len(BIN))//1024,'KB','triângulos',tot,'peças',len(HDR['parts']))
