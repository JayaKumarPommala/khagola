from fractions import Fraction as F
from datetime import datetime
from sc_observe import exact_decimal, CACHE, SIGNS
P='Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu'.split()
S='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()
L='Mars Venus Mercury Moon Sun Mercury Venus Mars Jupiter Saturn Saturn Jupiter'.split()
D='Ketu Venus Sun Moon Mars Rahu Jupiter Saturn Mercury'.split(); Y=[7,20,6,10,7,18,16,19,17]
EX=dict(zip(P[:7],[10,33,298,165,95,357,200])); K={1,4,7,10}
def norm(x): return exact_decimal(x)%360
def sign(x):
 if type(x) is int:return (x//30)%12
 cache=SIGNS.get()
 if cache is not None and type(x) is float:
  if x in cache:return cache[x]
  v=exact_decimal(x); result=(v.numerator//(30*v.denominator))%12; cache[x]=result; return result
 v=exact_decimal(x)
 return (v.numerator//(30*v.denominator))%12
def house(p,r): return (p-r)%12+1
def divisions(x):
 from chakra_links import angular_link
 return angular_link(x)
def cycle(elapsed):
 # Explicit idealized 360-day model, not a resolved classical calendar.
 t=F(elapsed); assert t>=0
 y,m,d=int(t//360),int(t%360//30),int(t%30//F(5,2));return [y%12+1,(y+m)%12+1,(y+m+d)%12+1]
def aspects(p,s): return [(s+h-1)%12 for h in {'Mars':[4,7,8],'Jupiter':[5,7,9],'Saturn':[3,7,10]}.get(p,[7])] if p in P[:7] else []
def rings(a,x,state=None):
 from chakra_bitmap import ChakraBitmap
 return (state if state is not None else ChakraBitmap.build(a,x)).materialize()
def dignity(p,x):
 s=sign(x);return 'exalted' if s==sign(EX[p]) else 'debilitated' if s==(sign(EX[p])+6)%12 else 'own' if L[s]==p else 'other'
def uccha(p,x):
 delta=(norm(x)-norm(EX[p]+180))%360;return min(delta,360-delta)/3
# Exact rational subdivisions, elapsed in chosen dasha years.
def dasha_reference(moon,elapsed,levels=5):
 x=norm(moon)*27/360;i=int(x)%9;start=-F(Y[i])*(x%1);dur=F(Y[i]);t=F(elapsed);assert t>=0
 while t>=start+dur:start+=dur;i=(i+1)%9;dur=F(Y[i])
 out=[]
 for _ in range(levels):
  out.append((D[i],start,start+dur)); base=dur
  for j in range(9):
   k=(i+j)%9; v=base*Y[k]/120
   if t<start+v:i=k;dur=v;break
   start+=v
 return out
def dasha(moon,elapsed,levels=5):
 from binary_numeric import dasha_integer
 if levels<=0:return dasha_reference(moon,elapsed,levels)
 assert F(elapsed)>=0
 return dasha_integer(moon,elapsed,levels)
def yoga(a,x,state=None):
 from chakra_bitmap import ChakraBitmap,KENDRA,BITS
 st=state if state is not None else ChakraBitmap.build(a,x)
 return [n for p,n in zip(['Mars','Mercury','Jupiter','Venus','Saturn'],['Ruchaka','Bhadra','Hamsa','Malavya','Shasha']) if (1<<((st.graha_sign(P.index(p))-a)%12))&KENDRA and dignity(p,x[p]) in ('own','exalted')]
def mangal(a,x,state=None):
 from chakra_bitmap import ChakraBitmap,house_mask,BITS
 st=state if state is not None else ChakraBitmap.build(a,x)
 return {k:bool((1<<((st.graha_sign(2)-r)%12))&house_mask((1,2,4,7,8,12))) for k,r in [('Lagna',a),('Moon',st.graha_sign(1)),('Venus',st.graha_sign(5))]}
def sade(m,s):return {12:'rising',1:'peak',2:'setting'}.get(house(sign(s),sign(m)),'outside')
def panchanga(s,m):
 from bit_core import panchanga_fields
 t,k,y,n=panchanga_fields(s,m)
 return dict(tithi=t,karana='Kimstughna' if k==0 else ['Shakuni','Chatushpada','Naga'][k-57] if k>=57 else ['Bava','Balava','Kaulava','Taitila','Garaja','Vanija','Vishti'][(k-1)%7],yoga=y,nakshatra=n)
def tara(a,b):return sum(F(3,2) for x,y in [(a,b),(b,a)] if ((y-x)%27+1)%9 not in [3,5,7])
def mean_motion(days,epoch_longitudes):
 # Burgess SS mean revolution counts; Mercury/Venus are sighrocca, NOT geocentric longitudes.
 rev=dict(zip(['Sun','Moon','Mars','Mercury_sighrocca','Jupiter','Venus_sighrocca','Saturn','Rahu'],[4320000,57753336,2296832,17937060,364220,7022376,146568,-232238]))
 return {k:(F(epoch_longitudes[k])+F(days)*v*360/1577917828)%360 for k,v in rev.items()}
def ashtaka_sun(a,x):
 from bit_core import contribution_word,count_at
 w=contribution_word((*(sign(x[k]) for k in P[:7]),a),SUN_MASKS)
 return [count_at(w,i) for i in range(12)]
SUN_MASKS=tuple(sum(1<<(h-1) for h in row) for row in ((1,2,4,7,8,9,10,11),(3,6,10,11),(1,2,4,7,8,9,10,11),(3,5,6,9,10,11,12),(5,6,9,11),(6,7,12),(1,2,4,7,8,9,10,11),(3,4,6,10,11,12)))

def kalachakra(state,moon,elapsed=0,*,policy='family',natal=None,balance=None):
 """Use a shared ChakraBitmap and the original precise Moon longitude."""
 from kalachakra import chart
 return chart(state,moon,elapsed,policy=policy,natal=natal,balance=balance,vimshottari=dasha)
