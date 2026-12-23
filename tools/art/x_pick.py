import car
from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
for DD in (1.0,.36):
  car.DET=DD; b=None; exec(open('/home/claude/art/pick_body.py').read())
  parts['b%d'%(DD<.5)]=b; w=Builder(); wheel(w,0,0,0,R=0.36,w=.21,rim=0.225,sp=6,style=1,one=True); parts['w%d'%(DD<.5)]=w
  if DD==1: I,W=cabin(B,b,uz,vv,glass,full,wheelcut,-.64,1.0,(.66,1.07),(.68,.02),.38,0,(1.40,.78)); parts['in']=I; parts['st']=W
export('/tmp/glb/v_pick.bin',parts,{'wheels':[[s*0.765,WY,z,z>0] for z in WZ for s in(1,-1)],'r':0.36,'st':[-.38,1.10,.54]})
M=mats(0x3f7d6a); M.update({k:mat(k,PAL[k][0],PAL[k][1]) for k in PAL if k not in M}); [q.objs(M,n) for n,q in parts.items() if n in('b0','in','st')]; 
for z in WZ:
  ww=Builder(); wheel(ww,0,0,0,R=0.36,w=.21,rim=.225,sp=6,style=1,one=True)
  for o in ww.objs(M,'w%d'%(z>0)): o.location=(.765,-z,WY)
sh=studio(n=12); sh((3.4,-3.9,1.6),(0,0,.8),45,'/tmp/pick1.png'); sh((-3.2,4.2,2.1),(0,0,.7),45,'/tmp/pick3.png')
for o in bpy.data.objects:
  if o.name.startswith('b0_paint') or o.name.startswith('b0_glass'): o.hide_render=True
sh((2.6,-2.2,2.3),(0,0,.9),40,'/tmp/pick2.png')
