"""Checkpoint 6: explicit candidate profiles and non-destructive evidence integration."""
from kernels5 import *
from datetime import timedelta
from calendar import monthrange
# Secondary transcription of Muhurta Chintamani tables, see CHECKPOINT6.md.
GANA=[0,1,2,1,0,1,0,0,2,2,1,1,0,2,0,2,0,2,2,1,1,0,2,2,1,1,0]
YONI=[0,1,2,3,3,4,5,2,5,6,6,7,8,9,8,9,10,10,4,11,12,11,13,0,13,7,1]
# Explicit rows from the reported table; asymmetric entries intentionally preserved.
YM=[ [4,2,3,2,2,3,3,3,0,1,3,2,2,1], [2,4,3,2,2,3,3,3,3,2,2,2,2,0], [3,3,4,3,2,3,1,3,3,1,3,0,3,1], [2,2,3,4,2,2,1,1,2,2,2,2,0,2], [2,2,2,2,4,1,1,2,2,1,0,2,2,1], [2,2,3,2,1,4,0,2,2,1,2,2,2,2], [2,2,2,1,1,0,4,2,2,2,2,2,2,1], [3,2,3,1,2,2,2,4,3,0,3,2,3,1], [0,3,3,2,2,2,2,3,4,1,2,2,2,3], [1,2,1,2,1,1,2,0,1,4,2,1,2,2], [3,2,3,2,0,2,2,3,2,1,4,2,2,2], [2,3,0,2,2,2,2,2,2,1,2,4,2,3], [2,2,3,0,2,2,2,3,2,2,2,2,4,2], [1,0,1,2,1,2,1,1,3,2,2,2,2,4]]
VM=[[2,F(1,2),F(1,2),1],[F(1,2),2,2,2],[F(1,2),2,2,2],[1,2,2,2]]
VC=[1,1,0,2,1,0,0,3,1,2,2,2]
def natural(p,q):
 if p==q:return 2
 f,n=FRIENDS[p];return 1 if q in f.split() else 0 if q in n.split() else -1

def matching(bride,groom):
 a,b=divisions(bride),divisions(groom);s,t=a['sign'],b['sign'];n,m=a['nakshatra'],b['nakshatra'];p,q=L[s],L[t]
 pair=tuple(sorted((natural(p,q),natural(q,p))))
 scores={'varna':int(t%4==s%4 or [2,1,0,3][t%4]>=[2,1,0,3][s%4]),'vashya':VM[VC[s]][VC[t]],'tara':tara(n,m),'yoni':YM[YONI[n-1]][YONI[m-1]],'maitri':{(2,2):5,(1,1):5,(0,1):4,(0,0):3,(-1,1):1,(-1,0):F(1,2),(-1,-1):0}[pair],'gana':[[6,5,1],[6,6,0],[0,0,6]][GANA[n-1]][GANA[m-1]],'bhakoot':bhakoot(s,t),'nadi':nadi_score(n,m)}
 exceptions=[]
 if not scores['bhakoot'] and scores['nadi'] and (p==q or pair==(1,1)):exceptions.append('Bhakoot exception candidate')
 if not scores['nadi'] and ((s==t and n!=m) or (n==m and (s!=t or a['pada']!=b['pada']))):exceptions.append('Nadi exception candidate')
 return {'profile':'Muhurta Chintamani secondary table transcription; directional bride/groom; not a marriage recommendation','scores':scores,'total':sum(scores.values()),'exceptions':exceptions}

def frame_audit(birth,lat,lon,offset):
 return {'offset_degrees':offset,'lagna':candidate_lagna(birth,lat,lon,offset),'status':'explicit supplied offset; classical frame not established'}

def strength6(x,a):
 out=strength_components(x)
 for p in P[:7]:
  h=house(sign(x[p]),a);out[p]['kendradi_whole_sign_candidate']=60 if h in K else 30 if h in (2,5,8,11) else 15
 return out

def evidence6(birth,selected,lat,lon,offset,variant=535,state_sink=None):
 out=birth_candidate(birth,selected,lat,lon,offset,variant,state_sink);x=out['birth_longitudes'];a=state_sink['natal'].anchors[0] if state_sink is not None else next(c['sign'] for c in out['rings'][0] if c['house']==1)
 out['frame_audit']=frame_audit(birth,lat,lon,offset) if state_sink is None else {'offset_degrees':offset,'lagna':state_sink['lagna'],'status':'explicit supplied offset; classical frame not established'}
 for p in P[:7]:
  h=house(sign(x[p]),a);out['strength_components'][p]['kendradi_whole_sign_candidate']=60 if h in K else 30 if h in (2,5,8,11) else 15
 out['reading_evidence']=[{'reference':r,'selected':ring[out['active_sign']]} for r,ring in zip(('Lagna','Moon','Sun'),out['rings'])]
 out['reading_policy']='separate structural evidence; no universal precedence, probability or prediction; fallback flag retained'
 return out

def anniversary(birth,year):
 y=birth.year+year-1
 if birth.month==2 and birth.day==29 and monthrange(y,2)[1]==28:return birth.replace(year=y,month=3,day=1)
 return birth.replace(year=y)
