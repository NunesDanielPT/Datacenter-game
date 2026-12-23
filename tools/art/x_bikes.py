import car,sys
from car import *; from person import lock
bpy.ops.wm.read_factory_settings(use_empty=True)
for nm,src in (('naked','naked_body.py'),('scoot','scoot_body.py')):
  parts={}
  for DD in(1.0,.4):
    car.DET=DD; exec(open('/home/claude/art/'+src).read()); k='%d'%(DD<.5); parts['b'+k]=b
    if DD==1: B0=b; b=Builder(); tube('dark',[(0,0,0),(-.11,-.27,-.06)],.011,8); b.rbox('dark',(-.115,-.282,-.065),(.07,.012,.05),.005); parts['sd']=b; b=B0
    for n,(R,w,rim,ds) in ({'f':(R1,.12,.235,(.155,(-.075,.075))),'r':(R2,.17,.225,(.115,(.09,)))} if nm=='naked' else {'f':(R1,.11,.165,(.10,(-.07,))),'r':(R2,.115,.165,(.08,(.07,)))}).items():
      B0=b; b=Builder(); whl(0,R,w,rim); disc(0,R,*ds)
      for q in b.D.values(): q[0]=[v-np.array([0,R,0]) for v in q[0]]
      parts['w'+n+k]=b; b=B0
  export(f'/tmp/glb/v_{nm}.bin',parts,{'wheels':[[0,R1,Zf,True],[0,R2,Zr,False]],'r':R1})
