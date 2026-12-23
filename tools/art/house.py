from car import *; from person import lock
bpy.ops.wm.read_factory_settings(use_empty=True); b=Builder()
W,D,H=8.4,7.0,6.5; F0=0. # fachada em z=0, casa para -z
def ext(m,poly,z0,z1,bev=0):
  from shapely import constrained_delaunay_triangles as cdt
  for g in (poly.geoms if hasattr(poly,'geoms') else [poly]):
    V=[];F=[]
    for t in cdt(g).geoms: c=list(t.exterior.coords)[:-1]; c=c if t.exterior.is_ccw else c[::-1]; k=len(V); V+=[(x,y,z1) for x,y in c]; F.append([k,k+1,k+2])
    b.add(m,np.array(V),F,np.tile([0,0,1.],(len(V),1)))
    for r in [g.exterior,*g.interiors]:
      c=np.array(r.coords)[:-1]; c=c if r.is_ccw==(r is g.exterior) else c[::-1]
      for i in range(len(c)):
        a,q=c[i],c[(i+1)%len(c)]; n=np.array([q[1]-a[1],-(q[0]-a[0]),0]); n/=np.linalg.norm(n)+1e-9; b.add(m,np.array([[*a,z0],[*q,z0],[*q,z1],[*a,z1]]),[[0,1,2,3]],np.tile(n,(4,1)))
def arch(cx,y0,w,h,r): # abertura com topo em arco abatido
  X=np.linspace(-w/2,w/2,17); return Polygon([(cx-w/2,y0)]+[(cx+w/2,y0)]+[(cx+x,y0+h+r*(1-(2*x/w)**2)) for x in X[::-1]])
door=arch(-2.55,0,1.25,2.25,.28); w1=arch(.35,.95,1.35,1.35,.2); w2=arch(2.75,.95,1.35,1.35,.2); ups=[arch(x,3.55,1.1,2.0,.16) for x in(-2.55,.1,2.75)]
op=[door,w1,w2]+ups; wall=box(-W/2,0,W/2,H).difference(unary_union(op)); ext('wall',wall,-.35,0)
for x in(-W/2,W/2): b.add('wall',np.array([[x,0,-D],[x,0,-.0],[x,H,-.0],[x,H,-D],[x,H+1.75,-D/2]]),[[0,1,2,4,3]] if x>0 else [[1,0,3,4,2]])
b.add('wall',np.array([[W/2,0,-D],[-W/2,0,-D],[-W/2,H,-D],[W/2,H,-D]]),[[0,1,2,3]])
# soco e cunhais em pedra
ext('stone',box(-W/2-.05,0,W/2+.05,.62).difference(unary_union([door])),-.1,.07); ext('stone',box(-W/2-.06,.62,W/2+.06,.70).difference(door),-.1,.10)
for s in(-1,1):
  for i in range(11): b.rbox('stone',(s*(W/2-.17+(.05 if i%2 else 0)),1.0+i*.5,-.05),(.52 if i%2 else .40,.46,.36),.03)
b.rbox('stone',(0,3.12,.03),(W+.1,.16,.28),.05,seg=4)
# cimalha em degraus
for y,d,h in((H-.34,.12,.12),(H-.2,.22,.14),(H-.05,.36,.16)): b.rbox('stone',(0,y,d/2-.12),(W+d*1.6,h,d+.24),.04,seg=4)
def frame(o,t=.17,z=.075): ext('stone',o.buffer(t,join_style=2).intersection(box(-9,o.bounds[1]-.0,9,9)).difference(o),-.12,z)
for o in op: frame(o)
from shapely.affinity import translate
def window(o,col='white',shut=False,sill=True):
  x0,y0,x1,y1=o.bounds; cx=(x0+x1)/2; ext(col,o.difference(o.buffer(-.07)),-.26,-.13); ext('glass',o,-.24,-.20); ext(col,box(cx-.045,y0,cx+.045,y1).intersection(o),-.24,-.13)
  for y in np.linspace(y0,y1-.1,4 if y1-y0>1.7 else 3)[1:]: ext(col,box(x0,y-.02,x1,y+.02).intersection(o),-.22,-.15)
  ext('room',o,-.36,-.34); 
  if sill: b.rbox('stone',(cx,y0-.05,.07),(x1-x0+.42,.11,.32),.035,seg=4)
for o in(w1,w2): window(o)
for o in ups: window(o,sill=False)
# portadas de madeira
def shutter(x,y0,h,w,ang,s):
  R=ry(s*ang); piv=np.array([x,0,.09]); 
  def P(m,c,d,r=.012): b.rbox(m,piv+np.array(R)@np.array([s*(w/2)+c[0],0,c[2]])+np.array([0,c[1],0]),d,r,R)
  for q in(-1,1): P('shut',(q*(w/2-.045),y0+h/2,0),(.09,h,.05))
  for y in(.05,h/2,h-.05): P('shut',(0,y0+y,0),(w-.1,.10,.05))
  n=int((h-.2)/.075); 
  for i in range(n): 
    y=y0+.12+i*(h-.24)/(n-1); Rm=np.array(R)@np.array(rx(.6)); b.rbox('shut',piv+np.array(R)@np.array([s*(w/2),0,0])+np.array([0,y,0]),(w-.16,.062,.012),.004,Rm,1)
for cx in(.35,2.75):
  for s in(-1,1): shutter(cx+s*.87,.98,1.42,.62,.10,s)
# porta
ext('white',door.buffer(.05).difference(door.buffer(-.07)).intersection(box(-9,0,9,9)),-.24,-.07); ext('door',door.buffer(-.02),-.24,-.17); 
for sx in(-1,1):
  for y,h in((.18,.62),(.95,.9)): b.rbox('door2',(-2.55+sx*.30,y+h/2,-.165),(.42,h,.05),.03,seg=4)
b.rbox('door',(-2.55,1.1,-.15),(.05,2.15,.05),.015); ext('glass',arch(-2.55,2.02,1.05,.23,.24),-.17,-.155); b.rbox('door',(-2.55,1.98,-.15),(1.2,.07,.05),.015); b.lathe('brass',[(0,.012),(.05,.012),(.06,.034),(.085,.036),(.10,.02),(.102,0)],(-2.42,1.08,-.14),'z',n=20); b.rbox('stone',(-2.55,.07,.28),(1.7,.14,.55),.04,seg=4)
# varandas de ferro forjado com flores
def tube(m,P,r,n=8):
  P=np.array(P,float); V=[];F=[]; T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); up=np.array([0,0,1.]) if abs(T[0,2])<.7 else np.array([0,1.,0])
  for i in range(len(P)): N=np.cross(up,T[i]); N/=np.linalg.norm(N)+1e-9; B=np.cross(T[i],N); V+=[P[i]+r*(N*math.cos(a)+B*math.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
  b.add(m,np.array(V),[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(P)-1) for j in range(n)])
rg=np.random.default_rng(4)
for cx in(-2.55,.1,2.75):
  y=3.38; w=.95; d=.62; b.rbox('stone',(cx,y,.28),(2*w+.12,.15,d+.14),.045,seg=4)
  for s in(-1,1): b.rbox('stone',(cx+s*.62,y-.2,.14),(.16,.28,.30),.06,seg=4)
  th=np.concatenate([[(-w,0)],[(-w,d-.18)],[(-w+.18*(1-math.cos(t)),d-.18+.18*math.sin(t)) for t in np.linspace(.2,math.pi/2,6)],[(w-.18*(1-math.cos(t)),d-.18+.18*math.sin(t)) for t in np.linspace(math.pi/2,.2,6)],[(w,d-.18)],[(w,0)]]); L=np.array([[cx+x,0,z] for x,z in th])
  for yy,r in((y+.14,.013),(y+.98,.024),(y+.86,.011)): tube('iron',L+[0,yy,0],r)
  seg=np.linalg.norm(np.diff(L,axis=0),axis=1); cu=np.concatenate([[0],np.cumsum(seg)]); 
  for k,s in enumerate(np.arange(.09,cu[-1]-.03,.115)):
    p=np.array([np.interp(s,cu,L[:,i]) for i in range(3)]); t=np.linspace(0,1,9); o=(p-[cx,0,0]); o=o/(np.linalg.norm(o)+1e-9); bul=.07*np.sin(t*math.pi)*np.exp(-((t-.32)/.33)**2); tube('iron',np.stack([p[0]+o[0]*bul,y+.1+t*.88,p[2]+o[2]*bul],1),.0085,6)
    if k%2==0: a=np.linspace(0,2*math.pi,13); tube('iron',np.stack([p[0]+.028*np.cos(a),np.full(13,y+.92)+.028*np.sin(a),np.full(13,p[2])],1),.005,5)
  if cx!=.1 or 1:
    b.rbox('pot',(cx,y+1.02,d+.10),(1.25,.17,.19),.03,seg=4)
    for i in range(210):
      p=np.array([cx+rg.uniform(-.62,.62),y+1.12+abs(rg.normal(0,.075)),d+.10+rg.normal(0,.075)]); dn=rg.uniform()<.35; p=p-[0,rg.uniform(.05,.32),-.09] if dn else p; q=rg.normal(size=3); q/=np.linalg.norm(q); r=np.cross(q,[0,1,.3]); r/=np.linalg.norm(r); u=np.cross(q,r); z=rg.uniform(.022,.042); 
      if i%3: b.add('leaf',np.array([p-r*z*1.6,p-u*z*.7,p+r*z*1.6,p+u*z*.7]),[[0,1,2,3],]); b.add('leaf',np.array([p-r*z*1.6,p+u*z*.7,p+r*z*1.6,p-u*z*.7]),[[0,1,2,3]])
      else:
        p=p+[0,.035,.03]; V=[p+np.array([0,.004,.012])]; [V.append(p+(np.array([1.,0,0])*math.cos(a)+np.array([0,1.,.2])*math.sin(a))*z*(1.15 if j%2 else .62)) for j,a in enumerate(np.linspace(0,2*np.pi,11)[:-1])]; b.add('flower' if (i//3)%4 else 'flower2',np.array(V),[[0,1+j,1+(j+1)%10] for j in range(10)])
# empenas dos dois lados
for q in(-1,1):
  x=q*W/2; zz=-.02; Pn=np.array([[x,0,-D],[x,0,zz],[x,H,zz],[x,H+1.74,-D/2],[x,H,-D]]); b.add('wall',Pn,[[0,1,2,3,4] if q<0 else [4,3,2,1,0]],np.tile([q*1.,0,0],(5,1)))
b.add('wall',np.array([[-W/2,0,-D],[W/2,0,-D],[W/2,H,-D],[-W/2,H,-D]]),[[3,2,1,0]],np.tile([0,0,-1.],(4,1)))
# telhado de telha canudo
pitch=math.atan2(1.75,D/2); Lr=(D/2+.55)/math.cos(pitch)
for side in(1,-1):
  nx=38; ny=11
  for i in range(nx):
    x=-W/2-.35+(W+.7)*(i+.5)/nx; 
    for j in range(ny):
      t0=j/ny*Lr; l=Lr/ny*1.14; V=[]; ro=.118; m=7; jit=rg.normal(0,.006)
      for k,(tt,rr,lift) in enumerate(((t0,ro*.86,.028),(t0+l,ro*1.04,.052))):
        for a in np.linspace(0,math.pi,m): V.append((x+rr*math.cos(a)+jit,rr*math.sin(a)*.9+lift,tt))
      V=np.array(V); yy=V[:,1]; tt=V[:,2]; P=np.stack([V[:,0],H+1.83-tt*math.sin(pitch)+yy*math.cos(pitch),-D/2+side*(tt*math.cos(pitch)+yy*math.sin(pitch))],1); F=[[a,a+1,a+1+m,a+m] for a in range(m-1)]; F=F if side<0 else [f[::-1] for f in F]; b.add(['roof','roof2','roof3'][int(rg.integers(0,3))],P,F)
      if j==ny-1: c=P[m:].mean(0); b.add('roof3',np.concatenate([P[m:],P[m:]*[1,1,1]-[0,.03,side*.02]]),[[a,a+1,a+1+m,a+m] for a in range(m-1)]+[[a+m,a+1+m,a+1,a] for a in range(m-1)])
  z1=-D/2+side*(D/2+.55); y1=H+1.83-Lr*math.sin(pitch); V=np.array([[-W/2-.36,H+1.84,-D/2],[W/2+.36,H+1.84,-D/2],[W/2+.36,y1,z1],[-W/2-.36,y1,z1]]); b.add('roof3',V,[[3,2,1,0]] if side>0 else [[0,1,2,3]]); b.add('wood',V-[0,.07,0],[[0,1,2,3]] if side>0 else [[3,2,1,0]])
tube('roof2',[(-W/2-.38,H+1.88,-D/2),(0,H+1.88,-D/2),(W/2+.38,H+1.88,-D/2)],.12,12)
b.rbox('wall',(2.2,H+1.9,-2.4),(.75,1.7,.6),.04); b.rbox('stone',(2.2,H+2.75,-2.4),(.92,.12,.77),.04); [b.lathe('roof',[(0,.09),(.32,.075),(.32,.055),(.0,.055)],(2.02+i*.36,H+2.8,-2.4),'y',n=16) for i in(0,1)]
tube('zinc',[(-W/2-.4,H+.10,.60),(W/2+.4,H+.10,.60)],.075,12); tube('zinc',[(W/2+.0,H+.05,.58),(W/2+.0,H-.35,.30),(W/2-.02,H-.6,.13),(W/2-.02,3,.13),(W/2-.02,.25,.13)],.045,12)
# lanterna, número, caixa do correio
tube('iron',[(-1.55,2.55,.05),(-1.55,2.78,.18),(-1.55,2.80,.32),(-1.55,2.68,.36)],.014,8); b.rbox('lampg',(-1.55,2.45,.36),(.17,.26,.17),.03); b.lathe('iron',[(0,.13),(.09,.05),(.12,0)],(-1.55,2.58,.36),'y',n=6); b.lathe('iron',[(-.02,.0),(-.02,.10),(0.01,.10)],(-1.55,2.31,.36),'y',n=6); b.rbox('tile',(-3.55,1.85,.012),(.26,.20,.03),.01); b.rbox('shut',(-3.55,1.3,.06),(.30,.20,.11),.03)
C={'wall':0xe8b04e,'stone':0xd8cfbd,'white':0xf4efe4,'glass':0x24343e,'room':0x3a2f28,'shut':0x2f6b62,'door':0x2f6b62,'door2':0x3a7d72,'brass':0xd0a040,'iron':0x1c1f22,'pot':0xb5603a,'leaf':0x4f8a36,'flower':0xe0405a,'flower2':0xf6d9e0,'roof':0xc4633c,'roof2':0xb5532f,'roof3':0xd0784a,'wood':0x7a5638,'zinc':0x9aa3a6,'lampg':0xffe2a8,'tile':0x3a6fb0}
O=b.objs({k:mat(k,c,.08 if k=='glass' else .25 if k in('brass','tile') else .75,metal=1 if k=='brass' else 0) for k,c in C.items()},'house'); print('faces',sum(len(o.data.polygons) for o in O)); 0
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.ops.export_scene.gltf(filepath='/tmp/glb/house.glb',use_selection=True,export_format='GLB')
