"""SC-I01 precision-only extensions. Text profiles independent; no ephemeris imports.
BPHS 24.145–148 and 74.11–17,27–28; BJ 2.13 separate comparator.
"""
from fractions import Fraction as F
from core import P,L
from chakra_bitmap import ChakraBitmap
from r5_rules import placement_theme
from chakra_periods import reconcile
from classical_completion import sarva_class

SOURCES={'BP24':'https://divyachadhava.com/en/sanatan-sahitya/bphs-chapter-24-effects-of-the-bhava-lords', 'BP74':'https://nithinpalal.com/granthalaya/horashastra/74','BJ2':'https://www.wisdomlib.org/hinduism/book/brihat-jataka-by-varahamihira-sanskrit-english/d/doc1501596.html','BS_catalogue':'https://ignca.gov.in/PDF_data/Jyotish-Vol-6-Part-1.pdf'}
TIERS={'full':F(1),'medium':F(1,2),'negligible':F(1,4),None:None}

def lord_strength_factor(tier):
    """No invented numeric threshold for mapping strength to textual tiers."""
    if tier not in TIERS: raise ValueError('explicit classical strength tier required')
    return TIERS[tier]

def lord_qualification(a,state,tiers=None):
    tiers=tiers or {}; result=[]
    for h in range(1,13):
        p=L[(a+h-1)%12]; dest=(state.graha_sign(P.index(p))-a)%12+1
        row=placement_theme(h,dest); f=lord_strength_factor(tiers.get(p))
        row.update(lord=p, strength_factor=None if f is None else str(f), strength_source='BPHS 24.145–148', strength_status='unresolved' if f is None else 'supplied_tier', dual_lordship_status='requires proposition-specific comparison')
        result.append(row)
    return result

def dual_lordship(first,second):
    """Only compare explicitly same proposition. Different topics are not cancelled."""
    valid={'support','challenge',None}
    if first not in valid or second not in valid: raise ValueError('invalid indication')
    if first is None or second is None:return 'unresolved'
    return 'agreement' if first==second else 'opposing_same_proposition_cancelled'

def graduated_aspect(p,relative_house):
    """BJ 2.13 exact nominal house-relative aspect, not angular interpolation."""
    if p not in P[:7] or type(relative_house) is not int or not 1<=relative_house<=12:raise ValueError('classical Graha and house required')
    if relative_house in {'Mars':(4,8),'Jupiter':(5,9),'Saturn':(3,10)}.get(p,()):return F(1)
    return {3:F(1,4),10:F(1,4),5:F(1,2),9:F(1,2),4:F(3,4),8:F(3,4),7:F(1)}.get(relative_house,F(0))

def house_evidence(state,s,nature,aspect_mask=None):
    """BPHS 74.11–14: occupation first, aspects second, lord last.
    Caller supplies qualified nature, not assumed from raw Graha signs.
    Default aspect mask is existing structural candidate, not full graduated Drishti.
    """
    occ=state.occupants(s); asp=state.aspects(s) if aspect_mask is None else aspect_mask
    if type(asp) is not int or not 0<=asp<=511:raise ValueError('nine-bit aspect mask required')
    basis='occupation' if occ else 'aspect' if asp else 'lord'
    mask=occ or asp or (1<<P.index(L[s]))
    values=[nature.get(p) for i,p in enumerate(P) if mask&(1<<i)]
    if any(v not in ('support','challenge',None,'unknown','exempt') for v in values):raise ValueError('invalid nature')
    good=values.count('support');bad=values.count('challenge');unknown=len(values)-good-bad
    # Counts are not comparative strength. Preserve unresolved nature and mixed evidence.
    label='unknown' if unknown else 'support' if good and not bad else 'challenge' if bad and not good else 'mixed'
    return {'basis':basis,'mask':mask,'support_count':good,'challenge_count':bad,'unresolved_count':unknown,'indication':label,'verse':'BPHS 74.11–14','mixed_preponderance_candidate':None if unknown or good==bad else 'support' if good>bad else 'challenge'}

def evidence(out,state,inputs=None):
    inputs=inputs or {}; n=inputs.get('qualified_nature',{}); sarva=out['ashtakavarga']['sarva'];a=state.anchors[0]
    rows=[]
    for mode in ('sign','house'):
        for r in state.anchors:
            s=out['active_sign'] if mode=='sign' else (r+out['completed_age'])%12
            h=house_evidence(state,s,n);av=sarva_class(sarva[s]); rows.append({'mode':mode,'anchor':r,'sign':s,'house':(s-r)%12+1,**h,'sarva':sarva[s],'reconciliation':reconcile(h['indication'],av)})
    result = {'profile':'BPHS conditional evidence; no inferred qualified nature or strength','sources':SOURCES,'lord_qualifications':lord_qualification(a,state,inputs.get('strength_tiers')),'chapter74':rows,'variant_74_15':'unresolved Sanskrit repeated favorable term','bj_comparator':'separate nominal aspect kernel; not applied to BPHS results','precision_additions':__import__('bphs_precision').evidence(out,state,inputs),'precision_cycle':__import__('bphs_cycle').evidence(out,state,inputs.get('precision_cycle')),'pending_002':__import__('bphs_pending_002').evidence(out,state,inputs.get('pending_002'))}

    if 'pending_004' in inputs:
        result['pending_004']=__import__('bphs_pending_004').evidence(out,state,inputs['pending_004'])
    if 'pending_005' in inputs:
        result['pending_005']=__import__('bphs_pending_005').evidence(out,state,inputs['pending_005'])
    if 'pending_006' in inputs:
        result['pending_006']=__import__('bphs_pending_006').evidence(out,state,inputs['pending_006'])
    if 'pending_007' in inputs:
        result['pending_007']=__import__('bphs_pending_007').evidence(out,state,inputs['pending_007'])
    if 'pending_008' in inputs:
        result['pending_008']=__import__('bphs_pending_008').evidence(out,state,inputs['pending_008'])
    if 'pending_009' in inputs:
        result['pending_009']=__import__('bphs_pending_009').evidence(out,state,inputs['pending_009'])
    if 'pending_010' in inputs:
        result['pending_010']=__import__('bphs_pending_010').evidence(out,state,inputs['pending_010'])
    if 'pending_011' in inputs:
        result['pending_011']=__import__('bphs_pending_011').evidence(out,state,inputs['pending_011'])
    return result
