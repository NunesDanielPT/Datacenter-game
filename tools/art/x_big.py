# Viaturas grandes: autocarro, carro dos bombeiros e camião. Desenhadas a meia escala (o jogo multiplica por 2)
import car
from car import *
from shapely.geometry import box as BX
bpy.ops.wm.read_factory_settings(use_empty=True); PAL.update({'yel':(0xf4d23a,.45,0,0),'white':(0xf4f2ea,.45,0,2),'slat':(0xb9c0c4,.35,.7,0),'redm':(0xc02a1c,.5,0,0),'grey':(0x9aa2a8,.5,.3,0),'sign':(0xffb53a,.4,0,3)})
def tube(b,m,P,r,n=6):
  P=np.array(P,float); V=[]; T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True)+1e-9; up=np.array([0,0,1.]) if abs(T[0,2])<.7 else np.array([0,1.,0])
  for i in range(len(P)): N=np.cross(up,T[i]); N/=np.linalg.norm(N)+1e-9; B=np.cross(T[i],N); V+=[P[i]+r*(N*math.cos(a)+B*math.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
  b.add(m,np.array(V),[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(len(P)-1) for j in range(n)])
WR=.24
def common(b,L,wz,yb=.16,front=1.05):
  for z in wz:
    for s in(-1,1): b.lathe('dark',[(0,0),(0,WR+.045),(.004,WR+.045),(.004,0)] if s>0 else [(-.004,0),(-.004,WR+.045),(0,WR+.045),(0,0)],(s*.597,WR,z),'x',n=28)
  b.rbox('dark',(0,yb+.02,0),(1.1,.14,L-.1),.03,seg=2)
def lampf(b,x,y,z,r=.075,m='lamp'): b.lathe('chrome',[(0,r*1.18),(.02,r*1.18),(.026,r)],(x,y,z),'z',n=24); b.lathe(m,[(.012,r),(.03,r*.85),(.04,r*.5),(.042,0)],(x,y,z),'z',n=24)
def mirr(b,z,y): b.rbox('dark',(.67,y,z),(.09,.26,.05),.022,mir=True,seg=3); tube(b,'dark',[(.58,y+.13,z-.02),(.66,y+.15,z)],.012); tube(b,'dark',[(-.58,y+.13,z-.02),(-.66,y+.15,z)],.012)
def bus(b):
  L=4.2; wz=(1.28,-1.22); common(b,L,wz)
  b.rbox('paint',(0,.80,0),(1.2,1.26,L),.13,seg=5); b.rbox('white',(0,.36,0),(1.208,.10,L+.008),.03,seg=2)
  b.rbox('glass',(0,1.03,2.075),(1.08,.66,.07),.06,seg=4); b.rbox('dark',(0,1.375,2.06),(1.0,.12,.09),.03,seg=2); b.rbox('sign',(0,1.375,2.10),(.72,.075,.02),.006,seg=1); b.rbox('glass',(0,1.10,-2.08),(.98,.42,.05),.05,seg=3)
  for i in range(6): b.rbox('glass',(.597,1.05,1.62-i*.60),(.022,.44,.54),.05,seg=3,mir=False); 
  for i in range(6):
    z=1.62-i*.60
    if i in(0,3): # portas do lado do passeio
      b.rbox('dark',(-.598,.74,z),(.022,1.04,.52),.04,seg=2); [b.rbox('glass',(-.606,.80,z+q*.125),(.022,.86,.215),.03,seg=2) for q in(-1,1)]
    else: b.rbox('glass',(-.597,1.05,z),(.022,.44,.54),.05,seg=3)
  for s in(-1,1): lampf(b,s*.42,.50,2.09,.07); lampf(b,s*.42,.33,2.085,.04,'amber'); b.rbox('tail',(s*.49,.56,-2.10),(.10,.26,.03),.02,seg=2)
  b.rbox('dark',(0,.26,2.09),(1.16,.16,.09),.04,seg=3); b.rbox('dark',(0,.26,-2.09),(1.16,.16,.07),.04,seg=3); b.rbox('plate',(0,.27,2.14),(.24,.055,.008),.003,seg=1); b.rbox('plate',(0,.42,-2.11),(.24,.055,.008),.003,seg=1); mirr(b,1.98,1.02)
  b.rbox('white',(0,1.45,-.9),(.72,.10,.9),.04,seg=3); b.rbox('white',(0,1.45,.7),(.5,.08,.5),.04,seg=3)
  for x in(-.13,.13): tube(b,'dark',[(x-.12,.72,2.118),(x+.16,.74,2.122),(x+.20,.95,2.115)],.006,5)
def fire(b):
  L=3.8; wz=(1.18,-1.05); common(b,L,wz)
  b.rbox('paint',(0,.83,1.36),(1.2,1.22,1.08),.14,seg=5); b.rbox('paint',(0,.84,-.55),(1.2,1.20,2.72),.04,seg=3); b.rbox('dark',(0,.7,.80),(1.1,.95,.08),.01,seg=1)
  b.rbox('glass',(0,1.07,1.875),(1.06,.52,.06),.06,seg=4); b.rbox('glass',(.594,1.08,1.52),(.024,.42,.42),.05,seg=3,mir=True); b.rbox('glass',(.594,1.08,1.05),(.024,.42,.34),.05,seg=3,mir=True)
  for z in(1.29,.86): b.rbox('seal',(.601,.80,z),(.006,.98,.008),.002,seg=1,mir=True)
  for z in(1.40,.95): b.rbox('chrome',(.61,.74,z),(.02,.025,.12),.009,mir=True,seg=2)
  for i,z in enumerate((.42,-.36,-1.42)):
    w=.68 if i<2 else .82; b.rbox('dark',(.598,.92,z),(.012,.80,w+.04),.02,seg=1,mir=True)
    for k in range(13): b.rbox('slat',(.606,.57+k*.058,z),(.014,.052,w),.010,seg=1,mir=True)
    b.rbox('dark',(.617,.60,z),(.012,.03,.16),.006,seg=1,mir=True)
  b.rbox('white',(0,.44,0),(1.212,.11,L-.0),.012,seg=1); b.rbox('yel',(0,.355,0),(1.214,.045,L-.0),.008,seg=1)
  for s in(-1,1): lampf(b,s*.42,.62,1.895,.075); b.rbox('tail',(s*.50,.62,-1.905),(.09,.24,.03),.02,seg=2); lampf(b,s*.42,.45,1.90,.04,'amber')
  b.rbox('chrome',(0,.27,1.93),(1.2,.17,.13),.05,seg=4); b.rbox('dark',(0,.62,1.905),(.52,.15,.03),.03,seg=3); [b.rbox('chrome',(0,.575+i*.045,1.925),(.48,.012,.012),.004,seg=1) for i in range(3)]
  b.rbox('plate',(0,.27,2.0),(.24,.055,.008),.003,seg=1); mirr(b,1.80,1.08); b.rbox('dark',(0,.26,-1.92),(1.16,.14,.08),.03,seg=2)
  b.rbox('slat',(0,.92,-1.912),(.80,.80,.014),.02,seg=1); [b.rbox('dark',(0,.55+k*.075,-1.921),(.78,.006,.004),.001,seg=1) for k in range(11)]
  # escada no tejadilho, tambor de mangueira, canhão de água
  for s in(-1,1): tube(b,'slat',[(s*.20,1.62,1.45),(s*.20,1.62,-1.75)],.022,8); tube(b,'slat',[(s*.26,1.54,.55),(s*.26,1.54,-1.9)],.022,8)
  for i in range(19): tube(b,'slat',[(-.2,1.62,1.35-i*.17),(.2,1.62,1.35-i*.17)],.011,6)
  b.lathe('grey',[(-.16,0),(-.16,.17),(.16,.17),(.16,0)],(0,1.52,-.62),'y',n=24); b.rbox('dark',(0,1.50,.85),(.34,.12,.30),.03,seg=2); tube(b,'redm',[(.40,1.50,-.1),(.40,1.58,.0),(.40,1.64,.25)],.035,10)
  for s in(-1,1): tube(b,'chrome',[(s*.50,1.44,.7),(s*.50,1.53,.62),(s*.50,1.53,-1.7),(s*.50,1.44,-1.8)],.013,6)
  b.lathe('redm',[(-.10,0),(-.10,.17),(-.08,.17),(-.08,.13),(.08,.13),(.08,.17),(.10,.17),(.10,0)],(0,1.17,-1.93) if 0 else (-.40,1.56,.35),'z',n=20)
def truck(b):
  L=3.7; wz=(1.15,-1.0); common(b,L,wz)
  b.rbox('paint',(0,.70,1.35),(1.16,.98,.94),.13,seg=5); b.rbox('glass',(0,.93,1.80),(1.02,.44,.07),.06,seg=4); b.rbox('glass',(.574,.94,1.40),(.024,.36,.44),.05,seg=3,mir=True)
  b.rbox('white',(0,.96,-.52),(1.24,1.36,2.62),.05,seg=3); 
  for z in np.linspace(-1.7,.66,9): b.rbox('grey',(.622,.96,z),(.012,1.26,.018),.004,seg=1,mir=True)
  b.rbox('paint',(0,.52,-.52),(1.25,.16,2.625),.01,seg=1); b.rbox('grey',(0,.98,-1.835),(1.12,1.18,.02),.01,seg=1); b.rbox('dark',(0,.98,-1.848),(.012,1.18,.006),.002,seg=1)
  for x in(-.18,.18): tube(b,'chrome',[(x,.45,-1.86),(x,1.5,-1.86)],.010,6)
  for s in(-1,1): lampf(b,s*.42,.47,1.815,.075); b.rbox('tail',(s*.50,.34,-1.85),(.12,.08,.03),.015,seg=2); lampf(b,s*.42,.31,1.82,.038,'amber')
  b.rbox('dark',(0,.27,1.83),(1.14,.16,.10),.04,seg=3); b.rbox('dark',(0,.47,1.825),(.50,.13,.03),.03,seg=2); [b.rbox('chrome',(0,.43+i*.04,1.845),(.46,.010,.010),.003,seg=1) for i in range(3)]; b.rbox('plate',(0,.28,1.885),(.24,.055,.008),.003,seg=1); mirr(b,1.68,.93); b.rbox('paint',(0,1.24,1.25),(.9,.22,.5),.09,rx(.18),4)
parts={}
for DD in(1.0,.36):
  car.DET=DD; q='%d'%(DD<.5)
  for n,f in(('bus',bus),('fire',fire),('truck',truck)): b=Builder(); f(b); parts[n+q]=b
  w=Builder(); wheel(w,0,0,0,sp=8,style=0,one=True)
  for m in w.D: w.D[m][0]=[v*[1.25*WR/.31,WR/.31,WR/.31] for v in w.D[m][0]]
  parts['w'+q]=w
for n,b in parts.items(): print(n,sum(len(f)-2 for d in b.D.values() for f in d[1]))
export('/tmp/glb/v_big.bin',parts,{'r':WR,'w':{'bus':[1.28,-1.22],'fire':[1.18,-1.05],'truck':[1.15,-1.0]}})
M=mats(0xc4281c); M.update({k:mat(k,PAL[k][0],PAL[k][1],metal=PAL[k][2]) for k in PAL if k not in M}); sh=studio(n=10,res=(900,560))
for i,n in enumerate(('bus','fire','truck')):
  O=parts[n+'0'].objs(M,n); W=[]
  for z in {'bus':(1.28,-1.22),'fire':(1.18,-1.05),'truck':(1.15,-1.0)}[n]:
    for s in(-1,1):
      for o in parts['w0'].objs(M,'w'): o.location=(s*.548,-z,WR); o.scale=(s,1,1) if s>0 else (-1,1,1); W.append(o)
  sh((2.8,-3.9,1.7),(0,0,.75),42,f'/tmp/g{i}.png'); sh((-2.8,3.6,2.4),(0,0,.75),42,f'/tmp/g{i+3}.png'); [bpy.data.objects.remove(o) for o in O+W]
