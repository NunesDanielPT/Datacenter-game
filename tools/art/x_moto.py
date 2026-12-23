import car
from car import *; from person import lock
bpy.ops.wm.read_factory_settings(use_empty=True); parts={}
for DD in(1.0,.4):
  car.DET=DD; exec(open('/home/claude/art/moto_body.py').read()); k='%d'%(DD<.5); parts['b'+k]=b
  for n,(R,w,rim,ds) in {'f':(R1,.12,.235,(.155,(-.075,.075))),'r':(R2,.17,.225,(.115,(.09,)))}.items():
    B0=b; b=Builder(); whl(0,R,w,rim); disc(0,R,*ds); 
    for q in b.D.values(): q[0]=[v-np.array([0,R,0]) for v in q[0]]
    parts['w'+n+k]=b; b=B0
export('/tmp/glb/v_moto.bin',parts,{'wheels':[[0,R1,Zf,True],[0,R2,Zr,False]],'r':.33})
