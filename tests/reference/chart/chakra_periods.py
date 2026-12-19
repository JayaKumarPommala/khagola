"""Explicit chapter 74 profiles, no physical sky, no inferred strength weights."""
from fractions import Fraction as F
from core import P
from classical7 import nature_profile
from chakra_bitmap import nature_masks
SOURCE='https://enjoylearningsanskrit.com/scriptures/parashara/chapter-74/'
COMPARISON='https://nithinpalal.com/granthalaya/horashastra/74'
def periods(days):
    t=F(days)
    if t<0:raise ValueError('negative time')
    y,r=divmod(t,360);m,r=divmod(r,30);k,r=divmod(r,F(5,2))
    starts=(360*y,360*y+30*m,360*y+30*m+F(5,2)*k)
    phases=(y%12,(y+m)%12,(y+m+k)%12)
    return tuple({'level':label,'phase':int(p),'start_days':str(s),'end_days':str(s+length)} for label,p,s,length in zip(('annual','monthly','short'),phases,starts,(360,30,F(5,2))))
def reconcile(chakra,av,chakra_strength=None,av_strength=None):
    valid=('support','challenge','mixed','unknown')
    if chakra not in valid or av not in valid:raise ValueError('invalid indication')
    if (chakra_strength is None)!=(av_strength is None):raise ValueError('both comparable strengths required')
    if chakra_strength is not None:
        a,b=F(chakra_strength),F(av_strength)
        if min(a,b)<0:raise ValueError('negative strength')
    if chakra not in valid[:2] or av not in valid[:2]:return {'status':'unresolved','indication':None}
    if chakra==av:return {'status':'agreement','indication':chakra}
    if chakra_strength is None or a==b:return {'status':'unresolved','indication':None}
    return {'status':'supplied_strength_comparison','indication':chakra if a>b else av}
def temporary_masks(state,anchor,overrides=None):
    n=nature_masks(nature_profile(anchor,state,overrides)); support=n['support'];challenge=n['challenge']
    good=bad=up=0;crowded=0
    for h in range(1,13):
        occ=state.occupants((anchor+h-1)%12)
        if h in (1,4,5,7,8,9,10):good|=occ&support
        if h in (6,12):bad|=occ&support
        if h in (3,6,11):up|=occ&challenge
        if (occ&challenge).bit_count()>1:crowded|=1<<(h-1)
    return {'benefic_named_houses':good,'benefic_6_12_variant':bad,'malefic_3_6_11':up,'multiple_challenging_house_candidate':crowded,'rahu_house':(state.graha_sign(P.index('Rahu'))-anchor)%12+1,'unknown_mask':n['unknown']}
def chapter74(state,days,overrides=None):
    refs=state.anchors; eligible=len(set(refs))==3
    result=[]
    for p in periods(days):
        phase=p['phase'];sign=(refs[0]+phase)%12
        result.append({**p,'same_sign':sign,'same_sign_houses':[(sign-r)%12+1 for r in refs],'same_house_signs':[(r+phase)%12 for r in refs],'classical_evidence':[{'reference':name,'eligible':eligible or j==0,'temporary_anchor':(r+phase)%12,'masks':temporary_masks(state,(r+phase)%12,overrides)} for j,(name,r) in enumerate(zip(('Lagna','Chandra','Surya'),refs))]})
    return {'source':SOURCE,'comparison':COMPARISON,'profile':'explicit ideal 360-day model, independent of civil year slider','applicable':eligible,'periods':result,'ghati':{'parent':150,'literal_child':12,'unallocated':6,'status':'unresolved'},'reconciliation':reconcile('unknown','unknown'),'status':'traditional mathematical evidence only'}
