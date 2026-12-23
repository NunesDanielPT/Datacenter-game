from person import *
random.seed(3); np.random.seed(3)
CF={'m':dict(f=0,head=1.15,ideal=.6,skin=0xd79a78,hair=0x4a2c1a,eye=0x5a3a1e,t={'eyes/*-eye-scale-incr':.9,'eyes/*-eye-height2-incr':.5,'eyes/*-eye-bag-decr':.6,'nose/nose-scale-depth-incr':.55,'nose/nose-scale-vert-incr':.35,'nose/nose-point-width-incr':.7,'nose/nose-volume-incr':.4,'chin/chin-prominent-incr':.45,'chin/chin-width-incr':.35,'chin/chin-height-incr':.3,'head/head-fat-incr':.12,'ears/*-ear-scale-incr':.7,'mouth/mouth-scale-horiz-incr':.4,'neck/neck-scale-horiz-incr':-.1 if 0 else .1}),
'f':dict(f=1,head=1.17,ideal=.6,skin=0xe3ad8c,hair=0x8a3f1e,eye=0x3f6b46,t={'eyes/*-eye-scale-incr':.6,'eyes/*-eye-bag-decr':1,'eyes/*-eye-height2-incr':.3,'nose/nose-point-up':.5,'nose/nose-scale-vert-decr':.4,'nose/nose-point-width-incr':.3,'chin/chin-width-decr':.4,'head/head-fat-incr':.12,'mouth/mouth-scale-horiz-incr':.35,'ears/*-ear-scale-incr':.2})}
who=sys.argv[1] if len(sys.argv)>1 else 'm'; bpy.ops.wm.read_factory_settings(use_empty=True)
p=Person(CF[who]); V=p.V; body=[g=='body' for g in p.G]; F=sub(p.F,body)
P=p.pose(V,p.M); print('altura',P[:13380,1].max(), 'ombro',p.nj[1],'anca',p.hipj[1],'joelho',p.kn[1],'pesc',p.J('neck03____head'))
o=mesh('body',P[:13380],[f for f in F if max(f)<13380]); o.data.materials.append(mat('skin',CF[who]['skin'],.5,.25))
for g,sd in (('helper-l-eye','l'),('helper-r-eye','r')):
  id=sorted({i for f,gg in zip(p.F,p.G) if gg==g for i in f}); q=P[id]; c=(q.max(0)+q.min(0))/2; r=(q.max(0)-q.min(0)).max()/2; print(g,c,r,(q.max(0)-q.min(0)))
  bpy.ops.mesh.primitive_uv_sphere_add(segments=48,ring_count=32,radius=r,location=bl(c)); e=bpy.context.object; bpy.ops.object.shade_smooth(); X=coords(e); a=np.degrees(np.arctan2(np.hypot(X[:,0],X[:,1]),X[:,2])); C=np.tile(lin(0xf4f0ea),(len(X),1)); ir=lin(CF[who]['eye']); C[a<31]=ir*1.5; C[a<20]=ir*2.2; C[a<14]=.005; C[(a<34)&(a>=28)]=ir*.3; setcol(e,C); e.data.materials.append(mat('eye',0xffffff,.05,0,1,True))
# estúdio
sc=bpy.context.scene; sc.render.engine='CYCLES'; sc.cycles.samples=20; sc.cycles.use_denoising=True; sc.render.resolution_x=900; sc.render.resolution_y=700
w=bpy.data.worlds.new('w'); sc.world=w; w.use_nodes=True; w.node_tree.nodes['Background'].inputs[0].default_value=(.35,.45,.65,1); w.node_tree.nodes['Background'].inputs[1].default_value=.6
def area(l,t,e,s,c): d=bpy.data.lights.new('a','AREA'); d.energy=e; d.size=s; d.color=c; q=bpy.data.objects.new('a',d); q.location=l; q.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); sc.collection.objects.link(q)
area((1.6,-2,2.6),(0,0,1.5),90,1,(1,.86,.7)); area((-1.8,1.2,2.2),(0,0,1.5),70,.8,(.6,.75,1))
cd=bpy.data.cameras.new('c'); cam=bpy.data.objects.new('c',cd); sc.collection.objects.link(cam); sc.camera=cam
def shot(l,t,f,n): cd.lens=f; cam.location=l; cam.rotation_euler=(Vector(t)-Vector(l)).to_track_quat('-Z','Y').to_euler(); sc.render.filepath=n; bpy.ops.render.render(write_still=True)
h=P[:13380,1].max(); shot((.75,-1.35,h-.1),(0,-.02,h-.16),70,f'/tmp/p_{who}1.png'); shot((0,-5,1.1),(0,0,.9),60,f'/tmp/p_{who}2.png')
