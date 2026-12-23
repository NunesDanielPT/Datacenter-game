from car import *; from person import lock
bpy.ops.wm.read_factory_settings(use_empty=True); b=Builder()
def tube(m,pts,r,n=12,mir=False,cap=True):
  P=np.array(pts,float); t=np.linspace(0,1,len(P)); P=CubicSpline(t,P,axis=0)(np.linspace(0,1,max(2,len(P)*7))) if len(P)>2 else P; k=len(P); T=np.gradient(P,axis=0); T/=np.linalg.norm(T,axis=1,keepdims=True); r=np.interp(np.linspace(0,1,k),np.linspace(0,1,np.size(r)),np.atleast_1d(r)); V=[]; up=np.array([1.,0,0]) if abs(T[0,0])<.8 else np.array([0,1.,0])
  for i in range(k): N=up-T[i]*(up@T[i]); N/=np.linalg.norm(N); B=np.cross(T[i],N); V+=[P[i]+r[i]*(N*math.cos(a)+B*math.sin(a)) for a in np.linspace(0,2*np.pi,n+1)[:-1]]
  F=[[i*n+j,i*n+(j+1)%n,(i+1)*n+(j+1)%n,(i+1)*n+j] for i in range(k-1) for j in range(n)]
  if cap: F+=[list(range(n))[::-1],[(k-1)*n+j for j in range(n)]]
  (b.mirror if mir else b.add)(m,np.array(V),F)
def loft(m,S,n=36,p=2.3,mir=False,x0=0):
  # S: (z,y,meia-largura,meia-altura cima, baixo)
  z=np.array([s[0] for s in S]); C=PchipInterpolator(np.arange(len(S)),np.array(S),axis=0)(np.linspace(0,len(S)-1,len(S)*6)); V=[]
  for zz,y,w,h,l in C:
    for a in np.linspace(0,2*np.pi,n+1)[:-1]: c,s=math.cos(a),math.sin(a); V.append((x0+w*np.sign(c)*abs(c)**(2/p),y+(h if s>0 else l)*np.sign(s)*abs(s)**(2/p),zz))
  k=len(C); F=[[i*n+j,(i+1)*n+j,(i+1)*n+(j+1)%n,i*n+(j+1)%n] for i in range(k-1) for j in range(n)]+[list(range(n)),[(k-1)*n+j for j in range(n)][::-1]]; V=np.array(V); 
  if S[0][0]>S[-1][0]: F=[f[::-1] for f in F]
  (b.mirror if mir else b.add)(m,V,F)
def whl(z,R,w,rim):
  y=R; h=w/2; a=np.linspace(-1.25,1.25,13); pr=[(-h*.62,rim)]+[(h*math.sin(t),R-h*.9+h*.9*math.cos(t)) for t in a]+[(h*.62,rim)]; b.lathe('tyre',pr,(0,y,z),n=56)
  b.lathe('rim',[(-h*.6,rim+.003),(-h*.75,rim-.004),(-h*.55,rim-.02),(h*.55,rim-.02),(h*.75,rim-.004),(h*.6,rim+.003)],(0,y,z),n=56); b.lathe('paint2',[(-h*.76,rim-.003),(-h*.77,rim+.004)],(0,y,z),n=56)
  tube('rim',[(-.085,y,z),(.085,y,z)],.032,20)
  for i in range(5):
    A=2*math.pi*i/5+.2
    for d in(-.16,.16): tube('rim',[(d*.25,y+.03*math.cos(A),z+.03*math.sin(A)),(d*.12,y+(rim+.03)/2*math.cos(A+d*.7),z+(rim+.03)/2*math.sin(A+d*.7)),(0,y+(rim-.014)*math.cos(A+d),z+(rim-.014)*math.sin(A+d))],[.013,.010,.012],8)
def disc(z,y,r,xs):
  for x in xs: b.lathe('steel',[(-.003,r*.72),(-.003,r),(.003,r),(.003,r*.72),(-.003,r*.72)],(x,y,z),n=40)
R1,R2=.335,.33; Zf,Zr=.76,-.72; whl(Zf,R1,.12,.235); whl(Zr,R2,.17,.225); disc(Zf,R1,.155,(-.075,.075)); disc(Zr,R2,.115,(.09,))
# forqueta, guiador e guarda-lamas
D=np.array([0,.60,-.255]); D=D/np.linalg.norm(D)
for sx in(1,): 
  f=np.array([.098,R1,Zf]); tube('dark',[f-D*.03,f+D*.34],.030,14,True); tube('gold',[f+D*.32,f+D*.70],.026,14,True); b.rbox('dark',f+[.004,.02,-.075],(.035,.10,.06),.014,mir=True)
top=np.array([0,R1,Zf])+D*.70; b.rbox('dark',top+[0,-.01,.0],(.25,.032,.075),.014,rx(-.4)); b.rbox('dark',top-D*.17,(.25,.04,.075),.014,rx(-.4))
hb=top+[0,.055,-.015]; tube('dark',[hb,hb+[.10,.02,0],hb+[.22,.095,-.02],hb+[.40,.085,-.105]],.011,10,True); g=hb+np.array([.40,.085,-.105]); tube('tyre',[g+[-.115,.004,.03],g+[.01,0,-.003]],.0185,14,True); tube('steel',[g+[-.10,.0,.075],g+[-.02,-.004,.068],g+[.0,-.004,.055]],.006,8,True)
b.rbox('dark',hb+[.27,.115,.015],(.035,.03,.05),.01,mir=True); tube('dark',[hb+[.27,.12,0],hb+[.31,.27,.03]],.006,8,True); b.rbox('dark',hb+[.345,.30,.035],(.135,.085,.03),.022,ry(-.12),4,mir=True); b.rbox('glass',hb+[.345,.30,.018],(.115,.068,.008),.003,ry(-.12),mir=True)
b.rbox('dark',hb+[0,.055,.05],(.15,.095,.02),.014,rx(.5)); b.rbox('screen',hb+[0,.062,.040],(.13,.078,.008),.003,rx(.5))
for k,(a0,a1) in enumerate([(.35,2.35)]):
  A=np.linspace(a0,a1,22); V=[]; 
  for a in A:
    for x,dr in((-.075,-.03),(-.066,.0),(-.03,.012),(.03,.012),(.066,.0),(.075,-.03)): V.append((x,R1+(R1+.035+dr)*math.sin(a),Zf+(R1+.035+dr)*math.cos(a)))
  F=[[i*6+j,i*6+j+1,i*6+j+7,i*6+j+6] for i in range(21) for j in range(5)]; V=np.array(V); from dress import normals; N=normals(V,F); F=F if N[66]@(V[66]-[0,R1,Zf])>0 else [f[::-1] for f in F]; b.add('paint',V,F); b.add('dark',V-normals(V,F)*.004,[f[::-1] for f in F])
# quadro e motor
tube('paint2',[top-D*.10+[.03,0,-.03],(.12,.74,.14),(.135,.60,-.16),(.115,.40,-.26)],.021,12,True); tube('paint2',[(.05,.82,.36),(.125,.55,.36),(.13,.30,.18),(.12,.25,-.12),(.11,.36,-.27)],.016,12,True); tube('dark',[(.10,.68,-.18),(.105,.80,-.50),(.08,.90,-.84)],.014,10,True)
loft('engine',[(.30,.40,.05,.05,.05),(.28,.40,.125,.10,.11),(.10,.40,.155,.13,.14),(-.12,.40,.155,.13,.135),(-.25,.40,.12,.09,.10),(-.27,.40,.05,.04,.05)],p=4); 
for i in range(6): b.rbox('engine',(0,.53+i*.022,.10+i*.010),(.30-.004*i,.011,.24),.005,rx(-.42))
b.rbox('engine',(0,.685,.155),(.31,.07,.24),.03,rx(-.42),4); b.lathe('dark',[(.0,.085),(.02,.082),(.028,.07),(.03,0)],(.152,.40,.10),mir=True,n=36); b.lathe('steel',[(0,.05),(.036,.047),(.038,0)],(.152,.40,.10),mir=True,n=30); b.lathe('dark',[(0,.06),(.018,.055),(.02,0)],(.15,.39,-.12),mir=True,n=30)
b.rbox('dark',(0,.55,.375),(.34,.27,.05),.015,rx(.12)); [b.rbox('steel',(0,.45+i*.022,.402-(i-5)*.0027),(.29,.006,.01),.002) for i in range(10)]
for x in(.055,.0,-.055): tube('steel',[(x,.62,.27),(x*1.1,.55,.40),(x*1.1,.38,.36),(x*.9,.215,.20),(.0,.20,-.02)],.021,12)
tube('steel',[(0,.20,.02),(-.03,.20,-.22),(-.14,.25,-.42),(-.17,.36,-.60)],.027,14); loft('steel',[(-.52,.33,.03,.03,.03),(-.56,.345,.055,.065,.065),(-.80,.45,.062,.075,.075),(-.99,.535,.058,.07,.07),(-1.01,.545,.03,.035,.035)],p=2.6,x0=-.185); b.rbox('dark',(-.185,.44,-.77),(.135,.10,.22),.03,rx(.42),4)
# braço oscilante, amortecedor, corrente
tube('rim',[(.095,.39,-.24),(.115,.375,-.46),(.115,R2,Zr)],[.034,.03,.022],12,True); tube('red',[(0,.40,-.33),(0,.70,-.24)],.032,14); [b.lathe('red',[(-.006,.034),(-.006,.046),(.006,.046),(.006,.034)],(0,.43+i*.034,-.322+i*.0105),'y',n=20) for i in range(8)]
tube('dark',[(.13,.43,-.14),(.13,.385,-.72)],.008,6); tube('dark',[(.13,.33,-.14),(.13,.275,-.72)],.008,6); b.lathe('steel',[(-.004,.058),(.004,.058),(.004,.02)],(.13,R2,Zr),n=30)
# depósito, bicos laterais, banco, traseira
loft('paint',[(.40,.90,.05,.03,.05),(.385,.905,.115,.075,.09),(.30,.915,.185,.125,.125),(.14,.905,.205,.15,.125),(-.04,.88,.165,.13,.10),(-.17,.85,.105,.075,.06),(-.21,.835,.055,.03,.03)],p=2.5); b.lathe('chrome',[(0,.038),(.012,.036),(.014,0)],(0,1.055,.18),'y',n=28)
loft('paint2',[(.60,.80,.012,.03,.03),(.56,.80,.030,.085,.08),(.40,.76,.040,.12,.15),(.22,.72,.034,.10,.14),(.08,.70,.014,.04,.05)],p=2.6,mir=True,x0=.175)
loft('seat',[(-.10,.85,.06,.015,.03),(-.14,.85,.11,.03,.04),(-.30,.835,.145,.035,.05),(-.46,.84,.14,.04,.05),(-.54,.875,.115,.05,.05),(-.72,.90,.105,.045,.05),(-.86,.92,.07,.035,.04),(-.89,.92,.03,.015,.02)],p=2.7)
loft('paint',[(-.36,.77,.05,.03,.03),(-.42,.78,.135,.045,.05),(-.64,.83,.12,.05,.05),(-.86,.885,.08,.04,.035),(-.95,.91,.035,.02,.015)],p=2.6); b.rbox('tail',(0,.895,-.945),(.11,.035,.04),.012,rx(.3)); tube('dark',[(0,.85,-.86),(0,.70,-1.0)],.016,8); b.rbox('plate',(0,.66,-1.02),(.19,.15,.008),.004,rx(.25)); [b.rbox('amber',(.115,.78,-.955),(.07,.028,.03),.012,mir=True)]
tube('dark',[(.10,.86,-.62),(.15,.93,-.74),(.10,.965,-.93),(0,.965,-.95)],.011,10,True)
# farol, carenagem e vidro
loft('paint',[(.72,.985,.05,.05,.06),(.70,.985,.105,.10,.12),(.60,.985,.13,.13,.13),(.48,.985,.09,.10,.10),(.44,.985,.04,.04,.04)],p=2.5); b.lamp((.0,.965,.716),(.078,.062),(0,.05,1)); V=[];
for i in range(9):
  t=i/8
  for j in range(13): u=j/6-1; w=.115*(1-.35*t**2); V.append((u*w,1.08+.25*t,.625-.13*t-.055*u*u))
F=[[i*13+j,i*13+j+1,i*13+j+14,i*13+j+13] for i in range(8) for j in range(12)]; b.add('wind',np.array(V),F); b.add('wind',np.array(V)-[0,0,.004],[f[::-1] for f in F])
b.rbox('dark',(.155,.32,-.16),(.10,.022,.05),.01,mir=True); tube('dark',[(-.13,.30,-.10),(-.24,.03,-.16)],.011,8); b.rbox('dark',(-.245,.018,-.165),(.07,.012,.05),.005)
M=mats(0x1f6fc2,0xf0ece4); M.update(gold=mat('gold',0xd0a040,.25,metal=1),engine=mat('engine',0x3b3f44,.45,metal=.6),red=mat('red',0xd23a22,.4),wind=mat('wind',0x1d2a33,.05,0,1),screen=mat('screen',0x2fa8d8,.2)); M['seat']=mat('seat',0x2a2320,.75)
O=b.objs(M,'moto'); print('faces',sum(len(o.data.polygons) for o in O)); 
sh=studio(); sh((2.0,-2.2,1.15),(0,0,.58),50,'/tmp/m1.png'); sh((-2.1,2.0,1.3),(0,.05,.56),50,'/tmp/m2.png')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.ops.export_scene.gltf(filepath='/tmp/glb/moto.glb',use_selection=True,export_format='GLB')
