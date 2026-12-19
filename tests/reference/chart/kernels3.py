from extended import *
from math import sin,cos,asin,atan2,radians,degrees
from datetime import timezone
MANDA=dict(zip(P[:7],[(14,41/3),(32,95/3),(75,72),(30,28),(33,32),(12,11),(49,48)]))
SIGHRA=dict(zip(P[2:7],[(235,232),(133,132),(70,72),(262,260),(39,40)]))
def radius_ratio(anomaly,pair):
 e,o=pair;return (e+(o-e)*abs(sin(radians(anomaly))))/360
def manda_reference(p,mean,apogee):
 a=apogee-mean;return degrees(asin(radius_ratio(a,MANDA[p])*sin(radians(a))))
def manda(p,mean,apogee):
 a=apogee-mean;sa=sin(radians(a));e,o=MANDA[p];r=(e+(o-e)*abs(sa))/360
 return degrees(asin(r*sa))
def sighra_reference(p,mean,ucca):
 a=radians(ucca-mean);r=radius_ratio(ucca-mean,SIGHRA[p]);return degrees(atan2(r*sin(a),1+r*cos(a)))
def sighra(p,mean,ucca):
 a=radians(ucca-mean);sa=sin(a);e,o=SIGHRA[p];r=(e+(o-e)*abs(sa))/360
 return degrees(atan2(r*sa,1+r*cos(a)))
def corrected(p,mean,apogee,ucca=None):
 # continuous-trigonometry reconstruction, not historical sine-table reproduction
 if p in P[:2]:return (mean+manda(p,mean,apogee))%360
 if ucca is None:raise ValueError('sighrocca required')
 a=mean+sighra(p,mean,ucca)/2
 b=a+manda(p,a,apogee)/2
 c=mean+manda(p,b,apogee)
 return (c+sighra(p,c,ucca))%360

def elapsed_days(epoch,instant):
 if epoch.utcoffset() is None or instant.utcoffset() is None:raise ValueError('timezone required')
 d=instant.astimezone(timezone.utc)-epoch.astimezone(timezone.utc)
 return F(d.days*86400000000+d.seconds*1000000+d.microseconds,86400000000)
def arudha(s,l):
 raw=(2*l-s)%12
 return (raw+9)%12 if raw in (s,(s+6)%12) else raw

def ekadhipatya(points,occupied):
 out=list(points)
 for a,b in [(0,7),(1,6),(2,5),(8,11),(9,10)]:
  if not out[a] or not out[b] or (a in occupied and b in occupied):continue
  if a not in occupied and b not in occupied:
   if out[a]==out[b]:out[a]=out[b]=0
   else:out[a]=out[b]=min(out[a],out[b])
  else:
   o,u=(a,b) if a in occupied else (b,a)
   out[u]=out[o] if out[u]>out[o] else 0
 return out

def classical_trikona(points):
 out=list(points)
 for i in range(4):
  g=[i,i+4,i+8]; z=sum(out[j]==0 for j in g)
  if z>=2:
   for j in g:out[j]=0
  elif z==0:
   m=min(out[j] for j in g)
   for j in g:out[j]-=m
 return out

def argala_counts(reference,x,state=None):
 if state is not None:
  return {h:{'support':state.occupants((reference+h-1)%12).bit_count(),'obstruction':state.occupants((reference+b-1)%12).bit_count()} for h,b in [(2,12),(4,10),(11,3),(5,9)]}
 return {h:{'support':sum(house(sign(v),reference)==h for v in x.values()),'obstruction':sum(house(sign(v),reference)==b for v in x.values())} for h,b in [(2,12),(4,10),(11,3),(5,9)]}
def dig_bala(p,longitude,weak_point):
 # generic angular kernel; caller supplies source-defined weak cusp
 d=(norm(longitude)-norm(weak_point))%360;return min(d,360-d)/3

def mangal_profile(a,x):
 h=house(sign(x['Mars']),a); candidates=[p for p in ('Jupiter','Venus') if sign(x[p])==sign(x['Mars']) or sign(x['Mars']) in aspects(p,sign(x[p]))]
 return {'four_house_placement':h in (4,7,8,12),'benefic_support_candidates':candidates,'modern_flags':mangal(a,x),'qualification':'partial; benefic classification and source variants unresolved'}
def bhakoot(a,b):return 0 if house(b,a) in (2,5,6,8,9,12) else 7

def integrated3(a,x,year,elapsed,state=None):
 out=integrated(a,x,year,elapsed,state);occ={sign(x[p]) for p in P[:7]};out.update(arudha=[arudha(s,sign(x[L[s]])) for s in range(12)],argala_counts=argala_counts(a,x,state),reductions={p:ekadhipatya(classical_trikona(v),occ) for p,v in out['ashtakavarga']['bhinna'].items()},mangal_profiles=mangal_profile(a,x));return out
