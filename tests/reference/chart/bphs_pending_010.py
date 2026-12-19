"""Named BPHS structural rules using supplied mathematical state only."""
from fractions import Fraction as F
from core import P
from chakra_bitmap import BITS
from sc_observe import exact_decimal as q
from bphs_pending_005 import period_links
from bphs_pending_009 import contribution_table
from classical_completion import sarva_class
SOURCES={str(n):f'https://nithinpalal.com/granthalaya/horashastra/{n}' for n in (5,28,70,72,74)}

def temporary_house_rules(state,anchor,nature):
    """74.24–25. Preserve overlapping predicates rather than count votes."""
    if type(anchor) is not int or not 0<=anchor<12:raise ValueError('anchor')
    if set(nature)-set(P) or any(v not in ('support','challenge',None) for v in nature.values()):raise ValueError('nature')
    good=sum(BITS[p] for p in P if nature.get(p)=='support');bad=sum(BITS[p] for p in P if nature.get(p)=='challenge');unknown=511&~(good|bad)
    rows=[]
    for h in range(1,13):
        s=(anchor+h-1)%12;occ=state.occupants(s);g,b,u=occ&good,occ&bad,occ&unknown
        rows.append({'house':h,'sign':s,'occupants':occ,'qualified_benefic_mask':g,'qualified_malefic_mask':b,'unknown_mask':u,'74.24_benefic':g if h in (1,4,5,7,8,9,10) else 0,'74.24_rahu':bool(occ&BITS['Rahu']),'74.25_benefic':g if h not in (6,12) else 0,'74.25_malefic':b if h in (3,6,11) else 0,'multiple_malefic_candidate':True if b.bit_count()>1 else None if (b|u).bit_count()>1 else False})
    return rows

def chakra_rules(state,days,nature):
    rows=period_links(state,days)
    for row in rows:
        for ref in row['references']:
            ref['rules']=temporary_house_rules(state,ref['sign'],nature) if ref['eligible'] else None
    return rows

def sign_children(start,duration,direction):
    """5.22–23 equal sign subdivisions with caller-selected direction."""
    if type(start) is not int or not 0<=start<12 or type(direction) is not int or direction not in (-1,1):raise ValueError('sign/direction')
    d=q(duration)
    if d<=0:raise ValueError('positive duration required')
    return [((start+direction*i)%12,d*i/12,d*(i+1)/12) for i in range(12)]

def sarva_house_profile(points,anchor):
    """72.3–7 house categories; retain uncertain 72.7 comparison separately."""
    if len(points)!=12 or any(type(v) is not int or not 0<=v<=56 for v in points) or type(anchor) is not int or not 0<=anchor<12:raise ValueError('points/anchor')
    h=[points[(anchor+i)%12] for i in range(12)]
    return {'houses':[{'house':i+1,'points':v,'category':sarva_class(v)} for i,v in enumerate(h)],'72.7_gain_comparison_candidate':h[10]>h[9] and h[11]<h[10],'scope':'traditional numerical categories; not financial predictions'}

def result_adjustment(good,bad,contribution,nature):
    """28.15–16 signed adjustment; no undocumented clamping or weights."""
    if nature not in ('support','challenge',None):raise ValueError('nature')
    if None in (good,bad,contribution,nature):return None
    a,b,c=map(q,(good,bad,contribution))
    if min(a,b,c)<0:raise ValueError('nonnegative inputs required')
    delta=c if nature=='support' else -c
    return {'good':a+delta,'bad':b-delta,'scope':'signed intermediate results, no final normalization specified'}

def evidence(out,state,inp):
    points=contribution_table([state.graha_sign(i) for i in range(7)]+[state.anchors[0]])['sarva']
    return {'sources':SOURCES,'sarva_house_profile':sarva_house_profile(points,state.anchors[0]),'chakra_rules':None if 'elapsed_days' not in inp else chakra_rules(state,inp['elapsed_days'],inp.get('nature',{})),'varnada_children':None if 'varnada_children' not in inp else sign_children(**inp['varnada_children']),'result_adjustments':[result_adjustment(**r) for r in inp.get('result_adjustments',[])], 'scope':'named BPHS structural evidence only; no final event forecasts'}
