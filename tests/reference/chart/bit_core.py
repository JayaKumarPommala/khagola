"""Exact integer field kernels. No quantization of rational angular values.
Python integers are arbitrary precision; fields are fixed per buffer, not native SIMD.
"""
from fractions import Fraction
from math import gcd

def ratio(v, decimal=True):
    if isinstance(v,Fraction): return v.numerator,v.denominator
    if type(v) is int:return v,1
    f=Fraction(str(v)) if decimal else Fraction(v)
    return f.numerator,f.denominator

def angular_ratio(v):
    n,d=ratio(v);return n%(360*d),d

class PackedAngles:
    __slots__=('word','width','count')
    def __init__(self,values):
        pairs=tuple(angular_ratio(v) for v in values)
        self.width=max((max(n.bit_length(),d.bit_length()) for n,d in pairs),default=1)
        self.count=len(pairs);w=0
        for i,(n,d) in enumerate(pairs):w|=(n|(d<<self.width))<<(2*self.width*i)
        self.word=w
    def pair(self,i):
        if not 0<=i<self.count:raise IndexError(i)
        w=self.width;m=(1<<w)-1;x=self.word>>(2*w*i)
        return x&m,(x>>w)&m

def panchanga_fields(s,m):
    sn,sd=angular_ratio(s);mn,md=angular_ratio(m);d=sd*md
    e=(mn*sd-sn*md)%(360*d);j=(mn*sd+sn*md)%(360*d)
    return e//(12*d)+1,e//(6*d),j*27//(360*d)+1,mn*27//(360*md)+1

def phase_fields(comp,n,d):
    off,rate,den=comp;mod=den*d;num=((off*d+rate*n)%mod)*360
    g=gcd(num,mod);return num//g,mod//g

def phase_buffer(compiled,days):
    n,d=ratio(days,False);return PackedAngles(Fraction(*phase_fields(c,n,d)) for c in compiled)

def rotate12(mask,offset):
    offset%=12;return ((mask<<offset)|(mask>>(12-offset)))&4095

def contribution_word(signs, masks):
    # Four bit planes, twelve lanes. At most eight contributions per lane.
    p0=p1=p2=p3=0
    for s,m in zip(signs,masks):
        x=rotate12(m,s);c=p0&x;p0^=x;x=c;c=p1&x;p1^=x;x=c;c=p2&x;p2^=x;p3^=c
    return p0|(p1<<12)|(p2<<24)|(p3<<36)

def count_at(word,i):return sum(((word>>(12*b+i))&1)<<b for b in range(4))
