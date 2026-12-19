"""BPHS named witness predicates, exact supplied-input computation only."""
from fractions import Fraction as F
from core import P,L,D,Y,EX,sign,house
from sc_observe import exact_decimal as q
from chakra_bitmap import BITS
from classical_pending import dasha_intervals
from classical_completion import tri_and,tri_or,period4
SOURCES={'P06':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-74/', 'P07':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-36/', 'P08':'https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-80','P09':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-46/'}
def flag(v):
    if v is not None and type(v) is not bool:raise ValueError('boolean or null required')
    return v

def not3(v):return None if flag(v) is None else not v

def gajakesari(state,benefic_contact=None,combust=None,enemy_sign=None):
    """36.3: either reference, benefic contact and three exclusions."""
    j=state.graha_sign(P.index('Jupiter')); a,m,_=state.anchors
    angular=(j-a)%3==0 or (j-m)%3==0
    debil=j==(sign(EX['Jupiter'])+6)%12
    predicates={'angular':angular,'benefic_contact':flag(benefic_contact),'not_debilitated':not debil,'not_combust':not3(combust),'not_enemy_sign':not3(enemy_sign)}
    return {'source':'BPHS 36.3','formation':angular,'conditions':predicates,'qualified':tri_and(*predicates.values())}

def mars_qualification(state,benefic_contact=None,profile='sanskrit_five'):
    """80.47–49 historical combination only, not an event or marriage prediction.
    Two witnesses differ by inclusion of Lagna; retain both."""
    profiles={'sanskrit_five':(1,4,7,8,12),'english_four':(4,7,8,12)}
    if profile not in profiles:raise ValueError('unknown textual profile')
    h=house(state.graha_sign(P.index('Mars')),state.anchors[0]); contact=flag(benefic_contact)
    return {'house':h,'profile':profile,'formation':h in profiles[profile],'qualified':tri_and(h in profiles[profile],not3(contact)), 'source':'BPHS 80.47–49','scope':'historical structural condition only; no marriage or lifespan forecast'}

def paired_exception(a,b):
    return tri_and(flag(a),flag(b))

def vimshottari_balance(star,elapsed_star,total_star,elapsed_days,year_days,levels=5):
    """46.13–16: supplied traversal time ratio, distinct from angular proxy.
    Standard 120-year sequence; witness 46.15 repeats 19, retained as conflict."""
    if type(star) is not int or not 0<=star<27:raise ValueError('zero-based nakshatra required')
    e,t,d,y=map(q,(elapsed_star,total_star,elapsed_days,year_days))
    if t<=0 or not 0<=e<t or d<0 or y<=0:raise ValueError('invalid exact time inputs')
    first=star%9; fraction=e/t
    rows=dasha_intervals(D,Y,first,fraction,d/y,levels)
    return {'birth_lord':D[first],'balance_years':Y[first]*(1-fraction),'intervals':[(p,a*y,b*y) for p,a,b in rows],'source':'BPHS 46.13–16','profile':'120-year standard sequence; supplied traversal fraction, not angular fraction; 46.15 witness conflict retained'}

def varga_qualification(nature,classes,profile='literal_unresolved'):
    """74.15–16: unambiguous malefic favorable majority; retain disputed benefic clause."""
    if nature not in ('support','challenge',None) or len(classes)!=6 or any(v not in ('support','challenge',None) for v in classes):raise ValueError('six supplied qualified Varga labels required')
    if profile not in ('literal_unresolved','contrast_candidate'):raise ValueError('unknown profile')
    g,b,u=(classes.count(v) for v in ('support','challenge',None)); possible=set()
    for k in range(u+1):
        good,bad=g+k,b+u-k
        if nature is None: possible.add(None)
        elif nature=='challenge':possible.add('support' if good>bad else 'challenge')
        elif profile=='contrast_candidate':possible.add('challenge' if bad>good else 'support')
        else:possible.add(None if good!=bad else 'support')
    return {'support':g,'challenge':b,'unknown':u,'indication':next(iter(possible)) if len(possible)==1 else None,'profile':profile,'source':'BPHS 74.15–16','scope':'majority is a selected interpretation; literal benefic clause unresolved'}

def period_links(state,days):
    """Existing four-level ideal calendar; retain reference eligibility and lord IDs."""
    refs=state.anchors;eligible=len(set(refs))==3
    rows=[]
    for r in period4(q(days)):
        phase=r['phase']; rows.append({**r,'references':[{'reference':name,'eligible':eligible or i==0,'sign':(a+phase)%12,'lord':L[(a+phase)%12],'occupancy':state.occupants((a+phase)%12)} for i,(name,a) in enumerate(zip(('Lagna','Chandra','Surya'),refs))]})
    return rows

def evidence(out,state,inp):
    return {'sources':SOURCES,'gajakesari':gajakesari(state,**inp.get('gajakesari',{})), 'mars_profiles':[mars_qualification(state,inp.get('mars_benefic_contact'),p) for p in ('sanskrit_five','english_four')], 'paired_exception':None if 'paired_flags' not in inp else paired_exception(*inp['paired_flags']), 'vimshottari':None if 'vimshottari' not in inp else vimshottari_balance(**inp['vimshottari']), 'varga_qualifications':{p:varga_qualification(**v) for p,v in inp.get('varga_qualifications',{}).items()},'period_links':None if 'elapsed_days' not in inp else period_links(state,inp['elapsed_days'])}
