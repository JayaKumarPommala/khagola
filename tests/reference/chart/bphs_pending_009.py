"""Named BPHS 66 contributor-list profile and 28 result comparison.
No modification of prior profiles; no external astronomy or prediction claims.
"""
from fractions import Fraction as F
from core import P
from bphs_pending_008 import DECISIONS, ashtaka_audit
from bphs_precision import dignity_pair
from sc_observe import exact_decimal as q
SOURCES={'66_list':'https://nithinpalal.com/granthalaya/horashastra/66','66_second_presentation':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-66/','66_english':'https://vedic-astro.s3.amazonaws.com/books/bhrihat_parasara_hora_shastra.pdf#page=137','28':'https://nithinpalal.com/granthalaya/horashastra/28'}
NAMES=tuple(P[:7])+('Lagna',)
def masks():
    # 66.37 explicitly names Sun, Mercury, Jupiter as unfavorable in Venus H4.
    # Favorable-list English witness 56–58 explicitly includes Mars there.
    # Prefer explicit contributor names over the conflicting numerical count.
    # No assertion that the other inherited masks are independently collated.
    decisions={**DECISIONS,('Venus','Mars',4):(True,'66.37 complement; 66.56–58 English list')}
    result=[]
    for row in ashtaka_audit()['rows']:
        target,contributor=row['target'],row['contributor']; m=row['existing_mask']
        for h in range(1,13):
            if (target,contributor,h) in decisions:
                v,_=decisions[target,contributor,h]; bit=1<<(h-1); m=(m|bit) if v else (m&~bit)
        result.append((target,contributor,m))
    return tuple(result)
def contribution_table(anchors):
    if len(anchors)!=8 or any(type(a) is not int or not 0<=a<12 for a in anchors):raise ValueError('eight sign indices required')
    rows=[[0]*12 for _ in range(7)]
    for target,contributor,mask in masks():
        i=NAMES.index(target); a=anchors[NAMES.index(contributor)]
        for h in range(12):rows[i][(a+h)%12]+=(mask>>h)&1
    return {'bhinna':rows,'sarva':[sum(r[s] for r in rows) for s in range(12)],'profile':'selected_contributor_lists_66','venus_mars_h4':True,'conflict':'66.36 numeric count differs from 66.37 explicit contributors; explicit list preferred only in this named profile','scope':'ten disputed bits resolved in named profile; undisputed bits inherited; full edition collation not established'}
def directional_result(strength):
    if strength is None:return {'good':None,'bad':None,'indication':None}
    v=q(strength)
    if not 0<=v<=60:raise ValueError('strength must be within 0..60')
    return {'good':v,'bad':60-v,'indication':compare_results(v,60-v)}
def compare_results(good,bad):
    if good is None or bad is None:return None
    a,b=q(good),q(bad)
    if min(a,b)<0:raise ValueError('nonnegative results required')
    return 'support' if a>b else 'challenge' if a<b else 'equal'
def evidence(out,state,inp):
    anchors=[state.graha_sign(i) for i in range(7)]+[state.anchors[0]]
    rows={p:{'direction':directional_result(v.get('direction')),'day':directional_result(v.get('day')),'dignity':None if v.get('dignity') is None else dignity_pair(v['dignity'],v.get('divisional',False))} for p,v in inp.get('result_strengths',{}).items()}
    return {'sources':SOURCES,'ashtaka_selected':contribution_table(anchors),'result_strengths':rows,'source_28':'28.7–12 supplied dignity and strength; no unsupported six-strength weighting or life-event forecast'}
