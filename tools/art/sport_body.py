import numpy as np
WZ=[1.24,-1.16]; WY=.31
# por estação: [baixo-centro, baixo-lado, soleira, barriga, cintura, ombro, janela, borda tejadilho, tejadilho, centro]
def S(z,yb,w,yw,ys,wb,ybl,wr,yr,yt,hood=0):
  a=[(0,yb),(w*.80,yb),(w*.965,yb+.075),(w,yw),(wb,ys),(wb-.035,ys+.03)]
  if hood: a+=[(wb-.10-.0,ys+(yt-ys)*.52),(wb*.72,ys+(yt-ys)*.80),(wb*.42,ys+(yt-ys)*.96),(0,yt)]
  else: a+=[((wb-.045)*.45+wr*.55,ys*.45+yr*.55),(wr,yr),(wr*.55,yt-.012),(0,yt)]
  return (z,a)
st=[S(1.98,.30,.52,.42,.50,.50,0,0,0,.545,1),S(1.955,.24,.66,.43,.56,.62,0,0,0,.62,1),S(1.86,.20,.77,.45,.62,.73,0,0,0,.69,1),S(1.6,.185,.83,.48,.69,.79,0,0,0,.77,1),S(1.22,.18,.86,.50,.745,.82,0,0,0,.83,1),S(.86,.18,.865,.51,.775,.825,0,0,0,.875,1),
 S(.62,.18,.865,.51,.785,.825,0,.76,.86,.935),S(.30,.18,.865,.51,.795,.825,0,.67,1.05,1.12),S(-.02,.18,.866,.51,.80,.826,0,.61,1.155,1.22),S(-.35,.18,.866,.51,.81,.828,0,.58,1.19,1.25),S(-.75,.185,.868,.52,.83,.83,0,.57,1.155,1.215),S(-1.16,.19,.87,.53,.85,.82,0,.565,1.05,1.105),S(-1.5,.21,.85,.55,.86,.79,0,.57,.935,.97),S(-1.72,.24,.80,.56,.85,.74,0,.56,.875,.89),S(-1.83,.28,.72,.56,.79,.66,0,.50,.80,.815),S(-1.87,.34,.60,.55,.70,.55,0,.42,.71,.72)]
st=sorted(st,key=lambda q:q[0]); VK=[0,.10,.17,.28,.42,.46,.60,.74,.86,1]
B=Body(st,VK,[(z,WY) for z in WZ],.028,.355); b=Builder(); Z0,Z1=st[0][0],st[-1][0]
uz=np.unique(np.round(np.concatenate([np.linspace(Z0,Z1,dn(62)),[Z0+.004,Z0+.012,Z1-.004,Z1-.012]]),5)); vv=np.linspace(0,1,dn(42)); full=box(Z0,0,Z1,1)
wheelcut=unary_union([Polygon(B.side([(z+.355*math.cos(a),max(.0,WY+.355*math.sin(a))) for a in np.linspace(0,math.pi,40)],.02,.6)+[(z-.355,0),(z+.355,0)]) for z in WZ])
win=lambda pts,r=.05: Polygon(B.side(dens(rpoly(pts,r)),.40,.78))
W1=win([(.43,.868),(.02,1.115),(-.42,1.15),(-.42,.875)],.04); W2=win([(-.49,.88),(-.49,1.148),(-.82,1.10),(-1.10,.965),(-1.04,.905)],.04)
# para-brisas e óculo traseiro: directos em (z,v)
ws=lambda pts,r=.03: rnd(Polygon(pts+[(z,1.2) for z in (pts[-1][0],pts[0][0])]),r).intersection(full)
F1=ws([(.68,.70),(.58,.735),(.30,.785),(-.02,.80)]+[]); F2=ws([(-1.46,.76),(-1.25,.785),(-1.0,.80),(-.84,.805)])
glass=unary_union([W1,W2,F1,F2]); seal=glass.buffer(.0,1)
def grow(p,d): # borda uniforme em metros aproximados
  from shapely.affinity import scale
  return scale(scale(p,1,1.9,origin=(0,0)).buffer(d,8),1,1/1.9,origin=(0,0))
seal=unary_union([grow(g,.016) for g in (W1,W2,F1,F2)]).intersection(full).difference(glass)
line=lambda pts,w=.0045: grow(LineString(B.side(dens(pts,8)[:-8]+[pts[-1]],.12,.8)),w)
doors=line([(.46,.85),(.54,.72),(.56,.42),(.50,.245),(-.46,.245),(-.48,.55),(-.46,.86)])
hoodl=grow(LineString([(.72,.655),(1.2,.60),(1.62,.565),(1.86,.60),(1.885,.8),(1.89,1.0)]),.0045); tailg=grow(LineString([(-1.50,1.0),(-1.51,.72),(-1.66,.64),(-1.78,.62),(-1.82,.8),(-1.822,1.0)]),.0045)
el=lambda cx,cy,a,c,n=48,rot=0:[(cx+a*math.cos(t)*math.cos(rot)-c*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+c*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
hl=gr=Polygon()
tl=Polygon(B.side(dens(rpoly([(-1.70,.66),(-1.835,.66),(-1.845,.755),(-1.70,.79)],.02)),.2,.75)).buffer(0)
low=box(Z0,0,Z1,.155).difference(wheelcut); lowf=Polygon([(1.70,0),(Z1,0),(Z1,.26),(1.90,.25),(1.78,.20),(1.62,.155),(1.62,0)]); lowr=Polygon([(-1.52,0),(Z0,0),(Z0,.25),(-1.76,.235),(-1.6,.18),(-1.52,.155)])
plastic=unary_union([low,lowf,lowr]).difference(unary_union([wheelcut,gr,hl,tl])); arches=grow(wheelcut,.028).difference(wheelcut).intersection(full); plastic=unary_union([plastic,arches])
gaps=Polygon() if car.DET<.5 else unary_union([doors,hoodl,tailg]).intersection(full).difference(unary_union([glass,seal,hl,gr,tl,plastic,wheelcut])); lampr=Polygon(); tlr=grow(tl,.008).difference(tl)
paint=full.difference(unary_union([glass,seal,gaps,hl,gr,tl,plastic,wheelcut,lampr,tlr]))
E=('seal',-.018)
b.region(B,'paint',paint,0,uz,vv,E); b.region(B,'glass',glass,-.007,uz,vv,('seal',-.02)); b.region(B,'seal',seal,-.003,uz,vv,E); b.region(B,'seal',gaps,-.012,uz,vv); b.region(B,'plastic',plastic,.004,uz,vv,E); b.region(B,'tail',tl,.004,uz,vv,E); b.region(B,'seal',tlr,-.002,uz,vv,E)
b.cap(B,'paint',Z1,1,.022); b.cap(B,'paint',Z0,-1,.012)
def lampat(x,y,r,k=.62,o=-.03):
  z,v=B.front([(x,y)],(1.3,Z1))[0]; p=B.P(z,v)[0]; n=B.N(z,v)[0]; b.lamp(p+n*o,r,n*k+np.array([0,.02,1-k]),dep=.42)
lampat(*(0.615, 0.60),(.135,.082),.55); lampat(*(0.62, 0.38),(.05,.035),.6,.004)
b.rbox('dark',(0,.36,1.955),(.92,.15,.09),.05,seg=6)
for y in(.325,.36,.395): b.rbox('plastic',(0,y,1.995),(.84,.010,.014),.004)
b.rbox('dark',(0,.20,1.93),(1.30,.03,.16),.012); b.rbox('dark',(.88,.215,-.02),(.035,.06,1.75),.015,mir=True); b.rbox('paint',(0,1.005,-1.70),(1.28,.028,.24),.012,rx(-.10),4); b.rbox('dark',(.42,.94,-1.68),(.035,.12,.10),.01,mir=True); b.rbox('dark',(0,.32,-1.86),(1.0,.14,.08),.03)
for x in(-.055,.055): b.lathe('dark',[(.60,.0),(.60,.0)],(0,0,0),n=6) if 0 else b.rbox('paint2',(x*2.2,.835,1.25),(.10,.004,1.0),.002,rx(.13)) if 0 else None
for z in WZ: # cavas
  liner(b,WY,z)
# puxadores, espelhos, matrícula, escovas, antena
for z,y in((-.30,.72),):
  q=B.P(z,B.side([(z,y)],.2,.45)[0][1])[0]; b.rbox('chrome',q+[.012,0,0],(.024,.03,.17),.011,mir=True); b.rbox('dark',q+[-.004,-.004,.02],(.016,.045,.12),.007,mir=True)
b.rbox('paint',(.95,.905,.44),(.20,.135,.12),.05,ry(-.12),5,mir=True); b.rbox('glass',(.95,.905,.385),(.165,.10,.02),.009,ry(-.12),mir=True); b.rbox('dark',(.85,.865,.455),(.10,.035,.06),.014,mir=True)
b.rbox('plate',(0,.50,-1.895),(.42,.10,.012),.004); b.rbox('plate',(0,.285,2.0),(.42,.09,.012),.004)
b.rbox('tail',(0,.72,-1.868),(.86,.03,.02),.008)
for x in(-.5,.06): b.rbox('dark',(x+.24,.905,.655),(.50,.010,.014),.004,rz(.03))
for x in(-.50,.50,-.40,.40): b.lathe('chrome',[(-1.93,.030),(-1.80,.030)],(x,.235,0),'z',n=16)
