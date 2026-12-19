"""Local chart conventions for callers without Planetory."""
from fractions import Fraction as F
from dataclasses import dataclass

P='Sun Moon Mars Mercury Jupiter Venus Saturn Rahu Ketu'.split()
S='Aries Taurus Gemini Cancer Leo Virgo Libra Scorpio Sagittarius Capricorn Aquarius Pisces'.split()
L='Mars Venus Mercury Moon Sun Mercury Venus Mars Jupiter Saturn Saturn Jupiter'.split()
D='Ketu Venus Sun Moon Mars Rahu Jupiter Saturn Mercury'.split(); Y=[7,20,6,10,7,18,16,19,17]
EX=dict(zip(P[:7],[10,33,298,165,95,357,200])); K={1,4,7,10}

def exact_decimal(value):
    return value if isinstance(value,F) else F(str(value))

def norm(x):
    return exact_decimal(x)%360

def sign(x):
    return int(norm(x)//30)

def house(p,r):
    return (p-r)%12+1

FRIENDS={'Sun':('Moon Mars Jupiter','Mercury'),'Moon':('Sun Mercury','Mars Jupiter Venus Saturn'),'Mars':('Sun Moon Jupiter','Venus Saturn'),'Mercury':('Sun Venus','Mars Jupiter Saturn'),'Jupiter':('Sun Moon Mars','Saturn'),'Venus':('Mercury Saturn','Mars Jupiter'),'Saturn':('Mercury Venus','Jupiter')}

def natural(p,q):
 if p==q:return 2
 f,n=FRIENDS[p];return 1 if q in f.split() else 0 if q in n.split() else -1

def nature8(x,state=None):
 e=(norm(x['Moon'])-norm(x['Sun']))%360
 n={p:'challenge' for p in ('Sun','Mars','Saturn','Rahu','Ketu')};n.update(Jupiter='support',Venus='support',Moon='support' if 0<e<180 else 'challenge' if e>180 else 'unknown')
 pos=state.graha_signs if state is not None else tuple(sign(x[p]) for p in P)
 contacts=[p for i,p in enumerate(P) if p in n and pos[i]==pos[3]]
 n['Mercury']='challenge' if any(n[p]=='challenge' for p in contacts) else 'unknown' if any(n[p]=='unknown' for p in contacts) else 'support'
 return n

def dasha(moon,elapsed,levels=5):
 x=norm(moon)*27/360;i=int(x)%9;start=-F(Y[i])*(x%1);dur=F(Y[i]);t=F(elapsed);assert t>=0
 start+=120*((t-start)//120)
 while t>=start+dur:start+=dur;i=(i+1)%9;dur=F(Y[i])
 out=[]
 for _ in range(levels):
  out.append((D[i],start,start+dur)); base=dur
  for j in range(9):
   k=(i+j)%9; v=base*Y[k]/120
   if t<start+v:i=k;dur=v;break
   start+=v
 return out

@dataclass(frozen=True, slots=True)
class NatalState:
    """Minimal whole-sign chart. Planetory passes its existing bitmap instead."""
    anchors: tuple
    graha_signs: tuple
    occupancy: int
    aspectors: int

    @classmethod
    def build(cls, lagna, positions):
        if type(lagna) is not int or not 0 <= lagna < 12:
            raise ValueError("Lagna sign must be an integer from 0 to 11")
        if set(positions) != set(P):
            raise ValueError("Supply exactly the nine grahas")
        signs = tuple(sign(positions[g]) for g in P)
        occ = asp = 0
        offsets = {2:(3,6,7), 4:(4,6,8), 6:(2,6,9)}
        for i, s in enumerate(signs):
            occ |= 1 << (9*s+i)
            if i < 7:
                for offset in offsets.get(i,(6,)):
                    asp |= 1 << (9*((s+offset)%12)+i)
        return cls((lagna,signs[1],signs[0]),signs,occ,asp)

    def graha_sign(self,i):
        return self.graha_signs[i]

    def occupants(self,s):
        return (self.occupancy >> (9*s)) & 511

    def aspects(self,s):
        return (self.aspectors >> (9*s)) & 511
