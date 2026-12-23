import numpy as np
WZ=[1.13,-1.12]; WY=.31
# por estação: [baixo-centro, baixo-lado, soleira, barriga, cintura, ombro, janela, borda tejadilho, tejadilho, centro]
def S(z,yb,w,yw,ys,wb,ybl,wr,yr,yt,hood=0):
  a=[(0,yb),(w*.80,yb),(w*.965,yb+.075),(w,yw),(wb,ys),(wb-.035,ys+.03)]
  if hood: a+=[(wb-.10-.0,ys+(yt-ys)*.52),(wb*.72,ys+(yt-ys)*.80),(wb*.42,ys+(yt-ys)*.96),(0,yt)]
  else: a+=[((wb-.045)*.45+wr*.55,ys*.45+yr*.55),(wr,yr),(wr*.55,yt-.012),(0,yt)]
  return (z,a)
st=[S(1.80,.38,.46,.47,.585,.44,0,0,0,.655,1),S(1.775,.31,.60,.48,.655,.575,0,0,0,.735,1),S(1.68,.255,.72,.50,.735,.685,0,0,0,.835,1),S(1.42,.225,.785,.53,.805,.745,0,0,0,.915,1),S(1.10,.215,.812,.55,.85,.772,0,0,0,.965,1),S(.80,.21,.82,.56,.885,.785,0,0,0,1.0,1),
 S(.66,.21,.822,.56,.90,.788,0,.71,.975,1.055),S(.40,.21,.824,.56,.91,.79,0,.64,1.20,1.28),S(.14,.21,.826,.56,.915,.79,0,.60,1.35,1.425),S(-.12,.21,.826,.56,.918,.79,0,.585,1.405,1.478),S(-.48,.21,.826,.56,.92,.79,0,.58,1.415,1.49),S(-.84,.215,.824,.565,.92,.788,0,.575,1.385,1.46),S(-1.06,.22,.818,.57,.918,.782,0,.575,1.27,1.34),S(-1.26,.23,.81,.575,.912,.772,0,.60,1.06,1.10),
 S(-1.38,.235,.80,.575,.905,.762,0,0,0,1.01,1),S(-1.62,.26,.765,.57,.86,.725,0,0,0,.955,1),S(-1.78,.31,.69,.55,.78,.645,0,0,0,.87,1),S(-1.86,.35,.59,.53,.70,.54,0,0,0,.78,1),S(-1.885,.40,.47,.52,.63,.43,0,0,0,.70,1)]
st=sorted(st,key=lambda q:q[0]); VK=[0,.10,.17,.28,.42,.46,.60,.74,.86,1]
B=Body(st,VK,[(z,WY) for z in WZ],.028,.355); b=Builder(); Z0,Z1=st[0][0],st[-1][0]
uz=np.unique(np.round(np.concatenate([np.linspace(Z0,Z1,dn(62)),[Z0+.004,Z0+.012,Z1-.004,Z1-.012]]),5)); vv=np.linspace(0,1,dn(42)); full=box(Z0,0,Z1,1)
wheelcut=unary_union([Polygon(B.side([(z+.355*math.cos(a),max(.0,WY+.355*math.sin(a))) for a in np.linspace(0,math.pi,40)],.02,.6)+[(z-.355,0),(z+.355,0)]) for z in WZ])
win=lambda pts,r=.05: Polygon(B.side(dens(rpoly(pts,r)),.40,.78))
W1=win([(.50,.975),(.06,1.325),(-.40,1.36),(-.40,.975)]); W2=win([(-.47,.975),(-.47,1.36),(-.80,1.345),(-1.05,1.18),(-1.10,.985)],.07)
# para-brisas e óculo traseiro: directos em (z,v)
ws=lambda pts,r=.03: rnd(Polygon(pts+[(z,1.2) for z in (pts[-1][0],pts[0][0])]),r).intersection(full)
F1=ws([(.655,.735),(.58,.75),(.38,.79),(.14,.805)]+[]); F2=ws([(-1.27,.745),(-1.20,.765),(-1.07,.80),(-.93,.81)])
glass=unary_union([W1,W2,F1,F2]); seal=glass.buffer(.0,1)
def grow(p,d): # borda uniforme em metros aproximados
  from shapely.affinity import scale
  return scale(scale(p,1,1.9,origin=(0,0)).buffer(d,8),1,1/1.9,origin=(0,0))
seal=unary_union([grow(g,.016) for g in (W1,W2,F1,F2)]).intersection(full).difference(glass)
line=lambda pts,w=.0045: grow(LineString(B.side(dens(pts,8)[:-8]+[pts[-1]],.12,.8)),w)
doors=line([(.56,.93),(.62,.80),(.62,.45),(.56,.285),(-.42,.285),(-.435,.60),(-.435,.95)])
hoodl=grow(LineString([(.80,.655),(1.2,.60),(1.55,.565),(1.745,.60),(1.77,.8),(1.775,1.0)]),.0045); tailg=grow(LineString([(-1.36,1.0),(-1.365,.66),(-1.62,.62),(-1.76,.60),(-1.80,.66),(-1.81,1.0)]),.0045)
el=lambda cx,cy,a,c,n=48,rot=0:[(cx+a*math.cos(t)*math.cos(rot)-c*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+c*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
hl=gr=Polygon()
tl=Polygon()
low=box(Z0,0,Z1,.10).difference(wheelcut)
plastic=low; arches=grow(wheelcut,.020).difference(wheelcut).intersection(full)
strip=grow(LineString([(-1.74,.375),(-1.2,.375),(0,.37),(1.2,.375),(1.70,.375)]),.0075).difference(unary_union([wheelcut,arches]))
rooft=box(-1.22,.80,.50,1).difference(unary_union([glass,seal]))
gaps=Polygon() if car.DET<.5 else unary_union([doors,hoodl,tailg]).intersection(full).difference(unary_union([glass,seal,hl,gr,tl,plastic,wheelcut])); lampr=Polygon(); tlr=grow(tl,.008).difference(tl)
chr=unary_union([strip,arches]); paint=full.difference(unary_union([glass,seal,gaps,plastic,wheelcut,chr,rooft]))
E=('seal',-.018)
b.region(B,'paint',paint,0,uz,vv,E); b.region(B,'glass',glass,-.007,uz,vv,('seal',-.02)); b.region(B,'seal',seal,-.003,uz,vv,E); b.region(B,'seal',gaps,-.012,uz,vv); b.region(B,'plastic',plastic,.004,uz,vv,E); b.region(B,'chrome',chr,.007,uz,vv,E); b.region(B,'paint2',rooft,0,uz,vv,E)
b.cap(B,'paint',Z1,1,.022); b.cap(B,'paint',Z0,-1,.012)
def lampat(x,y,r,k=.62,o=-.03):
  z,v=B.front([(x,y)],(1.3,Z1))[0]; p=B.P(z,v)[0]; n=B.N(z,v)[0]; b.lamp(p+n*o,r,n*k+np.array([0,.02,1-k]),dep=.42)
lampat(*(0.535, 0.70),(.118,.118),.80); lampat(*(0.44, 0.50),(.045,.045),.85,.004)
for k,(w,h) in enumerate(((.52,.15),(.485,.115))): b.rbox(['chrome','dark'][k],(0,.565,1.800+k*.012),(w,h,.05),h*.46,seg=6)
for y in(.53,.565,.60): b.rbox('chrome',(0,y,1.838),(.45,.008,.012),.003)
b.lathe('chrome',[(-.01,.040),(.006,.040),(.012,.030),(.014,0)],(0,.725,1.775),'z',n=24)
# para-choques cromados com batentes
for sg,z in((1,1.865),(-1,-1.945)):
  b.rbox('chrome',(0,.405,z),(1.22,.085,.055),.026,seg=5); b.rbox('chrome',(.67,.405,z-sg*.045),(.20,.085,.055),.026,ry(sg*.55),5,mir=True); b.rbox('chrome',(.30,.42,z+sg*.012),(.045,.15,.05),.020,seg=4,mir=True); b.rbox('dark',(.42,.40,z-sg*.09),(.05,.05,.16),.012,mir=True)
# farolins redondos
for y,r,m in((.665,.056,'tail'),(.545,.040,'amber')): b.lathe('chrome',[(-1.80,r+.012),(-1.905+(.655-y)*.0,r+.012),(-1.912,r+.004),(-1.905,r-.002)],(.50,y,0),'z',n=26,mir=True); b.lathe(m,[(-1.900,r),(-1.918,r*.86),(-1.928,r*.5),(-1.931,0)],(.50,y,0),'z',n=26,mir=True)
for z in WZ: # cavas
  liner(b,WY,z)
# puxadores, espelhos, matrícula, escovas, antena
for z,y in((-.30,.80),):
  q=B.P(z,B.side([(z,y)],.2,.45)[0][1])[0]; b.rbox('chrome',q+[.020,0,0],(.022,.026,.16),.010,mir=True); b.rbox('chrome',q+[.008,0,.06],(.026,.03,.03),.010,mir=True)
b.lathe('chrome',[(-.03,.0),(-.03,.052),(.0,.060),(.022,.040),(.028,0)],(.90,1.03,.50),'z',n=24,mir=True); b.lathe('glass',[(-.031,.050),(-.032,0)],(.90,1.03,.50),'z',n=24,mir=True); b.rbox('chrome',(.84,.975,.50),(.12,.014,.018),.006,rz(.75),mir=True)
b.rbox('plate',(0,.60,-1.925),(.40,.10,.012),.004); b.rbox('chrome',(0,.70,-1.895),(.18,.022,.03),.008); b.rbox('plate',(0,.405,1.898),(.38,.085,.010),.004)
for x in(-.44,.06): b.rbox('dark',(x+.20,1.000,.655),(.42,.010,.014),.004,rz(.04))
# grade do tejadilho com mala atada
if car.DET>.5:
  for x in(-.42,.42): b.lathe('chrome',[(-.78,.011),(.06,.011)],(x,1.575,0),'z',n=8)
  for z in(-.76,-.48,-.20,.04): b.lathe('chrome',[(-.42,.009),(.42,.009)],(0,1.575,z),'x',n=8)
  for z in(-.70,-.02): b.lathe('chrome',[(1.42,.010),(1.575,.010)],(.42,0,z),'y',n=8,mir=True)
b.lathe('chrome',[(-1.96,.020),(-1.80,.020)],(-.42,.26,0),'z',n=16)
