"""SC-I01 binary layout candidates; exact partitions, no change to astronomical authority."""
from fractions import Fraction
TURN=1296000000
MASK9=511
MASK36=(1<<36)-1

def build(signs):
    g=o=0
    if len(signs)!=9: raise ValueError("nine signs required")
    for i,s in enumerate(signs):
        if type(s) is not int or not 0<=s<12: raise ValueError('invalid sign')
        g|=s<<(4*i); o|=1<<(9*s+i)
    if i!=8: raise ValueError('nine signs required')
    return g,o

def packed(signs):
    g,o=build(signs);return g|(o<<36)
def graha(w,i):return (w>>(4*i))&15
def occupants(w,s):return (w>>(36+9*s))&511
def selected(g,m):
    out=0
    while m:
        b=m&-m;out|=1<<graha(g,b.bit_length()-1);m^=b
    return out

def encode(angle):
    # Floor, not nearest: preserves all aligned half-open partitions exactly.
    a=Fraction(angle)%360
    return (a.numerator*3600000)//a.denominator

def classify(word,bins):
    if type(word) is not int or not 0<=word<TURN or bins not in (12,27,108):raise ValueError('invalid angular word or partition')
    return word//(TURN//bins)
def add(a,b):return (a+b)%TURN
def opposition(a):return (a+TURN//2)%TURN
