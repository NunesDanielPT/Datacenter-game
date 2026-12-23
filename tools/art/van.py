from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
WZ=[1.14,-1.12]; WY=.31
# por estação: [baixo-centro, baixo-lado, soleira, barriga, cintura, ombro, janela, borda tejadilho, tejadilho, centro]
def S(z,yb,w,yw,ys,wb,ybl,wr,yr,yt,hood=0):
  a=[(0,yb),(w*.80,yb),(w*.965,yb+.075),(w,yw),(wb,ys),(wb-.035,ys+.03)]
  if hood: a+=[(wb-.10-.0,ys+(yt-ys)*.52),(wb*.72,ys+(yt-ys)*.80),(wb*.42,ys+(yt-ys)*.96),(0,yt)]
  else: a+=[((wb-.045)*.45+wr*.55,ys*.45+yr*.55),(wr,yr),(wr*.55,yt-.012),(0,yt)]
  return (z,a)
st=[S(1.80,.40,.60,.55,.66,.57,0,0,0,.70,1),S(1.775,.31,.71,.56,.74,.69,0,0,0,.80,1),S(1.68,.25,.80,.58,.83,.78,0,0,0,.92,1),S(1.48,.225,.85,.62,.90,.83,0,0,0,1.02,1),S(1.27,.22,.865,.64,.95,.845,0,0,0,1.09,1),
 S(1.15,.22,.87,.65,.98,.85,0,.79,1.07,1.15),S(.90,.215,.872,.65,1.0,.852,0,.745,1.38,1.46),S(.62,.215,.873,.65,1.02,.853,0,.715,1.66,1.75),S(.32,.215,.873,.65,1.03,.854,0,.705,1.77,1.86),S(-.3,.215,.873,.65,1.04,.854,0,.70,1.79,1.89),S(-1.2,.22,.87,.65,1.04,.852,0,.70,1.79,1.885),S(-1.62,.24,.86,.65,1.04,.845,0,.695,1.765,1.85),S(-1.80,.27,.82,.65,1.03,.80,0,.675,1.68,1.75),S(-1.87,.34,.74,.65,1.02,.72,0,.60,1.55,1.60)]
st=sorted(st,key=lambda q:q[0]); VK=[0,.10,.17,.28,.42,.46,.60,.74,.86,1]
B=Body(st,VK,[(z,WY) for z in WZ],.028,.355); b=Builder(); Z0,Z1=st[0][0],st[-1][0]
uz=np.unique(np.round(np.concatenate([np.linspace(Z0,Z1,86),[Z0+.004,Z0+.012,Z1-.004,Z1-.012]]),5)); vv=np.linspace(0,1,58); full=box(Z0,0,Z1,1)
wheelcut=unary_union([Polygon(B.side([(z+.355*math.cos(a),max(.0,WY+.355*math.sin(a))) for a in np.linspace(0,math.pi,40)],.02,.6)+[(z-.355,0),(z+.355,0)]) for z in WZ])
win=lambda pts,r=.05: Polygon(B.side(dens(rpoly(pts,r)),.40,.78))
W1=win([(.98,1.08),(.56,1.60),(.02,1.66),(.02,1.07)],.07); W2=win([(-.08,1.07),(-.08,1.66),(-.72,1.66),(-.72,1.07)],.07)
# para-brisas e óculo traseiro: directos em (z,v)
ws=lambda pts,r=.03: rnd(Polygon(pts+[(z,1.2) for z in (pts[-1][0],pts[0][0])]),r).intersection(full)
F1=ws([(1.19,.70),(1.06,.76),(.80,.795),(.60,.81)]); F2=Polygon()
glass=unary_union([W1,W2,F1,F2]); seal=glass.buffer(.0,1)
def grow(p,d): # borda uniforme em metros aproximados
  from shapely.affinity import scale
  return scale(scale(p,1,1.9,origin=(0,0)).buffer(d,8),1,1/1.9,origin=(0,0))
seal=unary_union([grow(g,.016) for g in (W1,W2,F1)]).intersection(full).difference(glass)
line=lambda pts,w=.0045: grow(LineString(B.side(dens(pts,8)[:-8]+[pts[-1]],.12,.8)),w)
doors=unary_union([line([(1.0,1.02),(.80,.80),(.76,.50),(.70,.29),(-.03,.29),(-.03,.60),(-.03,1.0),(-.03,1.70)]),line([(-.03,.29),(-.70,.29),(-.78,.50),(-.86,.80),(-.86,1.2),(-.86,1.70),(-.03,1.70)]),line([(-.86,.95),(-1.3,.95),(-1.74,.95)],.007)])
hoodl=grow(LineString([(1.21,.66),(1.35,.60),(1.55,.60),(1.655,.64),(1.68,.8),(1.685,1.0)]),.0045); tailg=grow(LineString([(-1.79,1.0),(-1.80,.80),(-1.80,.42),(-1.80,.17)]),.0045)
el=lambda cx,cy,a,c,n=48,rot=0:[(cx+a*math.cos(t)*math.cos(rot)-c*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+c*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
hl=gr=Polygon()
tl=Polygon(B.side(dens(rpoly([(-1.80,.72),(-1.72,.70),(-1.71,1.14),(-1.78,1.16),(-1.845,1.10),(-1.862,.76)],.03)),.2,.75)).buffer(0)
low=box(Z0,0,Z1,.155).difference(wheelcut); lowf=Polygon([(1.55,0),(Z1,0),(Z1,.22),(1.74,.215),(1.62,.19),(1.5,.155),(1.5,0)]); lowr=Polygon([(-1.5,0),(Z0,0),(Z0,.19),(-1.76,.185),(-1.6,.17),(-1.5,.155)])
plastic=unary_union([low,lowf,lowr]).difference(unary_union([wheelcut,gr,hl,tl])); arches=grow(wheelcut,.028).difference(wheelcut).intersection(full); plastic=unary_union([plastic,arches])
gaps=unary_union([doors,hoodl,tailg]).intersection(full).difference(unary_union([glass,seal,hl,gr,tl,plastic,wheelcut])); lampr=Polygon(); tlr=grow(tl,.008).difference(tl)
paint=full.difference(unary_union([glass,seal,gaps,hl,gr,tl,plastic,wheelcut,lampr,tlr]))
E=('seal',-.018)
b.region(B,'paint',paint,0,uz,vv,E); b.region(B,'glass',glass,-.007,uz,vv,('seal',-.02)); b.region(B,'seal',seal,-.003,uz,vv,E); b.region(B,'seal',gaps,-.012,uz,vv); b.region(B,'plastic',plastic,.004,uz,vv,E); b.region(B,'tail',tl,.004,uz,vv,E); b.region(B,'seal',tlr,-.002,uz,vv,E)
b.cap(B,'paint',Z1,1,.022); b.cap(B,'paint',Z0,-1,.012)
def lampat(x,y,r,k=.62,o=-.03):
  z,v=B.front([(x,y)],(1.3,Z1))[0]; p=B.P(z,v)[0]; n=B.N(z,v)[0]; b.lamp(p+n*o,r,n*k+np.array([0,.02,1-k]),dep=.42)
lampat(*(0.61, 0.72),(.122,.112)); lampat(*(0.62, 0.45),(.05,.042),.6,.004)
b.rbox('chrome',(0,.50,1.785),(.74,.125,.07),.045,seg=6); b.rbox('dark',(0,.50,1.794),(.71,.098,.07),.038,seg=6)
for y in(.47,.50,.53): b.rbox('chrome',(0,y,1.826),(.66,.009,.014),.004)
for z in WZ: # cavas
  liner(b,WY,z)
  wheel(b,.765,WY,z,sp=7,style=1)
# puxadores, espelhos, matrícula, escovas, antena
for z,y in((.10,.90),(-.18,.90)):
  q=B.P(z,B.side([(z,y)],.2,.45)[0][1])[0]; b.rbox('chrome',q+[.012,0,0],(.024,.03,.17),.011,mir=True); b.rbox('dark',q+[-.004,-.004,.02],(.016,.045,.12),.007,mir=True)
b.rbox('paint',(.985,1.16,.90),(.17,.24,.12),.05,ry(-.12),5,mir=True); b.rbox('glass',(.985,1.16,.845),(.135,.20,.02),.009,ry(-.12),mir=True); b.rbox('dark',(.87,1.09,.915),(.10,.035,.06),.014,mir=True)
b.rbox('plate',(0,.68,-1.888),(.42,.10,.012),.004); b.rbox('plate',(0,.36,1.81),(.42,.09,.012),.004)
b.rbox('chrome',(0,.80,-1.888),(.55,.022,.02),.008)
for x in(-.5,.06): b.rbox('dark',(x+.24,1.112,1.185),(.52,.012,.016),.005,rz(.035))
b.rbox('seal',(0,1.36,-1.885),(1.12,.50,.03),.06,rx(-.03)); b.rbox('glass',(0,1.36,-1.897),(1.07,.45,.03),.05,rx(-.03)); b.rbox('seal',(0,1.0,-1.884),(.006,1.25,.012),.002)
b.lathe('dark',[(0,.004),(.17,.002)],(0,1.87,.1),'y',n=8); b.lathe('chrome',[(-1.9,.022),(-1.80,.022)],(-.48,.235,0),'z',n=16)
O=b.objs(mats(int(sys.argv[1],16) if len(sys.argv)>1 else 0xf2ede2),'van'); print('faces',sum(len(o.data.polygons) for o in O))
sh=studio(); sh((3.9,-4.3,1.75),(0,0,.85),48,'/tmp/v1.png'); sh((-3.6,4.6,2.0),(0,0,.85),48,'/tmp/v2.png')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.ops.export_scene.gltf(filepath='/tmp/glb/van.glb',use_selection=True,export_format='GLB',export_apply=True)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/van.blend')
