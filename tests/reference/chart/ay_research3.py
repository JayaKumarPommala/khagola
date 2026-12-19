"""Conditional classical strength kernels; no mortality predictions. Exact rational units."""
from fractions import Fraction as F
from core import P, norm
from ay_research2 import REGISTER, audit_split
VISIBLE=tuple(P[:7]); WEEK=('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn'); HORA=('Saturn','Jupiter','Mars','Sun','Venus','Mercury','Moon')
REQUIRED=dict(zip(VISIBLE,(390,360,300,420,390,330,300)))
from sc_observe import exact_decimal
def q(x):return exact_decimal(x)
def distance(a,b):
 d=(q(a)-q(b))%360;return min(d,360-d)
def kala_lords(year,month,day,hora):
 """BPHS 27.13, supplied lords; not a calendar conversion."""
 out=dict.fromkeys(VISIBLE,0)
 for p,v in zip((year,month,day,hora),(15,30,45,60)):
  if p not in out:raise ValueError('unknown lord')
  out[p]+=v
 return out
def hora_lord(weekday,hour):
 if weekday not in range(7) or hour not in range(24):raise ValueError('invalid index')
 return HORA[(HORA.index(WEEK[weekday])+hour)%7]
def cheshta_angle(mean,true,apex):
 """BPHS 27.24–25 candidate: unwrap shortest arc before midpoint; ambiguous antipode rejected."""
 delta=(q(true)-q(mean)+180)%360-180
 if delta==-180:raise ValueError('ambiguous midpoint')
 return distance(apex,q(mean)+delta/2)/3
def ordinary_aspect(source,target):
 """BPHS 26.6–8 ordinary aspect candidate; directional angle."""
 return ordinary_from_delta((q(target)-q(source))%360)
def ordinary_from_delta(d):
 if d<30:return F(0)
 if d<60:return (d-30)/2
 if d<90:return d-60+15
 if d<120:return (120-d)/2+30
 if d<150:return 150-d
 if d<180:return 2*(d-150)
 if d<300:return (300-d)/2
 return F(0)
def drik_from_supplied(aspects,natures,target=None):
 """BPHS 27.19; supplied full aspect strengths incl. special corrections."""
 total=F(0)
 for p,val in aspects.items():
  v=q(val)
  if p not in VISIBLE or not 0<=v<=60 or p==target:raise ValueError('invalid aspect')
  if p in ('Mercury','Jupiter'):total+=v
  elif natures.get(p)=='benefic':total+=v/4
  elif natures.get(p)=='malefic':total-=v/4
  else:return None
 return total
def bhava_from_supplied(lord_strength,directional,aspectual):
 """Partial additive BPHS 27.28–29; omit unresolved additional modifiers."""
 if any(v is None for v in (lord_strength,directional,aspectual)):return None
 if q(lord_strength)<0 or not 0<=q(directional)<=60:raise ValueError('invalid strength')
 return q(lord_strength)+q(directional)+q(aspectual)
def total_strength(p,components):
 keys=('sthana','dig','kala','cheshta','naisargika','drik')
 if p not in REQUIRED:raise ValueError('not visible graha')
 if any(components.get(k) is None for k in keys):return None
 return sum(q(components[k]) for k in keys)
RESEARCH=[{'id':'AY3-05','source':'BPHS 43.9–21','status':'Harana order and competing exceptions not resolved; documentary only'}, {'id':'AY3-06','source':'BPHS 44; Badhaka later profile','status':'No new primary-source Badhaka verification; no outcome labels'}, {'id':'AY3-07','source':'BPHS D3','status':'Geometry only; interpretive corpus not reconstructed'}, {'id':'AY3-08','source':'BPHS 27.22–23','status':'Motion-category translations disagree; no automatic velocity classification'}, {'id':'AY3-09','source':'validation protocol','status':'Synthetic subject-level checks only; no historical dataset'}]
def metadata():return {'scope':'conditional mathematical strength kernels; no mortality inference','available':['kala_lords','hora_lord','cheshta_angle','ordinary_aspect','drik_from_supplied','bhava_from_supplied','total_strength'],'thresholds':REQUIRED,'complete_shadbala':None,'registry':RESEARCH,'historical_validation':False}
