"""SC-I01 shared immutable sign occupancy; structural masks only, not new Jyotisha rules."""
from dataclasses import dataclass
from itertools import chain
from binary_layout import graha, selected, encode, classify
import os
LAYOUT=os.environ.get("SC_LAYOUT","packed144")
if LAYOUT not in ("existing","dual","packed144"): raise ValueError("invalid SC_LAYOUT")
from core import P,L,sign,aspects
GRAHAS=tuple(P); BITS={p:1<<i for i,p in enumerate(GRAHAS)}
MASK12=0xfff; MASK9=0x1ff; VISIBLE=0x7f

def _index(n):
    if type(n) is not int or not 0<=n<12: raise ValueError('sign index must be 0..11')
    return n

def rotate_to_house_order(mask,anchor):
    _index(anchor)
    if type(mask) is not int or not 0<=mask<=MASK12: raise ValueError('12-bit mask required')
    return ((mask>>anchor)|(mask<<(12-anchor)))&MASK12

def house_mask(houses):
    m=0
    for h in houses:
        if type(h) is not int or not 1<=h<=12:raise ValueError('house 1..12 required')
        m|=1<<(h-1)
    return m
KENDRA=house_mask((1,4,7,10)); TRIKONA=house_mask((1,5,9)); DUSTHANA=house_mask((6,8,12)); UPACHAYA=house_mask((3,6,10,11))

def names(mask, order=GRAHAS):
    return [p for p in order if mask&BITS[p]]

def pack(slots):
    if len(slots)!=12 or any(type(m) is not int or not 0<=m<=MASK9 for m in slots):raise ValueError('12 nine-bit slots required')
    return sum(m<<(9*i) for i,m in enumerate(slots))

def slot(packed,s):return (packed>>(9*_index(s)))&MASK9

def annual(refs,year):
    if len(refs)!=3 or type(year) is not int or year<1:raise ValueError('three references and positive life year required')
    for r in refs:_index(r)
    from chakra_links import annual_link
    return annual_link(refs,year)

@dataclass(frozen=True, slots=True)
class ChakraBitmap:
    structural: object
    aspectors: int
    anchors: tuple
    order: tuple
    @classmethod
    def build(cls,a,x):
        if set(x)!=set(GRAHAS):raise ValueError('exactly nine Grahas required')
        return cls.from_signs(a,tuple(sign(x[p]) for p in GRAHAS),tuple(x))
    @classmethod
    def from_signs(cls,a,pos,order=GRAHAS):
        _index(a)
        if len(pos)!=9:raise ValueError('nine Graha signs required')
        for s in pos:_index(s)
        pos=tuple(pos);occ=0;asp=0;g=0
        for i,(p,s) in enumerate(zip(GRAHAS,pos)):
            bit=1<<i;occ|=bit<<(9*s);g|=s<<(4*i)
            from chakra_links import ASPECT
            dests=ASPECT[i][s]
            while dests:
                low=dests & -dests;asp|=bit<<(9*(low.bit_length()-1));dests^=low
        structural = (pos,occ) if LAYOUT=="existing" else (g,occ) if LAYOUT=="dual" else g|(occ<<36)
        return cls(structural,asp,(a,pos[1],pos[0]),tuple(order))
    @property
    def occupancy(self):return self.structural[1] if isinstance(self.structural,tuple) else self.structural>>36
    def graha_sign(self,i):
        if isinstance(self.structural,tuple):
            g=self.structural[0];return g[i] if isinstance(g,tuple) else graha(g,i)
        return graha(self.structural,i)
    @property
    def graha_signs(self):return tuple(self.graha_sign(i) for i in range(9))
    def occupants(self,s):
        _index(s)
        return (self.structural>>(36+9*s))&MASK9 if isinstance(self.structural,int) else slot(self.structural[1],s)
    def aspects(self,s):return slot(self.aspectors,s)
    def occupied_signs(self,grahas=MASK9):
        if isinstance(self.structural,int):return selected(self.structural,grahas & MASK9)
        g=self.structural[0]
        if isinstance(g,int):return selected(g,grahas & MASK9)
        return sum(1<<s for s in set(g[i] for i in range(9) if grahas&(1<<i)))
    def house_order(self,anchor,grahas=MASK9):return rotate_to_house_order(self.occupied_signs(grahas),anchor)
    def view(self,anchor):return RingView(self,_index(anchor))
    def rings(self):return tuple(self.view(a) for a in self.anchors)
    def materialize(self):
        from packed_evidence import PACKED,PackedBasicRing
        if PACKED.get():return [PackedBasicRing(self,a) for a in self.anchors]
        return [[r.cell(s) for s in range(12)] for r in self.rings()]
    def annual(self,year):return annual(self.anchors,year)
    def metadata(self):
        return {'graha_order':list(GRAHAS),'anchors':list(self.anchors),'occupancy_slots':[self.occupants(s) for s in range(12)],'aspector_slots':[self.aspects(s) for s in range(12)],'occupied_sign_mask':self.occupied_signs(),'packed_occupancy_hex':format(self.occupancy,'027x'),'packed_aspectors_hex':format(self.aspectors,'027x'),'logical_occupancy_bits':108,'structural_aspect_profile':'existing whole-sign Drishti, not degree strength'}

@dataclass(frozen=True, slots=True)
class RingView:
    state: ChakraBitmap
    anchor: int
    def cell(self,s):
        from chakra_links import house_link
        return dict(sign=s,house=house_link(_index(s),self.anchor),lord=L[s],occupants=names(self.state.occupants(s),self.state.order),aspectors=names(self.state.aspects(s),self.state.order))
    def occupied_houses(self,grahas=MASK9):return self.state.house_order(self.anchor,grahas)

def nature_masks(natures):
    out=dict.fromkeys(('support','challenge','unknown','exempt'),0)
    for p,n in natures.items():out[n]|=BITS[p]
    return out

def count_primary(primary,masks):return {n:(primary&m).bit_count() for n,m in masks.items()}

# Existing eight-contributor Ashtakavarga rows: house-order to zodiac-order.
from functools import lru_cache
@lru_cache(maxsize=4)
def _ashtaka_masks(raw):
    return tuple(tuple(house_mask(int(c,16) for c in row[j]) for row in raw) for j in range(7))

def ashtaka_rows(refs,raw):
    tables={};detail={}
    from packed_evidence import PACKED,PackedPrastara
    packed=PACKED.get();words=[]
    base=_ashtaka_masks(tuple(map(tuple,raw)))
    for j,p in enumerate(GRAHAS[:7]):
        masks=[rotate_to_house_order(m,(-r)%12) for r,m in zip(refs,base[j])]
        if packed:
            words.extend(masks);tables[p]=[sum((m>>s)&1 for m in masks) for s in range(12)]
        else:
            rows=[[(m>>s)&1 for s in range(12)] for m in masks]
            detail[p]=rows;tables[p]=[sum(c) for c in zip(*rows)]
    if packed:detail=PackedPrastara(words)
    return {'bhinna':tables,'prastara':detail,'sarva':[sum(c) for c in zip(*tables.values())]}
