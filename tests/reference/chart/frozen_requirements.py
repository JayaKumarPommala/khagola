"""Frozen SC-I01 contract. Structural validation, not classical validation."""
from collections import Counter
from fractions import Fraction

ITERATION = 'SC-I01'
GRAHAS = ('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu')

def require(condition, message):
    if not condition:
        raise ValueError(message)

def validate_result(result):
    natal = result['birth_longitudes']; transit = result['transit_longitudes']
    exact_natal=None
    for positions in (natal, transit):
        require(set(positions) == set(GRAHAS), 'Exactly nine Grahas required')
        exact={p:Fraction(str(v)) for p,v in positions.items()}
        if positions is natal:exact_natal=exact
        require(all(0 <= v < 360 for v in exact.values()), 'Longitude outside normalized circle')
        require(abs(float((exact['Rahu']-exact['Ketu']) % 360)-180) < 1e-8, 'Lunar node opposition violated')
    rings = result['rings']
    require(len(rings)==3, 'Exactly three rings required')
    refs=[]
    from packed_evidence import PackedBasicRing
    signs={p:int(v//30) for p,v in exact_natal.items()}
    if all(isinstance(r,PackedBasicRing) for r in rings):
        expected=0
        for i,p in enumerate(GRAHAS):expected|=1<<(9*signs[p]+i)
        for r in rings:
            require(len(r)==12 and type(r.anchor) is int and 0<=r.anchor<12,'Each ring must have twelve sign-aligned cells')
            require(r.state.occupancy==expected,'Graha sign mismatch')
            require(set(r.state.order)==set(GRAHAS) and len(r.state.order)==9,'Each Graha must appear once in each ring')
            refs.append(r.anchor)
    else:
        for ring in rings:
            require(len(ring)==12 and [c['sign'] for c in ring]==list(range(12)), 'Each ring must have twelve sign-aligned cells')
            require(sorted(c['house'] for c in ring)==list(range(1,13)), 'House mapping must be a permutation of 1..12')
            ref=next(c['sign'] for c in ring if c['house']==1);refs.append(ref)
            require(all(c['house']==(c['sign']-ref)%12+1 for c in ring), 'Relative house mismatch')
            require(Counter(p for c in ring for p in c['occupants'])==Counter(GRAHAS), 'Each Graha must appear once in each ring')
            require(all(signs[p]==c['sign'] for c in ring for p in c['occupants']), 'Graha sign mismatch')
    require(refs[1:]==[signs[p] for p in ('Moon','Sun')], 'Chandra/Surya reference mismatch')
    year=result['life_year']; active=(refs[0]+year-1)%12
    require(1<=year<=120 and result['active_sign']==active, 'Annual sign mismatch')
    require(result['active_houses']==[(active-r)%12+1 for r in refs], 'Annual house mismatch')
    require(result['cycle']==(year-1)//12+1, 'Cycle mismatch')
    return {'iteration':ITERATION,'rings':3,'houses_per_ring':12,'grahas':9,'annual_cycle_years':12,'calculation_mode':'independent mathematical candidate','live_observations':'excluded','scheduler':'none','scope':'Structural contract only; not classical accuracy certification'}
