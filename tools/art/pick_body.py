import numpy as np
WZ=[1.26,-1.34]; WY=.36
# por estação: [baixo-centro, baixo-lado, soleira, barriga, cintura, ombro, janela, borda tejadilho, tejadilho, centro]
def S(z,yb,w,yw,ys,wb,ybl,wr,yr,yt,hood=0):
  a=[(0,yb),(w*.80,yb),(w*.965,yb+.075),(w,yw),(wb,ys),(wb-.035,ys+.03)]
  if hood: a+=[(wb-.10-.0,ys+(yt-ys)*.52),(wb*.72,ys+(yt-ys)*.80),(wb*.42,ys+(yt-ys)*.96),(0,yt)]
  else: a+=[((wb-.045)*.45+wr*.55,ys*.45+yr*.55),(wr,yr),(wr*.55,yt-.012),(0,yt)]
  return (z,a)
st=[S(1.98,.42,.58,.58,.72,.56,0,0,0,.79,1),S(1.955,.34,.70,.59,.80,.68,0,0,0,.88,1),S(1.86,.29,.80,.61,.86,.77,0,0,0,.955,1),S(1.6,.27,.85,.64,.915,.815,0,0,0,1.02,1),S(1.24,.265,.87,.66,.96,.83,0,0,0,1.065,1),S(.98,.26,.875,.67,.985,.835,0,0,0,1.09,1),
 S(.84,.26,.876,.67,.995,.836,0,.78,1.07,1.15),S(.56,.26,.876,.67,1.005,.836,0,.72,1.33,1.41),S(.30,.26,.876,.67,1.01,.836,0,.68,1.51,1.585),S(.02,.26,.876,.67,1.015,.836,0,.665,1.565,1.635),S(-.32,.26,.876,.67,1.015,.836,0,.66,1.56,1.63),S(-.56,.26,.876,.67,1.015,.836,0,.665,1.50,1.565),S(-.68,.26,.876,.67,1.01,.836,0,.72,1.27,1.31),
 S(-.74,.26,.876,.67,1.0,.836,0,0,0,1.035,1),S(-1.2,.265,.876,.67,1.0,.836,0,0,0,1.03,1),S(-1.7,.28,.872,.67,1.0,.832,0,0,0,1.03,1),S(-2.02,.32,.85,.67,.99,.81,0,0,0,1.02,1),S(-2.08,.38,.80,.66,.95,.76,0,0,0,.98,1)]
st=sorted(st,key=lambda q:q[0]); VK=[0,.10,.17,.28,.42,.46,.60,.74,.86,1]
B=Body(st,VK,[(z,WY) for z in WZ],.035,.405); b=Builder(); Z0,Z1=st[0][0],st[-1][0]
uz=np.unique(np.round(np.concatenate([np.linspace(Z0,Z1,dn(62)),[Z0+.004,Z0+.012,Z1-.004,Z1-.012]]),5)); vv=np.linspace(0,1,dn(42)); full=box(Z0,0,Z1,1)
wheelcut=unary_union([Polygon(B.side([(z+.405*math.cos(a),max(.0,WY+.405*math.sin(a))) for a in np.linspace(0,math.pi,40)],.02,.6)+[(z-.405,0),(z+.405,0)]) for z in WZ])
win=lambda pts,r=.05: Polygon(B.side(dens(rpoly(pts,r)),.40,.78))
W1=win([(.72,1.075),(.30,1.46),(-.42,1.49),(-.50,1.08)],.05); W2=Polygon()
# para-brisas e óculo traseiro: directos em (z,v)
ws=lambda pts,r=.03: rnd(Polygon(pts+[(z,1.2) for z in (pts[-1][0],pts[0][0])]),r).intersection(full)
F1=ws([(.90,.70),(.80,.735),(.55,.785),(.29,.80)]+[]); F2=ws([(-.715,.74),(-.69,.77),(-.63,.80),(-.58,.80)],.008)
glass=unary_union([W1,W2,F1,F2]); seal=glass.buffer(.0,1)
def grow(p,d): # borda uniforme em metros aproximados
  from shapely.affinity import scale
  return scale(scale(p,1,1.9,origin=(0,0)).buffer(d,8),1,1/1.9,origin=(0,0))
seal=unary_union([grow(g,.016) for g in (W1,F1,F2)]).intersection(full).difference(glass)
line=lambda pts,w=.0045: grow(LineString(B.side(dens(pts,8)[:-8]+[pts[-1]],.12,.8)),w)
doors=line([(.76,1.03),(.82,.86),(.82,.52),(.76,.34),(-.50,.34),(-.56,.70),(-.55,1.04)])
hoodl=grow(LineString([(.94,.655),(1.3,.60),(1.65,.565),(1.86,.60),(1.885,.8),(1.89,1.0)]),.0045); tailg=Polygon()
el=lambda cx,cy,a,c,n=48,rot=0:[(cx+a*math.cos(t)*math.cos(rot)-c*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+c*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
hl=gr=Polygon()
tl=Polygon(B.side(dens(rpoly([(-1.96,.70),(-2.06,.70),(-2.065,.93),(-1.96,.95)],.02)),.2,.6)).buffer(0)
low=box(Z0,0,Z1,.155).difference(wheelcut); lowf=Polygon([(1.70,0),(Z1,0),(Z1,.27),(1.90,.26),(1.80,.21),(1.68,.155),(1.68,0)]); lowr=Polygon([(-1.80,0),(Z0,0),(Z0,.25),(-2.0,.235),(-1.88,.18),(-1.80,.155)])
plastic=unary_union([low,lowf,lowr]).difference(unary_union([wheelcut,gr,hl,tl])); arches=grow(wheelcut,.028).difference(wheelcut).intersection(full); plastic=unary_union([plastic,arches])
gaps=Polygon() if car.DET<.5 else unary_union([doors,hoodl,tailg]).intersection(full).difference(unary_union([glass,seal,hl,gr,tl,plastic,wheelcut])); lampr=Polygon(); tlr=grow(tl,.008).difference(tl)
paint=full.difference(unary_union([glass,seal,gaps,hl,gr,tl,plastic,wheelcut,lampr,tlr]))
E=('seal',-.018)
b.region(B,'paint',paint,0,uz,vv,E); b.region(B,'glass',glass,-.007,uz,vv,('seal',-.02)); b.region(B,'seal',seal,-.003,uz,vv,E); b.region(B,'seal',gaps,-.012,uz,vv); b.region(B,'plastic',plastic,.004,uz,vv,E); b.region(B,'tail',tl,.004,uz,vv,E); b.region(B,'seal',tlr,-.002,uz,vv,E)
b.cap(B,'paint',Z1,1,.022); b.cap(B,'paint',Z0,-1,.012)
def lampat(x,y,r,k=.62,o=-.03):
  z,v=B.front([(x,y)],(1.3,Z1))[0]; p=B.P(z,v)[0]; n=B.N(z,v)[0]; b.lamp(p+n*o,r,n*k+np.array([0,.02,1-k]),dep=.42)
lampat(*(0.625, 0.80),(.120,.115),.7); lampat(*(0.64, 0.52),(.052,.045),.6,.004)
b.rbox('chrome',(0,.78,1.955),(.90,.20,.07),.05,seg=6); b.rbox('dark',(0,.78,1.966),(.86,.165,.07),.042,seg=6)
for y in(.735,.78,.825): b.rbox('chrome',(0,y,1.998),(.80,.012,.014),.004)
b.rbox('plastic',(0,.47,1.99),(1.50,.17,.12),.05,seg=5); b.rbox('plastic',(0,.47,-2.10),(1.52,.15,.12),.05,seg=5); b.rbox('steel',(0,.36,2.01),(.62,.06,.05),.02)
# caixa: bordos, fundo com frisos, roda suplente e arco
b.rbox('paint',(.80,1.13,-1.40),(.10,.24,1.36),.035,seg=4,mir=True); b.rbox('paint',(0,1.13,-2.04),(1.66,.24,.08),.03,seg=4); b.rbox('paint',(0,1.12,-.76),(1.66,.22,.06),.02,seg=4); b.rbox('plastic',(.80,1.262,-1.40),(.115,.03,1.36),.012,mir=True); b.rbox('plastic',(0,1.262,-2.04),(1.68,.03,.095),.012); b.rbox('dark',(0,1.045,-1.40),(1.52,.03,1.24),.004)
for i in range(9): b.rbox('plastic',(-.64+i*.16,1.064,-1.40),(.05,.014,1.22),.004)
b.lathe('chrome',[(1.05,.026),(1.62,.026)],(.70,0,-.86),'y',n=12,mir=True); b.lathe('chrome',[(-.715,.026),(.715,.026)],(0,1.62,-.86),'x',n=12); b.lathe('chrome',[(-.70,.018),(.70,.018)],(0,1.36,-.86),'x',n=10)
for x in(-.42,.42): b.lathe('dark',[(-.80,.055),(-.79,.062),(-.76,.062),(-.755,.0)],(x,1.70,0),'z',n=18); b.lathe('lamp',[(-.754,.054),(-.753,0)],(x,1.70,0),'z',n=18)
b.lathe('tyre',[(1.08,.17),(1.07,.27),(1.10,.31),(1.18,.31),(1.21,.27),(1.20,.17)],(-.36,0,-1.18),'y',n=30); b.lathe('rim',[(1.19,.17),(1.17,.10),(1.18,0)],(-.36,0,-1.18),'y',n=26); b.rbox('cloth',(.38,1.20,-1.15),(.46,.28,.36),.05,ry(.2),4); b.rbox('red',(.42,1.17,-1.68),(.30,.22,.22),.03,ry(-.3),3)
for z in WZ: # cavas
  liner(b,WY,z,.402)
# puxadores, espelhos, matrícula, escovas, antena
for z,y in((-.36,.90),):
  q=B.P(z,B.side([(z,y)],.2,.45)[0][1])[0]; b.rbox('chrome',q+[.012,0,0],(.024,.03,.17),.011,mir=True); b.rbox('dark',q+[-.004,-.004,.02],(.016,.045,.12),.007,mir=True)
b.rbox('paint',(.97,1.14,.72),(.20,.135,.12),.05,ry(-.12),5,mir=True); b.rbox('glass',(.97,1.14,.665),(.165,.10,.02),.009,ry(-.12),mir=True); b.rbox('dark',(.87,1.09,.735),(.10,.035,.06),.014,mir=True)
b.rbox('plate',(0,.80,-2.10),(.42,.10,.012),.004); b.rbox('plate',(0,.52,2.06),(.42,.09,.012),.004)
b.rbox('chrome',(0,.98,-2.09),(.30,.03,.02),.008)
for x in(-.5,.06): b.rbox('dark',(x+.24,1.115,.90),(.52,.012,.016),.005,rz(.035))
b.lathe('chrome',[(-2.14,.026),(-2.0,.026)],(-.55,.30,0),'z',n=16)
