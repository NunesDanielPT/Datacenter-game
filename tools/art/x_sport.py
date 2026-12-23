import car
from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
for DD in (1.0,.36):
  car.DET=DD; b=None; exec(open('/home/claude/art/sport_body.py').read())
  parts['b%d'%(DD<.5)]=b; w=Builder(); wheel(w,0,0,0,R=0.31,w=.21,rim=0.225,sp=7,style=0,one=True); parts['w%d'%(DD<.5)]=w
  if DD==1: I,W=cabin(B,b,uz,vv,glass,full,wheelcut,-1.05,.80,(.50,.86),(.43,-.16),.24,0,(1.34,.60)); parts['in']=I; parts['st']=W
export('/tmp/glb/v_sport.bin',parts,{'wheels':[[s*0.765,WY,z,z>0] for z in WZ for s in(1,-1)],'r':0.31,'st':[-.38,.885,.38]})
M=mats(0xd8392f); M.update({k:mat(k,PAL[k][0],PAL[k][1]) for k in PAL if k not in M}); [q.objs(M,n) for n,q in parts.items() if n in('b0','in','st')]; 
for z in WZ:
  ww=Builder(); wheel(ww,0,0,0,R=0.31,w=.21,rim=.225,sp=7,style=0,one=True)
  for o in ww.objs(M,'w%d'%(z>0)): o.location=(.765,-z,WY)
sh=studio(n=12); sh((3.4,-3.9,1.6),(0,0,.8),45,'/tmp/sport1.png'); sh((-3.2,4.2,2.1),(0,0,.7),45,'/tmp/sport3.png')
for o in bpy.data.objects:
  if o.name.startswith('b0_paint') or o.name.startswith('b0_glass'): o.hide_render=True
sh((2.6,-2.2,2.3),(0,0,.9),40,'/tmp/sport2.png')
