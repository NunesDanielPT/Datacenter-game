import numpy as np, json, glob, os
R='/tmp/mh/makehuman/makehuman/data/'
def load_obj():
    V=[];F=[];FT=[];VT=[];G=[];g=''
    for l in open(R+'3dobjs/base.obj'):
        p=l.split()
        if not p: continue
        if p[0]=='v': V.append([float(x) for x in p[1:4]])
        elif p[0]=='vt': VT.append([float(x) for x in p[1:3]])
        elif p[0]=='g': g=p[1]
        elif p[0]=='f':
            q=[x.split('/') for x in p[1:]]; F.append([int(a[0])-1 for a in q]); FT.append([int(a[1])-1 for a in q]); G.append(g)
    return np.array(V),F,FT,np.array(VT),G
def tgt(name):
    I=[];D=[]
    for l in open(R+'targets/'+name+'.target'):
        if l[0]=='#' or not l.strip(): continue
        p=l.split(); I.append(int(p[0])); D.append([float(x) for x in p[1:4]])
    return np.array(I,int),np.array(D,float).reshape(-1,3)
def apply(V,name,k):
    i,d=tgt(name); V[i]+=d*k
def weights():
    return json.load(open(R+'rigs/default_weights.mhw'))['weights']
def skel(): return json.load(open(R+'rigs/default.mhskel'))
def joint(V,sk,name): return V[sk['joints'][name]].mean(0)
