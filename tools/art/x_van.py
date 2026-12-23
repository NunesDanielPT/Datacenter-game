import car
from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
for DD in (1.0,.36):
  car.DET=DD; b=None; exec(open('/home/claude/art/van_body.py').read())
  parts['b%d'%(DD<.5)]=b; w=Builder(); wheel(w,0,0,0,sp=7,style=1,one=True); parts['w%d'%(DD<.5)]=w
  if DD==1: I,W=cabin(B,b,uz,vv,glass,full,wheelcut,-.62,1.16,(.80,1.03),(.62,.17),.30,0); parts['in']=I; parts['st']=W
export('/tmp/glb/v_van.bin',parts,{'wheels':[[s*0.765,WY,z,z>0] for z in WZ for s in(1,-1)],'r':.31,'st':[-.38,1.06,.66]})
M=mats(0xe2572b); M.update({k:mat(k,PAL[k][0],PAL[k][1]) for k in PAL if k not in M}); [q.objs(M,n) for n,q in parts.items() if n in('b0','in','st')]; sh=studio(n=12); sh((3.4,-3.9,1.6),(0,0,.8),45,'/tmp/c1.png')
for o in bpy.data.objects:
  if o.name.startswith('b0_paint') or o.name.startswith('b0_glass'): o.hide_render=True
sh((2.6,-2.2,2.3),(0,0,.9),40,'/tmp/c2.png')
