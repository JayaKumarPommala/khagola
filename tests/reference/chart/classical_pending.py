"""SC-I01 pending classical subgates: named BPHS witnesses, exact inputs, no sky data.
Uses existing ChakraBitmap, Varga profiles, rational conventions and optional evidence API.
No new result weights or empirical predictions. Conditional inputs never default to zero.
"""
from fractions import Fraction as F
from itertools import combinations
from core import P,L,EX,sign,norm,house,aspects
from chakra_bitmap import BITS, nature_masks, house_mask
from extended import varga
from r3_rules import moola, vedha
from r6_rules import aspect,paksha_literal,dig_bala
from master_kernels import akriti_candidates,ayana
from next_kernels import four_nabhasa
from ay_research2 import natonnata,tribhaga
from ay_research3 import kala_lords,cheshta_angle,total_strength,REQUIRED,distance
from kernels3 import arudha
from kernels4 import kali_mean,karakas
from kernels5 import utc_days,naisargika
from classical_completion import tri_and,tri_or,sarva_class
from sc_observe import exact_decimal as q
V=tuple(P[:7]);VM=127;STAR=VM&~(BITS['Sun']|BITS['Moon']);K={1,4,7,10};TRI={1,5,9}
SOURCES={str(c):f'https://nithinpalal.com/granthalaya/horashastra/{c}' for c in (4,27,29,34,35,37,38,39,46)}
SOURCES['35_comparison']='https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html'
SOURCES['46_comparison']='https://divyachadhava.com/en/sanatan-sahitya/bphs-chapter-46-dashas-of-grahas'
SOURCES['27_comparison']='https://www.livepanditji.com/blog/bhava-bala-house-strength-bphs-calculate/'

# 27.26–29: directional strength of a specified mathematical house longitude.
# The half-sign boundaries are exact. House cusps must come from the same frame.
WEAK_HALF=(4,4,4,4,7,7,1,1,4,4,7,7,7,7,1,1,7,4,4,10,7,7,10,10)
def bhava_weak_angle(angle):
    return WEAK_HALF[int(norm(angle)//15)]
def bhava_direction(angle,cusps):
    h=bhava_weak_angle(angle)
    value=cusps.get(h)
    return None if value is None else distance(angle,value)/3

def aspect_contribution(vals,nature,profile='full_instead_of_quarter'):
    """27.28–29, named alternatives for Mercury/Jupiter clause. Unknown nature
    cannot be assumed when a nonzero quarter contribution needs its sign."""
    if profile not in ('full_instead_of_quarter','full_plus_quarter'):raise ValueError('invalid aspect profile')
    total=F(0)
    for p,value in vals.items():
        if p not in V:raise ValueError('visible planet only')
        v=q(value)
        if not 0<=v<=60:raise ValueError('aspect must be in 0..60')
        if p in ('Mercury','Jupiter'):
            total+=v
            if profile=='full_instead_of_quarter':continue
        if not v:continue
        n=nature.get(p)
        if n not in ('support','challenge'):return None
        total+=v/4 if n=='support' else -v/4
    return total

def bhava_modifiers(occupants,rise_type,birth_phase,per_graha=False):
    """27.30–31: one rupa = 60 virupas; quarter = 15. Explicit group/per-planet
    variant and supplied rising-sign category; no inferred twilight duration."""
    if rise_type not in (None,'head','back','both') or birth_phase not in (None,'day','night','twilight'):raise ValueError('invalid phase')
    if type(occupants) is not int or not 0<=occupants<512:raise ValueError('invalid occupant mask')
    g=occupants&(BITS['Mercury']|BITS['Jupiter']);b=occupants&(BITS['Sun']|BITS['Mars']|BITS['Saturn'])
    occ=60*((g.bit_count()-b.bit_count()) if per_graha else (bool(g)-bool(b)))
    phase=None if rise_type is None or birth_phase is None else 15*int((rise_type,birth_phase) in (('head','day'),('back','night'),('both','twilight')))
    return occ,phase

def bhava_strength(angle,cusps,lord_strength,aspects_values,nature,occupants,rise_type=None,birth_phase=None,profile='full_instead_of_quarter',per_graha=False):
    d=bhava_direction(angle,cusps);a=aspect_contribution(aspects_values,nature,profile);o,t=bhava_modifiers(occupants,rise_type,birth_phase,per_graha)
    lord=None if lord_strength is None else q(lord_strength)
    if lord is not None and lord<0:raise ValueError('negative lord strength')
    # An omitted aspect is unknown, not zero: all seven contributions required.
    if set(aspects_values)!=set(V):a=None
    v={'lord':lord,'direction':d,'aspect':a,'occupation':o,'time':t}
    return {'source':'BPHS 27.26–31','weak_cusp':bhava_weak_angle(angle),'components':v,'total':None if None in v.values() else sum(v.values()),'aspect_profile':profile,'occupant_profile':'per_graha' if per_graha else 'one_rupa_per_group'}

# BPHS 27.1–6: use the existing seven divisional dignity profile, adding the
# 45-virupa natal moolatrikona rule; leave compound friendship convention explicit.
SCORE={2:20,1:15,0:10,-1:4,-2:2}
def positional_profile(p,x,prior,friendships,base):
    from exact_buffer import PackedVargas,PI,INDEX
    if p not in V:raise ValueError('visible graha required')
    word=prior.word_at(PI[p]) if isinstance(prior,PackedVargas) else None
    fields=0;total=0
    for i,d in enumerate((1,2,3,7,9,12,30)):
        s=(word>>INDEX[d])&15 if word is not None else prior[p][d]
        lord=L[s]
        v=45 if d==1 and moola(p,x[p]) else 30 if lord==p else SCORE[friendships[p][lord]['compound']]
        fields|=v<<(6*i);total+=v
    vals={'uchcha':base.get('uchcha'),'saptavargaja':total,'ojayugma':base.get('ojayugma'),'kendradi':base.get('kendradi_whole_sign_candidate'),'drekkana':base.get('drekkana_sanskrit_27_6')}
    return {'source':'BPHS 27.1–6; D1-only root-sign bonus; existing natal compound friendship and whole-sign Kendradi candidate','packed_saptavargaja':fields,'components':vals,'total':None if None in vals.values() else sum(q(v) for v in vals.values())}

def kala_profile(p,nata=None,third=None,lords=None,declination=None,war_adjustment=None,sun=None,moon=None):
    """Conditional composition of already established exact components. A missing
    war adjustment is unknown: caller must explicitly supply zero for no war."""
    if p not in V:raise ValueError('visible graha required')
    if third is not None and (len(third)!=3 or type(third[2]) is not bool):raise ValueError('third = elapsed,duration,daytime')
    if lords is not None and len(lords)!=4:raise ValueError('four lords required')
    vals={'natonnata':None if nata is None else natonnata(nata)[p], 'tribhaga':None if third is None else tribhaga(*third)[p], 'lords':None if lords is None else kala_lords(*lords)[p], 'ayana':None if declination is None else ayana(p,declination), 'paksha':None if sun is None or moon is None else paksha_literal(sun,moon)[p], 'yuddha':None if war_adjustment is None else q(war_adjustment)}
    return {'source':'BPHS 27.8–18,20; existing literal Paksha and supplied-declination profile; Yuddha adjustment included once','components':vals,'total':None if None in vals.values() else sum(vals.values())}

def cheshta_from_model(birth,x):
    """27.24–25, current mean-motion model; explicit shortest-arc midpoint
    convention. No replacement of existing correction or frame."""
    means=kali_mean(utc_days(birth));out={}
    for p in V[2:]:
        base=means['Sun'] if p in ('Mercury','Venus') else means[p]
        ucca=means[p+'_sighrocca'] if p in ('Mercury','Venus') else means['Sun']
        try:val=cheshta_angle(base,x[p],ucca)
        except ValueError:val=None
        out[p]=val
    out['Moon']=paksha_literal(x['Sun'],x['Moon'])['Moon'];out['Sun']=None
    return out

# 35.7–17: source-specific shape profile; exact occupancy rules are retained.
# Sanskrit witness 35.12 additionally requires mixed nature for Kamala, and
# permits all outside angles for Vapi; English witness's Vapi is narrower.
SANKHYA=('Gola','Yuga','Shula','Kedara','Pasha','Dama','Veena')
def resolve_sankhya(candidates):
    special=tuple(n for n,v in candidates.items() if n not in SANKHYA and v is True)
    unknown=tuple(n for n,v in candidates.items() if n not in SANKHYA and v is None)
    status='suppressed' if special else 'unresolved' if unknown else 'active'
    return {'status':status,'special_matches':special,'unknown_special':unknown,'active':{n:(False if status=='suppressed' else None if status=='unresolved' and candidates[n] else candidates[n]) for n in SANKHYA}}

def nabhasa_profiles(state,nature):
    a=state.anchors[0];s={p:state.graha_sign(i) for i,p in enumerate(V)};r=akriti_candidates(a,tuple(s.values()));r.update(four_nabhasa(a,s,nature))
    occ=state.house_order(a,VM);size=occ.bit_count();modal={v%3 for v in s.values()}
    r.update({n:modal=={i} for i,n in enumerate(('Rajju','Musala','Nala'))});r.update({n:size==i+1 for i,n in enumerate(SANKHYA)})
    narrow=dict(r);wide=dict(r)
    masks=nature_masks(nature);g=masks['support']&VM;b=masks['challenge']&VM;u=masks['unknown']&VM
    mixed=True if g and b else None if u and (g or b or u.bit_count()>1) else False
    wide['Kamala']=tri_and(r['Kamala'],mixed)
    wide['Vapi']=not bool(occ&house_mask((1,4,7,10)))
    return {'english_exact_occupancy':{'formations':narrow,'precedence':resolve_sankhya(narrow)},'sanskrit_35_12_variant':{'formations':wide,'precedence':resolve_sankhya(wide)},'source':'BPHS 35.7–17; exact occupancy, Dala exclusivity and nodes excluded are selected profile choices; overlapping special Yogas retained'}

# 37.7,11–13 and 38.1,4. Five non-luminary visible planets; separate
# cancellation and qualification instead of treating absence as a final result.
def luminary_yogas(state,nature):
    a,m,s=state.anchors
    def sides(ref):return state.occupants((ref+1)%12)&STAR,state.occupants((ref-1)%12)&STAR
    def label(l,r,labels):return labels[2] if l and r else labels[0] if l else labels[1] if r else None
    l,r=sides(m);sl,sr=sides(s)
    near_moon=state.occupants(m)&STAR
    # Verse 37.11 uses alternatives; alternative conjunction reading retained.
    angular=0
    for k in (0,3,6,9):angular|=state.occupants((a+k)%12)&(VM&~BITS['Moon'])
    left_empty=not bool(l|r|near_moon);angles_empty=not bool(angular)
    participants=sl|sr;nm=nature_masks(nature)
    def qualified(mask):
        if not mask:return 'absent'
        if mask&~(nm['support']|nm['challenge']):return 'unresolved'
        return 'mixed' if mask&nm['support'] and mask&nm['challenge'] else 'support' if mask&nm['support'] else 'challenge'
    upa=state.house_order(m,nm['support']&STAR); upa_grahas=0
    for h in (3,6,10,11):upa_grahas|=state.occupants((m+h-1)%12)&nm['support']&STAR
    return {'source':'BPHS 37.1,6–7,11–13; 38.1,4; selected five-star-planet profile','moon':{'formation':label(l,r,('Sunapha','Anapha','Durudhara')),'second_mask':l,'twelfth_mask':r,'kemadruma_literal_or':left_empty or angles_empty,'kemadruma_both_conditions_variant':left_empty and angles_empty,'relative_sun_group':(house(m,s)-1)%3,'upachaya_benefic_mask':upa_grahas,'upachaya_benefic_count':upa_grahas.bit_count(),'upachaya_house_mask':upa&house_mask((3,6,10,11))},'sun':{'formation':label(sl,sr,('Vesi','Vosi','Ubhayachari')),'second_mask':sl,'twelfth_mask':sr,'formation_nature':qualified(participants)},'precedence_note':'37.13 gives special weight to lunar yogas; not an automatic numerical ranking'}

# 34.11–17. Structural conjunction, own-sign relationship and full mutual
# aspects; distinguish the full degree-based aspect test from structural contact.
def raja_lordship(state,x):
    a=state.anchors[0];own={p:house_mask(h for h in range(1,13) if L[(a+h-1)%12]==p) for p in V}
    km=house_mask(K);tm=house_mask(TRI);evil=house_mask((3,6,11));pos={p:state.graha_sign(i) for i,p in enumerate(P)}
    rows=[]
    for p,r in combinations(V,2):
        if not (own[p]&km and own[r]&tm or own[r]&km and own[p]&tm):continue
        relations=[]
        if L[pos[p]]==r and L[pos[r]]==p:relations.append('exchange')
        if pos[p]==pos[r]:relations.append('conjunction')
        if L[pos[p]]==r or L[pos[r]]==p:relations.append('other_lord_sign')
        if aspect(p,x[p],x[r])==60 and aspect(r,x[r],x[p])==60:relations.append('mutual_full_degree_aspect')
        if relations:rows.append({'planets_mask':BITS[p]|BITS[r],'relations':relations,'other_adverse_lordship':bool((own[p]|own[r])&evil),'status':'association_not_sufficient_34_15' if (own[p]|own[r])&evil else 'formation_candidate_34_11_12'})
    single=0
    for p in V:
        # Distinct owned houses for combined lordship, not Lagna counted twice.
        if any(k!=t and own[p]&(1<<(k-1)) and own[p]&(1<<(t-1)) for k in K for t in TRI) and house(pos[p],a) in K|TRI:single|=BITS[p]
    shadow=0
    for p in ('Rahu','Ketu'):
        if house(pos[p],a) not in K|TRI:continue
        contacts=state.occupants(pos[p])|state.aspects(pos[p])
        if any(own[r]&(km|tm) and contacts&BITS[r] for r in V):shadow|=BITS[p]
    return {'source':'BPHS 34.11–17; adverse lordship mask = 3,6,11; full-degree aspect profile provisional; nodes use structural aspect contact','pairs':rows,'single_lord_mask':single,'shadow_contact_mask':shadow,'final':None}

def arudha_evidence(state,nature):
    """29.8–16 with current arudha exception profile; no change to Arudha formula."""
    a=state.anchors[0];al=arudha(a,state.graha_sign(P.index(L[a])));g=(al+10)%12;e=(al+11)%12
    gain=state.occupants(g)|state.aspects(g);expense=state.occupants(e)|state.aspects(e);nm=nature_masks(nature)
    return {'source':'BPHS 29.8–16; existing Arudha exception and structural aspect profile; no new exception convention','arudha':al,'gain_sign':g,'expense_sign':e,'gain_mask':gain,'expense_mask':expense,'gain_support':gain&nm['support'],'gain_challenge':gain&nm['challenge'],'gain_unknown':gain&nm['unknown'],'unobstructed_aspect_candidate':bool(state.aspects(g)) and not state.aspects(e),'all_visible_aspect_candidate':state.aspects(g)&VM==VM,'final':None}

# 46.24–43: seven equal-star count profiles; first-lord index is zero-based
# inclusive count minus one; retain alternative eligibility as explicit evidence.
# Period fractions use the same angular-proportional birth balance as current
# Vimshottari (not a claim of identical elapsed travel time through a star).
DASHA={
 'Shodashottari':(7,1,('Sun','Mars','Jupiter','Saturn','Ketu','Moon','Mercury','Venus'),tuple(range(11,19)), '46.24–26'),
 'Dwadashottari':(26,-1,('Sun','Jupiter','Ketu','Mercury','Rahu','Mars','Saturn','Moon'),tuple(range(7,22,2)),'46.27–28'),
 'Panchottari':(16,1,('Sun','Mercury','Saturn','Mars','Venus','Moon','Jupiter'),tuple(range(12,19)),'46.29–31'),
 'Shatabdika':(26,1,('Sun','Moon','Venus','Mercury','Jupiter','Mars','Saturn'),(5,5,10,10,20,20,30),'46.32–34'),
 'Chaturashitisama':(14,1,V,(12,)*7,'46.35–36'),
 'Dwisaptatisama':(18,1,tuple(P[:8]),(9,)*8,'46.37–39'),
 'Shattrimshatsama':(21,1,('Moon','Sun','Jupiter','Mars','Mercury','Saturn','Venus','Rahu'),tuple(range(1,9)),'46.42–43')}

def dasha_intervals(order,years,first,birth_fraction,elapsed,levels=5):
    t=q(elapsed);f=q(birth_fraction);n=len(order);total=sum(years)
    if t<0 or not 0<=f<1 or first not in range(n) or not 1<=levels<=5 or len(years)!=n or any(y<=0 for y in years):raise ValueError('invalid period parameters')
    # Reduce complete cycles without rounding; preserves absolute interval dates.
    start=-f*years[first];start+=((t-start)//total)*total;i=first;dur=F(years[i])
    while t>=start+dur:start+=dur;i=(i+1)%n;dur=F(years[i])
    rows=[]
    for level in range(levels):
        rows.append((order[i],start,start+dur))
        if level==levels-1:break
        for j in range(n):
            k=(i+j)%n;child=dur*years[k]/total
            if t<start+child:i=k;dur=child;break
            start+=child
    return rows

def alternate_dasha(name,moon,elapsed,levels=5):
    anchor,direction,order,years,verse=DASHA[name];u=norm(moon)*F(27,360);first=int((direction*(int(u)-anchor))%27)%len(order)
    return dasha_intervals(order,years,first,u%1,elapsed,levels)

def ashtottari_region(moon):
    # 28 stars from Ardra, 4+3 alternation. Abhijit splits Uttara Ashadha and Shravana.
    # Equal angular progression within each selected star interval, same model convention.
    ang=norm(moon);lo=F(830,3);hi=F(2528,9) # 276 2/3; 280 + 8/9
    if lo<=ang<hi:idx=21;frac=(ang-lo)/(hi-lo)
    else:
        u=ang*F(27,360);k=int(u);idx=k+int(k>=21)
        start=F(40*k,3);end=F(40*(k+1),3)
        if k==20:end=lo
        elif k==21:start=hi
        frac=(ang-start)/(end-start)
    return (idx-5)%28,frac
ASHT_ORDER=('Sun','Moon','Mars','Mercury','Saturn','Jupiter','Rahu','Venus');ASHT_YEARS=(6,15,8,17,10,19,12,21)
def ashtottari(moon,elapsed,levels=5):
    idx,f=ashtottari_region(moon)
    for i,count in enumerate((4,3)*4):
        if idx<count:return dasha_intervals(ASHT_ORDER,ASHT_YEARS,i,(idx+f)/count,elapsed,levels)
        idx-=count
    raise AssertionError('invalid star region')

def alternate_profiles(state,x,lagna,elapsed,birth_phase=None):
    if birth_phase not in (None,'day','night','twilight'):raise ValueError('invalid birth phase')
    a=state.anchors[0];p=lambda h:state.graha_sign(P.index(L[(a+h-1)%12]));nava=varga(lagna,9);hora=varga(lagna,2);pak=(norm(x['Moon'])-norm(x['Sun']))%360
    bright=True if 0<pak<180 else False if 180<pak<360 else None
    panch_main=a==3 and varga(lagna,12)==3
    panch_variant=a==3 and L[nava]=='Sun'
    dwa=p(1)==(a+6)%12 or p(7)==a
    a17=state.graha_sign(7)!=a and house(state.graha_sign(7),p(1)) in K|TRI
    a23=None if birth_phase not in ('day','night') or bright is None else (birth_phase=='day')!=bright
    elig={'Shodashottari':None if bright is None else (hora==4)==bright,'Dwadashottari':L[nava]=='Venus','Panchottari':panch_main,'Shatabdika':nava==a,'Chaturashitisama':p(10)==(a+9)%12,'Dwisaptatisama':dwa,'Shattrimshatsama':None if birth_phase not in ('day','night') else (hora==4)==(birth_phase=='day')}
    out={name:{'eligible':eligible,'source':DASHA[name][-1],'intervals':alternate_dasha(name,x['Moon'],elapsed) if eligible is True else None} for name,eligible in elig.items()}
    out['Panchottari']['cancer_solar_navamsa_variant']=panch_variant
    out['Dwisaptatisama']['alternate_english_eligibility']=p(1) in (a,(a+6)%12)
    out['Ashtottari']={'eligible_46_17':a17,'day_night_46_23_variant':a23,'intervals':ashtottari(x['Moon'],elapsed) if a17 else None,'source':'46.17–22; 28-star angular profile; 46.23 applicability preserved separately'}
    # Chakra Dasha is an alternative 120-year schedule, not Sudarshana annual progression.
    first={'day':p(1),'night':a,'twilight':(a+1)%12}.get(birth_phase)
    t=q(elapsed);k=int(t//10)
    out['ChakraDasha']={'source':'46.50–51','sign':None if first is None else (first+k)%12,'interval':None if first is None else (10*k,10*(k+1))}
    out['Shashtihayani']={'eligible':state.graha_sign(0)==a,'intervals':None,'reason':'group order/Abhijit allocation differs across witnesses; not merged'}
    return {'source':'BPHS 46; selected angular balance, same mathematical year as Vimshottari; no automatic replacement of current Dasha; remaining alternatives not reconstructed','profiles':out}

# Chapter 74 reconciliation: route the existing evidence into life-area buckets,
# without pretending that structural counts establish a future outcome.
LIFE_MASKS={'career':house_mask((2,6,10,11)),'relationships':house_mask((5,7)),'family':house_mask((2,4,5)),'learning':house_mask((4,5,9)),'resources':house_mask((2,11,12))}
def life_area_evidence(state,active,house_themes):
    rows=[]
    for name,mask in LIFE_MASKS.items():
        h=house(active,state.anchors[0]);related=[{'owned_house':r['owned_house'],'occupied_house':r['occupied_house'],'verse':r['verse'],'lord':r['lord'],'theme':r['theme']} for r in house_themes if mask&(1<<(r['owned_house']-1))]
        rows.append({'area':name,'house_mask':mask,'selected_lagna_house':h,'annual_house_in_area':bool(mask&(1<<(h-1))),'lord_themes':related,'final':None})
    return {'profile':'application topic grouping of existing 24.1–144 themes; not classical outcome weights','areas':rows}

def integrated_pending(out,state,birth,elapsed,inputs=None,*,strength_only=False):
    inputs={} if inputs is None else inputs
    if not isinstance(inputs,dict):raise ValueError('classical inputs must be object')
    x=out['birth_longitudes'];n=out['classical8']['nature'];lagna=out['frame_audit']['lagna'];birth_phase=inputs.get('birth_phase')
    if birth_phase not in (None,'day','night','twilight'):raise ValueError('invalid birth phase')
    pos={p:positional_profile(p,x,out['vargas'],out['friendship'],out['classical8']['strength'][p]) for p in V}
    ch=cheshta_from_model(birth,x);cusps={int(k):v for k,v in inputs.get('cusps',{}).items()};decl=inputs.get('declinations',{});war=inputs.get('war_adjustments',{});rise=inputs.get('rising_types',{})
    if any(k not in range(1,13) for k in cusps):raise ValueError('invalid cusp number')
    for k in cusps:
        if cusps[k] is not None:q(cusps[k])
    kals={p:kala_profile(p,inputs.get('nata'),inputs.get('tribhaga'),inputs.get('calendar_lords'),decl.get(p),war.get(p),x['Sun'],x['Moon']) for p in V}
    ch['Sun']=None if decl.get('Sun') is None else ayana('Sun',decl['Sun'])
    drik=out['r6_strength_evidence']['drik_candidate'];sb={}
    for p in V:
        comps={'sthana':pos[p]['total'],'dig':dig_bala(p,x[p],cusps),'kala':kals[p]['total'],'cheshta':ch[p],'naisargika':naisargika()[p],'drik':drik[p]};val=total_strength(p,comps)
        sb[p]={'components':comps,'missing':[k for k,v in comps.items() if v is None],'total':val,'threshold':REQUIRED[p],'meets_threshold':None if val is None else val>=REQUIRED[p], 'component_minima':component_minima(p,comps,kals[p])}
    bh=[]
    for h in range(1,13):
        angle=cusps.get(h);s=(state.anchors[0]+h-1)%12;lord=L[s] if angle is None else L[sign(angle)]
        if angle is None:bh.append({'house':h,'lord':lord,'total':None,'missing':'supplied angular house longitude'});continue
        # With angular cusps, sign occupancy is not proof of cusp-defined bhava occupation.
        # Use supplied bhava occupant masks, never assume a whole-sign count.
        bm=inputs.get('bhava_occupants',{}).get(str(h));asp={p:aspect(p,x[p],angle) for p in V}
        v=bhava_strength(angle,cusps,sb[lord]['total'],asp,n,0 if bm is None else bm,rise.get(str(h)),birth_phase,inputs.get('bhava_aspect_profile','full_instead_of_quarter'))
        if bm is None:v['components']['occupation']=None;v['total']=None
        bh.append({'house':h,'lord':lord,**v})
    if strength_only:return {'shadbala_candidate':sb,'bhava_bala_candidate':bh}
    av=out['ashtakavarga'];transit=out['transit_longitudes'];vd=vedha(state.anchors[1],{p:sign(transit[p]) for p in V})['results']
    gochara={p:{**vd[p],'own_bhinna_points':av['bhinna'][p][sign(transit[p])],'sarva_indication':sarva_class(av['sarva'][sign(transit[p])])} for p in V}
    return {'sources':SOURCES,'positional_strength':pos,'kala_strength':kals,'cheshta_current_model':ch,'shadbala_candidate':sb,'bhava_bala_candidate':bh,'nabhasa':nabhasa_profiles(state,n),'luminary_yogas':luminary_yogas(state,n),'raja_lordship':qualified_raja(state,x,sb),'arudha':arudha_evidence(state,n),'alternate_dashas':alternate_profiles(state,x,lagna,elapsed,birth_phase),'gochara_evidence':gochara,'life_areas':life_area_evidence(state,out['active_sign'],out['r5_house_lord_themes']),'status':'named source-profile mathematical evidence only; unknown prerequisites stay unknown; original model and default outputs preserved'}

# Surya Siddhanta III.43–48: exact piecewise interpolation in the textual
# rising-time units. Local ascensional-difference portions are explicit inputs.
def classical_rising_times(cara_parts):
    if len(cara_parts)!=3:raise ValueError('three signed ascensional-difference portions required')
    base=(1670,1795,1935);d=tuple(q(v) for v in cara_parts)
    first=tuple(b-c for b,c in zip(base,d))+tuple(b+c for b,c in zip(base[::-1],d[::-1]))
    weights=first+first[::-1]
    if min(weights)<=0:raise ValueError('nonpositive rising duration outside this profile')
    assert sum(weights)==21600
    return weights

def rising_coordinate(angle,weights):
    s,r=divmod(norm(angle),30);s=int(s)
    return sum(weights[:s])+r*weights[s]/30

def classical_lagna(sun,elapsed_pranas,cara_parts):
    w=classical_rising_times(cara_parts);t=(rising_coordinate(sun,w)+q(elapsed_pranas))%21600
    for s,v in enumerate(w):
        if t<v:return F(30*s)+30*t/v
        t-=v
    raise AssertionError('invalid circular rising coordinate')

def classical_lagna_evidence(sun,inputs):
    d=inputs.get('cara_parts_pranas');t=inputs.get('sunrise_elapsed_pranas')
    return {'source':'Surya Siddhanta III.43–48; https://www.swaveda.com/texts/surya-siddhanta/3/','profile':'exact interpolation with supplied local mathematical time and signed ascensional-difference portions; no external observations; natal default unchanged','rising_times':None if d is None else classical_rising_times(d),'longitude':None if d is None or t is None else classical_lagna(sun,t,d)}


# BPHS 27.34–36: separate component minima, not substitute total thresholds.
# The time minimum is compared with our selected Kala total; retain the
# individual Ayana component as a separate diagnostic, never add it twice.
def component_minima(p,components,kala):
    limits=(165,35,50,112,30) if p in ('Jupiter','Mercury','Sun') else (133,50,30,100,40) if p in ('Venus','Moon') else (96,30,40,67,20)
    keys=('sthana','dig','cheshta','kala','ayana');vals={**components,'ayana':kala['components']['ayana']}
    return {k:{'required':v,'met':None if vals.get(k) is None else vals[k]>=v} for k,v in zip(keys,limits)}

def strongest_yoga_participant(mask,strengths):
    """27.37–38; compare supplied totals only within formed Yoga participants.
    Unknown strength prevents selection; equal maxima remain unresolved."""
    if type(mask) is not int or mask&~VM or mask<=0:raise ValueError('invalid visible participant mask')
    members=[p for p in V if mask&BITS[p]]
    if any(strengths.get(p) is None for p in members):return {'status':'unresolved_strength','strongest_mask':None}
    maximum=max(q(strengths[p]) for p in members)
    winners=sum(BITS[p] for p in members if q(strengths[p])==maximum)
    return {'status':'unique' if winners.bit_count()==1 else 'unresolved_tie','strongest_mask':winners}

def qualified_raja(state,x,sb):
    r=raja_lordship(state,x);strengths={p:sb[p]['total'] for p in V}
    for row in r['pairs']:
        row['relative_strength']=strongest_yoga_participant(row['planets_mask'],strengths)
    r['strength_source']='BPHS 27.37–38; conditional participant comparison, not a final result'
    return r
