"""Exact per-chart angular normalization and packed Varga fields.
The float convention is the existing Fraction(str(float)), never a quantized angle.
"""
from sc_observe import exact_decimal
from extended import VARGAS
from core import P
from direct_patterns import VARGA,D30,D30_ENDS,get4
from fractions import Fraction
INDEX={d:4*i for i,d in enumerate(VARGAS)}
PLANETS=tuple(P)
PI={p:i for i,p in enumerate(P)}
class ExactAngles:
    __slots__=('packed','order')
    def __init__(self,x):
        from bit_core import PackedAngles
        self.packed=PackedAngles(x[p] for p in PLANETS)
        self.order=tuple(x)
    @property
    def numerators(self):return tuple(self.packed.pair(i)[0] for i in range(9))
    @property
    def denominators(self):return tuple(self.packed.pair(i)[1] for i in range(9))
    def angle(self,p):return Fraction(*self.packed.pair(PI[p]))
    def varga_word(self,p):
        i=PI[p];num,den=self.packed.pair(i);span=30*den;s=num//span;d=num%span
        w=0
        for k,n in enumerate(VARGAS):
            if n==30:v=get4(D30,5*s+sum(d>=e*den for e in D30_ENDS[s%2]))
            else:v=get4(VARGA[n],num*n//span)
            w|=v<<(4*k)
        return w
class VargaRow:
    __slots__=('word',)
    def __init__(self,word):self.word=word
    def __getitem__(self,n):return (self.word>>INDEX[n])&15
class PackedVargas:
    __slots__=('words','order')
    def __init__(self,angles):
        self.words=tuple(angles.varga_word(p) for p in PLANETS);self.order=angles.order
    def word_at(self,i):return self.words[i]
    def __getitem__(self,p):return VargaRow(self.word_at(PI[p]))
    def materialize(self):return {p:{n:self[p][n] for n in VARGAS} for p in self.order}
