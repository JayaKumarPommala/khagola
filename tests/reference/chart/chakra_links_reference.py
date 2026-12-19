"""Immutable finite relations for SC-I01. Exact coordinate inputs, no sky data."""
from fractions import Fraction as F
from bisect import bisect_right
from core import P, D, norm, aspects, divisions
from extended import VARGAS, varga_reference
from sc_observe import exact_decimal
from types import MappingProxyType

def mask_at(word,index,width):
    return (word >> (index*width)) & ((1<<width)-1)

def pack(values,width):
    word=0
    for i,v in enumerate(values):
        if not 0<=v<1<<width: raise ValueError('field overflow')
        word |= v << (i*width)
    return word

def link(rows,selection):
    if type(selection) is not int or not 0<=selection<1<<len(rows): raise ValueError('invalid selection')
    result=0
    while selection:
        bit=selection & -selection
        result |= rows[bit.bit_length()-1]
        selection ^= bit
    return result

def compose(first,second): return tuple(link(second,row) for row in first)

RASHI=tuple(0x1ff<<(9*i) for i in range(12))
NAKSHATRA=tuple(15<<(4*i) for i in range(27))
PADA_RASHI=tuple(1<<(i//9) for i in range(108))
PADA_NAKSHATRA=tuple(1<<(i//4) for i in range(108))
PADA_RELATIVE=tuple(1<<(i%4) for i in range(108))
ANGULAR=pack(((i//9)|((i//4)<<4)|((i%4)<<9)|((i%12)<<11) for i in range(108)),15)
HOUSE=tuple(pack(((s-a)%12+1 for s in range(12)),4) for a in range(12))
ASPECT=tuple(tuple(sum(1<<s for s in aspects(p,a)) for a in range(12)) for p in P)
# Each entry contains sign and all 3 one-based houses; immutable bytes, 2 bytes per entry.
ANNUAL=tuple(((a+h)%12)|((h+1)<<4)|((((a+h-b)%12)+1)<<8)|((((a+h-c)%12)+1)<<12) for a in range(12) for b in range(12) for c in range(12) for h in range(12))
ANNUAL_BYTES=b''.join(v.to_bytes(2,'little') for v in ANNUAL)
del ANNUAL
DASHA_LORD=tuple(D[i%9] for i in range(27))
# Uniform tables use exact partition boundaries; unequal D30 has its own boundaries.
VARGA_MAP=MappingProxyType({n:pack((varga_reference(F(30*k,n),n) for k in range(12*n)),4) for n in VARGAS if n!=30})
D30_ENDS=( (5,10,18,25), (5,12,20,25) )
D30_MAP=tuple(pack((varga_reference(F(30*s+d),30) for d in (0,*D30_ENDS[s%2])),4) for s in range(12))

def house_link(sign,anchor):return (HOUSE[anchor]>>(4*sign))&15

def annual_word(a,b,c,phase):
    i=2*((((a*12+b)*12+c)*12)+phase)
    return ANNUAL_BYTES[i]|(ANNUAL_BYTES[i+1]<<8)

def annual_link(refs,year):
    if len(refs)!=3 or any(type(r) is not int or not 0<=r<12 for r in refs) or type(year) is not int or year<1:raise ValueError('invalid references or year')
    w=annual_word(*refs,(year-1)%12)
    return w&15,((w>>4)&15,(w>>8)&15,(w>>12)&15)

def angular_index(x):
    v=exact_decimal(x); return (v.numerator*108//(360*v.denominator))%108

def angular_link(x):
    w=mask_at(ANGULAR,angular_index(x),15)
    return dict(sign=w&15,nakshatra=((w>>4)&31)+1,pada=((w>>9)&3)+1,navamsa=(w>>11)&15)

def varga_link(x,n):
    v=exact_decimal(x); num=v.numerator%(360*v.denominator); den=v.denominator
    if n==30:
        s,d=divmod(num,30*den); i=sum(d>=e*den for e in D30_ENDS[s%2]);return mask_at(D30_MAP[s],i,4)
    return mask_at(VARGA_MAP[n],num*n//(30*den),4)

def exact_pairs(x):
    return tuple((exact_decimal(x[P[j]])-exact_decimal(x[P[i]]))%360 for i in range(9) for j in range(i+1,9))

def pair_at(pairs,i,j):
    if not (0<=i<9 and 0<=j<9):raise ValueError('invalid graha')
    if i==j:return F(0)
    a,b=min(i,j),max(i,j); v=pairs[a*(17-a)//2+b-a-1]
    return v if i<j else (-v)%360

def rule_masks(known,true):
    if true & ~known:raise ValueError('true must be known')
    return known,true

def qualified(formation,exception):
    # Strong Kleene AND with NOT exception; 0 false, 1 true, None unknown.
    if formation is False or exception is True:return False
    if formation is True and exception is False:return True
    return None
