"""Direct-access finite patterns; no full reference repository imported."""
from fractions import Fraction as F
from core import P, aspects
from extended import VARGAS,varga_reference
from sc_observe import exact_decimal
from struct import unpack_from
# Byte-indexed compact nibbles, no whole-word shifts or reconstruction.
def pack4(values):
    b=bytearray()
    for i,v in enumerate(values):
        if i&1:b[-1]|=v<<4
        else:b.append(v)
    return bytes(b)
def get4(b,i):return (b[i>>1]>>((i&1)*4))&15
VARGA={n:pack4(varga_reference(F(30*k,n),n) for k in range(12*n)) for n in VARGAS if n!=30}
D30_ENDS=((5,10,18,25),(5,12,20,25))
D30=pack4(varga_reference(F(30*s+d),30) for s in range(12) for d in (0,*D30_ENDS[s%2]))
HOUSE=bytes((s-a)%12+1 for a in range(12) for s in range(12))
ASPECT=tuple(tuple(sum(1<<s for s in aspects(p,a)) for a in range(12)) for p in P)
ANGULAR=b''.join((((i//9)|((i//4)<<4)|((i%4)<<9)|((i%12)<<11)).to_bytes(2,'little')) for i in range(108))
# Only relative Chandra and Surya anchors, and phase; restore absolute sign.
ANNUAL=b''.join(((h+1)|(((h-b)%12+1)<<4)|(((h-c)%12+1)<<8)).to_bytes(2,'little') for b in range(12) for c in range(12) for h in range(12))
def house_link(sign,anchor):return HOUSE[12*anchor+sign]
def annual_link(refs,year):
    if len(refs)!=3 or any(type(r) is not int or not 0<=r<12 for r in refs) or type(year) is not int or year<1:raise ValueError('invalid references or year')
    a,b,c=refs;h=(year-1)%12
    i=2*((((b-a)%12)*12+(c-a)%12)*12+h)
    w=ANNUAL[i]|ANNUAL[i+1]<<8
    return (a+h)%12,(w&15,(w>>4)&15,(w>>8)&15)
def angular_link(x):
    v=exact_decimal(x);i=(v.numerator*108//(360*v.denominator))%108
    w=ANGULAR[2*i]|ANGULAR[2*i+1]<<8
    return dict(sign=w&15,nakshatra=((w>>4)&31)+1,pada=((w>>9)&3)+1,navamsa=(w>>11)&15)
def varga_link(x,n):
    v=exact_decimal(x);den=v.denominator;num=v.numerator%(360*den)
    if n==30:
        s,d=divmod(num,30*den);i=sum(d>=e*den for e in D30_ENDS[s%2]);return get4(D30,5*s+i)
    return get4(VARGA[n],num*n//(30*den))
