"""BPHS 66 disputed-bit evidence, 32 mutual angular Karakas, 31 period linkage.
Selected textual profiles only. No change to legacy tables or astronomical inputs.
"""
from core import P, L
from chakra_bitmap import BITS
from bphs_cycle import ashtaka_audit
from classical_completion import tri_and
from fractions import Fraction as F
SOURCES={'66':'https://nithinpalal.com/granthalaya/horashastra/66','32':'https://nithinpalal.com/granthalaya/horashastra/32','31':'https://nithinpalal.com/granthalaya/horashastra/31'}
# Explicit favorable contributions based on the selected karana complement or sthana list.
# Each disputed bit is recorded independently; Venus 4 remains contradictory.
DECISIONS={('Moon','Moon',9):(True,'66.48'),('Moon','Mars',9):(False,'66.48'),('Moon','Jupiter',2):(True,'66.46,20'),('Moon','Jupiter',12):(False,'66.48,21'),('Mercury','Sun',5):(True,'66.30'),('Mercury','Saturn',5):(False,'66.30'),('Jupiter','Jupiter',1):(True,'66.32'),('Jupiter','Jupiter',4):(True,'66.33'),('Venus','Mars',4):(None,'66.36–37'),('Venus','Mars',5):(False,'66.37')}
def disputed_bits():
    rows=[]
    for r in ashtaka_audit()['rows']:
        for h in range(1,13):
            if not r['difference_mask']&(1<<(h-1)):continue
            k=(r['target'],r['contributor'],h);v,src=DECISIONS[k]
            rows.append({'target':k[0],'contributor':k[1],'house':h,'selected_reading':v,'verse':src,'status':'unresolved' if v is None else 'selected_witness_candidate'})
    return rows

def contribution_bounds(anchors):
    """Calculate bounds over only the seven previously disputed masks; no claim that
    other masks are critically verified. For unresolved bits retain both possibilities."""
    if len(anchors)!=8 or any(type(a) is not int or not 0<=a<12 for a in anchors):raise ValueError('eight sign indices required')
    names=tuple(P[:7])+('Lagna',); lo=[[0]*12 for _ in range(7)]; hi=[[0]*12 for _ in range(7)]
    for r in ashtaka_audit()['rows']:
        i=names.index(r['target']); j=names.index(r['contributor'])
        for h in range(1,13):
            bit=1<<(h-1);v=DECISIONS.get((r['target'],r['contributor'],h),(bool(r['existing_mask']&bit),None))[0];s=(anchors[j]+h-1)%12
            lo[i][s]+=v is True;hi[i][s]+=v is not False
    return {'lower':lo,'upper':hi,'sarva_lower':[sum(r[s] for r in lo) for s in range(12)],'sarva_upper':[sum(r[s] for r in hi) for s in range(12)],'scope':'conditional on undisputed legacy bits and selected witness readings; not a production table'}

def mutual_karakas(state,dignities):
    """32.26–27: pairwise angular eligible planets; separately identify tenth from Lagna."""
    allowed={'own','exalted','friend','great_friend','neutral','enemy','great_enemy','debilitated',None}
    if any(v not in allowed for v in dignities.values()):raise ValueError('unknown dignity')
    eligible=lambda p: None if dignities.get(p) is None else dignities[p] in ('own','exalted','friend','great_friend')
    pairs=[]
    from itertools import combinations
    for p,r in combinations(P[:7],2):
        a,b=(state.graha_sign(P.index(x)) for x in (p,r))
        pairs.append({'mask':BITS[p]|BITS[r],'qualified':tri_and((a-b)%3==0,eligible(p),eligible(r))})
    tenth=0;unknown=0
    for p in P[:7]:
        if (state.graha_sign(P.index(p))-state.anchors[0])%12!=9:continue
        d=dignities.get(p)
        if d is None:unknown|=BITS[p]
        elif d in ('own','exalted'):tenth|=BITS[p]
    return {'pairs':pairs,'tenth_own_exalted_mask':tenth,'tenth_unknown_mask':unknown,'source':'32.26–27; 32.28 friendship/shared qualities not inferred'}

def argala_activation(state,reference,active_sign,weakness=None):
    """31.9 links the sign subperiod to the intervention; no claim of event timing."""
    from bphs_pending_006 import argala
    if active_sign is not None and (type(active_sign) is not int or not 0<=active_sign<12):raise ValueError('invalid subperiod sign')
    rows=[]
    for r in argala(state,reference,False,weakness):
        s=(reference+r['house']-1)%12
        match=None if active_sign is None else s==active_sign
        qualified=True if r['status']=='unobstructed' else False if r['status']=='absent' else None
        rows.append({**r,'sign':s,'period_match':match,'activation_candidate':tri_and(match,qualified),'source':'31.3–9; nominal profile, quarter exceptions separate'})
    return rows

def evidence(out,state,inp):
    a=[state.graha_sign(i) for i in range(7)]+[state.anchors[0]]
    return {'sources':SOURCES,'ashtaka_disputed_bits':disputed_bits(),'ashtaka_bounds':contribution_bounds(a),'mutual_karakas':mutual_karakas(state,inp.get('dignities',{})),'argala_activation':argala_activation(state,state.anchors[0],inp.get('active_sign'),inp.get('weakness'))}
