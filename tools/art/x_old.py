import car
from car import *
bpy.ops.wm.read_factory_settings(use_empty=True)
parts={}
def wold(w):
  R=.31; h=.082; O=One(w); T=[(-h*.7,.19),(-h,.205),(-h*1.02,.26),(-h*.95,.298),(-h*.8,R),(h*.8,R),(h*.95,.298),(h*1.02,.26),(h,.205),(h*.7,.19)]; O.lathe('tyre',T,(0,0,0),n=48)
  O.lathe('paint2',[(h*1.006,.212),(h*1.03,.222),(h*1.03,.244),(h*1.012,.252)],(0,0,0),n=48); O.lathe('paint2',[(h*.72,.192),(h*.95,.204),(h*.90,.186),(h*.55,.165),(h*.5,.12),(h*.62,.09)],(0,0,0),n=40); O.lathe('chrome',[(h*.60,.118),(h*.80,.112),(h*1.02,.082),(h*1.16,.045),(h*1.2,0)],(0,0,0),n=32); O.lathe('dark',[(-h*.2,.19),(-h*.2,0)],(0,0,0),n=24)
for DD in (1.0,.36):
  car.DET=DD; b=None; exec(open('/home/claude/art/old_body.py').read())
  parts['b%d'%(DD<.5)]=b; w=Builder(); wold(w); parts['w%d'%(DD<.5)]=w
  if DD==1: I,W=cabin(B,b,uz,vv,glass,full,wheelcut,-1.05,.86,(.52,.96),(.56,-.10),.30,0,(1.34,.74)); parts['in']=I; parts['st']=W
export('/tmp/glb/v_old.bin',parts,{'wheels':[[s*0.735,WY,z,z>0] for z in WZ for s in(1,-1)],'r':.31,'st':[-.38,.985,.40]})
M=mats(0x5f9f95); M.update({k:mat(k,PAL[k][0],PAL[k][1]) for k in PAL if k not in M}); [q.objs(M,n) for n,q in parts.items() if n in('b0','in','st')]
for z in WZ:
  ww=Builder(); wold(ww)
  for o in ww.objs(M,'w%d'%(z>0)): o.location=(.735,-z,WY); sh=studio(n=12); sh((3.4,-3.9,1.6),(0,0,.8),45,'/tmp/c1.png')
for o in bpy.data.objects:
  if o.name.startswith('b0_paint') or o.name.startswith('b0_glass'): o.hide_render=True
sh((2.6,-2.2,2.3),(0,0,.9),40,'/tmp/c2.png')
