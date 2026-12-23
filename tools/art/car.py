import sys; sys.path.insert(0,'/home/claude/art')
from person import mesh,mat,bl,lin,setcol,coords
import numpy as np, bpy, math
from scipy.interpolate import PchipInterpolator, CubicSpline
from shapely.geometry import Polygon, box, LineString, MultiPolygon, Point
from shapely.ops import unary_union
from shapely.prepared import prep
DET=1.0
def dn(n,m=6): return max(m,int(round(n*DET)))
class Body:
  """Carroçaria como superfície (u=estação ao longo de z, v=à volta, 0 por baixo a 1 no topo), metade direita; os vidros, juntas e faróis são recortes exactos nesse plano."""
  def __init__(s,st,vk,arch=None,flare=.03,wr=.36):
    s.z=np.array([q[0] for q in st]); s.vk=np.array(vk); s.C=PchipInterpolator(s.z,np.array([q[1] for q in st]),axis=0); s.arch=arch or []; s.flare=flare; s.wr=wr
  def P(s,z,v):
    z=np.atleast_1d(np.asarray(z,float)); v=np.atleast_1d(np.asarray(v,float)); K=s.C(z); n=K.shape[1]; o=np.zeros((len(z),2)); t=v
    # B-spline cúbica suave com nós não uniformes: Hermite por estação
    vk=s.vk; i=np.clip(np.searchsorted(vk,t,'right')-1,0,n-2); r=np.arange(len(z)); h=vk[i+1]-vk[i]; q=((t-vk[i])/h)[:,None]
    def tan(j):
      a=np.clip(j-1,0,n-1); b=np.clip(j+1,0,n-1); d=(K[r,b]-K[r,a])/(vk[b]-vk[a])[:,None]; e=(j==0)|(j==n-1); d[e,1]=0; return d
    m0,m1=tan(i)*h[:,None],tan(i+1)*h[:,None]; a,b=K[r,i],K[r,i+1]; o=(2*q**3-3*q*q+1)*a+(q**3-2*q*q+q)*m0+(-2*q**3+3*q*q)*b+(q**3-q*q)*m1
    x,y=o[:,0],o[:,1]
    for wz,wy in s.arch: d=np.hypot(z-wz,(y-wy)); x=x+s.flare*np.exp(-((d-s.wr-.01)/.075)**2)*(y>wy-.2)*(y<wy+.6)*np.clip(x*4-1.6,0,1)
    return np.stack([np.maximum(x,0),y,z],1)
  def N(s,z,v):
    e=1e-3; a=s.P(z+4*e,v)-s.P(z-4*e,v); b=s.P(z,np.minimum(v+e,1))-s.P(z,np.maximum(v-e,0)); n=np.cross(b,a); n/=np.linalg.norm(n,axis=1,keepdims=True)+1e-12; n[v>.9999]*=1; n[v>.9995,0]=0; return n/(np.linalg.norm(n,axis=1,keepdims=True)+1e-12)
  def side(s,pts,lo=.18,hi=.99):  # (z,y) vista de lado -> (z,v)
    vv=np.linspace(lo,hi,500); out=[]
    for z,y in pts: Y=s.P(np.full(500,z),vv)[:,1]; k=np.argmin(abs(Y-y)); out.append((z,vv[k]))
    return out
  def front(s,pts,zr):  # (x,y) vista de frente -> (z,v), procurando no intervalo zr
    G=np.stack(np.meshgrid(np.linspace(*zr,220),np.linspace(.05,1,330),indexing='ij'),-1).reshape(-1,2); Q=s.P(G[:,0],G[:,1]); from_=Q[:,:2]; from scipy.spatial import cKDTree; T=cKDTree(from_); return [tuple(G[T.query(p)[1]]) for p in pts]
def rnd(p,r): return p.buffer(-r,16).buffer(2*r,16).buffer(-r,16)
def dens(pts,n=10):
  o=[]
  for a,b in zip(pts,pts[1:]+pts[:1]): o+=[tuple(np.array(a)*(1-t)+np.array(b)*t) for t in np.linspace(0,1,n,endpoint=False)]
  return o
def rpoly(pts,r=.05,n=10): p=rnd(Polygon(pts),r); return list(p.simplify(.002).exterior.coords)[:-1]
class Builder:
  def __init__(s): s.D={}
  def add(s,m,V,F,N=None):
    d=s.D.setdefault(m,[[],[],[],0]); V=np.asarray(V); 
    if N is None: from dress import normals; N=normals(V,F)
    d[0].append(V);d[1]+= [[i+d[3] for i in f] for f in F];d[2].append(N);d[3]+=len(V)
  def mirror(s,m,V,F,N=None):
    s.add(m,V,F,N); W=np.array(V)*[-1,1,1]; s.add(m,W,[f[::-1] for f in F],None if N is None else N*[-1,1,1])
  def region(s,B,m,poly,off,uz,vv,edge=None):
    poly=unary_union([g for g in (poly.geoms if hasattr(poly,'geoms') else [poly]) if g.geom_type=='Polygon' and g.area>1e-7])
    if poly.is_empty: return
    poly=poly.simplify(.0007 if DET>.5 else .006); edge=edge if DET>.5 else None
    pp=prep(poly); V={};L=[];F=[]
    def vid(a,b):
      k=(round(a,6),round(b,6)); 
      if k not in V: V[k]=len(L); L.append((a,b))
      return V[k]
    for i in range(len(uz)-1):
      for j in range(len(vv)-1):
        c=box(uz[i],vv[j],uz[i+1],vv[j+1])
        if pp.contains(c): F.append([vid(uz[i],vv[j]),vid(uz[i+1],vv[j]),vid(uz[i+1],vv[j+1]),vid(uz[i],vv[j+1])]); continue
        if not pp.intersects(c): continue
        q=poly.intersection(c)
        for g in (q.geoms if hasattr(q,'geoms') else [q]):
          if g.geom_type!='Polygon' or g.area<1e-10: continue
          from shapely import constrained_delaunay_triangles as cdt
          e=list(g.exterior.coords)[:-1]
          if len(g.interiors)==0 and abs(g.convex_hull.area-g.area)<1e-9: f=[vid(*x) for x in e]; f=f if g.exterior.is_ccw else f[::-1]; f=[x for k,x in enumerate(f) if x!=f[k-1]]; len(f)>2 and F.append(f)
          else:
            for t in cdt(g).geoms: f=[vid(*x) for x in t.exterior.coords[:-1]]; F.append(f if t.exterior.is_ccw else f[::-1])
    A=np.array(L); P=B.P(A[:,0],A[:,1]); N=B.N(A[:,0],A[:,1]); o=off(P,A) if callable(off) else off; Q=P+N*np.reshape(o,(-1,1)) ; 
    # sentido das faces conforme a normal
    f=F[len(F)//2]; g=np.cross(Q[f[1]]-Q[f[0]],Q[f[2]]-Q[f[0]]); F=F if g@N[f[0]]>0 else [f[::-1] for f in F]
    s.mirror(m,Q,F,N)
    if edge:
      m2,o2=edge
      for g in (poly.geoms if hasattr(poly,'geoms') else [poly]):
        for ring in [g.exterior,*g.interiors]:
          C=np.array(ring.segmentize(.06).coords); 
          if len(C)<4: continue
          ok=(C[:,1]<.9995)&(C[:,1]>.001)&(C[:,0]<uz[-1]-1e-4)&(C[:,0]>uz[0]+1e-4); P=B.P(C[:,0],C[:,1]);N=B.N(C[:,0],C[:,1]); a=P+N*(np.mean(o) if np.ndim(o) else o); b=P+N*o2; n=len(C); V2=np.concatenate([a,b]); F2=[[i,i+1,i+1+n,i+n] for i in range(n-1) if ok[i] or ok[i+1]]; 
          if F2: s.mirror(m2,V2,F2); s.mirror(m2,V2.copy(),[f[::-1] for f in F2])
  def cap(s,B,m,z,sg,bulge=.02):
    vv=np.linspace(0,1,59); P=B.P(np.full(59,z),vv); L=np.concatenate([P,(P*[-1,1,1])[::-1][1:-1]]); n=len(L); c=np.array([0,(P[0,1]+P[-1,1])/2,z]); R=[c+(L-c)*np.array([k,k,1])+np.array([0,0,sg*bulge*(1-k**2.5)]) for k in(1,.93,.8,.55,.25)]; V=np.concatenate(R+[[c+[0,0,sg*bulge]]]); F=[]
    for j in range(4):
      for i in range(n): a=j*n+i; b=j*n+(i+1)%n; F.append([a,b,b+n,a+n])
    F+= [[4*n+i,4*n+(i+1)%n,5*n] for i in range(n)]; f=F[0]; g=np.cross(V[f[1]]-V[f[0]],V[f[2]]-V[f[0]]); F=F if g[2]*sg>0 else [q[::-1] for q in F]; s.add(m,V,F)
  def lamp(s,c,r,nrm,mr='chrome',ml='lamp',dep=.35):
    # farol: aro cromado, taça e vidro abaulado
    n=np.array(nrm,float); n/=np.linalg.norm(n); u=np.cross([0,1,0],n); u/=np.linalg.norm(u); w=np.cross(n,u); NL=dn(28,10); A=np.linspace(0,2*np.pi,NL+1)[:-1]; ring=lambda k,h:np.array([np.array(c)+u*math.cos(a)*r[0]*k+w*math.sin(a)*r[1]*k+n*h for a in A])
    def loft(R,m,end=None):
      V=np.concatenate(R+([[end]] if end is not None else [])); F=[[j*NL+i,j*NL+(i+1)%NL,(j+1)*NL+(i+1)%NL,(j+1)*NL+i] for j in range(len(R)-1) for i in range(NL)]; q=(len(R)-1)*NL
      if end is not None: F+=[[q+i,q+(i+1)%NL,q+NL] for i in range(NL)]
      s.mirror(m,V,F)
    d=r[1]*dep; loft([ring(1.13,-.09),ring(1.13,.002),ring(1.10,.012),ring(1.03,.014),ring(.99,.004)],mr); loft([ring(1.,.004)]+[ring(math.cos(t),.004+d*math.sin(t)) for t in(.25,.5,.8,1.1,1.35)],ml,np.array(c)+n*(.004+d))
  def lathe(s,m,prof,c,ax='x',n=40,mir=False,close=False):
    n=dn(n*.8,6)
    a=np.linspace(0,2*np.pi,n+1)[:-1]; V=np.array([[h,r*math.cos(t),r*math.sin(t)] for h,r in prof for t in a]); k=len(prof); F=[[j*n+i,j*n+(i+1)%n,(j+1)*n+(i+1)%n,(j+1)*n+i] for j in range(k-1) for i in range(n)]; V=V if ax=='x' else V[:,[1,0,2]] if ax=='y' else V[:,[1,2,0]]; V=V+np.array(c); F=[f for f in F if V[f][:,1].min()>-.005] if m=='dark' else F; F=[f[::-1] for f in F] if ax=='y' else F; (s.mirror if mir else s.add)(m,V,F)
  def rbox(s,m,c,d,r=.02,rot=None,seg=3,mir=False):
    seg=max(1,int(seg*DET+.3)-(0 if DET>.7 else 1)); 
    if DET<.5 and max(d)<.13: return
    bpy.ops.mesh.primitive_cube_add(size=1); o=bpy.context.object; o.scale=(d[0],d[2],d[1]); bpy.ops.object.transform_apply(scale=True); b=o.modifiers.new('b','BEVEL'); b.width=r; b.segments=seg; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).data; a=np.array([v.co for v in e.vertices]); F=[list(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); V=np.stack([a[:,0],a[:,2],-a[:,1]],1); 
    if rot is not None: V=V@np.array(rot).T
    (s.mirror if mir else s.add)(m,V+np.array(c),F)
  def objs(s,mats,name):
    O=[]
    for k,(V,F,N,_) in s.D.items():
      V=np.concatenate(V);N=np.nan_to_num(np.concatenate(N)); seen=set(); F=[f for f in F if len(set(f))==len(f) and (lambda k:not(k in seen or seen.add(k)))(tuple(sorted(f))) ]; o=mesh(name+'_'+k,V,F); o.data.materials.append(mats[k]); o.data.normals_split_custom_set_from_vertices([tuple(q) for q in bl(N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-9))]); O.append(o)
    return O
def rx(a): c,s=math.cos(a),math.sin(a); return [[1,0,0],[0,c,-s],[0,s,c]]
def ry(a): c,s=math.cos(a),math.sin(a); return [[c,0,s],[0,1,0],[-s,0,c]]
def rz(a): c,s=math.cos(a),math.sin(a); return [[c,-s,0],[s,c,0],[0,0,1]]
def wheel(b,x,y,z,R=.31,w=.19,rim=.205,sp=5,style=0,one=False):
  if one: b=One(b)
  # pneu, jante com raios curvos, disco e pinça; metade direita virada para +x
  h=w/2; T=[(-h*.7,rim),(-h*.93,rim+.012),(-h*.985,R-.05),(-h*.97,R-.012),(-h*.92,R-.0015),(-h*.89,R)]+[q for c in (-.46,0,.46) for q in ((h*(c-.05),R),(h*(c-.04),R-.007),(h*(c+.04),R-.007),(h*(c+.05),R))]+[(h*.89,R),(h*.92,R-.0015),(h*.97,R-.012),(h*.985,R-.05),(h*.93,rim+.012),(h*.7,rim)] if DET>.5 else [(-h*.7,rim),(-h*.95,rim+.012),(-h*.95,R),(h*.95,R),(h*.95,rim+.012),(h*.7,rim)]; b.lathe('tyre',T,(x,y,z),mir=True,n=48)
  for g in(-.4,0,.4): pass
  b.lathe('rim',[(h*.7,rim-.004),(h*.93,rim+.006),(h*.97,rim-.008),(h*.8,rim-.022),(-h*.6,rim-.03)],(x,y,z),mir=True,n=48); b.lathe('dark',[(-h*.1,rim-.03),(-h*.1,.0)],(x,y,z),mir=True,n=24); b.lathe('steel',[(h*.05,.13),(h*.12,.13),(h*.12,.03)],(x,y,z),mir=True,n=32)
  b.lathe('rim',[(h*.2,.05),(h*.82,.047),(h*.9,.036),(h*.92,0)],(x,y,z),mir=True,n=24)
  for i in range(sp):
    a=2*math.pi*i/sp+.3
    for da in((-.17,.17) if style==0 else (0,)):
      V=[];m=9
      for t in np.linspace(0,1,m):
        r=.036+(rim-.05)*t; aa=a+da*(.55+.75*t); wd=(.018-.004*t) if style==0 else .034-.01*math.sin(t*math.pi); hh=h*(.84+.06*t-.10*math.sin(t*math.pi)); c=np.array([0,math.cos(aa),math.sin(aa)]); q=np.array([0,-math.sin(aa),math.cos(aa)])
        for k,(u,v) in enumerate(((-1,-.03),(-1,-.004),(-.72,0),(.72,0),(1,-.004),(1,-.03))): V.append(np.array([x,y,z])+c*r+q*wd*u+np.array([hh+v,0,0]))
      F=[[j*6+k,j*6+k+1,j*6+k+7,j*6+k+6] for j in range(m-1) for k in range(5)]; b.mirror('rim',V,F+[]) ; 
  for i in range(5 if DET>.5 else 0): a=2*math.pi*i/5; b.lathe('steel',[(h*.86,.006),(h*.93,.0055),(h*.93,0)],(x,y+.024*math.cos(a),z+.024*math.sin(a)),mir=True,n=6)
def liner(b,wy,z,r=.352,x=.8): 
  a=np.linspace(-.35,math.pi+.35,30); V=np.array([[h,wy+r*math.sin(t),z+r*math.cos(t)] for h in(x,.5) for t in a]); F=[[i,i+30,i+31,i+1] for i in range(29)]; b.mirror('dark',V,F); b.mirror('dark',V.copy(),[f[::-1] for f in F]); W=np.array([[.5,wy+r*math.sin(t),z+r*math.cos(t)] for t in a]+[[.5,wy-.1,z]]); F=[[i,i+1,30] for i in range(29)]; b.mirror('dark',W,F); b.mirror('dark',W.copy(),[f[::-1] for f in F])
def studio(bg=(.5,.62,.8),n=24,res=(1100,700)):
  sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=n; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=res; w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; nt=w.node_tree; B=nt.nodes['Background']; tc=nt.nodes.new('ShaderNodeTexCoord'); sp=nt.nodes.new('ShaderNodeSeparateXYZ'); r=nt.nodes.new('ShaderNodeValToRGB'); nt.links.new(tc.outputs['Generated'],sp.inputs[0]); nt.links.new(sp.outputs[2],r.inputs[0]); nt.links.new(r.outputs[0],B.inputs[0]); e=r.color_ramp.elements; e[0].position=.45;e[0].color=(.25,.22,.2,1);e[1].position=.9;e[1].color=(*bg,1); q=e.new(.52); q.color=(1.,.93,.82,1); B.inputs[1].default_value=.8
  d=bpy.data.lights.new('s','SUN'); d.energy=3.2; d.angle=.05; d.color=(1,.88,.72); o=bpy.data.objects.new('s',d); o.rotation_euler=(.75,.25,.6); sc.collection.objects.link(o); bpy.ops.mesh.primitive_plane_add(size=60); g=bpy.context.object; g.data.materials.append(mat('chao',0x8d8a86,.8)); cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam
  from mathutils import Vector
  def shot(l,t,f,n): cd.lens=f; cam.location=l; cam.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=n; bpy.ops.render.render(write_still=True)
  return shot
def mats(col,col2=0xf2ede2):
  M={'paint':mat('paint',col,.28,0,1),'paint2':mat('paint2',col2,.3,0,1),'glass':mat('glass',0x101820,.03,0,1),'seal':mat('seal',0x0c0d0f,.6),'dark':mat('dark',0x15171a,.65),'plastic':mat('plastic',0x2b2e32,.55),'chrome':mat('chrome',0xdfe3e6,.12,metal=1),'rim':mat('rim',0xc9ced2,.25,metal=.9),'steel':mat('steel',0x8a8e92,.4,metal=1),'tyre':mat('tyre',0x1a1b1d,.85),'lamp':mat('lamp',0xf6f8ff,.08,0,1),'tail':mat('tail',0xc4140c,.12,0,1),'amber':mat('amber',0xe8820c,.15,0,1),'plate':mat('plate',0xf4f4ee,.4),'seat':mat('seat',0x4a4038,.8)}
  b=M['lamp'].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.96,.85,1); b.inputs['Emission Strength'].default_value=.6; return M

class One: # só o lado direito, para uma roda solta
  def __init__(s,b): s.b=b
  def lathe(s,*a,mir=False,**k): s.b.lathe(*a,mir=False,**k)
  def mirror(s,*a): s.b.add(*a)
# cor, aspereza, metal e tipo (1 tinta, 2 tinta clara, 3 farol, 4 farolim, 5 vidro, 6 pisca)
PAL={'paint':(0xffffff,.32,0,1),'paint2':(0xf2ede2,.34,0,2),'glass':(0x0a1218,.04,.1,5),'seal':(0x0e0f11,.6,0,0),'dark':(0x17191c,.65,0,0),'plastic':(0x2b2e32,.55,0,0),'chrome':(0xe2e6e9,.12,1,0),'rim':(0xc9ced2,.25,.9,0),'steel':(0x8a8e92,.4,1,0),'tyre':(0x1c1d1f,.88,0,0),'lamp':(0xf4f6fa,.08,0,3),'tail':(0xc4140c,.14,0,4),'amber':(0xe8820c,.18,0,6),'plate':(0xf4f4ee,.45,0,0),'seat':(0x4a4038,.85,0,0),'gold':(0xd0a040,.25,1,0),'engine':(0x3b3f44,.45,.6,0),'red':(0xd23a22,.4,0,0),'wind':(0x26343e,.06,0,5),'screen':(0x2fa8d8,.2,0,0),'inner':(0x5b5750,.9,0,0),'dash':(0x24272a,.7,0,0),'cloth':(0x4b5a66,.9,0,0)}
def export(path,parts,info={}):
  import json,struct
  H={'parts':[],**info}; BIN=bytearray()
  for name,b in parts.items():
    P=[];N=[];C=[];M=[];T=[];n=0
    for k,(V,F,Nn,_) in b.D.items():
      V=np.concatenate(V);Nn=np.nan_to_num(np.concatenate(Nn)); Nn=Nn/(np.linalg.norm(Nn,axis=1,keepdims=True)+1e-9); h,ro,me,ki=PAL[k]; c=np.sqrt(lin(h))*255
      seen=set()
      for f in F:
        if len(set(f))<len(f) and len(set(f))<3: continue
        for i in range(1,len(f)-1):
          t=(f[0],f[i],f[i+1])
          if len(set(t))==3 and t not in seen: seen.add(t); T.append((t[0]+n,t[1]+n,t[2]+n))
      P.append(V);N.append(Nn);C.append(np.tile(c,(len(V),1)));M.append(np.tile([ro*255,me*255,ki],(len(V),1))); n+=len(V)
    P,N,C,M=map(np.concatenate,(P,N,C,M)); T=np.array(T)
    # soldar vértices iguais
    key=np.concatenate([np.round(P*2e4),np.round(N*60),np.round(C),np.round(M)],1).astype(int); _,u,inv=np.unique(key,axis=0,return_index=True,return_inverse=True); inv=inv.ravel(); P,N,C,M=P[u],N[u],C[u],M[u]; T=inv[T]; T=T[(T[:,0]!=T[:,1])&(T[:,1]!=T[:,2])&(T[:,0]!=T[:,2])]
    BIN+=np.clip(np.round((P+4)/8*65535),0,65535).astype('<u2').tobytes()+np.round(N*127).astype('i1').tobytes()+np.round(C).astype('u1').tobytes()+np.round(M).astype('u1').tobytes(); BIN+=b'\0'*(-len(BIN)%4); big=len(P)>65535; BIN+=T.astype('<u4' if big else '<u2').tobytes(); BIN+=b'\0'*(-len(BIN)%4); H['parts'].append({'n':name,'nv':len(P),'nt':len(T),'i32':big}); print(name,len(P),len(T))
  j=json.dumps(H).encode(); j+=b' '*(-len(j)%4); open(path,'wb').write(struct.pack('<I',len(j))+j+bytes(BIN)); print(path,(len(BIN))//1024,'KB')
def cabin(B,b,uz,vv,glass,full,wheelcut,z0,z1,dash,seats,floor,front,wall=(1.5,1.3)):
  # interior: forro (o avesso da carroçaria), tablier, bancos, volante
  I=Builder(); lo=box(uz[0],0,uz[-1],.26); I.region(B,'inner',full.difference(unary_union([glass,lo])).intersection(box(z0,0,z1,1.1)),-.035,uz,vv); V,F,N,n=I.D['inner']; I.D['inner']=[V,[f[::-1] for f in F],[-x for x in N],n]
  zc=(z0+z1)/2; I.rbox('dash',(0,floor,zc),(1.52,.04,z1-z0),.01); I.rbox('inner',(0,floor-.02+wall[1]/2,z0-.0),(*wall,.03),.01); y,z=dash[1],dash[0]
  I.rbox('dash',(0,y-.10,z+.16),(1.50,.26,.46),.09,rx(.12),5); I.rbox('dash',(-.38,y+.05,z+.05),(.46,.11,.24),.05,rx(.1),4); I.rbox('dash',(0,(y+floor)/2-.05,z+.12),(1.4,y-floor-.12,.22),.05)
  for q in(-.09,.09): I.lathe('chrome',[(0,.064),(.008,.062),(.009,.055)],(-.38+q,y+.055,z-.075),'z',n=24); I.lathe('dark',[(-.002,.055),(-.002,0)],(-.38+q,y+.055,z-.078),'z',n=24)
  I.rbox('dark',(0,y+.055,z-.02),(.27,.165,.02),.012,rx(-.15)); I.rbox('screen',(0,y+.057,z-.032),(.245,.14,.006),.003,rx(-.15)); 
  for i in range(3): I.lathe('chrome',[(0,.017),(.02,.015),(.022,0)],(-.06+i*.06,y-.085,z-.085),'z',n=14)
  for x in(-.38,.38):
    I.rbox('cloth',(x,seats[0],seats[1]),(.46,.13,.46),.055,rx(-.08),5); I.rbox('cloth',(x,seats[0]+.33,seats[1]-.25),(.44,.58,.12),.055,rx(-.20),5); I.rbox('cloth',(x,seats[0]+.70,seats[1]-.335),(.25,.16,.09),.04,rx(-.16),4); 
  I.rbox('dash',(0,floor+.18,seats[1]+.05),(.18,.20,.62),.04); I.lathe('chrome',[(0,.008),(.13,.008)],(0,floor+.27,seats[1]+.28),'y',n=10); I.lathe('dark',[(0,.0),(.0,.024),(.03,.026),(.045,.0)],(0,floor+.40,seats[1]+.28),'y',n=14)
  W=Builder(); a=np.linspace(0,2*np.pi,33)[:-1]; V=[];n=10
  for t in a:
    for k in range(n): q=2*math.pi*k/n; rr=.180+.0155*math.cos(q); V.append([rr*math.cos(t),rr*math.sin(t),.0155*math.sin(q)])
  W.add('dark',np.array(V),[[i*n+k,((i+1)%32)*n+k,((i+1)%32)*n+(k+1)%n,i*n+(k+1)%n] for i in range(32) for k in range(n)]); W.rbox('dark',(0,-.01,0),(.13,.10,.045),.022,None,4)
  for x in(-.115,.115): W.rbox('plastic',(x,0,.004),(.13,.032,.016),.007)
  W.rbox('plastic',(0,-.11,.004),(.034,.13,.016),.007); return I,W
def rear3(V): return V
