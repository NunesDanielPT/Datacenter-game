exec(open('p1.py').read().split("p=Person(CF[who])")[0]); from dress import *; from hair import *
fast='fast' in sys.argv
for k,v in {'m':{'expression/units/caucasian/mouth-corner-puller':.35},'f':{'expression/units/caucasian/mouth-corner-puller':.4}}[who].items():
  if os.path.exists(R+f'targets/{k}.target'): CF[who]['t'][k]=v
C=CF[who]; p=Person(C); P=p.pose(p.V,p.M); body=[f for f,g in zip(p.F,p.G) if g=='body']; PARTS=[]
def part(n,V,F,m,W=None,col=None):
  o=mesh(n,V,F); o.data.materials.append(m); 
  if col is not None: setcol(o,col)
  PARTS.append((n,o,W)); return o
one=lambda n,b:(lambda W:(W.__setitem__((slice(None),p.B.index(b)),1),W)[1])(np.zeros((n,len(p.B))))
sk=lin(C['skin']); hy=P[:13380,1]
# pele pintada: faces, nariz, orelhas e lábios mais quentes
col=np.tile(sk,(13380,1)); PB=P[:13380]; e=(p.eyes[0][0]+p.eyes[1][0])/2; warm=sk*np.array([1.05,.62,.55]); 
def blush(c,r,k): global col; d=np.linalg.norm((PB-c)/np.array(r),axis=1); w=(1-sm(.2,1,d))*k; col=col*(1-w[:,None])+warm*w[:,None]
hd=PB[p.M[:13380,2]>.8]; tip=hd[np.argmax(hd[:,2]-9*(abs(hd[:,1]-e[1]+.045)>.03))]
for s_ in(-1,1): blush([s_*.052,e[1]-.05,e[2]-.01],[.034,.03,.05],.4); blush([s_*.092,e[1]-.02,-.0+hd[:,2].mean()-.0],[.02,.045,.05],.45)
blush(tip,[.02,.018,.03],.5)
# lábios: grupo da boca pela etiqueta de UV não existe, usar pesos do osso oral
W0=weights(); L=np.zeros(13380)
for k in W0:
  if k.startswith('oris'):
    for i,w in W0[k]:
      if i<13380: L[i]+=w
ly=PB[L>.7]; print('boca',ly.min(0),ly.max(0)) if len(ly) else 0
lc=ly.mean(0); wL=(1-sm(.0,1,np.abs(np.hypot((PB[:,0])/(ly[:,0].max()*1.06),(PB[:,1]-lc[1]-.0)/.0125))**4))*(PB[:,2]>ly[:,2].min()-.01); col=col*(1-.55*wL[:,None])+sk*np.array([.92,.42,.40])*.55*wL[:,None]
o=part('body',PB,body,mat('skin',C['skin'],.48,.18,0,True),p.M[:13380],col)
for i in(0,1):
  c,r=p.eyes[i]; bpy.ops.mesh.primitive_uv_sphere_add(segments=40,ring_count=40,radius=1); q=bpy.context.object; X=coords(q); X=np.stack([X[:,0],-X[:,2],X[:,1]],1); a=np.degrees(np.arctan2(np.hypot(X[:,0],X[:,1]),X[:,2])); Fq=[list(f.vertices) for f in q.data.polygons]; bpy.data.objects.remove(q); X[:,2]+=np.where(a<34,.05*np.cos(np.radians(a/34*90)),0); ir=lin(C['eye']); K=np.tile(lin(0xf3efe9),(len(X),1)); K[a<38]=ir*.35; K[a<34]=ir*1.3; K[a<26]=ir*2.4; K[a<17]=.004; part('eye',X*r+c,Fq,mat('eye',0xffffff,.04,0,1,True),one(len(X),'head'),K)
lm=mat('lash',0x1c1210,.6)
for g in (('helper-r-eyelashes-2','helper-l-eyelashes-2') if who=='f' else ()):
  Fg=[f for f,q in zip(p.F,p.G) if q==g]; Vg,Fg,_=compact(P,Fg); n=len(Vg); N=normals(Vg,Fg)*.0011; part('lash',np.concatenate([Vg+N,Vg-N]),Fg+[[i+n for i in f][::-1] for f in Fg],lm,one(2*n,'head'))
# roupa
wa=p.J('spine05____head')[1]; ank=.09; arm=lambda M: M[7:].sum()
if who=='m':
  sh=garment(p,'shirt',lambda c,M:(c[1]>wa-.09 or arm(M)>.3) and M[11:].sum()<.55 and c[1]<p.J('neck01____head')[1]+.012,lambda V:.016+.012*(1-sm(1.0,1.35,V[:,1]))*(abs(V[:,0])<.2),.10,lambda V:np.clip((V[:,1]-(p.J('neck01____head')[1]-.03))/.03,0,1)*.9,frames=8 if fast else 40)
  shc,ptc,rough=0x3f7fb5,0x5d4a38,.8
else:
  sh=garment(p,'shirt',lambda c,M:(c[1]>wa-.05 or arm(M)>.3) and M[11:].sum()<.5 and c[1]<p.J('neck01____head')[1]+.004,lambda V:.017+.012*(1-sm(.95,1.2,V[:,1]))*(abs(V[:,0])<.18),.12,lambda V:np.clip((V[:,1]-(p.J('neck01____head')[1]-.03))/.03,0,1)*.9,frames=8 if fast else 40)
  shc,ptc,rough=0xe0a32e,0x2f4468,.9
pt=garment(p,'pants',lambda c,M:c[1]<wa+.035 and arm(M)<.2 and c[1]>ank-.0,lambda V:(.006 if who=='f' else .010)+.014*(1-sm(.1,.8,V[:,1])),.085 if who=='m' else .05,lambda V:np.clip((V[:,1]-(wa-.0))/.03,0,1),frames=8 if fast else 40)
hem=min(sh[0][l][:,1].mean() for l in border(sh[1]) if abs(sh[0][l][:,0].mean())<.1); pt=(pt[0],[f for f in pt[1] if pt[0][f][:,1].mean()<hem+.035],pt[2]); print('bainha',hem)
ms=mat('shirt',shc,rough,sheen=.3); mp=mat('pants',ptc,.85); part('shirt',sh[0],sh[1],ms,sh[2]); part('pants',pt[0],pt[1],mp,pt[2])
def trims(G,m,sel,**k):
  V,F,W=G; N=normals(V,F)
  for l in border(F):
    if len(l)<12: continue
    c=V[l].mean(0); q=sel(c)
    if q: B,FB=band(V,l,N,q,**k); part('trim',B,FB,m,nearw(p,B,P))
trims(sh,mat('trim',{0x3f7fb5:0x2f6594}.get(shc,0xc98c1f),rough),lambda c:.05 if abs(c[0])>.1 else (.022 if c[1]<1.2 else (0 if who=='m' else .034)),out=.001,thick=.006)
trims(pt,mp,lambda c:.026 if c[1]<.4 else 0,out=.001,thick=.005)
if who=='m':
  tm=mat('trim',0x2f6594,rough); l=[l for l in border(sh[1]) if sh[0][l][:,1].mean()>1.2 and len(l)>12][0]; Vc,Fc=collar(sh[0],l); part('collar',Vc,Fc,tm,nearw(p,Vc,P)); sb=BVHTree.FromPolygons([tuple(q) for q in sh[0]],sh[1]); yt=sh[0][l][:,1].min()-.004; Vs,Fs=strip(sb,0,hem+.004,yt,.017); part('placket',Vs,Fs,tm,nearw(p,Vs,P)); wb=mat('btn',0xf2eee4,.35)
  for y in np.linspace(hem+.07,yt-.03,6):
    h=sb.ray_cast(Vector((0,y,.6)),Vector((0,0,-1)))[0]; bpy.ops.mesh.primitive_cylinder_add(vertices=14,radius=.0065,depth=.004); b=bpy.context.object; X=coords(b); Fb=[list(f.vertices) for f in b.data.polygons]; bpy.data.objects.remove(b); X=np.stack([X[:,0],-X[:,2],X[:,1]],1)+np.array(h)+np.array([0,0,.0055]); part('btn',X,Fb,wb,nearw(p,X,P))
  Vk=[];h0=1.27*P[:13380,1].max()/1.78
so,up=mat('sole',0xf2eee6,.6),mat('upper',0xc4482f if who=='m' else 0xeae4d8,.55); la=mat('lace',0xffffff if who=='m' else 0xe08a7a,.8)
for i in(0,1):
  a,b,l=shoe(p,i,P,0); part('sole',*a,so,one(len(a[0]),f'll{i}')); part('upper',*b,up,one(len(b[0]),f'll{i}'))
  for q in l: part('lace',*q,la,one(len(q[0]),f'll{i}'))
# cabelo e sobrancelhas
H=Hair(p,P); H.swept() if who=='m' else H.wavy(0); V,F,T=H.out(); hc=lin(C['hair']); part('hair',V,F,mat('hair',C['hair'],.42,0,.25,True),None,np.clip(hc*T[:,None],0,1)); print('cabelo',len(F))
for i in(0,1): V,F=brow(p,P,i,*((.0125,.004,.0045,.004) if who=='m' else (.0075,.006,.003,.003))); part('brow',V,F,mat('brow',C['hair'],.6),one(len(V),'head'))
print('faces',sum(len(o.data.polygons) for _,o,_ in PARTS))
exec("sc=bpy"+open('p1.py').read().split("sc=bpy",1)[1].rsplit("h=P[",1)[0]); sc.frame_set(1); h=P[:13380,1].max(); shot((.5,-1.35,h-.08),(0,-.02,h-.13),82,f'/tmp/p_{who}1.png'); shot((1.1,-4.4,1.25),(0,0,h*.5),62,f'/tmp/p_{who}2.png')
bpy.ops.wm.save_as_mainfile(filepath=f'/tmp/p_{who}.blend')

# junta tudo numa malha com pesos por osso do jogo e exporta em bruto
import struct
E={'parts':[],'joints':{'sh':[q.tolist() for q in (p.nj[0][0],p.nj[1][0])],'el':[p.nj[0][1].tolist(),p.nj[1][1].tolist()],'hip':[p.lj[0][0].tolist(),p.lj[1][0].tolist()],'knee':[p.lj[0][1].tolist(),p.lj[1][1].tolist()],'neck':p.J('neck03____head').tolist(),'waist':p.J('spine04____head').tolist()}}; BIN=b''
hb=p.B.index('head'); cb=p.B.index('chest')
for n,o,W in PARTS:
  X=coords(o); o.data.calc_loop_triangles(); T=np.array([t.vertices for t in o.data.loop_triangles],'uint16' if len(X)<65535 else 'uint32'); N=np.array([v.normal for v in o.data.vertices]); N=np.stack([N[:,0],N[:,2],-N[:,1]],1)
  if W is None: W=np.zeros((len(X),len(p.B))); k=sm(E['joints']['neck'][1]+.02,E['joints']['neck'][1]-.12,X[:,1])*.75; W[:,hb]=1-k; W[:,cb]=k
  W=W[:,:11].copy()+np.pad(W[:,11:],((0,0),(0,9)))[:,:11]*0+np.stack([W[:,11]*(i==8)+W[:,12]*(i==10) for i in range(11)],1); I=np.argsort(-W,1)[:,:4]; w=np.take_along_axis(W,I,1); w/=w.sum(1,keepdims=True); C2=None
  if 'Col' in o.data.color_attributes: c=np.empty(len(X)*4,'f'); o.data.color_attributes['Col'].data.foreach_get('color',c); C2=c.reshape(-1,4)[:,:3]
  m=o.data.materials[0].node_tree.nodes['Principled BSDF'].inputs; d={'n':n,'nv':len(X),'nt':len(T),'i32':T.dtype=='uint32','c':C2 is not None,'col':[float(x) for x in m['Base Color'].default_value[:3]],'r':m['Roughness'].default_value,'cc':m['Coat Weight'].default_value}
  BIN+=X.astype('f').tobytes()+N.astype('f').tobytes()+I.astype('uint8').tobytes()+w.astype('f').tobytes()+(C2.astype('f').tobytes() if C2 is not None else b'')+T.tobytes(); BIN+=b'\0'*(-len(BIN)%4); E['parts'].append(d)
j=json.dumps(E).encode(); j+=b' '*(-len(j)%4); open(f'/tmp/glb/p_{who}.bin','wb').write(struct.pack('<I',len(j))+j+BIN); print('bin',len(BIN)//1024,'KB')
