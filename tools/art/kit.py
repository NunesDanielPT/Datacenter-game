# Peças de rua para montar os prédios: janelas, varandas, portadas, telhas, toldos, contentores
import car
from car import *; from person import lock
from shapely.affinity import translate
bpy.ops.wm.read_factory_settings(use_empty=True); parts={}; rg=np.random.default_rng(4)
PAL.update({'stone':(0xd9cfba,.85,0,0),'frame':(0xf6f1e6,.5,0,0),'tint':(0xffffff,.75,0,1),'iron':(0x1d2023,.5,.4,0),'pot':(0xb5603a,.8,0,0),'leafk':(0x4f8a36,.8,0,0),'leaf2':(0x76aa48,.8,0,0),'fl1':(0xe0405a,.7,0,0),'fl2':(0xf7dfe6,.7,0,0),'cream':(0xf6efdf,.85,0,0),'rf1':(0xc4633c,.85,0,0),'rf2':(0xb0502e,.85,0,0),'rf3':(0xd37d50,.85,0,0),'white':(0xf4f2ea,.5,0,0),'wood':(0x8a6242,.7,0,0),'zinc':(0x9aa3a6,.45,.6,0),'tintd':(0xb8b8b8,.7,0,1)})
def new(): return Builder()
def ext(b,m,poly,z0,z1,sides=True,back=False):
  from shapely import constrained_delaunay_triangles as cdt
  for g in (poly.geoms if hasattr(poly,'geoms') else [poly]):
    if g.geom_type!='Polygon' or g.area<1e-6: continue
    V=[];F=[]
    for t in cdt(g).geoms: c=list(t.exterior.coords)[:-1]; c=c if t.exterior.is_ccw else c[::-1]; k=len(V); V+=[(x,y,z1) for x,y in c]; F.append([k,k+1,k+2])
    b.add(m,np.array(V),F,np.tile([0,0,1.],(len(V),1)))
    if back: b.add(m,np.array([(x,y,z0) for x,y,_ in V]),[f[::-1] for f in F],np.tile([0,0,-1.],(len(V),1)))
    if sides:
      for r in [g.exterior,*g.interiors]:
        c=np.array(r.coords)[:-1]; c=c if r.is_ccw==(r.equals(g.exterior)) else c[::-1]
        for i in range(len(c)):
          a,q=c[i],c[(i+1)%len(c)]; n=np.array([q[1]-a[1],-(q[0]-a[0]),0]); n/=np.linalg.norm(n)+1e-9; b.add(m,np.array([[*a,z0],[*q,z0],[*q,z1],[*a,z1]]),[[0,1,2,3]],np.tile(n,(4,1)))
def tube(b,m,P,r,n=6):
  P=np.array(P,float); V=[]; T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; up=np.array([0,0,1.]) if abs(T[0,2])<.7 else np.array([0,1.,0])
  for i in range(len(P)): N=np.cross(up,T[i]); N/=np.linalg.norm(N)+1e-9; B=np.cross(T[i],N); V+=[P[i]+r*(N*math.cos(a)+B*math.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
  b.add(m,np.array(V),[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(P)-1) for j in range(n)])
def arch(w,h,r,seg=9): X=np.linspace(-w/2,w/2,seg); return Polygon([(-w/2,-h/2),(w/2,-h/2)]+[(x,h/2-r+r*(1-(2*x/w)**2)) for x in X[::-1]])
# janela em arco: tapa os cantos do vão rectangular
for nm,w,h in(('winT',1.2,1.62),('winD',1.2,2.36)):
  b=new(); o=arch(w,h,.17); out=arch(w+.34,h+.20,.19); out=translate(out,0,.10); fr=out.difference(o); ext(b,'stone',fr.intersection(box(-9,-h/2-.01,9,9)),-.10,.07); ext(b,'stone',box(-w/2,h/2-.2,w/2,h/2+.02).difference(o),-.20,-.09,True)
  key=Polygon([(-.075,h/2-.03),(.075,h/2-.03),(.105,h/2+.24),(-.105,h/2+.24)]); ext(b,'stone',key,0,.11)
  ext(b,'frame',o.difference(o.buffer(-.075)),-.21,-.10); ext(b,'frame',box(-.045,-h/2,.045,h/2).intersection(o),-.2,-.105)
  for y in ([.30] if h<2 else [.52,-.30]): ext(b,'frame',box(-w/2,y-.022,w/2,y+.022).intersection(o),-.19,-.115)
  if h<2: b.rbox('stone',(0,-h/2-.05,.07),(w+.42,.11,.30),.035,seg=2)
  parts[nm]=b
# portadas (par aberto, encostado à parede), cor à escolha
b=new(); h=1.56; w=.58
for s in(-1,1):
  cx=s*(.60+.17+w/2+.02); 
  for q in(-1,1): b.rbox('tint',(cx+q*(w/2-.04),-.0,.085),(.08,h,.045),.012,seg=1)
  for y in(-h/2+.05,.05,h/2-.05): b.rbox('tint',(cx,y,.085),(w-.1,.09,.045),.012,seg=1)
  for i in range(17):
    y=-h/2+.14+i*(h-.28)/16; b.D.setdefault('tintd',[[],[],[],0]); V=np.array([[-w/2+.08,-.03,.012],[w/2-.08,-.03,.012],[w/2-.08,.03,-.014],[-w/2+.08,.03,-.014]])+[cx,y,.088]; b.add('tintd',V,[[0,1,2,3]])
parts['shut']=b
# varanda de ferro forjado
b=new(); W=.95; d=.62; b.rbox('stone',(0,-.06,.28),(2*W+.12,.14,d+.14),.045,seg=2)
for s in(-1,1): b.rbox('stone',(s*.62,-.22,.14),(.16,.24,.30),.05,seg=2)
th=np.array([(-W,0)]+[(-W+.18*(1-math.cos(t)),d-.18+.18*math.sin(t)) for t in np.linspace(0,math.pi/2,5)]+[(W-.18*(1-math.cos(t)),d-.18+.18*math.sin(t)) for t in np.linspace(math.pi/2,0,5)]+[(W,0)]); L=np.array([[x,0,z] for x,z in th])
for y,r in((.07,.014),(.98,.026),(.85,.011)): tube(b,'iron',L+[0,y,0],r,6)
seg=np.linalg.norm(np.diff(L,axis=0),axis=1); cu=np.concatenate([[0],np.cumsum(seg)])
for k,s in enumerate(np.arange(.10,cu[-1]-.03,.135)):
  p=np.array([np.interp(s,cu,L[:,i]) for i in range(3)]); t=np.linspace(0,1,6); o=p-[0,0,.05]; o=o/(np.linalg.norm(o)+1e-9); bul=.075*np.sin(t*math.pi)*np.exp(-((t-.32)/.33)**2); tube(b,'iron',np.stack([p[0]+o[0]*bul,.07+t*.90,p[2]+o[2]*bul],1),.0095,4)
  if k%2==0: a=np.linspace(0,2*math.pi,9); tube(b,'iron',np.stack([p[0]+.03*np.cos(a),np.full(9,.915)+.03*np.sin(a),np.full(9,p[2])],1),.006,4)
parts['balc']=b
# floreira
b=new(); b.rbox('pot',(0,0,0),(1.0,.17,.19),.03,seg=2)
for i in range(120):
  p=np.array([rg.uniform(-.5,.5),.10+abs(rg.normal(0,.08)),rg.normal(0,.075)]); dn_=rg.uniform()<.35; p=p-[0,rg.uniform(.05,.30),-.10] if dn_ else p; q=rg.normal(size=3); q[2]=abs(q[2])+.3; q/=np.linalg.norm(q); r=np.cross(q,[0,1,.3]); r/=np.linalg.norm(r); u=np.cross(q,r); z=rg.uniform(.028,.05)
  if i%5<3: b.add('leafk' if i%2 else 'leaf2',np.array([p-r*z*1.7,p-u*z*.8,p+r*z*1.7,p+u*z*.8]),[[0,1,2,3]],np.tile((q+[0,.6,.4])/np.linalg.norm(q+[0,.6,.4]),(4,1)))
  else: p=p+[0,.04,.035]; V=[p+np.array([0,.004,.014])]+[p+(np.array([1.,0,0])*math.cos(a)+np.array([0,1.,.2])*math.sin(a))*z*(1.1 if j%2 else .6) for j,a in enumerate(np.linspace(0,2*np.pi,11)[:-1])]; b.add('fl1' if (i//5)%3 else 'fl2',np.array(V),[[0,1+j,1+(j+1)%10] for j in range(10)])
parts['flow']=b
# faixa de telha com 1 m de largura: declive do beiral (z=0,y=0) até à cumeeira
b=new(); L=7.35; ny=9; nx=4; ro=.135
for i in range(nx):
  x=-.5+(i+.5)/nx
  for j in range(ny):
    t0=j/ny*L; l=L/ny*1.13; V=[]; m=5; ji=rg.normal(0,.007)
    for t,rr,li in((t0,ro*1.05,.07),(t0+l,ro*.86,.035)):
      for a in np.linspace(0,math.pi,m): V.append((x+rr*math.cos(a)+ji,rr*math.sin(a)*.95+li,-t))
    b.add(['rf1','rf2','rf3'][int(rg.integers(0,3))],V,[[a,a+1,a+1+m,a+m] for a in range(m-1)])
  if 1: V=[[x+ro*math.cos(a),ro*math.sin(a)*.95+.07,.0] for a in np.linspace(0,math.pi,5)]+[[x,.05,0]]; b.add('rf2',V,[[a,a+1,5] for a in range(4)])
b.add('rf2',[[-.5,.03,.02],[.5,.03,.02],[.5,.03,-L],[-.5,.03,-L]],[[0,1,2,3]]); parts['tile']=b
# cimalha: 1 m, perfil com degraus
b=new(); pr=[(0,-.34),(.05,-.34),(.07,-.27),(.12,-.24),(.13,-.17),(.22,-.13),(.24,-.05),(.36,-.01),(.38,.06),(.34,.09),(0,.09)]; V=[];
for x in(-.5,.5): V+=[[x,y,z] for z,y in pr]
n=len(pr); 
for k in range(n-1): q=np.array([V[k],V[n+k],V[n+k+1],V[k+1]]); b.add('stone',q,[[0,1,2,3]])
b.add('stone',np.array(V[:n]),[list(range(n))]); b.add('stone',np.array(V[n:]),[list(range(n))[::-1]]); parts['corn']=b
# toldo: módulo com uma risca de cor e uma creme, com abas redondas
b=new()
for k,m in((0,'tint'),(1,'cream')):
  x0=-.45+k*.45; w=.45; V=[];nz=7
  for i in range(nz):
    t=i/(nz-1); z=t*1.25; y=-t*.50-.05*math.sin(t*math.pi); 
    for u in range(5): V.append([x0+w*u/4,y+.018*math.sin(u/4*math.pi),z])
  F=[[i*5+u,(i+1)*5+u,(i+1)*5+u+1,i*5+u+1] for i in range(nz-1) for u in range(4)]; b.add(m,V,F); b.add(m,np.array(V)-[0,.012,0],[f[::-1] for f in F])
  a=np.linspace(0,math.pi,8); V=[[x0,-.50,1.25],[x0+w,-.50,1.25],[x0+w,-.60,1.262]]+[[x0+w/2+w/2*math.cos(q),-.60-.10*math.sin(q),1.265] for q in a[1:-1]]+[[x0,-.60,1.262]]; b.add(m,V,[list(range(len(V)))[::-1]]); b.add(m,np.array(V)-[0,0,.008],[list(range(len(V)))])
parts['awn']=b
# contentor de separação, cor à escolha
b=new(); st=[(0,.40,.36),(.05,.43,.40),(.95,.46,.42),(1.12,.47,.43)]; V=[];n=28
def sq(a,x,z,p=5): c,s=math.cos(a),math.sin(a); return x*np.sign(c)*abs(c)**(2/p),z*np.sign(s)*abs(s)**(2/p)
for y,x,z in st: V+=[[*sq(a,x,z)[:1],y+.05,sq(a,x,z)[1]] for a in np.linspace(0,2*np.pi,n+1)[:-1]]
b.add('tint',V,[[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n] for i in range(3) for j in range(n)]); V=[]
for t in np.linspace(0,1,6): k=math.cos(t*math.pi/2)**.7 if t<1 else 0; V+=[[sq(a,.50,.46)[0]*(.25+.75*k),1.17+.26*math.sin(t*math.pi/2),sq(a,.50,.46)[1]*(.25+.75*k)] for a in np.linspace(0,2*np.pi,n+1)[:-1]]
b.add('tintd',V,[[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n] for i in range(5) for j in range(n)]+[[5*n+j for j in range(n)][::-1]]); b.rbox('plastic',(0,1.17,0),(1.03,.05,.95),.02,seg=2); b.rbox('dark',(0,1.27,.415),(.52,.11,.05),.03,rx(-.35),3); b.rbox('white',(0,.72,.43),(.42,.36,.012),.03,seg=2); b.rbox('tint',(0,.72,.438),(.30,.05,.008),.003,seg=1); b.rbox('tint',(0,.80,.438),(.30,.05,.008),.003,seg=1); b.rbox('tint',(0,.64,.438),(.18,.05,.008),.003,seg=1)
for x in(-.36,.36): b.lathe('tyre',[(-.03,0),(-.03,.075),(.03,.075),(.03,0)],(x,.075,-.33),n=14)
b.rbox('plastic',(0,.95,.45),(.5,.035,.04),.015,seg=2); parts['bin']=b
# candeeiro de parede e chaminé
b=new(); tube(b,'iron',[(0,.16,0),(0,.36,.10),(0,.40,.26),(0,.30,.34)],.014,6); b.rbox('lamp',(0,.06,.34),(.17,.26,.17),.03,seg=2); b.lathe('iron',[(0,.14),(.09,.05),(.13,0)],(0,.19,.34),'y',n=6); b.lathe('iron',[(-.02,0),(-.02,.10),(.02,.10)],(0,-.08,.34),'y',n=6); parts['lamp']=b
b=new(); b.rbox('cream',(0,.75,0),(.72,1.7,.58),.04,seg=2); b.rbox('stone',(0,1.62,0),(.92,.13,.76),.04,seg=2); [b.lathe('rf1',[(0,.10),(.34,.08),(.34,.055),(0,.055)],(x,1.66,0),'y',n=12) for x in(-.18,.18)]; parts['chim']=b
# porta de casa, e vaso
b=new(); o=arch(1.2,2.45,.26,13); o=translate(o,0,1.225); out=translate(arch(1.56,2.66,.28,13),0,1.33); ext(b,'stone',out.difference(o).intersection(box(-9,0,9,9)),-.12,.09); ext(b,'tint',o,-.2,-.14,False)
for s in(-1,1):
  for y,hh in((.14,.60),(.90,.92)): b.rbox('tintd',(s*.29,y+hh/2,-.135),(.42,hh,.05),.03,seg=2)
b.rbox('tint',(0,1.0,-.12),(.05,2.0,.05),.015,seg=1); b.rbox('tint',(0,1.95,-.12),(1.2,.08,.05),.015,seg=1); ext(b,'glass',o.buffer(-.09).intersection(box(-9,2.02,9,9)),-.14,-.125,False); b.lathe('gold',[(0,.012),(.05,.012),(.06,.034),(.085,.036),(.10,.02),(.102,0)],(.10,1.02,-.11),'z',n=14); b.rbox('stone',(0,.06,.26),(1.62,.12,.52),.035,seg=2); parts['door']=b
# ---- versões leves, para ver ao longe ----
def fq(b,m,x0,y0,x1,y1,z,n=(0,0,1.)): b.add(m,np.array([[x0,y0,z],[x1,y0,z],[x1,y1,z],[x0,y1,z]]),[[0,1,2,3]],np.tile(np.array(n,float),(4,1)))
def bq(b,m,x0,y0,x1,y1,z0,z1): fq(b,m,x0,y0,x1,y1,z1); b.add(m,np.array([[x0,y1,z1],[x1,y1,z1],[x1,y1,z0],[x0,y1,z0]]),[[0,1,2,3]],np.tile([0,1.,0],(4,1))); b.add(m,np.array([[x0,y0,z0],[x1,y0,z0],[x1,y0,z1],[x0,y0,z1]]),[[0,1,2,3]],np.tile([0,-1.,0],(4,1))); b.add(m,np.array([[x1,y0,z1],[x1,y0,z0],[x1,y1,z0],[x1,y1,z1]]),[[0,1,2,3]],np.tile([1.,0,0],(4,1))); b.add(m,np.array([[x0,y0,z0],[x0,y0,z1],[x0,y1,z1],[x0,y1,z0]]),[[0,1,2,3]],np.tile([-1.,0,0],(4,1)))
for nm,w,h in(('winT_',1.2,1.62),('winD_',1.2,2.36)):
  b=new(); o=arch(w,h,.17,5); out=translate(arch(w+.34,h+.20,.19,5),0,.10); ext(b,'stone',out.difference(o).intersection(box(-9,-h/2-.01,9,9)),-.10,.07,False); ext(b,'stone',box(-w/2,h/2-.2,w/2,h/2+.02).difference(o),-.2,-.09,False)
  for x0,x1,y0,y1 in((-w/2,-w/2+.08,-h/2,h/2),(w/2-.08,w/2,-h/2,h/2),(-.045,.045,-h/2,h/2),(-w/2,w/2,-h/2,-h/2+.08),(-w/2,w/2,.28,.33)): fq(b,'frame',x0,y0,x1,y1,-.11)
  if h<2: bq(b,'stone',-w/2-.2,-h/2-.1,w/2+.2,-h/2,0,.2)
  parts[nm]=b
b=new()
for s in(-1,1): cx=s*(.60+.17+w/2-.6+.31); bq(b,'tint',s*1.08-.29,-.78,s*1.08+.29,.78,.06,.10); fq(b,'tintd',s*1.08-.21,-.68,s*1.08+.21,.68,.103)
parts['shut_']=b
b=new(); bq(b,'stone',-1.0,-.13,1.0,.01,0,.72)
for y in(.07,.98): bq(b,'iron',-.95,y-.02,.95,y+.02,.60,.64); [bq(b,'iron',s*.95-.02,y-.02,s*.95+.02,y+.02,0,.62) for s in(-1,1)]
for x in np.linspace(-.93,.93,13): fq(b,'iron',x-.012,.07,x+.012,.98,.62)
parts['balc_']=b
b=new(); bq(b,'pot',-.5,-.085,.5,.085,-.09,.10)
for i in range(16): p=np.array([rg.uniform(-.48,.48),.10+abs(rg.normal(0,.07)),rg.uniform(-.05,.14)]); z=.085; b.add(['leafk','fl1','leaf2','fl1'][i%4],np.array([p+[-z,0,0],p+[0,-z*.8,.03],p+[z,0,0],p+[0,z*.8,.0]]),[[0,1,2,3]],np.tile([0,.6,.8],(4,1)))
parts['flow_']=b
b=new()
for i in range(4):
  x=-.5+(i+.5)/4
  for j in range(3):
    V=[]; c=['rf1','rf2','rf3','rf1'][(i*2+j)%4]
    for t in(j/3*7.35,(j+1)/3*7.35): V+=[[x-.125,.03,-t],[x,.17,-t],[x+.125,.03,-t]]
    b.add(c,V,[[0,1,4,3],[1,2,5,4]])
  b.add('rf2',[[x-.125,.03,0],[x+.125,.03,0],[x,.17,0]],[[0,1,2]])
parts['tile_']=b
b=new()
for k,m in((0,'tint'),(1,'cream')): x0=-.45+k*.45; b.add(m,[[x0,0,0],[x0+.45,0,0],[x0+.45,-.3,.62],[x0,-.3,.62],[x0+.45,-.5,1.25],[x0,-.5,1.25]],[[3,2,1,0],[5,4,2,3]]); fq(b,m,x0,-.66,x0+.45,-.5,1.26)
parts['awn_']=b
b=new(); bq(b,'cream',-.36,-.1,.36,1.6,-.29,.29); fq(b,'cream',.36,-.1,-.36,1.6,-.29,(0,0,-1)); bq(b,'stone',-.46,1.55,.46,1.68,-.38,.38); parts['chim_']=b
for q,b in parts.items(): print(q,sum(len(f)-2 for d in b.D.values() for f in d[1]),end=' ')
export('/tmp/glb/kit.bin',parts)
