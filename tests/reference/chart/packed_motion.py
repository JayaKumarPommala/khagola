"""Exact common-denominator mean phase core. No astronomy profile changes.
Eight channels: Mercury/Venus are sighrocca, not their final longitudes.
No Fraction or collection allocation in the integer calculation kernel.
"""
# MM08/MM09: one 189-bit permanent word. Fixed lane order and signs
# are schema, not per-channel metadata. Lower 159 bits hold coefficients.
DAY=86400000000
COEFFICIENT_BITS=159
DENOMINATOR_BITS=30
PERMANENT_BITS=189
PERMANENT_WORD=0
for _shift,_value in ((0,1080000),(21,14438334),(45,574208),(65,4484265),
                       (88,91055),(105,1755594),(126,36642),(142,116119),
                       (159,788958914)):
    PERMANENT_WORD |= _value << _shift
D=(PERMANENT_WORD>>COEFFICIENT_BITS)&((1<<DENOMINATOR_BITS)-1)
RATE_WORD=PERMANENT_WORD&((1<<COEFFICIENT_BITS)-1)
CHANNELS=8
# Only Rahu has an epoch half-turn. Ketu cancels that offset.
# This fixed profile mask is schema, not serialized per-state memory.
EPOCH_HALF_MASK=1<<7

def phase_residue(i,word,modulus):
    if type(i) is not int or not 0<=i<=8:raise IndexError(i)
    channel=7 if i==8 else i
    return (rate(channel)*word+((modulus>>1) if EPOCH_HALF_MASK & (1<<i) else 0))%modulus


def rate(i):
    if i==0:return (RATE_WORD&((1<<21)-1))<<1
    if i==1:return ((RATE_WORD>>21)&((1<<24)-1))<<1
    if i==2:return ((RATE_WORD>>45)&((1<<20)-1))<<1
    if i==3:return ((RATE_WORD>>65)&((1<<23)-1))<<1
    if i==4:return ((RATE_WORD>>88)&((1<<17)-1))<<1
    if i==5:return ((RATE_WORD>>105)&((1<<21)-1))<<1
    if i==6:return ((RATE_WORD>>126)&((1<<16)-1))<<1
    if i==7:return -((RATE_WORD>>142)&((1<<17)-1))
    raise IndexError(i)

def permanent_payload():
    return PERMANENT_WORD.to_bytes(24,'little')


class MeanState:
    """Legacy expanded cache; retained for API compatibility only."""
    __slots__=('word','modulus','width')
    def __init__(self,n,d=1):
        if type(n) is not int or type(d) is not int or d<=0: raise ValueError('integer day ratio with positive denominator required')
        self.modulus=D*d
        self.width=(self.modulus-1).bit_length()
        word=0
        for i in range(8):
            residue=(rate(i)*n+((D//2)*d if i==7 else 0))%self.modulus
            word |= residue<<(i*self.width)
        self.word=word
    @classmethod
    def from_ticks(cls,ticks):
        return cls(ticks,DAY)
    def residue(self,i):
        if i==8:return (self.residue(7)+self.modulus//2)%self.modulus
        if not 0<=i<8:raise IndexError(i)
        return (self.word>>(i*self.width))&((1<<self.width)-1)
    def degree_pair(self,i):
        return self.residue(i)*360,self.modulus
    def advance(self,n):
        """Advance by n units of original time denominator, including negative jumps."""
        if type(n) is not int:raise ValueError('integer time increment required')
        w=0
        for i in range(8):w|=((self.residue(i)+rate(i)*n)%self.modulus)<<(i*self.width)
        out=object.__new__(MeanState);out.word=w;out.width=self.width;out.modulus=self.modulus
        return out
    def sign(self,i):return self.residue(i)*12//self.modulus
    def nakshatra(self,i):return self.residue(i)*27//self.modulus
    def pada(self,i):return self.residue(i)*108//self.modulus%4
    def payload_bytes(self):return self.word.to_bytes((8*self.width+7)//8,'little')


class CompressedMeanState:
    """MM10/MM11: one time residue; denominator is external schema metadata.

    For whole days d=1 (30 bits), fixed microseconds d=DAY (66 bits).
    Arbitrary exact day ratios keep their supplied denominator, no rounding.
    Absolute calendar time is not recoverable from the cyclic residue.
    """
    __slots__=('word','denominator')
    def __init__(self,n,d=1):
        if type(n) is not int or type(d) is not int or d<=0:
            raise ValueError('integer day ratio with positive denominator required')
        self.denominator=d
        self.word=n%(D*d)
    @property
    def modulus(self):return D*self.denominator
    @property
    def width(self):return (self.modulus-1).bit_length()
    @classmethod
    def from_ticks(cls,ticks):return cls(ticks,DAY)
    @classmethod
    def from_payload(cls,payload,d=1):
        if type(d) is not int or d<=0:raise ValueError('positive integer denominator required')
        m=D*d
        if len(payload)!=((m-1).bit_length()+7)//8:raise ValueError('wrong payload length')
        n=int.from_bytes(payload,'little')
        if n>=m:raise ValueError('noncanonical residue')
        return cls(n,d)
    def residue(self,i):
        return phase_residue(i,self.word,self.modulus)
    def degree_pair(self,i):return self.residue(i)*360,self.modulus
    def advance(self,n):
        if type(n) is not int:raise ValueError('integer time increment required')
        return type(self)(self.word+n,self.denominator)
    def sign(self,i):return self.residue(i)*12//self.modulus
    def nakshatra(self,i):return self.residue(i)*27//self.modulus
    def pada(self,i):return self.residue(i)*108//self.modulus%4
    def payload_bytes(self):return self.word.to_bytes((self.width+7)//8,'little')
    def expanded(self):return MeanState(self.word,self.denominator)
    def degree_float(self,i):return self.residue(i)*360/self.modulus
    def classifications(self,i):
        r=self.residue(i); m=self.modulus
        # 4 sign bits, 5 nakshatra bits, 2 pada bits; zero-based.
        return (r*12//m)|((r*27//m)<<4)|((r*108//m%4)<<9)
    def phase_word(self):
        m=self.modulus; w=self.width; out=0
        for i in range(CHANNELS):out |= phase_residue(i,self.word,m)<<(i*w)
        return out
