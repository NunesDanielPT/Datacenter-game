from person import *
def subdiv(V,F,n=1):
  o=mesh('t',V,F); m=o.modifiers.new('s','SUBSURF'); m.levels=n; bpy.context.view_layer.objects.active=o; dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).to_mesh(); a=np.empty(len(e.vertices)*3,'f'); e.vertices.foreach_get('co',a); a=a.reshape(-1,3).astype(float); F2=[list(q.vertices) for q in e.polygons]; bpy.data.objects.remove(o); return np.stack([a[:,0],a[:,2],-a[:,1]],-1),F2
def normals(V,F):
  N=np.zeros_like(V); Q=[(f[0],f[i],f[i+1]) for f in F for i in range(1,len(f)-1)]; Q=np.array(Q); n=np.cross(V[Q[:,1]]-V[Q[:,0]],V[Q[:,2]]-V[Q[:,0]])
  for k in range(3): np.add.at(N,Q[:,k],n)
  return N/(np.linalg.norm(N,axis=1,keepdims=True)+1e-12)
def nearw(p,V,P=None):
  # pesos a partir do corpo na pose de origem
  bv=BVHTree.FromPolygons([tuple(q) for q in (p.V if P is None else P)[:13380]],[f for f,g in zip(p.F,p.G) if g=='body']); W=np.zeros((len(V),p.M.shape[1])); FB=[f for f,g in zip(p.F,p.G) if g=='body']
  for i,q in enumerate(V):
    _,_,k,_=bv.find_nearest(Vector(q)); f=FB[k]; d=np.array([1/(1e-4+np.linalg.norm((p.V if P is None else P)[j]-q)) for j in f]); W[i]=(p.M[f]*d[:,None]).sum(0)/d.sum()
  return W
def garment(p,name,keep,infl,grow=.06,pin=None,lv=1,frames=40,extra=None,stiff=8,smooth_=6):
  F=[f for f,g in zip(p.F,p.G) if g=='helper-tights' and keep(p.V[f].mean(0),p.M[f].mean(0))]; V,F,_=compact(p.V,F); V=smooth_attr(F,len(V),V,smooth_) if smooth_ else V; N=normals(V,F); V=V+N*infl(V)[:,None]
  if extra: V=extra(V)
  V,F=subdiv(V,F,lv); W=nearw(p,V); W=smooth_attr(F,len(V),W,6); P=p.pose(V,W)
  sc=bpy.context.scene; bd=[f for f,g in zip(p.F,p.G) if g=='body']; c=mesh('col',p.V[:13380],bd); c.shape_key_add(name='a'); k=c.shape_key_add(name='b'); k.data.foreach_set('co',bl(p.pose(p.V,p.M)[:13380]).astype('f').ravel())
  o=mesh(name,V,F); o.shape_key_add(name='a'); k2=o.shape_key_add(name='b'); k2.data.foreach_set('co',bl(P).astype('f').ravel())
  for K in(k,k2): K.value=0; K.keyframe_insert('value',frame=1); K.value=1; K.keyframe_insert('value',frame=16)
  m=c.modifiers.new('c','COLLISION'); c.collision.thickness_outer=.004; c.collision.cloth_friction=8; vg=o.vertex_groups.new(name='pin')
  if pin:
    w=pin(V)
    for i in np.nonzero(w>0)[0]: vg.add([int(i)],float(w[i]),'REPLACE')
  m=o.modifiers.new('cl','CLOTH'); st=m.settings; st.quality=7; st.mass=.25; st.tension_stiffness=st.compression_stiffness=25; st.shear_stiffness=8; st.bending_stiffness=stiff*.35; st.shrink_min=-grow; st.vertex_group_mass='pin' ; m.collision_settings.distance_min=.004; m.collision_settings.collision_quality=3; m.collision_settings.use_self_collision=False; st.air_damping=3; m.point_cache.frame_end=frames
  sc.frame_start=1; sc.frame_end=frames
  for f in range(1,frames+1): sc.frame_set(f)
  dg=bpy.context.evaluated_depsgraph_get(); e=o.evaluated_get(dg).data; a=np.empty(len(e.vertices)*3,'f'); e.vertices.foreach_get('co',a); a=a.reshape(-1,3).astype(float); Q=np.stack([a[:,0],a[:,2],-a[:,1]],-1); bad=~np.isfinite(Q).all(1)|(np.linalg.norm(Q-P,axis=1)>.12); print(name,len(F),'maus',bad.sum()); Q[bad]=P[bad]; Q=P.copy() if bad.mean()>.1 else Q; Q=smooth_attr(F,len(Q),Q,1); bpy.data.objects.remove(o); bpy.data.objects.remove(c); return Q,F,W
def border(F):
  from collections import Counter
  C=Counter(); D={}
  for f in F:
    for i in range(len(f)): a,b=f[i],f[(i+1)%len(f)]; C[(min(a,b),max(a,b))]+=1; D[(min(a,b),max(a,b))]=(a,b)
  nx={D[e][0]:D[e][1] for e,n in C.items() if n==1}; L=[]
  while nx:
    a,b=nx.popitem(); l=[a,b]
    while b in nx: b=nx.pop(b); l.append(b)
    L.append(l[:-1] if l[0]==l[-1] else l)
  return L
def band(V,L,N,w,out=.003,down=None,thick=.005,sides=8,ex=1.):
  # remate redondo ao longo de uma borda (punho, bainha, gola)
  P=V[L]; n=len(L); 
  for _ in range(6): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
  T=np.roll(P,-1,0)-np.roll(P,1,0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; c=P.mean(0); O=P-c; ax=np.linalg.svd(O,full_matrices=False)[2][2]; ax=ax if down is None or ax@down>0 else -ax; O-=np.outer(O@ax,ax); O/=np.linalg.norm(O,axis=1,keepdims=True)+1e-9; Q=[];F=[]
  for i in range(n):
    for k in range(sides): a=2*math.pi*k/sides; ca,sa=math.cos(a),math.sin(a); e=.6; Q.append(P[i]+ax*(w/2*np.sign(ca)*abs(ca)**e)+O[i]*(out+thick*np.sign(sa)*abs(sa)**e))
  for i in range(n):
    for k in range(sides): a=i*sides+k; b=i*sides+(k+1)%sides; j=((i+1)%n)*sides; F.append([a,b,j+(k+1)%sides,j+k])
  return np.array(Q),F
def collar(V,L,up=.024,fall=.047,out=.026,gap=.16):
  # colarinho de camisa: pé, dobra e abas abertas à frente
  P=V[L]; 
  for _ in range(5): P=(np.roll(P,1,0)+2*P+np.roll(P,-1,0))/4
  c=P.mean(0); a=np.arctan2(P[:,0]-c[0],P[:,2]-c[2]); o=np.argsort(a); a=a[o];P=P[o]; A=np.linspace(-math.pi+.0,math.pi,97)[:-1]; per=lambda y:np.interp(A,np.concatenate([a-2*np.pi,a,a+2*np.pi]),np.tile(y,3)); P=np.stack([per(P[:,k]) for k in range(3)],1); i0=np.argsort(np.where(A<0,A+2*np.pi,A)); P=P[i0];A=np.mod(A[i0],2*np.pi); O=np.stack([np.sin(A),0*A,np.cos(A)],1); t=np.minimum(A,2*np.pi-A); k=t>gap*.35; P,O,t=P[k],O[k],t[k]; pt=np.exp(-((t-gap*.35)/.5)**2); Q=[]
  prof=[(-.006,.004),(.4,.0025),(.85,.002),(1.,.006),(.93,.0105)]; R=[P+np.outer(np.full(len(P),up*y),[0,1,0])+O*x for y,x in prof]
  for u in(.25,.5,.75,1): R.append(P+np.outer(up*.93-(fall+.018*pt)*u,[0,1,0])+O*(.0105+out*u**1.1*(1+.25*pt))[...,None] if np.ndim(out*u) else P+np.outer(up*.93-(fall+.018*pt)*u,[0,1,0])+O*(.0105+out*u**1.1*(1+.25*pt))[:,None])
  R.append(R[-1]-O*.004+np.array([0,.001,0])); R.append(R[4]-O*.004-np.array([0,.004,0])); n=len(P); V2=np.concatenate(R); F=[]
  for j in range(len(R)-1):
    for q in range(n-1): x=j*n+q; F.append([x,x+1,x+1+n,x+n])
  return V2,F
def strip(bv,x0,y0,y1,w,off=.003,n=26,z=.6):
  V=[];F=[]
  for j,y in enumerate(np.linspace(y0,y1,n)):
    for x,o in((-w,0),(-w*.9,off),(-w*.3,off),(w*.3,off),(w*.9,off),(w,0)):
      h=bv.ray_cast(Vector((x0+x,y,z)),Vector((0,0,-1))); q=np.array(h[0]) if h[0] else np.array([x0+x,y,.1]); V.append(q+np.array([0,0,o]))
  V=np.array(V); V[:,2]=smooth_attr([[j*6+k,j*6+k+1,j*6+k+7,j*6+k+6] for j in range(n-1) for k in range(5)],len(V),V[:,2:],1)[:,0]
  for j in range(n-1):
    for k in range(5): a=j*6+k; F.append([a,a+1,a+7,a+6] if y1>y0 else [a,a+6,a+7,a+1])
  return V,F
def shoe(p,i,P,col):
  # sapatilha a partir da forma do pé
  import scipy.spatial as ss
  id=[k for k in range(13380) if p.M[k,p.B.index(f'll{i}')]>.5 and P[k,1]<.085]; Q=P[id]; a=np.linspace(0,2*np.pi,49)[:-1]; h=Q[ss.ConvexHull(Q[:,[0,2]]).vertices]; c=(Q.min(0)+Q.max(0))/2; D=np.stack([np.cos(a),np.sin(a)],1); r=np.array([max(((h[:,[0,2]]-c[[0,2]])@d)) for d in D]); 
  pts=[]; 
  for d,rr in zip(D,r): k=min((((n@d)>1e-3)and (m/(n@d)) or 9) for n,m in zip(D,r)); pts.append(k)
  R0=np.array(pts); 
  for _ in range(2): R0=(np.roll(R0,1)+2*R0+np.roll(R0,-1))/4
  R0=R0+.009; pre=lambda k,z=0: np.stack([c[0]+D[:,0]*R0*k,np.zeros(48),c[2]+D[:,1]*R0*k],1)
  def loft(rings,cap=(1,1)):
    V=np.concatenate(rings); F=[]; n=48
    for j in range(len(rings)-1):
      for k in range(n): F.append([j*n+k,(j+1)*n+k,(j+1)*n+(k+1)%n,j*n+(k+1)%n])
    if cap[0]: F.append(list(range(n)))
    if cap[1]: F.append([(len(rings)-1)*n+k for k in range(n)][::-1])
    return V,F
  y=lambda A,h: A+np.array([0,h,0]); sole=loft([y(pre(.95),-.012),y(pre(1.03),-.008),y(pre(1.05),.004),y(pre(1.04),.016),y(pre(1.0),.02)])
  zt=c[2]+D[:,1]*R0; L=R0.max()*2; rings=[]; an=P[[k for k in range(13380) if p.M[k,p.B.index(f'll{i}')]>.5 and .095<P[k,1]<.115]]; ac=an.mean(0); ar=(an.max(0)-an.min(0))/2+.012
  for t in np.linspace(0,1,12):
    s=1-t; k=math.cos(t*math.pi/2)**.45 if t<1 else 0; base=y(pre(1.0),.018); el=np.stack([ac[0]+D[:,0]*ar[0],np.full(48,.105)+.008*D[:,1]*-1,ac[2]+D[:,1]*ar[2]],1); u=t**1.6; A=base*(1-u)+el*u; A[:,1]=.018+(.095)*(t**.8)*(1-.0*D[:,1]); fr=np.clip(D[:,1],0,1); A[:,1]-=fr*.02*math.sin(math.pi*t); rings.append(A)
  rings.append(rings[-1]*np.array([.0,1,.0])+np.stack([ac[0]+D[:,0]*ar[0]*.86,np.zeros(48),ac[2]+D[:,1]*ar[2]*.86],1)-np.array([0,.012,0])); up=loft(rings,(0,1)); laces=[]
  for j in range(4):
    t=.42+j*.13; z=ac[2]+ar[2]+.062-j*.018; yy=.066+j*.0115; x=np.linspace(-1,1,9); pt=np.stack([c[0]+(ac[0]-c[0])*t+x*.019,yy-.007*x**2,np.full(9,z)+.004*x**2],1); laces.append(lock(pt,.0032,.8,6,np.tile([0,1,.4],(9,1))))
  return sole,up,laces
