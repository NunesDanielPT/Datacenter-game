# Montras das lojas onde não se entra: uma imagem por loja (atlas 4x4)
exec(open('props.py').read().split("export('/tmp/glb/props.bin'")[0])
kt={}; src=open('kit.py').read(); 
from mathutils import Vector
import sys
import math
def scene(i,fn,wall,floor,w=4.4,h=2.5,d=2.6):
  bpy.ops.wm.read_factory_settings(use_empty=True); s=X(); 
  Wl=M(wall,.85); Fl=M(floor,.6)
  s.q(Wl,0,h/2,-d-.05,w+1,h,.1); s.q(Wl,-w/2-.05,h/2,-d/2,.1,h,d+.6); s.q(Wl,w/2+.05,h/2,-d/2,.1,h,d+.6); s.q(Fl,0,-.05,-d/2,w+1,.1,d+1); s.q(M(0xf6f2ea,.9),0,h+.05,-d/2,w+1,.1,d+1); s.q(M(0x6b4a30,.6),0,.06,-d+.02,w,.12,.04)
  def pl(n,x,z,r=0,sc=1,y=0,c=None):
    R=np.array(ry(r)); p=parts[n]
    for m,(V,F,N,_) in p.D.items():
      mm=m
      if c is not None and m in('tint','tintd'): mm=M(c,.6)
      s.add(mm,np.concatenate(V)*sc@R.T+[x,y,z],F,np.concatenate(N)@R.T)
  fn(s,pl); C={k:mat(k,PAL[k][0] if k not in('tint','tintd') else 0xd8c8a8,PAL[k][1],metal=PAL[k][2]) for k in s.D}
  for k in C:
    if PAL[k][3]==3: b=C[k].node_tree.nodes['Principled BSDF']; b.inputs['Emission Color'].default_value=(1,.9,.7,1); b.inputs['Emission Strength'].default_value=3
    if PAL[k][3]==5: C[k].node_tree.nodes['Principled BSDF'].inputs['Alpha'].default_value=.18
  s.objs(C,'v'); sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.max_bounces=4; sc.cycles.use_denoising=True; sc.render.resolution_x,sc.render.resolution_y=512,256; sc.view_settings.view_transform='Standard'; W_=bpy.data.worlds.new('w'); sc.world=W_; W_.use_nodes=True; W_.node_tree.nodes['Background'].inputs[0].default_value=(1,.95,.88,1); W_.node_tree.nodes['Background'].inputs[1].default_value=.35
  for x in(-1.2,1.2): l=bpy.data.lights.new('l','AREA'); l.energy=48; l.size=1.1; l.color=(1,.88,.70); o=bpy.data.objects.new('l',l); o.location=(x,1.1,h-.06); sc.collection.objects.link(o)
  cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam; cd.lens=36*4.6/4.2; cam.location=(0,-4.6,1.32); cam.rotation_euler=(Vector((0,1,1.12))-Vector((0,-4.6,1.32))).to_track_quat('-Z','Y').to_euler(); sc.render.image_settings.file_format='PNG'; sc.render.filepath=f'/tmp/vit/{i:02d}.png'; bpy.ops.render.render(write_still=True)
def shelf(s,x0,x1,ys,z=-2.4,m=None,dd=.34):
  for y in ys: s.bx(m or OAK,(x0+x1)/2,y,z,x1-x0,.035,dd)
  for x in(x0,x1): s.bx(m or OAK,x,(max(ys)+.4)/2,z,.04,max(ys)+.4,dd)
def shoe(s,x,y,z,c,r=.25):
  s.bx(W,x,y+.02,z,.09,.035,.27,.015); s.bx(c,x,y+.075,z-.05,.085,.09,.16,.03,2); s.bx(c,x,y+.06,z+.06,.085,.06,.15,.03,2)
def bouq(s,x,z,c,y=0,h=.42):
  s.cy(GR,x,y+h/2,z,.11,h,'y',14,.14); g=np.random.default_rng(int(abs(x*97+z*31)))
  for i in range(26): a=g.uniform(0,6.28); r=.16*math.sqrt(g.uniform()); s.sp(c if i%3 else M(0x4f8a36,.8),x+r*math.cos(a),y+h+.16+g.uniform(-.09,.09),z+r*math.sin(a),.042,1,7)
def box(s,x,y,z,a=.4): s.bx(M(0xc99a62,.8),x,y+a*.35,z,a,a*.7,a*.8,.01); s.bx(M(0xe6d2a8,.6),x,y+a*.35,z,a*.16,a*.705,a*.81,.003)
def f0(s,p): [p('medcab',x,-2.3) for x in(-1.5,-.3)]; shelf(s,.6,2.1,[.35,.8,1.25,1.7]); [s.goods(.65,2.05,y+.02,-2.4,.2,.36,k,'bcb') for k,y in enumerate((.35,.8,1.25,1.7))]; p('counter',-.4,-.95,c=0xe9f3ee); p('till',-1.0,-.95,math.pi,y=1.02); s.bx(GRN,-.9,2.18,-2.55,.42,.13,.04); s.bx(GRN,-.9,2.18,-2.54,.13,.42,.04); p('scale',1.7,-.8,.4)
def f1(s,p):
  for x0 in(-2.1,-.65,.8): shelf(s,x0,x0+1.35,[.3,.7,1.1,1.5,1.9]); [shoe(s,x0+.14+i*.18+(i%2)*-.05,y+.02,-2.38,GC[(i//2*3+k*5+int(x0*3))%12]) for k,y in enumerate((.3,.7,1.1,1.5,1.9)) for i in range(7)]
  p('mbench',0,-1.0,c=0xc94f2e); [box(s,1.6,j*.2,-1.0,.36) for j in range(3)]; [shoe(s,-1.5+i*.12,.02,-.6,RED) for i in(0,1)]; p('rug',0,-1,sc=.8,c=0xc9a24a)
def f2(s,p): p('counter',-1.04,-1.9,c=0x24425f); p('counter',1.04,-1.9,c=0x24425f); p('till',-1,-1.9,math.pi,y=1.02); p('till',1.0,-1.9,math.pi,y=1.02); p('armch',-1.5,-.7,.5,c=0x2f6fde); p('armch',1.5,-.7,-.5,c=0x2f6fde); p('plant',2.0,-2.2); s.bx(W,0,2.0,-2.55,2.0,.42,.04); s.bx(YEL,-.8,2.0,-2.52,.24,.24,.03); p('clock',1.6,-2.52,y=1.7)
def f3(s,p):
  for x in(-1.4,0,1.4): p('mirror',x,-2.52,sc=.62,y=.9); s.bx(DOAK,x,.82,-2.38,1.1,.06,.36); s.goods(x-.4,x+.4,.86,-2.38,.14,.2,int(x*3)+5,'l'); p('ochair',x,-1.35,math.pi*.92,sc=1.05,c=0xb8302a)
  for k in range(9): s.cy([RED,W,BLU][k%3],2.05,1.0+k*.08,-.4,.08,.08,'y',14)
  for r in range(8):
    for q in range(12): s.q(M(0x22262a,.4) if (r+q)%2 else W,-2.2+.2+q*.38,.004,-2.5+r*.36,.38,.012,.36)
def f4(s,p): [p('books',x,-2.4,sc=1.05) for x in(-1.5,0,1.5)]; s.bx(DOAK,0,.72,-.9,1.7,.06,.7); [s.bx(DOAK,x,.36,z,.07,.7,.07) for x in(-.75,.75) for z in(-1.15,-.65)]; [s.bx(GC[(i*5+j)%12],-.6+i*.3,.77+j*.035,-.9+(i%2)*.2-.1,.2,.034,.27,.004,rot=ry(.1*j-.2)) for i in range(5) for j in range(2+i%4)]; p('globe',1.6,-.8,y=0 if False else .0,sc=1.5); p('armch',-1.75,-.7,.8,c=0x2f6b5a)
def f5(s,p):
  C=[M(0xe0405a,.7),M(0xf2c230,.7),M(0xf7dfe6,.7),M(0x8a4fc4,.7),M(0xf08a2c,.7),M(0xf0a0b8,.7)]
  for r,(y,z) in enumerate(((0,-.55),(.45,-1.2),(.9,-1.8))):
    if r: s.bx(OAK,0,y/2,z,4.0,y,.5)
    for i in range(9-r): bouq(s,-1.8+i*.45+r*.2,z,C[(i*2+r)%6],y,.32)
  for x in(-1.5,-.5,.5,1.5): p('plant',x,-2.35,sc=.6,y=1.35,c=0xd9704a); 
  s.bx(OAK,0,1.33,-2.35,4,.04,.4)
def f6(s,p):
  def gl(x,y,z,c):
    for e in(-1,1): a=np.linspace(0,2*np.pi,15); s.tb(c,np.stack([x+e*.036+.028*np.cos(a),y+.024*np.sin(a),np.full(15,z)],1),.0055,5)
    s.tb(c,[(x-.012,y+.006,z),(x+.012,y+.006,z)],.005,4); [s.tb(c,[(x+e*.064,y+.01,z),(x+e*.066,y+.01,z-.11)],.004,4) for e in(-1,1)]
  s.q(M(0xf6f4ee,.5),0,1.3,-2.52,4.2,2.1,.04)
  for r in range(5): s.bx(M(0xe9dcc0,.5),0,.62+r*.36,-2.42,4,.03,.2); [gl(-1.85+i*.247,.70+r*.36,-2.36,GC[(i*3+r*5)%12]) for i in range(16)]
  p('sdesk',0,-.9,sc=1.1); p('eyechart',1.75,-2.45,y=.9); p('ochair',-1.4,-.9,.6,c=0x24a0a8); p('mirror',-1.7,-2.4,sc=.5,y=1.0)
def f7(s,p):
  p('counter',-.95,-1.6,c=0xc4302a); p('counter',1.13,-1.6,c=0xc4302a); p('till',-.9,-1.6,math.pi,y=1.02); p('scale',.7,-1.6,y=1.02,sc=.5); g=np.random.default_rng(3); shelf(s,-2.1,2.1,[.9,1.4,1.9],-2.4,GR)
  for y in(.92,1.42,1.92): [box(s,-1.9+i*.42,y,-2.38,g.uniform(.24,.38)) for i in range(10)]
  for i in range(5): box(s,1.2+(i%3)*.36-(i//3)*.0,.0+(i//3)*.26,-.7,.36)
  s.lathe(RED,[(0,0),(0,.2),(1.1,.2),(1.18,.23),(1.25,.2),(1.33,.09),(1.35,0)],(-1.75,0,-.7),'y',20); s.bx(BK,-1.75,1.0,-.5,.22,.03,.03)
def f8(s,p):
  g=np.random.default_rng(9)
  for i in range(11): p('clock',-1.9+(i%6)*.75+(i//6)*.35,-2.5,y=1.95-(i//6)*.55,sc=float(g.uniform(.75,1.15)))
  for x in(-1.2,0,1.2): p('vitrine',x,-1.2,c=0x5a3a24); [s.cy(M(0xd0a040,.25,1),x-.2+k*.13,.98,-1.0,.03,.012,'z',12) for k in range(4)]
  for x in(-1.9,1.9): s.bx(DOAK,x,.95,-2.2,.4,1.9,.3,.03); s.cy(CR,x,1.6,-2.04,.14,.02,'z',20); s.bx(BK,x,1.65,-2.02,.012,.1,.01); s.bx(BK,x+.03,1.6,-2.02,.08,.012,.01); s.cy(M(0xd0a040,.25,1),x,.8,-2.04,.08,.02,'z',16)
def f9(s,p):
  p('bottles',-1.13,-2.45,y=1.15); p('bottles',1.13,-2.45,y=1.15); p('counter',-1.04,-1.9,c=0x7a2b22); p('counter',1.04,-1.9,c=0x7a2b22)
  for x in(-1.3,1.2): p('rtable',x,-.75,c=0xb8302a); [p('chair',x+e*.62,-.75,-e*math.pi/2,c=0x9a6b3a) for e in(-1,1)]; p('pend',x,-.75,y=1.55 if False else 1.45,c=0xb8302a)
  for i in range(3): s.lathe(DOAK,[(0,0),(0,.2),(.3,.26),(.6,.2),(.6,0)],(1.9,.02+(i==2)*.6,-2.1+(i==1)*.5),'y',16)
def f10(s,p):
  for x0 in(-2.1,-.7,.7): shelf(s,x0,x0+1.35,[.2,.62,1.04,1.46,1.88],m=GR); [s.goods(x0+.05,x0+1.3,y+.02,-2.4,.22,.36,int(k*3+x0*4)+20,'lbsc') for k,y in enumerate((.2,.62,1.04,1.46,1.88))]
  for i in range(4): p('drum',-1.5+i*.62,-.85,sc=.5,c=[0x2f6fde,0xf2b820,0xd8392f,0x2fa35a][i]); 
  for i in range(5): s.cy(OAK,1.4+i*.14,.75,-.8,.013,1.3,'y',8); s.bx(GC[i],1.4+i*.14,.09,-.8,.1,.16,.2)
def f11(s,p):
  for i in range(5): p('washer',-1.6+i*.8,-2.1,sc=1.15); p('washer',-1.6+i*.8,-2.1,y=.98,sc=1.15)
  p('mbench',-.6,-.85,c=0x24a0a8); p('basket',.9,-.8,c=0x2f6fde); p('basket',1.6,-.9,c=0xf2c230); [s.sp(GC[i],.8+.12*(i%4),.32,-.8+.08*(i%2),.1,.7) for i in range(5)]
def f12(s,p):
  s.bx(M(0xf4b6c8,.5),0,.5,-1.15,3.6,1.0,.8,.05,2); s.bx(W,0,1.02,-1.15,3.7,.05,.9)
  for r in range(2):
    for i in range(10): c=[0xf7e2b8,0x7a4a30,0xf08aa8,0xa8d8a0,0xf2c230,0xf4f0e6,0xc94f6e,0x9fd0e8,0xd9a066,0x8a6fc4][(i+r*3)%10]; [s.sp(M(c,.7),-1.6+i*.355+dx,1.12,-1.35+r*.34+dz,.10,.8) for dx in(-.06,.06) for dz in(-.05,.05)]
  p('menu',0,-2.5,y=1.3); 
  for x in(-1.6,1.6):
    s.lathe(M(0xe0a860,.8),[(0,0),(.55,.2),(.55,0)],(x,.95,-2.35),'y',18); [s.sp(M(c,.7),x+dx,y,-2.35,.2) for c,dx,y in((0xf08aa8,-.1,1.6),(0xf7e2b8,.11,1.62),(0xa8d8a0,0,1.85))]
  p('stool',-1.7,-.4,c=0xf08aa8); p('stool',1.7,-.4,c=0xa8d8a0)
def f13(s,p):
  mt=M(0xb8303a,.45); ft=M(0xf0d8cc,.6); [s.q(M(0xf4f6f4,.25),-2.1+i*.3,.15+r*.3,-2.53,.285,.285,.04) for i in range(15) for r in range(8)]
  s.bx(W,0,.45,-1.1,3.8,.9,.8,.03); s.bx(GR,0,.93,-1.1,3.8,.04,.8)
  for i in range(11): x=-1.7+i*.34; (s.sp(mt,x,1.0,-1.0,.13,.45),s.sp(ft,x+.05,1.0,-1.0,.10,.52)) if i%3==0 else [s.bx(mt,x,.97+j*.035,-1.0,.26,.03,.2,.012) for j in range(3)] if i%3==1 else [s.sp(M(0xe8a08a,.5),x-.07+j*.07,.99,-1.0,.045,1) for j in range(3)]
  s.tb(GR,[(-1.9,2.1,-2.2),(1.9,2.1,-2.2)],.02)
  for i in range(9): x=-1.7+i*.42; (s.lathe(mt,[(0,0),(.05,.09),(.3,.15),(.55,.06),(.62,.03),(.62,0)],(x,1.42,-2.2),'y',14) if i%2 else [s.tb(M(0x9a3a28,.5),[(x-.1+j*.09,2.08,-2.2),(x-.12+j*.09,1.75,-2.2),(x-.06+j*.09,1.6,-2.2),(x-.01+j*.09,1.75,-2.2),(x-.02+j*.09,2.08,-2.2)],.024,8) for j in range(2)])
  p('scale',1.5,-1.1,y=.0,sc=.01)
def f14(s,p): p('bread',-1.1,-2.4); p('bread',1.1,-2.4); p('cakes',-1.0,-1.0,c=0xe9c79a); p('cakes',1.05,-1.0,c=0xe9c79a); [p('pend',x,-1.0,y=1.5,c=0xc94f2e) for x in(-1,1)]
def f15(s,p):
  p('books',-1.55,-2.4); shelf(s,-.7,2.1,[.3,.75,1.2,1.65]); [s.goods(-.65,2.05,y+.02,-2.4,.2,.36,k*3+7,'bbs') for k,y in enumerate((.3,.75,1.2,1.65))]; s.bx(OAK,0,.42,-.9,3.2,.84,.6,.02)
  for i in range(7): x=-1.35+i*.45; s.cy(GC[i],x,.92,-.9,.055,.15,'y',12); [s.cy(GC[(i+j*3)%12],x-.03+.02*j,1.05,-.9+.02*(j%2),.008,.2,'y',6) for j in range(4)]
  p('poster',-1.5,-2.5,y=2.0,sc=.01); p('globe',1.75,-.9,y=.84)
F=[(f0,0xdff0e6,0xe8ece8),(f1,0xf2dcc0,0xb98a5a),(f2,0xd6e2ec,0xc8ccd0),(f3,0x2f6b62,0xf4f2ec),(f4,0xe6cfa0,0x8a5f3a),(f5,0xcfe3c4,0xc9b79a),(f6,0xdceef0,0xd9c7a4),(f7,0xf4e2c8,0xb9b6ae),(f8,0xc9a878,0x7a5638),(f9,0xe8c890,0xa8643c),(f10,0xf0dcb0,0xb0a896),(f11,0xbfe0ea,0xf0f0ec),(f12,0xfbe3ea,0xf4ead8),(f13,0xf4f4f0,0xd0d4d4),(f14,0xf4dcb0,0xb98a5a),(f15,0xf6e6b8,0xb98a5a)]
import os; os.makedirs('/tmp/vit',exist_ok=True); bk=dict(parts)
for i in (map(int,sys.argv[1].split(',')) if len(sys.argv)>1 else range(16)): scene(i,*F[i]); print('ok',i,flush=True)
