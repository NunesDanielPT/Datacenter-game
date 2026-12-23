from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
WZ=[1.19,-1.16]; WY=.31
# por estação: [baixo-centro, baixo-lado, soleira, barriga, cintura, ombro, janela, borda tejadilho, tejadilho, centro]
def S(z,yb,w,yw,ys,wb,ybl,wr,yr,yt,hood=0):
  a=[(0,yb),(w*.80,yb),(w*.965,yb+.075),(w,yw),(wb,ys),(wb-.035,ys+.03)]
  if hood: a+=[(wb-.10-.0,ys+(yt-ys)*.52),(wb*.72,ys+(yt-ys)*.80),(wb*.42,ys+(yt-ys)*.96),(0,yt)]
  else: a+=[((wb-.045)*.45+wr*.55,ys*.45+yr*.55),(wr,yr),(wr*.55,yt-.012),(0,yt)]
  return (z,a)
st=[S(1.86,.36,.50,.47,.56,.47,0,0,0,.60,1),S(1.835,.29,.62,.48,.62,.59,0,0,0,.68,1),S(1.74,.24,.735,.50,.69,.70,0,0,0,.765,1),S(1.5,.215,.80,.53,.765,.765,0,0,0,.865,1),S(1.19,.21,.825,.55,.825,.79,0,0,0,.94,1),S(.88,.205,.835,.56,.875,.80,0,0,0,.995,1),
 S(.74,.205,.838,.56,.89,.803,0,.735,.965,1.055),S(.45,.205,.84,.56,.905,.805,0,.66,1.18,1.265),S(.16,.205,.842,.56,.915,.807,0,.61,1.345,1.425),S(-.12,.205,.842,.56,.922,.808,0,.592,1.415,1.488),S(-.5,.205,.842,.56,.935,.808,0,.588,1.43,1.505),S(-.95,.21,.84,.57,.955,.804,0,.582,1.40,1.475),S(-1.3,.22,.83,.58,.975,.792,0,.57,1.32,1.395),S(-1.52,.235,.81,.59,.985,.77,0,.565,1.20,1.265),S(-1.68,.25,.775,.60,.98,.735,0,.565,1.055,1.095),S(-1.79,.29,.70,.60,.90,.66,0,.52,.95,.97),S(-1.84,.36,.58,.58,.80,.54,0,.42,.83,.84)]
st=sorted(st,key=lambda q:q[0]); VK=[0,.10,.17,.28,.42,.46,.60,.74,.86,1]
B=Body(st,VK,[(z,WY) for z in WZ],.028,.355); b=Builder(); Z0,Z1=st[0][0],st[-1][0]
uz=np.unique(np.round(np.concatenate([np.linspace(Z0,Z1,86),[Z0+.004,Z0+.012,Z1-.004,Z1-.012]]),5)); vv=np.linspace(0,1,58); full=box(Z0,0,Z1,1)
wheelcut=unary_union([Polygon(B.side([(z+.355*math.cos(a),max(.0,WY+.355*math.sin(a))) for a in np.linspace(0,math.pi,40)],.02,.6)+[(z-.355,0),(z+.355,0)]) for z in WZ])
win=lambda pts,r=.05: Polygon(B.side(dens(rpoly(pts,r)),.40,.78))
W1=win([(.60,.975),(.09,1.335),(-.36,1.375),(-.36,.985)]); W2=win([(-.44,.985),(-.44,1.375),(-.95,1.355),(-1.30,1.13),(-1.27,1.035)],.06)
# para-brisas e óculo traseiro: directos em (z,v)
ws=lambda pts,r=.03: rnd(Polygon(pts+[(z,1.2) for z in (pts[-1][0],pts[0][0])]),r).intersection(full)
F1=ws([(.80,.70),(.70,.735),(.40,.785),(.13,.80)]+[]); F2=ws([(-1.60,.74),(-1.45,.77),(-1.33,.80),(-1.30,.80)])
glass=unary_union([W1,W2,F1,F2]); seal=glass.buffer(.0,1)
def grow(p,d): # borda uniforme em metros aproximados
  from shapely.affinity import scale
  return scale(scale(p,1,1.9,origin=(0,0)).buffer(d,8),1,1/1.9,origin=(0,0))
seal=unary_union([grow(g,.016) for g in (W1,W2,F1,F2)]).intersection(full).difference(glass)
line=lambda pts,w=.0045: grow(LineString(B.side(dens(pts,8)[:-8]+[pts[-1]],.12,.8)),w)
doors=unary_union([line([(.63,.93),(.70,.80),(.72,.45),(.66,.275),(-.38,.275),(-.40,.60),(-.40,.96)]),line([(-.40,.275),(-.72,.275),(-.80,.50),(-1.02,.74),(-1.22,.90),(-1.32,1.05)])])
hoodl=grow(LineString([(.80,.655),(1.2,.60),(1.55,.565),(1.745,.60),(1.77,.8),(1.775,1.0)]),.0045); tailg=grow(LineString([(-1.32,.79),(-1.50,.70),(-1.66,.60),(-1.76,.47),(-1.775,.33),(-1.78,.0)]),.0045)
el=lambda cx,cy,a,c,n=48,rot=0:[(cx+a*math.cos(t)*math.cos(rot)-c*math.sin(t)*math.sin(rot),cy+a*math.cos(t)*math.sin(rot)+c*math.sin(t)*math.cos(rot)) for t in np.linspace(0,2*np.pi,n,endpoint=False)]
hl=gr=Polygon()
tl=Polygon(B.side(dens(rpoly([(-1.70,.68),(-1.62,.66),(-1.60,.96),(-1.67,1.0),(-1.80,.93),(-1.835,.72)],.03)),.2,.75)).buffer(0)
low=box(Z0,0,Z1,.155).difference(wheelcut); lowf=Polygon([(1.62,0),(Z1,0),(Z1,.24),(1.80,.235),(1.70,.20),(1.55,.155),(1.55,0)]); lowr=Polygon([(-1.52,0),(Z0,0),(Z0,.25),(-1.76,.235),(-1.6,.18),(-1.52,.155)])
plastic=unary_union([low,lowf,lowr]).difference(unary_union([wheelcut,gr,hl,tl])); arches=grow(wheelcut,.028).difference(wheelcut).intersection(full); plastic=unary_union([plastic,arches])
gaps=unary_union([doors,hoodl,tailg]).intersection(full).difference(unary_union([glass,seal,hl,gr,tl,plastic,wheelcut])); lampr=Polygon(); tlr=grow(tl,.008).difference(tl)
paint=full.difference(unary_union([glass,seal,gaps,hl,gr,tl,plastic,wheelcut,lampr,tlr]))
E=('seal',-.018)
b.region(B,'paint',paint,0,uz,vv,E); b.region(B,'glass',glass,-.007,uz,vv,('seal',-.02)); b.region(B,'seal',seal,-.003,uz,vv,E); b.region(B,'seal',gaps,-.012,uz,vv); b.region(B,'plastic',plastic,.004,uz,vv,E); b.region(B,'tail',tl,.004,uz,vv,E); b.region(B,'seal',tlr,-.002,uz,vv,E)
b.cap(B,'paint',Z1,1,.022); b.cap(B,'paint',Z0,-1,.012)
def lampat(x,y,r,k=.62,o=-.03):
  z,v=B.front([(x,y)],(1.3,Z1))[0]; p=B.P(z,v)[0]; n=B.N(z,v)[0]; b.lamp(p+n*o,r,n*k+np.array([0,.02,1-k]),dep=.42)
lampat(*(0.585, 0.665),(.122,.112)); lampat(*(0.6, 0.44),(.05,.042),.6,.004)
b.rbox('chrome',(0,.475,1.853),(.74,.125,.07),.045,seg=6); b.rbox('dark',(0,.475,1.862),(.71,.098,.07),.038,seg=6)
for y in(.445,.475,.505): b.rbox('chrome',(0,y,1.894),(.66,.009,.014),.004)
for z in WZ: # cavas
  liner(b,WY,z)
  wheel(b,.735,WY,z)
# puxadores, espelhos, matrícula, escovas, antena
for z,y in((-.24,.80),(-1.02,.835)):
  q=B.P(z,B.side([(z,y)],.2,.45)[0][1])[0]; b.rbox('chrome',q+[.012,0,0],(.024,.03,.17),.011,mir=True); b.rbox('dark',q+[-.004,-.004,.02],(.016,.045,.12),.007,mir=True)
b.rbox('paint',(.93,1.02,.60),(.20,.135,.12),.05,ry(-.12),5,mir=True); b.rbox('glass',(.93,1.02,.545),(.165,.10,.02),.009,ry(-.12),mir=True); b.rbox('dark',(.82,.97,.615),(.10,.035,.06),.014,mir=True)
b.rbox('plate',(0,.56,-1.858),(.42,.10,.012),.004); b.rbox('plate',(0,.33,1.872),(.42,.09,.012),.004)
b.rbox('chrome',(0,.655,-1.858),(.55,.022,.02),.008)
for x in(-.5,.06): b.rbox('dark',(x+.24,1.018,.79),(.52,.012,.016),.005,rz(.035))
b.lathe('dark',[(0,.004),(.17,.002)],(0,1.485,-1.0),'y',n=8); b.lathe('chrome',[(-1.9,.022),(-1.80,.022)],(-.48,.235,0),'z',n=16)
O=b.objs(mats(int(sys.argv[1],16) if len(sys.argv)>1 else 0xe2572b),'hatch'); print('faces',sum(len(o.data.polygons) for o in O))
sh=studio(); sh((3.9,-4.3,1.55),(0,0,.62),48,'/tmp/c1.png'); sh((-3.6,4.6,2.0),(0,0,.6),48,'/tmp/c2.png'); sh((6.4,0,.95),(0,0,.72),52,'/tmp/c3.png'); sh((1.1,-3.6,.95),(.1,0,.62),42,'/tmp/c4.png')
bpy.ops.object.select_all(action='DESELECT'); [o.select_set(True) for o in O]; bpy.ops.export_scene.gltf(filepath='/tmp/glb/hatch.glb',use_selection=True,export_format='GLB',export_apply=True)
bpy.ops.wm.save_as_mainfile(filepath='/tmp/hatch.blend')
