"""BPHS supplied-input precision continuation; no independent motion derivation.
All profile choices explicit. No prediction probability or inferred missing strength.
"""
from fractions import Fraction as F
from core import P,L,sign,EX
from sc_observe import exact_decimal as q
from classical_pending import positional_profile, bhava_modifiers, bhava_weak_angle
from bphs_cycle import strength, V, REQUIRED
from ay_research3 import distance
from chakra_periods import reconcile
from chakra_bitmap import BITS

SOURCES={
 'P02':'https://nithinpalal.com/granthalaya/horashastra/27',
 'P03':'https://nithinpalal.com/granthalaya/horashastra/27',
 'P06':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-74/',
 'P07':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-75/',
 'P08':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-10/',
 'P16':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-74/'}
MOTION={'retrograde':60,'turning':30,'stationary':15,'slow':15,'slower':30,'mean':30,'fast':45,'very_fast':30}
DIGNITY={'moolatrikona':45,'own':30,'great_friend':20,'friend':15,'neutral':10,'enemy':4,'great_enemy':2}
SEVEN=(1,2,3,7,9,12,30)

def checked_sum(values):
    return None if any(v is None for v in values) else sum((q(v) for v in values),F(0))

def supplied_saptavargaja(categories):
    """27.2–4; require a declared category per division, not an inferred exaltation score."""
    if not isinstance(categories,dict):raise ValueError('division category mapping required')
    cats={int(k):v for k,v in categories.items()}
    if set(cats)-set(SEVEN) or any(v is not None and v not in DIGNITY for v in cats.values()):raise ValueError('invalid division or dignity')
    vals=[DIGNITY.get(cats.get(n)) for n in SEVEN]
    return checked_sum(vals)

def third_of_interval(elapsed,duration,day):
    """27.12, supplied half-open day/night interval; no time derivation."""
    a,b=q(elapsed),q(duration)
    if type(day) is not bool or b<=0 or not 0<=a<b:raise ValueError('explicit nonempty day/night interval required')
    return ('day' if day else 'night')+str(1+int(3*a//b))

def motion_category(category):
    """27.21–23 named literal witness; uncertain slow/very-fast readings not promoted."""
    if category not in MOTION:raise ValueError('explicit BPHS motion category required')
    return F(MOTION[category])

def aspect_sum(values,nature,expected,profile='full_instead_of_quarter'):
    """27.19,28–29. Explicit alternatives; unknown nonzero nature is unresolved."""
    if profile not in ('full_instead_of_quarter','full_plus_quarter'):raise ValueError('explicit aspect profile required')
    if set(values)-set(expected):raise ValueError('unexpected aspect source')
    if any(v not in ('support','challenge',None) for v in nature.values()):raise ValueError('invalid qualified nature')
    total=F(0)
    for p in expected:
        v=values.get(p)
        if v is None:return None
        v=q(v)
        if not 0<=v<=60:raise ValueError('aspect strength outside 0..60')
        if p in ('Mercury','Jupiter'):
            total+=v
            if profile=='full_instead_of_quarter':continue
        if not v:continue
        n=nature.get(p)
        if n is None:return None
        total+=v/4 if n=='support' else -v/4
    return total

def strength_bridge(out,inp):
    """Connect existing positional data with supplied BPHS time/aspect prerequisites.
    Whole-sign kendradi and natal compound friendship remain labelled candidates.
    """
    inp=dict(inp);x=out['birth_longitudes']; supplied=inp.get('positional_components',{})
    computed={}
    for p in V:
        z=positional_profile(p,x,out['vargas'],out['friendship'],out['classical8']['strength'][p])['components']
        z=dict(z)
        if p in inp.get('divisional_dignities',{}):z['saptavargaja']=supplied_saptavargaja(inp['divisional_dignities'][p])
        z.update(supplied.get(p,{}));computed[p]=z
    inp['positional_components']=computed
    if 'third_interval' in inp:
        t=third_of_interval(**inp['third_interval'])
        if 'third' in inp and inp['third']!=t:raise ValueError('conflicting day/night third')
        inp['third']=t
    motion=dict(inp.get('cheshta',{}))
    for p,c in inp.get('motion_categories',{}).items():
        if p not in V[2:]:raise ValueError('motion categories apply to five star planets')
        value=motion_category(c)
        if p in motion and q(motion[p])!=value:raise ValueError('conflicting motional strengths')
        motion[p]=value
    inp['cheshta']=motion
    # Original aggregate cannot safely read explicit null aspect values. Compute
    # aspects separately, retaining the existing six-component implementation.
    aspect_inputs=inp.pop('aspects',{});profile=inp.get('aspect_profile','full_instead_of_quarter');nature=inp.get('nature',{})
    rows=strength(x,inp)
    for p,r in rows.items():
        r['components']['drik']=aspect_sum(aspect_inputs.get(p,{}),nature,tuple(v for v in V if v!=p),profile)
        t=checked_sum(list(r['components'].values()))
        r.update(total=t,missing=[k for k,v in r['components'].items() if v is None],meets_minimum=None if t is None else t>=REQUIRED[p])
    return rows,inp

def house_bridge(state,inp,sb):
    """27.26–31: exact strength with explicit aspect/occupation profiles."""
    cusps={int(k):v for k,v in inp.get('cusps',{}).items()}
    if set(cusps)-set(range(1,13)):raise ValueError('invalid cusp number')
    profile=inp.get('house_aspect_profile',inp.get('aspect_profile','full_instead_of_quarter'))
    occupant_profile=inp.get('house_occupant_profile','one_rupa_per_group')
    if occupant_profile not in ('one_rupa_per_group','per_graha'):raise ValueError('invalid occupation profile')
    rows=[]
    for h in range(1,13):
        angle=cusps.get(h);lord=L[(state.anchors[0]+h-1)%12] if angle is None else L[sign(q(angle))]
        weak=None if angle is None else cusps.get(bhava_weak_angle(q(angle)))
        occ=inp.get('house_occupants',{}).get(str(h));rise=inp.get('rising_types',{}).get(str(h));phase=inp.get('birth_phase')
        o,t=bhava_modifiers(0 if occ is None else occ,rise,phase,occupant_profile=='per_graha')
        vals={'lord':sb[lord]['total'],'direction':None if angle is None or weak is None else distance(angle,weak)/3,
              'aspect':aspect_sum(inp.get('house_aspects',{}).get(str(h),{}),inp.get('nature',{}),V,profile),
              'occupation':None if occ is None else F(o),'time':None if t is None else F(t)}
        total=None if angle is None else checked_sum(list(vals.values()))
        rows.append({'house':h,'lord':lord,'components':vals,'missing':(['cusp'] if angle is None else [])+[k for k,v in vals.items() if v is None],'total':total})
    return rows

def house_basis(state,s,aspect_mask):
    """74.11,14: an unknown aspect mask is not proof of zero aspects."""
    if type(s) is not int or not 0<=s<12:raise ValueError('sign 0..11')
    if aspect_mask is not None and (type(aspect_mask) is not int or not 0<=aspect_mask<512):raise ValueError('nine-bit mask or null required')
    occ=state.occupants(s)
    if occ:return {'basis':'occupation','mask':occ}
    if aspect_mask is None:return {'basis':'unresolved_aspects','mask':None}
    if aspect_mask:return {'basis':'aspect','mask':aspect_mask}
    return {'basis':'lord','mask':BITS[L[s]]}

def mahapurusha(state,x,strong=None):
    """75.1–2: strength required independently of placement. No fabricated thresholds."""
    strong=strong or {}; rows=[]
    for p,name in zip(V[2:],('Ruchaka','Bhadra','Hamsa','Malavya','Sasa')):
        s=state.graha_sign(P.index(p)); h=(s-state.anchors[0])%12+1
        formation=h in (1,4,7,10) and (L[s]==p or s==sign(EX[p]))
        v=strong.get(p)
        if v is not None and type(v) is not bool:raise ValueError('strength qualification bool or null')
        rows.append({'graha':p,'yoga':name,'house':h,'formation':formation,'qualified':False if not formation else v,'source':'BPHS 75.1–2'})
    return rows

def historical_cancellation(state,strong=None,fortnight=None,phase=None,benefic_lagna_aspect=None,jupiter_mars_aspect=None):
    """BPHS 10.2–5,7: historical Arishta-bhanga predicates only.
    No medical, mortality or marriage predictions. Explicit conjunction uses the
    existing whole-sign occupancy; aspect/strength flags must be supplied.
    """
    strong=strong or {}
    if any(v is not None and type(v) is not bool for v in strong.values()):raise ValueError('invalid strength qualification')
    if fortnight not in (None,'bright','dark') or phase not in (None,'day','night'):raise ValueError('invalid fortnight/phase')
    for v in (benefic_lagna_aspect,jupiter_mars_aspect):
        if v is not None and type(v) is not bool:raise ValueError('invalid aspect qualification')
    from classical_completion import tri_and,tri_or
    a=state.anchors[0]; k=(1,4,7,10)
    h=lambda p:(state.graha_sign(P.index(p))-a)%12+1
    lord=L[a]
    day_rule=None if fortnight is None or phase is None else (fortnight,phase) in (('bright','night'),('dark','day'))
    flags=(any(h(p) in k for p in ('Mercury','Jupiter','Venus')),
           tri_and(h('Jupiter')==1,strong.get('Jupiter')),
           tri_and(h(lord) in k,strong.get(lord)),
           tri_and(day_rule,benefic_lagna_aspect),
           tri_or(h('Jupiter')==h('Mars'),jupiter_mars_aspect))
    return {'verses':(2,3,4,5,7),'true_mask':sum(1<<i for i,v in enumerate(flags) if v is True),
            'unknown_mask':sum(1<<i for i,v in enumerate(flags) if v is None),
            'source':'BPHS 10.2–5,7; historical rule conditions only; not a claim of health protection or a Kuja Dosha cancellation'}

def compare_claims(first,second):
    """74.27–28: compare only the same proposition and supplied comparable strength."""
    fields=('proposition','reference','period','profile')
    if any(not first.get(k) or not second.get(k) or first[k]!=second[k] for k in fields):return {'status':'different_or_unspecified_scope','indication':None}
    a,b=first.get('indication'),second.get('indication')
    if a not in ('support','challenge') or b not in ('support','challenge'):return {'status':'unresolved','indication':None}
    if a==b:return {'status':'agreement','indication':a}
    if not first.get('unit') or first['unit']!=second.get('unit') or first.get('strength') is None or second.get('strength') is None:return {'status':'incomparable_strength','indication':None}
    return reconcile(a,b,q(first['strength']),q(second['strength']))

def evidence(out,state,inp=None):
    inp=inp or {};sb,prepared=strength_bridge(out,inp)
    new_war=None
    if 'war_pair_verdicts052' in inp:
        from classical052 import adjudicate
        new_war=adjudicate(sb,inp['war_pair_verdicts052'])
        for p,row in sb.items():
            row['time']['yuddha']=new_war['transfers'][p]
            row['components']['kala']=checked_sum(row['time'].values())
            row['total']=checked_sum(row['components'].values())
            row['missing']=[k for k,v in row['components'].items() if v is None]
            row['meets_minimum']=None if row['total'] is None else row['total']>=REQUIRED[p]
    bh=house_bridge(state,prepared,sb)
    # Only opt-in supplied qualification flags; no automatic mapping of "strong" to a new tier.
    yogas=mahapurusha(state,out['birth_longitudes'],inp.get('yoga_strong'))
    aspects=inp.get('chakra_aspect_masks',{});basis=[{'sign':s,**house_basis(state,s,aspects.get(str(s))),'source':'BPHS 74.11,14'} for s in range(12)]
    comparisons=[{'first':a,'second':b,'result':compare_claims(a,b),'source':'BPHS 74.27–28'} for a,b in inp.get('claim_pairs',[])]
    return {**({'war_adjudication052':new_war} if new_war is not None else {}),'sources':SOURCES,'shadbala':sb,'bhava_bala':bh,'chapter74_basis':basis,'mahapurusha':yogas,'historical_arishta_bhanga':historical_cancellation(state,**inp.get('historical_arishta_inputs',{})),'reconciliation':comparisons,
            'profiles':{'positional':'existing D1 root bonus and whole-sign Kendradi candidate; supplied categories/components override','motion':'literal 27.21–23 witness, uncertain variants retained','aspects':inp.get('aspect_profile','full_instead_of_quarter'),'house_aspects':inp.get('house_aspect_profile',inp.get('aspect_profile','full_instead_of_quarter')),'occupation':inp.get('house_occupant_profile','one_rupa_per_group')},
            'scope':'BPHS rule evidence; no automatic prediction or independent longitude derivation'}
