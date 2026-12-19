"""SC-I01 source extensions. No physical sky, no external ephemerides."""
from fractions import Fraction as F
from core import P,L,EX,norm,sign,house,dignity
from extended import VARGAS,varga,friendship_matrix
from chakra_bitmap import ChakraBitmap
from classical_completion import period4, yoga_profile
from classical_pending import integrated_pending,life_area_evidence,alternate_profiles
from kernels5 import grahas,utc_days
from sc_observe import exact_decimal as q
SOURCE={'chapter31':'https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf#page=420','special':'https://www.vedicastrologer.org/articles/vedic_astro_textbook.pdf','avastha':'https://udaya.app/method/','vimshopaka':'https://lakshminarayanlenasia.com/articles/BPHS.pdf#page=20','weights':'https://www.astroclockai.com/calculators/vimshopaka-bala'}
WEIGHTS={'six':{1:12,2:4,3:8,9:10,12:4,30:2},'seven':{1:10,2:4,3:6,7:5,9:9,12:4,30:2},'ten':{n:6 if n==1 else 10 if n==60 else 3 for n in (1,2,3,7,9,10,12,16,30,60)},'sixteen':{n:{1:7,2:2,3:2,9:6,16:4,30:2,60:8}.get(n,1) for n in VARGAS}}
assert all(sum(w.values())==40 for w in WEIGHTS.values())
SCORES={-2:5,-1:7,0:10,1:15,2:18}
BALADI=('Bala','Kumara','Yuva','Vriddha','Mrita')
def baladi(x):
    x=norm(x);j=int((x%30)//6);return 4-j if sign(x)%2 else j

def jagradadi(p,x,friends):
    s=sign(x);lord=L[s];d=dignity(p,x)
    if d in ('own','exalted'):return 0
    if d=='debilitated':return 2
    v=friends[p][lord]['compound'];return None if v is None else (1 if v>=0 else 2)

def special_lagnas(sun,minutes):
    t=q(minutes);s=norm(sun)
    if t<0:raise ValueError('elapsed minutes must be nonnegative')
    return {'bhava':(s+t/4)%360,'hora':(s+t/2)%360,'ghati':(s+5*t/4)%360}

def divisional(x,lagna,phase,prior):
    rows=[]
    for n in VARGAS:
        a=varga(lagna,n);s=tuple(prior[p][n] for p in P);refs=(a,s[1],s[0]);active=(a+phase)%12
        # shared sign words, not three copies of a divisional horoscope
        w=sum(v<<(4*i) for i,v in enumerate(s));occ=0
        for i,v in enumerate(s):occ|=1<<(9*v+i)
        rows.append({'division':n,'anchors':refs,'graha_sign_word':w,'occupancy_word':occ,'same_sign':active,'same_sign_houses':tuple(house(active,r) for r in refs),'same_house_signs':tuple((r+phase)%12 for r in refs)})
    return rows

def strongest(refs,values):
    if values is None:return None
    if set(values)!=set(('Lagna','Chandra','Surya')):raise ValueError('all comparable reference strengths required')
    vals={k:q(v) for k,v in values.items()};m=max(vals.values());return tuple(k for k,v in vals.items() if v==m)

def vimshopaka(p,prior,friends,scheme):
    w=WEIGHTS[scheme];total=0
    for n,weight in w.items():
        lord=L[prior[p][n]];v=20 if lord==p else SCORES[friends[p][lord]['compound']];total+=weight*v
    return F(total,40)

def cancellation(formation,verified,unknown):
    if any(type(v)!=int or v<0 for v in (formation,verified,unknown)) or verified&unknown:raise ValueError('invalid masks')
    return {'confirmed':formation&~(verified|unknown),'cancelled':formation&verified,'unresolved':formation&unknown}

def period_entry(b,days,variant):
    # exact elapsed rational days, same existing model and epoch
    return grahas(utc_days(b)+F(days),variant)

def evidence(out,state,b,t,inputs=None):
    inputs={} if inputs is None else inputs
    x=out['birth_longitudes'];prior=out['vargas'];friends=out['friendship'];lagna=out['frame_audit']['lagna'];from kernels3 import elapsed_days
    days=elapsed_days(b,t);periods=period4(days);phase=(out['life_year']-1)%12
    av={p:{'baladi':BALADI[baladi(x[p])],'jagradadi':('awake','dreaming','sleep')[jagradadi(p,x[p],friends)] if jagradadi(p,x[p],friends) is not None else None} for p in P[:7]}
    from avastha_next import evaluate,d24_reverse,DEE,LAJ,SHAY,SOURCE as AV_SOURCE,D24_SOURCE
    av_inputs=dict(inputs,natal_lagna=lagna)
    for p in P[:7]:av[p].update(evaluate(p,x,state,friends,av_inputs))
    extra={'source':AV_SOURCE,'deeptadi_order':DEE,'lajjitadi_order':LAJ,'shayanadi_order':SHAY,'d24_source':D24_SOURCE,'d24_reverse':{p:d24_reverse(x[p]) for p in P},'d24_lagna':d24_reverse(lagna)}
    return {'additional_profiles':extra,'sources':SOURCE,'divisional_chakra':divisional(x,lagna,phase,prior),'period_entry':[{'level':r['level'],'start_days':r['start_days'],'graha_state':period_entry(b,r['start_days'],out['venus_apogee_variant'])} for r in periods], 'strongest_reference':strongest(state.anchors,inputs.get('reference_strengths')),'special_lagna':None if 'reference_sun' not in inputs or 'elapsed_minutes' not in inputs else special_lagnas(inputs['reference_sun'],inputs['elapsed_minutes']),'avastha':av,'vimshopaka':{p:{s:vimshopaka(p,prior,friends,s) for s in WEIGHTS} for p in P[:7]},'status':'selected source profiles; period entry uses existing model; no definitive prediction; remaining avastha and source variants unresolved'}
