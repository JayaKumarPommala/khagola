"""Experimental integer numerical kernels. Existing astronomical model remains authoritative."""
from fractions import Fraction as F
from datetime import timezone
from math import isqrt
from binary_layout import TURN,encode
from core import P,Y,D
from kernels5 import kali_days
Q=1<<40
DAY=86400000000
# Integer CORDIC constants: binary turns, Q40 amplitude. Generated offline.
ATAN=(137438953472, 81134951838, 42869480287, 21761217566, 10922836750, 5466743129, 2734038620, 1367102738, 683561799, 341782203, 170891265, 85445653, 42722829, 21361415, 10680707, 5340354, 2670177, 1335088, 667544, 333772, 166886, 83443, 41722, 20861, 10430, 5215, 2608, 1304, 652, 326, 163, 81, 41, 20, 10, 5, 3, 1, 1, 0)
GAIN=667681663043
def ticks(dt):
 if dt.utcoffset() is None: raise ValueError('offset required')
 u=dt.astimezone(timezone.utc)
 return kali_days(u.year,u.month,u.day)*DAY+((u.hour*60+u.minute)*60+u.second)*1000000+u.microsecond+DAY*421//2000

def pack_angles(values):
 w=0
 for i,p in enumerate(P):w|=encode(values[p])<<(31*i)
 return w

def angle_at(w,i):return (w>>(31*i))&((1<<31)-1)

def sincos(a):
 z=(a+Q//2)%Q-Q//2; flip=1
 if z>Q//4:z-=Q//2;flip=-1
 elif z< -Q//4:z+=Q//2;flip=-1
 x,y=GAIN,0
 for i,k in enumerate(ATAN):
  d=1 if z>=0 else -1
  x,y,z=x-d*(y>>i),y+d*(x>>i),z-d*k
 return y*flip,x*flip

def atan2_turn(y,x):
 if x==0 and y==0:raise ValueError('undefined angle')
 z=0
 if x<0:x,y,z=-x,-y,Q//2
 for i,k in enumerate(ATAN):
  d=1 if y>=0 else -1
  x,y,z=x+d*(y>>i),y-d*(x>>i),z+d*k
 return (z+Q//2)%Q-Q//2

def turn(a):
 a=F(a)%360;return a.numerator*Q//(a.denominator*360)

# Exact rational parameters from the existing candidate profile, not new classical formulas.
MANDA=((14,F(41,3)),(32,F(95,3)),(75,72),(30,28),(33,32),(12,11),(49,48))
SIGHRA=((235,232),(133,132),(70,72),(262,260),(39,40))
def ratio(s,pair):
 e,o=pair; e=int(F(e)*Q/360);o=int(F(o)*Q/360)
 return e+((o-e)*abs(s)>>40)
def manda(i,m,a):
 s,_=sincos(a-m);v=ratio(s,MANDA[i])*s>>40
 return atan2_turn(v,isqrt(max(0,Q*Q-v*v)))
def sighra(i,m,u):
 s,c=sincos(u-m);r=ratio(s,SIGHRA[i-2]);return atan2_turn(r*s>>40,Q+(r*c>>40))
def corrected(i,m,a,u=None):
 if i<2:return (m+manda(i,m,a))%Q
 b=m+sighra(i,m,u)//2;c=b+manda(i,b,a)//2;d=m+manda(i,c,a)
 return (d+sighra(i,d,u))%Q

def paksha_units(s,m):
 d=(m-s)%TURN;return min(d,TURN-d) # denominator 10,800,000 Virupa units

def slice_add(a,b,width=32):
 carry=0;out=[]
 for i in range(width):
  x,y=a[i],b[i];out.append(x^y^carry);carry=(x&y)|((x^y)&carry)
 return tuple(out)
def planes(xs,width=32):return tuple(sum(((v>>i)&1)<<j for j,v in enumerate(xs)) for i in range(width))
def unslice(xs,n=9):return tuple(sum(((v>>j)&1)<<i for i,v in enumerate(xs)) for j in range(n))
def flags(values):
 yes=known=0
 for i,v in enumerate(values):
  if v is not None:known|=1<<i
  if v is True:yes|=1<<i
 return yes,known

def dasha_integer(moon,elapsed,levels=5):
 # Exact common denominator for all nested interval endpoints; no per-level Fraction operations.
 x=F(str(moon))%360*27/360; i=int(x)%9; frac=x%1;t=F(elapsed)
 if t<0 or levels<1:raise ValueError('invalid time/levels')
 from math import lcm
 den=lcm(frac.denominator,t.denominator)*120**(levels-1)
 start=-Y[i]*frac.numerator*(den//frac.denominator);dur=Y[i]*den;target=t.numerator*(den//t.denominator)
 while target>=start+dur:start+=dur;i=(i+1)%9;dur=Y[i]*den
 out=[]
 for level in range(levels):
  out.append((D[i],F(start,den),F(start+dur,den)))
  if level+1==levels:break
  base=dur
  for j in range(9):
   k=(i+j)%9;v=base*Y[k]//120
   if target<start+v:i=k;dur=v;break
   start+=v
 return out
