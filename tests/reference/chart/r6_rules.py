"""BPHS 26.6–12 candidate degree-aspect profile; BPHS 27.7–8 directional strength.
No ephemeris, no observation, no outcome predictions. Exact rational arithmetic.
"""
from fractions import Fraction as F
from core import P
from ay_research3 import ordinary_aspect, ordinary_from_delta, drik_from_supplied, distance, q
VISIBLE=tuple(P[:7])
SOURCE='https://enjoylearningsanskrit.com/scriptures/parashara/chapter-26/'
SOURCE2='https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-26'

def aspect(p,source,target):
    if p not in VISIBLE: raise ValueError('visible graha required')
    d=(q(target)-q(source))%360
    s=int(d//30); r=d%30
    if p=='Saturn':
        if s==1:return 2*r
        if s==2:return 60-r/2
        if s==8:return 30+r
        if s==9:return 2*(30-r)
    if p=='Mars':
        if s in (3,7):return 60-r
        if s==2:return 15+3*r/2
        if s==6:return F(60)
    if p=='Jupiter':
        if s in (3,7):return 45+r/2
        if s in (4,8):return 60-2*r
    return ordinary_from_delta(d)

def aspect_matrix(x):
    return {p:{q:aspect(p,x[p],x[q]) for q in VISIBLE if q!=p} for p in VISIBLE}

def drik_candidate(x,nature,m=None):
    m=aspect_matrix(x) if m is None else m
    nature={p:{'support':'benefic','challenge':'malefic'}.get(v,v) for p,v in nature.items()}
    return {q:drik_from_supplied({p:m[p][q] for p in VISIBLE if p!=q},nature,q) for q in VISIBLE}

WEAK_ANGLE={'Sun':4,'Mars':4,'Jupiter':7,'Mercury':7,'Saturn':1,'Venus':10,'Moon':10}
def dig_bala(p,longitude,cusps):
    if p not in WEAK_ANGLE:raise ValueError('visible graha required')
    h=WEAK_ANGLE[p]
    if h not in cusps or cusps[h] is None:return None
    return distance(longitude,cusps[h])/3

def evidence(x,nature):
    m=aspect_matrix(x)
    return {'profile':'BPHS 26.6–12 candidate, half-open sign intervals; supplied natal longitude frame remains provisional','sources':[SOURCE,SOURCE2],'aspect_matrix':m,'drik_candidate':drik_candidate(x,nature,m),'paksha_literal_27_10_11':paksha_literal(x['Sun'],x['Moon']),'dig_bala':None,'complete_shadbala':None,'limitations':['Exact textual boundary conventions and Mars special rule variant unresolved','Directional strength requires validated angular house cusps; not inferred from sign indices']}

# BPHS 27.10–11 literal group allocation; separate from contextual nature and doubled Moon variants.
SOURCE3='https://nithinpalal.com/granthalaya/horashastra/27'
def paksha_literal(sun,moon):
    b=distance(sun,moon)/3
    return {p:b if p in ('Moon','Mercury','Venus','Jupiter') else 60-b for p in VISIBLE}
