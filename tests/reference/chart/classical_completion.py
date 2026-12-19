"""SC-I01 continuation: explicitly named textual profiles; preserve legacy outputs.
No physical-sky observations, no outcome prediction, no new runtime dependencies.
"""
from fractions import Fraction as F
from core import P,L,EX,sign,house
from chakra_bitmap import BITS, nature_masks
from ay_research3 import REQUIRED, total_strength
from r6_rules import aspect, dig_bala
from master_kernels import ayana, luminary_cheshta
from r3_rules import moola
from next_kernels import nabhasa_all
from chakra_periods import reconcile
from sc_observe import exact_decimal
VISIBLE=tuple(P[:7]); VISIBLE_MASK=127
RASI_WEIGHTS=(7,10,8,4,10,5,7,8,9,5,11,12)
GRAHA_WEIGHTS=(5,5,8,5,10,7,5)
PAIRS=((0,7),(1,6),(2,5),(8,11),(9,10))
SOURCES={k:'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-'+str(k)+'/' for k in (27,31,35,36,67,68,69,72,74)}
SOURCES['68_comparison']='https://nithinpalal.com/granthalaya/horashastra/68'
SOURCES['36_comparison']='https://nithinpalal.com/granthalaya/horashastra/36'
SOURCES['69_comparison']='https://vedicpupil.in/library/brihat-parashara-hora-shastra-book-by-parashara/pindasadhan-ch69/3'

def pack_points(points):
    if len(points)!=12 or any(type(v) is not int or not 0<=v<=8 for v in points):raise ValueError('12 integer BAV points in 0..8 required')
    return sum(v<<(4*i) for i,v in enumerate(points))
def point(word,i):return (word>>(4*i))&15
def set_point(w,i,v):return (w&~(15<<(4*i)))|(v<<(4*i))
def unpack_points(w):return [point(w,i) for i in range(12)]
def trikona(w):
    # BPHS 67.4–5: any zero prevents reduction, including two zeroes.
    for i in range(4):
        g=(i,i+4,i+8); m=min(point(w,j) for j in g)
        if m:
            for j in g:w=set_point(w,j,point(w,j)-m)
    return w
def ekadhipatya(w,occupied):
    # BPHS 68 selected match-smaller profile, not subtraction variant.
    for a,b in PAIRS:
        x,y=point(w,a),point(w,b);oa=bool(occupied&(1<<a));ob=bool(occupied&(1<<b))
        if not x or not y or (oa and ob):continue
        if not oa and not ob:
            z=0 if x==y else min(x,y);w=set_point(set_point(w,a,z),b,z)
        else:
            o,u=(a,b) if oa else (b,a);v=point(w,o)
            w=set_point(w,u,v if point(w,u)>v else 0)
    return w
def pinda(w,positions):
    if len(positions)!=7 or any(type(s) is not int or not 0<=s<12 for s in positions):raise ValueError('seven sign indices required')
    r=sum(point(w,s)*weight for s,weight in enumerate(RASI_WEIGHTS))
    g=sum(point(w,s)*weight for s,weight in zip(positions,GRAHA_WEIGHTS))
    return r,g,r+g
def sarva_class(v):
    if type(v) is not int or not 0<=v<=56:raise ValueError('aggregate point count outside 0..56')
    return 'support' if v>30 else 'challenge' if v<25 else 'mixed'
def ashtaka_profile(state,av):
    occ=state.occupied_signs(VISIBLE_MASK); positions=state.graha_signs[:7];rows={}
    for p in VISIBLE:
        w=pack_points(av['bhinna'][p]);t=trikona(w);e=ekadhipatya(t,occ);r,g,y=pinda(e,positions)
        rows[p]={'raw_hex':f'{w:012x}','trikona_hex':f'{t:012x}','ekadhipatya_hex':f'{e:012x}','rasi_pinda':r,'graha_pinda':g,'yoga_pinda':y}
    sarva=tuple(av['sarva']); labels=tuple(map(sarva_class,sarva));masks={n:sum(1<<i for i,v in enumerate(labels) if v==n) for n in ('support','mixed','challenge')}
    return {'source':'BPHS 67–69, 72.3–4; selected match-smaller profile; seven visible Grahas','rows':rows,'sarva_points':sarva,'sarva_masks':masks,'sarva_indications':labels,'note':'raw aggregate not reduced rows; traditional indications only; no mortality inference'}
def argala_pair(s,b,weak=None):
    if not 0<=s<=9 or not 0<=b<=9 or weak not in (None,True,False):raise ValueError('invalid counts or strength flag')
    tier='absent' if not s else 'low' if s==1 else 'medium' if s==2 else 'high'
    status='absent' if not s else 'unobstructed' if b<s or weak is True else 'obstructed' if weak is False else 'unresolved_strength'
    return tier,status
def argala_profile(state,reference):
    rows=[]
    for h,b in ((4,10),(2,12),(11,3),(5,9)):
        sm=state.occupants((reference+h-1)%12);bm=state.occupants((reference+b-1)%12)
        # Keep shadow Graha reversal separate; this profile applies visible Grahas only.
        s=(sm&VISIBLE_MASK).bit_count();n=(bm&VISIBLE_MASK).bit_count();tier,status=argala_pair(s,n)
        rows.append({'house':h,'opposing_house':b,'support_mask':sm&VISIBLE_MASK,'blocker_mask':bm&VISIBLE_MASK,'tier':tier,'status':status,'shadow_reversal_pending':bool((sm|bm)&384)})
    return rows

def tri_or(*v):return True if True in v else None if None in v else False
def tri_and(*v):return False if False in v else None if None in v else True
def only_support(mask,support,unknown):
    if not mask or mask&~(support|unknown):return False
    return None if mask&unknown else True

def yoga_profile(state,nature,x,lagna_strong=None,ninth_strong=None):
    # BPHS 36.1,5,7,9,11,13,15,18. Explicit selected formation profiles.
    a,m,_=state.anchors; nm=nature_masks(nature); good=nm['support']&VISIBLE_MASK;bad=nm['challenge']&VISIBLE_MASK;unknown=nm['unknown']&VISIBLE_MASK
    occ=lambda r,h:state.occupants((r+h-1)%12)&VISIBLE_MASK
    pos=lambda p:state.graha_sign(P.index(p)); lord=lambda h:L[(a+h-1)%12]
    angular=lambda p,r:((pos(p)-r)%3)==0
    support=lambda r,h:only_support(occ(r,h),good,unknown)
    # Nonempty, exclusively one nature; retain alternative branches separately.
    ausp=tri_or(support(a,1),tri_and(support(a,2),support(a,12)))
    harm=lambda h:only_support(occ(a,h),bad,unknown)
    inausp=tri_or(harm(1),tri_and(harm(2),harm(12)))
    amala=tri_or(support(a,10),support(m,10))
    parvata=tri_and(*(support(a,h) for h in (1,4,7,10) if h!=7),True if not occ(a,7) else support(a,7),True if not occ(a,8) else support(a,8))
    # Keep uncertain strong-lord prerequisites unknown, not inferred from partial strength.
    dignity=lambda p:pos(p)==sign(EX[p]) or L[pos(p)]==p
    kahala=tri_or(tri_and((pos(lord(4))-pos('Jupiter'))%3==0,lagna_strong),dignity(lord(4)) and pos(lord(4))==pos(lord(10)))
    sankha=tri_or(tri_and((pos(lord(5))-pos(lord(6)))%3==0,lagna_strong),tri_and(pos(lord(1))%3==0 and pos(lord(10))%3==0,ninth_strong))
    bheri=tri_and(ninth_strong,tri_or(state.house_order(a,VISIBLE_MASK)==sum(1<<(h-1) for h in (1,2,7,12)),all(angular(p,a) for p in ('Venus','Jupiter',lord(1)))))
    srinatha=house(pos(lord(7)),a)==10 and pos(lord(7))==sign(EX[lord(7)]) and pos(lord(10))==pos(lord(9))
    # Camara first branch uses established whole-sign structural aspect profile.
    cam1=pos(lord(1))==sign(EX[lord(1)]) and angular(lord(1),a) and bool(state.aspects(pos(lord(1)))&BITS['Jupiter'])
    def two(h):
        mask=occ(a,h);n=(mask&good).bit_count();u=(mask&unknown).bit_count()
        return True if n>=2 else None if n+u>=2 else False
    camara=tri_or(cam1,*(two(h) for h in (1,7,9,10)))
    return {'source':'BPHS 36 selected visible-Graha structural profiles; disputed branches not universal','conditions':{'Subha':ausp,'Asubha':inausp,'Amala':amala,'Parvata_candidate':parvata,'Kahala':kahala,'Sankha':sankha,'Bheri':bheri,'Srinatha':srinatha,'Camara':camara},'strong_lord_inputs':{'lagna':lagna_strong,'ninth':ninth_strong},'note':'No inference of complete strength from geometry. Parvata exact-angle coverage interpretation not finalized.'}

def strength_profile(p,components):
    value=total_strength(p,components)
    return {'total_virupas':None if value is None else str(value),'threshold':REQUIRED[p],'meets_threshold':None if value is None else value>=REQUIRED[p]}

def integrated_evidence(out,state):
    av=ashtaka_profile(state,out['ashtakavarga']);a=state.anchors[0];x=out['birth_longitudes'];nature=out['classical8']['nature'];active=out['active_sign'];labels=av['sarva_indications']
    # No automatic equivalence between counts and classical strength. Expose evidence, reconcile only supplied indications.
    return {'sources':SOURCES,'ashtakavarga':av,'argala':{name:argala_profile(state,r) for name,r in zip(('Lagna','Chandra','Surya'),state.anchors)},'yoga':yoga_profile(state,nature,x),'selected_sarva':{'sign':active,'points':av['sarva_points'][active],'indication':labels[active]},'strength_thresholds':{p:strength_profile(p,{}) for p in VISIBLE},'status':'source-profile evidence; no final outcome prediction or automatic cross-profile strength ranking'}

# BPHS 41.2–15: conjunction and aspect pattern masks; all required Grahas must be present.
DHANA_FIFTH={'Venus':(2,('Mars',)),'Mercury':(3,('Moon','Mars','Jupiter')),'Sun':(4,('Saturn','Moon','Jupiter')),'Saturn':(5,('Sun','Moon')),'Jupiter':(6,('Mercury',)),'Mars':(7,('Venus',)),'Moon':(8,('Saturn',))}
DHANA_LAGNA={'Sun':(9,('Mars','Jupiter')),'Moon':(10,('Mercury','Jupiter')),'Mars':(11,('Mercury','Venus','Saturn')),'Mercury':(12,('Saturn','Jupiter')),'Jupiter':(13,('Mercury','Mars')),'Venus':(14,('Saturn','Mercury')),'Saturn':(15,('Mars','Jupiter'))}
def dhana_profile(state):
    a=state.anchors[0];s=(a+4)%12;t=(a+10)%12
    rows={f'41.{v}':L[s]==p and bool(state.occupants(s)&BITS[p]) and state.occupants(t)&sum(BITS[q] for q in req)==sum(BITS[q] for q in req) for p,(v,req) in DHANA_FIFTH.items()}
    contact=state.occupants(a)|state.aspects(a)
    rows.update({f'41.{v}':L[a]==p and bool(state.occupants(a)&BITS[p]) and contact&sum(BITS[q] for q in req)==sum(BITS[q] for q in req) for p,(v,req) in DHANA_LAGNA.items()})
    return {'conditions':rows,'source':'BPHS 41.2–15; 41.17 requires strength/nature assessment','qualified_outcome':None}

DASHA_THEMES=('recognition and wellbeing','strain','adverse circumstances','home and land','learning and children','health and competition','partnership strain','financial loss concerns','gains and recognition','public standing','obstacles to gains','difficulties')
def dasha_profile(state,intervals):
    a=state.anchors[0];lord=lambda h:L[(a+h-1)%12];pos=lambda p:state.graha_sign(P.index(p));conj=lambda p,q:p!=q and pos(p)==pos(q)
    out=[]
    for p,start,end in intervals:
        own=tuple(h for h in range(1,13) if lord(h)==p);h=house(pos(p),a);support=[];challenge=[]
        if p==lord(10) and (conj(p,lord(5)) or conj(p,lord(9))):support.append('48.9')
        if any(conj(p,lord(j)) for j in (5,9)):support.append('48.10')
        if (p==lord(9) and conj(p,lord(4))) or (p==lord(10) and h==5):support.append('48.11')
        if (set(own)&{1,5,9} and h in (1,4,7,10)) or (set(own)&{1,4,7,10} and h in (1,5,9)):support.append('48.12')
        if set(own)&{6,8,12} and any(conj(p,lord(j)) for j in (1,5,9)):support.append('48.14')
        for other,verse in ((9,'48.16–17'),(10,'48.17–18')):
            if lord(1)!=lord(other) and pos(lord(1))==(a+other-1)%12 and pos(lord(other))==a and p in (lord(1),lord(other)):support.append(verse)
        if h in (3,6,11) or any(conj(p,lord(j)) for j in (3,6,11)):challenge.append('48.18–19')
        if h==8:challenge.append('48.20')
        out.append({'planet':p,'start':str(start),'end':str(end),'owned_house_mask':sum(1<<(j-1) for j in own),'themes':[{'house':j,'verse':2+(j-1)//2,'theme':DASHA_THEMES[j-1]} for j in own],'support_verses':support,'challenge_verses':challenge,'status':'conflicting_evidence' if support and challenge else 'conditional_evidence','final':None})
    return out

def yuddha_transfer(winner,loser,winner_strength,loser_strength):
    # BPHS 27.20. No inference of a war or victor from longitudes alone.
    if winner not in VISIBLE[2:] or loser not in VISIBLE[2:] or winner==loser:raise ValueError('two distinct star Grahas required')
    a,b=map(exact_decimal,(winner_strength,loser_strength))
    if min(a,b)<0:raise ValueError('nonnegative supplied strengths required')
    d=abs(a-b)
    return {winner:a+d,loser:b-d}

SOURCES.update({k:'https://nithinpalal.com/granthalaya/horashastra/'+str(k) for k in (39,41,48)})
_base_integrated=integrated_evidence
def integrated_evidence(out,state):
    v=_base_integrated(out,state);v['dhana']=dhana_profile(state);v['dasha']=dasha_profile(state,out['dasha']);return v

def period4(days):
    """BPHS 74.21–23 equal 12.5-ghati witness, ideal 60 ghati/day.
    The earlier literal 12-ghati profile is retained separately.
    """
    from chakra_periods import periods
    t=F(days);rows=periods(t);short=rows[-1];s=F(short['start_days']);length=F(5,24)
    k=int((t-s)//length);start=s+k*length
    return rows+({'level':'vidasa','phase':(short['phase']+k)%12,'start_days':str(start),'end_days':str(start+length)},)

def four_level_evidence(state,days,nature):
    from chakra_periods import temporary_masks
    a=state.anchors[0];rows=[]
    for r in period4(days):
        k=r['phase'];s=(a+k)%12
        rows.append({**r,'same_sign':s,'same_sign_houses':[house(s,x) for x in state.anchors], 'same_house_signs':[(x+k)%12 for x in state.anchors], 'temporary_masks':[temporary_masks(state,(x+k)%12,nature) for x in state.anchors]})
    return {'source':'BPHS 74.21–23 equal 12.5-ghati translation profile','ghati_per_day':60,'vidasa_ghati':'25/2','periods':rows,'profile':'ideal 360-day year; no change to civil slider; competing reading retained'}
