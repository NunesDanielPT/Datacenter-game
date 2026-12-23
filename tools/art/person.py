import sys; sys.path.insert(0,'/home/claude/art')
from mh import *
import bpy, bmesh, math, random
from mathutils import Vector, Matrix
from mathutils.bvhtree import BVHTree
S=.1
def sm(a,b,x): t=np.clip((x-a)/(b-a),0,1); return t*t*(3-2*t)
def lin(h): c=np.array([(h>>16)&255,(h>>8)&255,h&255])/255.; return np.where(c<=.04045,c/12.92,((c+.055)/1.055)**2.4)
def bl(v): v=np.asarray(v); return np.stack([v[...,0],-v[...,2],v[...,1]],-1)
def rotm(ax,a): return np.array(Matrix.Rotation(a,3,Vector(ax)))
class Person:
  def __init__(s,cfg):
    s.c=cfg; V,s.F,s.FT,s.VT,s.G=load_obj(); g='female' if cfg['f'] else 'male'
    apply(V,f'macrodetails/caucasian-{g}-young',1); apply(V,f'macrodetails/universal-{g}-young-averagemuscle-averageweight',1); apply(V,f'macrodetails/proportions/{g}-young-averagemuscle-averageweight-idealproportions',cfg.get('ideal',.7))
    for k,v in cfg['t'].items():
      for n in ([k.replace('*',x) for x in 'lr'] if '*' in k else [k]): apply(V,n,v)
    s.sk=skel(); V=V*S; s.V=V; J=s.J=lambda n: s.V[s.sk['joints'][n]].mean(0)
    # pesos nos 10 ossos do jogo
    W=weights(); n=len(V); B=['hip','chest','head','lu0','ll0','lu1','ll1','au0','al0','au1','al1','ha0','ha1']; M=np.zeros((n,len(B)))
    def bone(k):
      sd='0' if k.endswith('.R') else '1'; b=k.split('.')[0]
      if b.startswith(('upperleg',)): return 'lu'+sd
      if b.startswith(('lowerleg','foot','toe')): return 'll'+sd
      if b.startswith(('upperarm','shoulder')): return 'au'+sd
      if b.startswith('lowerarm'): return 'al'+sd
      if b.startswith(('wrist','finger','metacarpal')): return 'ha'+sd
      if b in('root','spine05','pelvis','spine04'): return 'hip'
      if b.startswith(('spine','breast','clavicle','neck01')): return 'chest'
      return 'head'
    for k,L in W.items():
      j=B.index(bone(k))
      for i,w in L: M[i,j]+=w
    M/=np.maximum(M.sum(1,keepdims=True),1e-6); s.M=M; s.B=B
    # cabeça maior, estilo filme
    nk=J('neck03____head'); hy=s.V[:,1]; hw=sm(nk[1]-.02,nk[1]+.06,hy)*(M[:,2]>.02); k=cfg.get('head',1.14); s.V=V+(V-nk)*np.array([k-1,k-1,k-1])*hw[:,None]
    s.V[:,1]-=s.V[:13380][:,1].min()
    V=s.V
    # olhos maiores, estilo filme
    s.eyes=[]; ek=cfg.get('ek',1.3)
    for g_ in('helper-r-eye','helper-l-eye'):
      id=sorted({i for f,gg in zip(s.F,s.G) if gg==g_ for i in f}); c=(V[id].max(0)+V[id].min(0))/2; r=(V[id].max(0)-V[id].min(0)).max()/2
      d=V-c; q=np.hypot(d[:,0],d[:,1]*1.15); w=(1-sm(r*.95,r*2.9,q))*(d[:,2]>-r*1.4)*(M[:,2]>.5); sg=np.sign(c[0]); V[:,0]+=d[:,0]*(ek-1)*w+sg*.0035*w; V[:,1]+=d[:,1]*(ek-1+.1)*w; V[:,2]+=(d[:,2]*(ek-1)-.0+r*-(ek-1)*.62)*w
      s.eyes.append((c+np.array([sg*.0035,0,-r*(ek-1)*.62]),r*ek*.955))
    # cabeça desenhada de raiz (crânio, bochechas, queixo e nariz redondos); da malha de base ficam só pálpebras, lábios e orelhas
    n0=13380; BF=[f for f,g in zip(s.F,s.G) if g=='body' and max(f)<n0]; E=np.array(sorted({(min(a,b),max(a,b)) for f in BF for a,b in zip(f,f[1:]+f[:1])})); X=V[:n0].copy(); deg=np.zeros(n0); np.add.at(deg,E[:,0],1); np.add.at(deg,E[:,1],1); deg=np.maximum(deg,1)[:,None]
    def lap(X,k=.5): Y=np.zeros_like(X); np.add.at(Y,E[:,0],X[E[:,1]]); np.add.at(Y,E[:,1],X[E[:,0]]); return X*(1-k)+Y/deg*k
    Lp=np.zeros(n0)
    for k_,L in W.items():
      if k_.startswith('oris'):
        for i,w in L:
          if i<n0: Lp[i]+=w
    hk=k; ey0,ez0=s.eyes[0][0][1],s.eyes[0][0][2]+s.eyes[0][1]*.62*(1-1/ek); O=np.array([0,ey0,ez0-.130*hk]); lip=X[Lp>.6]; lc=lip.mean(0); lwid=lip[:,0].max()
    D_=cfg['cab']; 
    def el(Q,c,r): c=np.array(c)*hk; r=np.array(r)*hk; q=(Q-O-c)/r; l=np.linalg.norm(q,axis=1); return (l-1)*r.min()*1.0
    def smin(a,b,k): k=k*hk; h=np.clip(.5+.5*(b-a)/k,0,1); return b*(1-h)+a*h-k*h*(1-h)
    def sdf(Q):
      f=el(Q,*D_['cranio'])
      for n,kk in(('cara',.045),('bochd',.03),('boche',.03),('queixo',.035),('nariz',.016)): f=smin(f,el(Q,*D_[n]),kk)
      return f
    c0=O+np.array([0,-.004,.055])*hk
    def Rn(d):
      a=np.zeros(len(d)); b=np.full(len(d),.26*hk)
      for _ in range(26): m=(a+b)/2; g=sdf(c0+d*m[:,None])<0; a=np.where(g,m,a); b=np.where(g,b,m)
      return (a+b)/2
    Y=X.copy()
    for _ in range(30): Y=lap(Y)
    hm=M[:n0,2]>.5; bvh_=BVHTree.FromPolygons([tuple(q) for q in X],BF); dr=X-c0; R0=np.linalg.norm(dr,axis=1); dr/=np.maximum(R0,1e-9)[:,None]; outer=np.zeros(n0,bool)
    for i in np.nonzero(hm)[0]: h=bvh_.ray_cast(Vector(c0+dr[i]*.4),Vector(-dr[i])); outer[i]=h[0] is not None and (Vector(X[i])-h[0]).length<.003*hk
    exm=np.abs(X[M[:n0,2]>.9][:,0]).max(); ear_=(abs(X[:,0])>.074*hk)&(X[:,2]<ez0-.055*hk)&hm
    keep=np.zeros(n0); dl=np.hypot(X[:,0]/lwid,(X[:,1]-lc[1])/(.0125*hk)); keep=np.maximum(keep,(1-sm(1.05,1.75,dl))*(X[:,2]>lc[2]-.05*hk))
    for c,r in s.eyes: keep=np.maximum(keep,(1-sm(r*1.12,r*1.42,np.linalg.norm((X-c)/[1.10,1,1.3],axis=1)))*(X[:,2]>c[2]-r*1.5))
    Dp=np.zeros((n0,3)); g=outer&~ear_&(keep<.5); d=dr[g]; Dp[g]=c0+d*Rn(d)[:,None]-X[g]
    from scipy.spatial import cKDTree
    # lábios e olhos andam inteiros até à superfície nova
    fz=lambda x,y: max(np.linspace(-.02,.30,1600),key=lambda z:(sdf(np.array([[x,y,O[2]+z]]))[0]<0)*z)+O[2]
    lm=np.array([0,fz(0,lc[1])-lip[abs(lip[:,0])<.006][:,2].max()+.0045*hk]); rig=np.zeros((n0,3)); rw=np.zeros(n0)
    fx_=np.array([fz(x,lc[1]) for x in np.linspace(0,lwid*1.9,14)]); drop=np.interp(abs(X[:,0]),np.linspace(0,lwid*1.9,14),fx_-fx_[0]); zl=np.array([lip[(abs(abs(lip[:,0])-x)<lwid*.12)][:,2].max() for x in np.linspace(0,lwid*.96,9)]); own=np.interp(abs(X[:,0]),np.linspace(0,lwid*.96,9),zl-zl[0])
    ml=(1-sm(1.0,1.75,dl))*(X[:,2]>lc[2]-.05*hk); rig[:,2]+=ml*(lm[1]+drop-own); rw=np.maximum(rw,ml); ne=[]
    for c,r in s.eyes:
      me=(1-sm(r*1.12,r*1.42,np.linalg.norm((X-c)/[1.10,1,1.3],axis=1)))*(X[:,2]>c[2]-r*1.5); dz=fz(c[0],c[1])-r*cfg.get('fundo',.74)-c[2]; rig[:,2]+=me*dz; rw=np.maximum(rw,me); ne.append((c+np.array([0,0,dz]),r)); s.eyes[len(ne)-1]=ne[-1]
    er_=ear_|(hm&~outer&(rw<.5)); T_=cKDTree(X[g]); dd,ii=T_.query(X[er_],12); ww=1/(dd+.002)**2; ww/=ww.sum(1,keepdims=True); Dp[er_]=(Dp[g][ii]*ww[...,None]).sum(1)
    e_=ear_&outer; dd,ii=T_.query(X[ear_],40); Dp[ear_]=Dp[g][ii].mean(1)
    rg=hm&~g&~er_&(rw<.5)
    if rg.any(): dd,ii=T_.query(X[rg],6); Dp[rg]=Dp[g][ii].mean(1)
    Dp=np.where(rw[:,None]>0,Dp*(1-rw[:,None])+rig*1.0,Dp)
    nkm=sm(.55,.97,M[:n0,2])*sm(lc[1]-.075*hk,lc[1]-.040*hk,X[:,1]+.35*np.maximum(0,X[:,2]-ez0+.02*hk)-.25*np.maximum(0,ez0-.09*hk-X[:,2])); Dp*=nkm[:,None]
    Z=X+Dp; free=(rw<.02)&~ear_&hm
    for _ in range(3): Z=np.where(free[:,None],lap(Z),Z)
    edge=(rw<.9)&~ear_&hm&(nkm>.02)
    for _ in range(2): Z=np.where(edge[:,None],lap(Z,.35),Z)
    for c,r in s.eyes:
      q=np.linalg.norm((X-c)[:,:2]/[1.10,1],axis=1); ring=sm(r*1.02,r*1.22,q)*(1-sm(r*1.9,r*2.5,q))*(X[:,2]>c[2]-r*3)*hm*(~ear_)*(1-ml>.9)
      for _ in range(14): Z=Z+(lap(Z,.6)-Z)*ring[:,None]
      d_=Z-c; l_=np.linalg.norm(d_,axis=1); bad=(l_<r*1.045)&(q>r*.98)&(d_[:,2]>-.2*r)&hm; Z[bad]=c+d_[bad]/l_[bad][:,None]*r*1.045
    nc=O+np.array(D_['nariz'][0])*hk; dn=np.linalg.norm((X-X[np.argmin(np.linalg.norm(X-np.array([0,.55*ey0+.45*lc[1],X[hm][:,2].max()]),axis=1))])/np.array([1.15,1,1.4]),axis=1); nz_=sm(.040*hk,.024*hk,dn)*hm*(rw<.6)*(X[:,1]>lc[1]+.011*hk)
    for _ in range(16):  # nariz liso: alisa e volta a assentar na forma desenhada
      Z=Z+(lap(Z,.7)-Z)*nz_[:,None]; g_=nz_>.02; d_=Z[g_]-c0; d_/=np.linalg.norm(d_,axis=1)[:,None]; t_=c0+d_*(Rn(d_)-np.where(outer[g_],0,.0016*hk))[:,None]; Z[g_]+=(t_-Z[g_])*nz_[g_][:,None]
    s.toon=np.zeros_like(V); s.toon[:n0]=Z-X
    for gn,vv in (('helper-r-eye',0),('helper-l-eye',1)):
      pass
    ids=np.array(sorted({i for f,gg in zip(s.F,s.G) if gg.startswith(('helper-r-eyelashes','helper-l-eyelashes','helper-upper-teeth','helper-lower-teeth','helper-tongue')) for i in f})); Tb=cKDTree(X[hm]); dd,ii=Tb.query(V[ids],4); s.toon[ids]=s.toon[:n0][hm][ii].mean(1); V+=s.toon
    s.sh=[J(f'upperarm01.{x}____head').copy() for x in 'RL']; s.el=[J(f'lowerarm01.{x}____head').copy() for x in 'RL']; s.wr=[J(f'wrist.{x}____head').copy() for x in 'RL']; s.hipj=[J(f'upperleg01.{x}____head').copy() for x in 'RL']; s.kn=[J(f'lowerleg01.{x}____head').copy() for x in 'RL']; s.an=[J(f'foot.{x}____head').copy() for x in 'RL']
  def pose(s,P,M,k=1):
    # braços da pose em A para baixo, em fracção k
    out=P*0; T=[]; 
    for b in s.B: T.append((np.eye(3),np.zeros(3)))
    s.nj={}
    for i,sg in ((0,-1),(1,1)):
      a,e,w=s.sh[i],s.el[i],s.wr[i]; d=(e-a)/np.linalg.norm(e-a); tgt_=np.array([sg*.13,-.99,-.02]); tgt_/=np.linalg.norm(tgt_)
      ax=np.cross(d,tgt_); an=math.asin(min(1,np.linalg.norm(ax))); R1=rotm(ax/np.linalg.norm(ax),an*k); t1=a-R1@a
      f=(w-e)/np.linalg.norm(w-e); f1=R1@f; tg=np.array([sg*.07,-.98,.16]); tg/=np.linalg.norm(tg); ax=np.cross(f1,tg); an=math.asin(min(1,np.linalg.norm(ax))); R2=rotm(ax/np.linalg.norm(ax),an*k)@R1; e1=R1@e+t1; t2=e1-R2@e; w1=R2@w+t2
      R3=R2; T[s.B.index(f'au{i}')]=(R1,t1); T[s.B.index(f'al{i}')]=(R2,t2); T[s.B.index(f'ha{i}')]=(R3,w1-R3@w); s.nj[i]=(a,e1,w1)
      h,kn=s.hipj[i],s.kn[i]; d=(kn-h)/np.linalg.norm(kn-h); g=np.array([sg*.035,-1,0.02]); g/=np.linalg.norm(g); ax=np.cross(d,g); an=math.asin(min(1,np.linalg.norm(ax))); L=rotm(ax/np.linalg.norm(ax),an*k); lt=h-L@h; k1=L@kn+lt; d=(s.an[i]-kn)/np.linalg.norm(s.an[i]-kn); d1=L@d; g=np.array([sg*.02,-1,-.05]); g/=np.linalg.norm(g); ax=np.cross(d1,g); an=math.asin(min(1,np.linalg.norm(ax))); L2=rotm(ax/np.linalg.norm(ax),an*k)@L; l2=k1-L2@kn; T[s.B.index(f'lu{i}')]=(L,lt); T[s.B.index(f'll{i}')]=(L2,l2); s.lj=getattr(s,'lj',{}); s.lj[i]=(h,k1,L2@s.an[i]+l2)
    for j,(R,t) in enumerate(T): out+=M[:,j:j+1]*(P@R.T+t)
    return out
def mesh(name,V,F,mats=None,smooth=True):
  m=bpy.data.meshes.new(name); m.from_pydata([tuple(p) for p in bl(V)],[],[list(map(int,f)) for f in F]); o=bpy.data.objects.new(name,m); bpy.context.collection.objects.link(o)
  if smooth: m.polygons.foreach_set('use_smooth',[True]*len(m.polygons))
  return o
def mat(name,col,rough=.6,sss=0,coat=0,vc=False,metal=0,sheen=0):
  m=bpy.data.materials.new(name); m.use_nodes=True; b=m.node_tree.nodes['Principled BSDF']; b.inputs['Base Color'].default_value=(*lin(col),1); b.inputs['Roughness'].default_value=rough; b.inputs['Metallic'].default_value=metal
  if sss: b.inputs['Subsurface Weight'].default_value=sss; b.inputs['Subsurface Radius'].default_value=(.012,.004,.002)
  if coat: b.inputs['Coat Weight'].default_value=coat
  if sheen: b.inputs['Sheen Weight'].default_value=sheen
  if vc: a=m.node_tree.nodes.new('ShaderNodeVertexColor'); a.layer_name='Col'; m.node_tree.links.new(a.outputs[0],b.inputs['Base Color'])
  return m
def setcol(o,C):
  a=o.data.color_attributes.new('Col','FLOAT_COLOR','POINT'); a.data.foreach_set('color',np.concatenate([C,np.ones((len(C),1))],1).astype('f').ravel())
def coords(o): 
  a=np.empty(len(o.data.vertices)*3,'f'); o.data.vertices.foreach_get('co',a); a=a.reshape(-1,3).astype(float); return np.stack([a[:,0],a[:,2],-a[:,1]],-1)
def sub(F,keep): return [f for f,k in zip(F,keep) if k]
def compact(V,F,*A):
  u=sorted({i for f in F for i in f}); m={v:i for i,v in enumerate(u)}; return V[u],[[m[i] for i in f] for f in F],[a[u] for a in A]
def smooth_attr(F,n,A,it):
  E=np.array(list({tuple(sorted((f[i],f[(i+1)%len(f)]))) for f in F for i in range(len(f))})); d=np.zeros(n); np.add.at(d,E[:,0],1); np.add.at(d,E[:,1],1); d=np.maximum(d,1)
  for _ in range(it): q=np.zeros_like(A); np.add.at(q,E[:,0],A[E[:,1]]); np.add.at(q,E[:,1],A[E[:,0]]); A=.5*A+.5*q/d.reshape(-1,*[1]*(A.ndim-1))
  return A
def lock(pts,r,flat=.55,sides=7,nrm=None,groove=.0):
  # madeixa: tubo afilado e achatado; devolve V,F
  P=np.asarray(pts); n=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; V=[];F=[]
  for i in range(n):
    N=nrm[i]-T[i]*(nrm[i]@T[i]); N/=np.linalg.norm(N)+1e-9; B=np.cross(T[i],N); t=i/(n-1); R=r*(min(1,.45+t*3.2) if t<.18 else 1)*max(.02,(1-t**2.6))
    for k in range(sides):
      a=2*math.pi*k/sides; V.append(P[i]+B*math.cos(a)*R+N*math.sin(a)*R*flat)
  for i in range(n-1):
    for k in range(sides): a=i*sides+k; b=i*sides+(k+1)%sides; F.append([a,b,b+sides,a+sides])
  F.append(list(range(sides))[::-1]); return np.array(V),F
