"""Source-specific structural rules; no empirical predictions."""
from fractions import Fraction as F
P=('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn')
# BPHS 34.19–44: explicit labels only; other statuses remain unspecified.
FUNCTIONAL=[('Sun Jupiter','Mercury Venus Saturn','', 'Mars'),('Sun Saturn','Moon Jupiter Venus Mercury','',''),('Venus','Sun Mars Jupiter','',''),('Moon Mars Jupiter','Mercury Venus','',''),('Sun Mars Jupiter','Mercury Venus Saturn','',''),('Mercury Venus','Moon Mars Jupiter','',''),('Mercury Saturn','Sun Mars Jupiter','Venus',''),('Moon Jupiter','Mercury Venus Saturn','Mars',''),('Sun Mars','Venus','Jupiter',''),('Mercury Venus','Moon Mars Jupiter','Sun',''),('Venus Saturn','Moon Mars Jupiter','','Mercury'),('Moon Mars','Sun Mercury Venus Saturn','','')]
VERSES=[(19,22),(23,24),(25,26),(27,28),(29,30),(31,32),(33,34),(35,36),(37,38),(39,40),(41,42),(43,44)]
def functional(asc):
 if asc not in range(12): raise ValueError('ascendant')
 row=FUNCTIONAL[asc]; labels=('support','challenge','neutral','contextual')
 return {'source':'BPHS 34.'+'–'.join(map(str,VERSES[asc])),'classification':{p:next((l for l,s in zip(labels,row) if p in s.split()),'unspecified') for p in P},'profile':'explicit labels only; association qualifications and other editions pending'}
# Phaladipika 26.3–8, Sastri translation. Venus 11/12 order retained explicitly.
VEDHA={'Sun':{3:9,6:12,10:4,11:5},'Moon':{1:5,3:9,6:12,7:2,10:4,11:8},'Mars':{3:12,6:9,11:5},'Mercury':{2:5,4:3,6:9,8:1,10:8,11:12},'Jupiter':{2:12,5:4,7:3,9:10,11:8},'Venus':{1:8,2:7,3:1,4:10,5:9,8:5,9:11,12:6,11:3},'Saturn':{3:12,6:9,11:5}}
EXEMPT={'Sun':'Saturn','Saturn':'Sun','Moon':'Mercury','Mercury':'Moon'}
def vedha(moon_sign,positions):
 if moon_sign not in range(12) or set(positions)!=set(P) or any(v not in range(12) for v in positions.values()):raise ValueError('seven supplied signs required')
 h={p:(v-moon_sign)%12+1 for p,v in positions.items()};out={}
 for p in P:
  target=VEDHA[p].get(h[p]);block=[q for q in P if q!=p and q!=EXEMPT.get(p) and h[q]==target]
  out[p]={'house':h[p],'vedha_house':target,'blockers':block,'status':'not_listed' if target is None else 'obstructed' if block else 'unobstructed'}
 return {'profile':'Phaladipika 26.3–8, seven visible grahas only; Venus ordering as in Sastri OCR, unresolved alternate ordering','results':out}
# Degree bands; half-open boundary convention, not whole-sign dignity replacement.
MOOLA={'Sun':(4,0,20),'Moon':(1,3,30),'Mars':(0,0,12),'Mercury':(5,15,20),'Jupiter':(8,0,10),'Venus':(6,0,15),'Saturn':(10,0,20)}
def moola(p,longitude):
 s,lo,hi=MOOLA[p];x=F(str(longitude))%360;return int(x//30)==s and lo<=x%30<hi
