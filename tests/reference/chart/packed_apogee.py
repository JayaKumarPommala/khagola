"""Exact Uchcha phase compression for the existing two V020 witnesses.
No change to astronomy; fixed schema includes Venus alternate +100, lunar quarter offset.
"""
from math import gcd
from packed_motion import D
# A = 2000 * D; factor and epoch are fixed schema constants.
A=D*2000
EPOCH=1811
COEFFICIENT_BITS=63
RATE_WORD=387 | (488203<<9) | (51<<28) | (23<<34) | (225<<39) | (535<<47) | (39<<57)
# Only independent values are serialized. Epoch retained as 11-bit field.
PERMANENT_WORD=RATE_WORD | (EPOCH<<63)
PERMANENT_BITS=74
MASK=(1<<63)-1

def rate(i,variant=535):
    if variant not in (535,635): raise ValueError('unsupported witness')
    if i==0:return RATE_WORD&511
    if i==1:return (RATE_WORD>>9)&524287
    if i==2:return ((RATE_WORD>>28)&63)<<2
    if i==3:return ((RATE_WORD>>34)&31)<<4
    if i==4:return ((RATE_WORD>>39)&255)<<2
    if i==5:return ((RATE_WORD>>47)&1023)+(variant-535)
    if i==6:return (RATE_WORD>>57)&63
    raise IndexError(i)

class ApogeeState:
    __slots__=('word','denominator','variant')
    def __init__(self,n,d=1,variant=535):
        if type(n) is not int or type(d) is not int or d<=0:raise ValueError('invalid day ratio')
        if variant not in (535,635):raise ValueError('unsupported witness')
        self.word=n%(A*d);self.denominator=d;self.variant=variant
    @property
    def modulus(self):return A*self.denominator
    def residue(self,i):
        r=rate(i,self.variant);d=self.denominator;m=A*d
        if i==1:return (r*1000*self.word+m//4)%m
        return (r*(self.word+(A//4000)*EPOCH*d))%m
    def degree_pair(self,i):
        n=self.residue(i)*360;m=self.modulus;g=gcd(n,m);return n//g,m//g
    def degree_float(self,i):
        return (self.residue(i)*360)/self.modulus
    def payload_bytes(self):return self.word.to_bytes(((self.modulus-1).bit_length()+7)//8,'little')
    def advance(self,n):
        return ApogeeState(self.word+n,self.denominator,self.variant)

def permanent_payload():
    return PERMANENT_WORD.to_bytes((PERMANENT_BITS+7)//8,'little')

class JointMotionState(ApogeeState):
    """One exact cyclic residue for both mean and apogee channels."""
    __slots__=()
    def mean_residue(self,i):
        from packed_motion import phase_residue
        return phase_residue(i,self.word,D*self.denominator)
    def mean_degree_float(self,i):
        return self.mean_residue(i)*360/(D*self.denominator)
    def mean_degree_pair(self,i):
        return self.mean_residue(i)*360,D*self.denominator
    def advance(self,n):
        if type(n) is not int:raise ValueError('integer increment required')
        return type(self)(self.word+n,self.denominator,self.variant)
