"""Conditional source-profile kernels. No external observations or prediction scores."""
from fractions import Fraction as F
from ay_research3 import VISIBLE, q

def ayana(p,declination):
    """Santanam commentary to BPHS 27.15–17; supplied signed declination in degrees.
    Restrict to commentary's reference obliquity range rather than extrapolate."""
    e=F(469,20); d=q(declination)
    if p not in VISIBLE or abs(d)>e: raise ValueError('outside selected declination profile')
    signed=abs(d) if p=='Mercury' else -d if p in ('Moon','Saturn') else d
    return 60*(e+signed)/(2*e)*(2 if p=='Sun' else 1)

def luminary_cheshta(p,ayana_bala=None,paksha_bala=None):
    """BPHS 27.18; supplied strength values, no assumption about missing data."""
    if p not in ('Sun','Moon'):raise ValueError('luminaries only')
    v=ayana_bala if p=='Sun' else paksha_bala
    if v is None:return None
    v=q(v)
    if not 0<=v<=120:raise ValueError('invalid supplied strength')
    return v

# Whole-sign Akriti candidate: exact occupied-house sets; retain overlaps.
# BPHS 35.9–15 and secondary transcription; excludes nodes.
SHAPES={
 'Gada':[frozenset((h,(h+3)%12)) for h in (0,3,6,9)],
 'Sakata':[frozenset((0,6))], 'Vihaga':[frozenset((3,9))],
 'Shringataka':[frozenset((0,4,8))], 'Hala':[frozenset((h,h+4,h+8)) for h in (1,2,3)],
 'Kamala':[frozenset((0,3,6,9))], 'Vapi':[frozenset((h,h+3,h+6,h+9)) for h in (1,2)],
 'Chakra':[frozenset(range(0,12,2))], 'Samudra':[frozenset(range(1,12,2))],
 'Ardhachandra':[frozenset((h+i)%12 for i in range(7)) for h in (1,2,4,5,7,8,10,11)]}
for n,h in zip(('Yupa','Shara','Shakti','Danda'),(0,3,6,9)):SHAPES[n]=[frozenset((h+i)%12 for i in range(4))]
for n,h in zip(('Nauka','Kuta','Chatra','Chapa'),(0,3,6,9)):SHAPES[n]=[frozenset((h+i)%12 for i in range(7))]

def akriti_candidates(asc,signs):
    if asc not in range(12) or len(signs)!=7 or any(s not in range(12) for s in signs):raise ValueError('seven sign indices and ascendant required')
    occupied=frozenset((s-asc)%12 for s in signs)
    return {n:occupied in masks for n,masks in SHAPES.items()}
