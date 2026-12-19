"""SC-I01 BPHS structural rules, supplied mathematical inputs only.
Named witness profiles; preserve older responses and unresolved readings.
"""
from fractions import Fraction as F
from core import P,L,EX,sign,norm
from chakra_bitmap import BITS,ChakraBitmap
from sc_observe import exact_decimal as q
from bphs_pending_002 import varnada, special_lagnas, fixed_parents
from bphs_pending_006 import karaka_selection,argala
SOURCES={str(n):f'https://nithinpalal.com/granthalaya/horashastra/{n}' for n in (5,29,31,32)}
SOURCES['32_alternate']='https://enjoylearningsanskrit.com/scriptures/parashara/chapter-32/'
SOURCES['31_quarters']='https://www.iswaryajyotisha.com/pages/library.php?book=Brihat+parspara+hora+sastra#page=52'
HOUSE_KARAKAS=('Sun','Jupiter','Mars','Moon','Jupiter','Mars','Venus','Saturn','Jupiter','Mercury','Jupiter','Saturn')
RELATIVE=(('father','Sun',9),('mother','Moon',4),('brother','Mars',3),('maternal_uncle','Mercury',6),('children','Jupiter',5),('spouse','Venus',7))

def index(s):
    if type(s) is not int or not 0<=s<12:raise ValueError('sign index must be 0..11')
    return s

def karaka_links(state,x,strengths=None,policy='tie_exact'):
    """32.18–23,31–34: fixed, relative and house significators kept distinct."""
    a=state.anchors[0]; parents=fixed_parents(strengths or {})
    fixed={'father':parents['father'],'mother':parents['mother'],'sister':'Mars','brother_in_law':'Mars','younger_brother':'Mars','maternal_kin':'Mercury','maternal_uncle':'Mercury','paternal_grandfather':'Jupiter','children':'Saturn'}
    # 32.20 has pati/pita variant. Do not use either to replace the parent strength rule.
    variant={'pati_witness':{'husband':'Venus'},'pita_witness':{'father':'Venus'}}
    relative=[{'topic':topic,'graha':p,'relative_house':h,'sign':(state.graha_sign(P.index(p))+h-1)%12} for topic,p,h in RELATIVE]
    houses=[{'house':h,'sign':(a+h-1)%12,'karaka':p,'karaka_mask':BITS[p]} for h,p in enumerate(HOUSE_KARAKAS,1)]
    ranking=karaka_selection(x,policy,strengths)['ranking']; fallback={}
    for role in ranking['missing_roles']:
        topic={'Pitri':'father','Matri':'mother','Putra':'children','Bhratri':'brother','Jnati':'maternal_kin'}.get(role)
        # Brother and maternal kin are not universally equivalent to all Chara roles.
        fallback[role]=fixed.get(topic) if role in ('Pitri','Matri','Putra') else None
    return {'chara':ranking,'fixed':fixed,'fixed_variants_32_20':variant,'relative':relative,'house_karakas':houses,'fifth_house_additional_mask':state.occupants((a+4)%12),'vacant_role_fallback':fallback,'unassigned_fixed_roles_32_21':['pupil','wife','parents_in_law','maternal_grandfather'],'source':'BPHS 32.17–23,31–34; distinct role namespaces; no forced mapping of ambiguous roles'}

def quarter(x):return int((norm(x)%30)//F(15,2))

def quarter_argala(state,x,reference,reverse=False,weakness=None):
    """31.10 quarter-pair reading: 1↔4, 2↔3. Multi-planet pairing explicitly per quarter.
    Weakness flags are supplied per obstructing house, not inferred.
    """
    index(reference)
    if type(reverse) is not bool:raise ValueError('reverse must be bool')
    weakness=weakness or {};out=[]
    qm=[sum(BITS[p] for p in P if quarter(x[p])==j) for j in range(4)]
    for r in argala(state,reference,reverse,weakness):
        s,b=r['support_mask'],r['blocker_mask']; groups=[]
        for j in range(4):
            sm,bm=s&qm[j],b&qm[3-j]; n,m=sm.bit_count(),bm.bit_count(); w=weakness.get(str(r['house']))
            status='absent' if not n else 'unobstructed' if m<n or w is True else 'obstructed' if w is False else 'unresolved_strength'
            groups.append({'quarter':j+1,'opposite_quarter':4-j,'support_mask':sm,'blocker_mask':bm,'status':status})
        out.append({**r,'quarter_groups':groups,'quarter_exception':'applied in named per-quarter count profile'})
    return out

def stronger_choice(values,strengths):
    """29.7/5.14: only explicitly comparable supplied strengths; ties unresolved."""
    if not values or len(set(values))!=len(values):raise ValueError('unique choices required')
    if any(strengths.get(k) is None for k in values):return None
    scores={k:q(strengths[k]) for k in values}
    if min(scores.values())<0:raise ValueError('nonnegative strength required')
    top=max(scores.values());w=[k for k,v in scores.items() if v==top];return w[0] if len(w)==1 else None

def planet_pada(state,p,sign_strengths=None):
    """29.6–7 literal planet-to-owned-sign doubled distance; no house exception imported."""
    if p not in P[:7]:raise ValueError('visible graha required')
    s=state.graha_sign(P.index(p));owned=tuple(i for i,lord in enumerate(L) if lord==p)
    chosen=owned[0] if len(owned)==1 else stronger_choice(owned,sign_strengths or {})
    return {'planet':p,'owned_signs':owned,'selected_sign':chosen,'pada':None if chosen is None else (2*chosen-s)%12,'source':'BPHS 29.6–7'}

def special_views(state,sun_at_reference,elapsed_ghatis):
    """5.9: unchanged natal occupancy viewed from each supplied-input special lagna."""
    return {k:{'longitude':v,'anchor':sign(v),'houses':[{'house':h,'sign':(sign(v)+h-1)%12,'occupants':state.occupants((sign(v)+h-1)%12)} for h in range(1,13)]} for k,v in special_lagnas(sun_at_reference,elapsed_ghatis).items()}

def varnada_structure(a,h,strengths=None,zero_policy='unresolved',count_policy='inclusive'):
    """5.11–15,21–24: structural periods, no lifespan assessment.
    Zero and inclusive/exclusive duration interpretation are named policies.
    """
    index(a);index(h)
    if zero_policy != 'unresolved' or count_policy not in ('inclusive','exclusive'):raise ValueError('unknown period convention')
    d=1 if a%2==0 else -1; initial='Lagna' if a==h else stronger_choice(('Lagna','Hora'),strengths or {})
    start=a if initial=='Lagna' else h if initial=='Hora' else None
    rows=[]
    for i in range(12):
        # Advance both reference houses in the chosen natal direction.
        aa,hh=(a+d*i)%12,(h+d*i)%12;v=varnada(aa,hh);s=v['sign']
        # Zero even-result reverse count: modulo 12 gives Aries, not a unique textual answer.
        years=None if s is None else (d*(s-aa))%12+(count_policy=='inclusive')
        rows.append({'reference_house':i+1,'lagna_sign':aa,'hora_sign':hh,'varnada':s,'count':v['combined'],'duration_years':years,'subperiod_years':None if years is None else F(years,12)})
    return {'initial_reference':initial,'initial_sign':start,'direction':d,'sequence':None if start is None else [(start+d*i)%12 for i in range(12)],'house_durations':rows,'zero_policy':zero_policy,'count_policy':count_policy,'source':'BPHS 5.11–15,21–24; structural candidate, ambiguous counting policy not promoted'}

def evidence(out,state,inp):
    x=out['birth_longitudes'];strengths=inp.get('strengths',{});v=inp.get('varnada');sv=inp.get('special_lagnas');ss={int(k):v for k,v in inp.get('sign_strengths',{}).items()}
    return {'sources':SOURCES,'karakas':karaka_links(state,x,strengths,inp.get('karaka_policy','tie_exact')),'argala_quarters':{p:quarter_argala(state,x,state.graha_sign(i),p in ('Rahu','Ketu'),inp.get('weakness',{}).get(p)) for i,p in enumerate(P)},'planet_padas':[planet_pada(state,p,ss) for p in P[:7]],'special_lagna_views':None if sv is None else special_views(state,**sv),'varnada_structure':None if v is None else varnada_structure(state.anchors[0],**v)}
