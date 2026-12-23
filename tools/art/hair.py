from person import *
def dirv(az,el): return np.array([math.sin(az)*math.cos(el),math.sin(el),math.cos(az)*math.cos(el)])
class Hair:
  def __init__(s,p,P):
    B=[f for f,g in zip(p.F,p.G) if g=='body' and p.M[f][:,2].mean()>.5]; s.bv=BVHTree.FromPolygons([tuple(q) for q in P[:13380]],B); e=(p.eyes[0][0]+p.eyes[1][0])/2; hd=P[[i for i in range(13380) if p.M[i,2]>.9]]; s.top=hd[:,1].max(); s.c=np.array([0,e[1]+.03,(hd[:,2].max()-.02+hd[:,2].min())/2]); s.V=[];s.F=[];s.T=[];s.n=0
  def surf(s,d):
    d=d/np.linalg.norm(d); h=s.bv.ray_cast(Vector(s.c+d*.4),Vector(-d)); 
    if h[0] is None: return s.c+d*.1,d
    return np.array(h[0]),d
  def add(s,V,F,t=None): s.V.append(V); s.F+= [[i+s.n for i in f] for f in F]; s.T.append(np.full(len(V),random.uniform(.82,1.18)) if t is None else t); s.n+=len(V)
  def line(s,az,f=0):  # elevação da linha do cabelo por azimute (graus)
    a=abs(math.degrees(az)); X=[0,18,34,48,58,68,80,94,108,125,150,180]; Y=[41,42,39,33,20,2,-6,8,2,-24,-34,-36] if not f else [43,43,40,33,21,4,-3,8,2,-24,-34,-36]; return math.radians(np.interp(a,X,Y))
  def cap(s,th,f=0,groove=None,na=168,ne=34,grow=1):
    V=[];F=[];T=[]
    for j in range(ne+1):
      for i in range(na):
        az=2*math.pi*i/na-math.pi; lo=s.line(az,f); u=j/ne; el=lo+(math.pi/2-lo)*u; q,d=s.surf(dirv(az,el)); k=min(1,(u*(math.pi/2-lo))/.16); k=math.sqrt(max(0,1-(1-k)**2)); g=groove(az,el) if groove else 0; V.append(q+d*(th(az,el)*k+g*k-.0015)); T.append(.88+.2*(g*400 if groove else 0))
    for j in range(ne):
      for i in range(na): a=j*na+i; b=j*na+(i+1)%na; F.append([a,b,b+na,a+na])
    s.add(np.array(V),F,np.clip(np.array(T),.6,1.25))
  def strand(s,ds,hs,r,flat=.42,after=None,sides=7):
    P=[];N=[]
    for d,h in zip(ds,hs): q,n=s.surf(d); P.append(q+n*h); N.append(n)
    if after:
      for q in after(P[-1],N[-1]): P.append(q); N.append(N[-1]*np.array([1,0,1]))
    P=np.array(P); 
    for _ in range(2): P[1:-1]=(P[:-2]+2*P[1:-1]+P[2:])/4
    V,F=lock(P,r,flat,sides,np.array(N)); s.add(V,F)
  def swept(s):  # curto, puxado para cima e para trás, com volume à frente
    gr=lambda az,el: .0011*math.sin(math.sin(az)*math.cos(el)*230+3*math.sin(math.cos(az)*9))
    s.cap(lambda az,el:.007+.012*sm(.3,1.1,el)+.004*sm(0,1,math.cos(az))*sm(.5,1,el),0,gr)
    for row,(e0,h1,r,n) in enumerate([(2,.032,.0165,13),(11,.034,.017,13),(22,.03,.017,12),(34,.024,.017,11),(47,.018,.016,9)]):
      for i in range(n):
        a0=math.radians((i/(n-1)-.5)*2*(50 if row<2 else 62)+random.uniform(-3,3)); e=s.line(a0)+math.radians(e0+random.uniform(-2,2)); a=dirv(a0+.0,e); x=a[0]*.92+.10; b=np.array([x*1.0,.62,-.62-.1*random.random()]); b/=np.linalg.norm(b); m=10; ds=[a*(1-t)+b*t for t in np.linspace(0,1,m)]; k=.55+.45*math.cos(a0); hh=h1*k*random.uniform(.85,1.15)*(1-.18*(a0<0)); hs=[.003+hh*math.sin(min(1,t*1.55)*math.pi/2)*(1-.55*t) for t in np.linspace(0,1,m)]; s.strand(ds,hs,r*random.uniform(.85,1.1))
    for sd in(-1,1):
      for i in range(15):
        a0=sd*math.radians(62+i*7.5+random.uniform(-2,2)); lo=s.line(a0); e1=lo+math.radians(6+random.uniform(0,5)); e0=e1+math.radians(38+random.uniform(-5,5)); m=8; A=[dirv(a0+sd*.22*t,e0+(e1-e0)*t) for t in np.linspace(0,1,m)]; s.strand(A,[.004+.007*math.sin(t*math.pi)*.8+.002 for t in np.linspace(0,1,m)],.0125*random.uniform(.8,1.1),.35)
  def wavy(s,base,L=.2):  # pelo ombro, risco ao lado, ondas largas
    gr=lambda az,el: .0010*math.sin(az*46+el*4)
    s.cap(lambda az,el:.010+.008*sm(.2,1.0,el),1,gr); part=.032
    for lay,(n,h,r,le) in enumerate([(30,.012,.0205,1.),(26,.021,.021,.93),(15,.027,.021,.86)]):
      for i in range(n):
        u=i/(n-1); sd=-1 if i%2 else 1; k=(i//2)/((n-1)//2+.001); z=.52-k*1.42; z=min(.56,z); st=np.array([part/.1+sd*.05,1.0,z*.95]); st/=np.linalg.norm(st)
        az=sd*math.radians(66+k*106+random.uniform(-3,3)) if lay<2 or 1 else 0; e1=math.radians(-6 if abs(math.degrees(az))<100 else -14); en=dirv(az,e1); m=11; ds=[]
        for t in np.linspace(0,1,m): q=st*(1-t)+en*t; q=q+np.array([sd*.34*math.sin(t*math.pi)*(1-k*.6),.18*math.sin(t*math.pi),.12*(1-k)*math.sin(t*math.pi)]); ds.append(q/np.linalg.norm(q))
        hs=[.004+(h+.010*(sd>0)*(1-k))*math.sin(min(1,.12+t*1.3)*math.pi/2)*(1 if t<.7 else 1) for t in np.linspace(0,1,m)]; ph=random.uniform(0,.6)+k*2; l=L*le*random.uniform(.9,1.05)
        def fall(p0,n0,ph=ph,l=l,sd=sd):
          o=np.array([n0[0],0,n0[2]]); o/=np.linalg.norm(o); tg=np.cross([0,1,0],o); R=[]
          for t in np.linspace(.09,1,12): R.append(p0+np.array([0,-l*t,0])+o*(.013*math.sin(t*6.6+ph)+.006*t-.028*t**3)+tg*.010*math.sin(t*6+ph+1.2))
          return R
        s.strand(ds,hs,r*random.uniform(.88,1.12),.5,fall,8)
    for sd,cnt in((1,5),(-1,3)):  # franja lateral
      for i in range(cnt):
        st=np.array([.32,1,.45-i*.05]); st/=np.linalg.norm(st); en=dirv(sd*math.radians(56+i*3),math.radians(8-i*3)); ds=[]
        for t in np.linspace(0,1,12): q=st*(1-t)+en*t+np.array([sd*.1,.0,.5])*math.sin(t*math.pi)*(.62 if sd>0 else .5); ds.append(q/np.linalg.norm(q))
        s.strand(ds,[.006+.022*math.sin(min(1,.1+t*1.2)*math.pi/2)+.004*i for t in np.linspace(0,1,12)],.0175,.5,lambda p0,n0:[p0+np.array([sd*.004*math.sin(t*5),-.07*t,-.012*t*t]) for t in (.25,.5,.75,1)])
  def out(s): return np.concatenate(s.V),s.F,np.concatenate(s.T)
def brow(p,P,i,wd=.0075,arch=.006,thick=.0045,tilt=0,ln=1.):
  B=[f for f,g in zip(p.F,p.G) if g=='body' and p.M[f][:,2].mean()>.5]; bv=BVHTree.FromPolygons([tuple(q) for q in P[:13380]],B); c,r=p.eyes[i]; sg=np.sign(c[0]); Q=[];N=[]
  for t in np.linspace(0,1,14):
    x=c[0]+sg*r*(-1.05+2.45*t)*ln; y=c[1]+r*1.50+arch*math.sin(t*math.pi*.9+.1)+tilt*(t-.3)-.006*t**3; h=bv.ray_cast(Vector((x,y,.5)),Vector((0,0,-1))); Q.append(np.array(h[0])+np.array(h[1])*.0015); N.append(np.array(h[1]))
  Q=np.array(Q);N=np.array(N); V=[];F=[];m=8
  for j,(q,n) in enumerate(zip(Q,N)):
    t=j/13; w=wd*(.75+.5*math.sin(min(1,t*1.8)*math.pi/2))*(1-t**3)*.62; up=np.array([0,1,0])-n*n[1]; up/=np.linalg.norm(up)
    for k in range(m): a=2*math.pi*k/m; V.append(q+up*math.cos(a)*w+n*math.sin(a)*thick*(1-.6*t))
  for j in range(13):
    for k in range(m): a=j*m+k; b=j*m+(k+1)%m; F.append([a,b,b+m,a+m] if sg<0 else [a,a+m,b+m,b])
  F.append(list(range(m))); return np.array(V),F
