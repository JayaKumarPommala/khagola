"""BPHS precision cycle: conditional exact strength from explicitly supplied inputs.
No motion model, ephemeris or astronomical observations are used by these kernels.
"""
from fractions import Fraction as F
from core import P,L,sign,norm,uccha,dasha_reference
from ay_research3 import distance,REQUIRED
from chakra_bitmap import BITS
from classical_pending import bhava_strength
from sc_observe import exact_decimal as q
V=tuple(P[:7]); SOURCES={'strength':'https://nithinpalal.com/granthalaya/horashastra/27','moon':'https://nithinpalal.com/granthalaya/horashastra/37','ashtaka':'https://nithinpalal.com/granthalaya/horashastra/66'}
NATURAL=dict(zip(('Saturn','Mars','Mercury','Jupiter','Venus','Moon','Sun'),(F(60*i,7) for i in range(1,8))))
WEAK=dict(zip(V,(4,10,4,7,7,10,1)))

def bounded(v,lo=0,hi=60):
    if v is None:return None
    v=q(v)
    if not lo<=v<=hi:raise ValueError('strength input out of range')
    return v

def strength(x,inp):
    """27.1–25, all six components; explicit supplied prerequisites, no inferred zeros.
    Ayana is supplied as a strength, not derived using another text's formula.
    """
    cusps={int(k):v for k,v in inp.get('cusps',{}).items()}; nata=bounded(inp.get('nata'),0,30)
    third=inp.get('third'); lords=inp.get('calendar_lords'); natures=inp.get('nature',{})
    if third is not None and third not in ('day1','day2','day3','night1','night2','night3'):raise ValueError('invalid third')
    if lords is not None and (len(lords)!=4 or any(p not in V for p in lords)):raise ValueError('four visible calendar lords required')
    if any(v not in ('support','challenge',None) for v in natures.values()):raise ValueError('invalid nature')
    pak=distance(x['Sun'],x['Moon'])/3
    result={}
    for p in V:
        pos=inp.get('positional_components',{}).get(p,{})
        sth={'uchcha':uccha(p,x[p]),'saptavargaja':bounded(pos.get('saptavargaja'),0,315),'ojayugma':bounded(pos.get('ojayugma'),0,30),'kendradi':bounded(pos.get('kendradi')),'drekkana':bounded(pos.get('drekkana'),0,15)}
        ay=bounded(inp.get('ayana',{}).get(p),0,120 if p=='Sun' else 60)
        pb=pak if p in ('Moon','Mercury','Venus','Jupiter') else 60-pak
        ka={'nata':F(60) if p=='Mercury' else None if nata is None else 2*nata if p in ('Moon','Mars','Saturn') else 60-2*nata,'paksha':pb,'tribhaga':F(60) if p=='Jupiter' else None if third is None else F(60 if p==dict(zip(('day1','day2','day3','night1','night2','night3'),('Mercury','Sun','Saturn','Moon','Venus','Mars')))[third] else 0),'calendar':None if lords is None else sum(F(v) for l,v in zip(lords,(15,30,45,60)) if l==p),'ayana':ay,'yuddha':None if inp.get('war',{}).get(p) is None else q(inp['war'][p])}
        ch=ay if p=='Sun' else pb if p=='Moon' else bounded(inp.get('cheshta',{}).get(p))
        a=inp.get('aspects',{}).get(p,{})
        dr=None
        if set(a)==set(V)-{p}:
            dr=F(0)
            for source,val in a.items():
                v=bounded(val)
                if v is None or (source not in ('Mercury','Jupiter') and v and natures.get(source) not in ('support','challenge')):dr=None;break
                dr+=v if source in ('Mercury','Jupiter') else v/4 if natures.get(source)=='support' else -v/4
        def total(d):return None if None in d.values() else sum(d.values())
        comp={'sthana':total(sth),'dig':None if cusps.get(WEAK[p]) is None else distance(x[p],cusps[WEAK[p]])/3,'kala':total(ka),'cheshta':ch,'naisargika':NATURAL[p],'drik':dr}
        t=total(comp);result[p]={'components':comp,'positional':sth,'time':ka,'total':t,'missing':[k for k,v in comp.items() if v is None],'minimum':REQUIRED[p],'meets_minimum':None if t is None else t>=REQUIRED[p]}
    return result

def houses(state,inp,sb):
    cusps={int(k):v for k,v in inp.get('cusps',{}).items()}; out=[]
    for h in range(1,13):
        a=cusps.get(h);lord=L[(state.anchors[0]+h-1)%12] if a is None else L[sign(a)]; occ=inp.get('house_occupants',{}).get(str(h))
        if a is None:out.append({'house':h,'lord':lord,'total':None,'missing':['cusp']});continue
        r=bhava_strength(a,cusps,sb[lord]['total'],inp.get('house_aspects',{}).get(str(h),{}),inp.get('nature',{}),0 if occ is None else occ,inp.get('rising_types',{}).get(str(h)),inp.get('birth_phase'))
        if occ is None:r['components']['occupation']=None;r['total']=None
        out.append({'house':h,'lord':lord,**r,'missing':[k for k,v in r['components'].items() if v is None]})
    return out

def lunar_qualification(state,inp):
    """BPHS 37.2–6; explicitly supplied D9 dignity and qualified aspect predicates."""
    m=state.anchors[1]; phase=inp.get('birth_phase'); dignity=inp.get('moon_d9_dignity'); asp=inp.get('moon_aspect_flags',{})
    if phase not in (None,'day','night','twilight'):raise ValueError('invalid phase')
    if dignity not in (None,'own','great_friend','other'):raise ValueError('invalid D9 dignity')
    if any(v is not None and type(v) is not bool for v in asp.values()):raise ValueError('aspect flags must be boolean or null')
    good=None if dignity is None else dignity in ('own','great_friend')
    def both(a,b):return False if a is False or b is False else None if a is None or b is None else True
    day=both(None if phase is None else phase=='day',both(good,asp.get('Jupiter')))
    night=both(None if phase is None else phase=='night',both(good,asp.get('Venus')))
    masks={};nature=inp.get('nature',{})
    for name,hs in (('adhi',(6,7,8)),('upachaya',(3,6,10,11))):
        occ=0
        for h in hs:occ|=state.occupants((m+h-1)%12)
        masks[name]={'support_mask':sum(BITS[p] for p in V[2:] if occ&BITS[p] and nature.get(p)=='support'),'unknown_mask':sum(BITS[p] for p in V[2:] if occ&BITS[p] and nature.get(p) is None)}
    return {'day_d9_qualification':day,'night_d9_qualification':night,'masks':masks,'source':'BPHS 37.2–6; formation evidence only, no inferred outcomes'}

def dasha_days(moon,elapsed_days,year_days,levels=5):
    y=q(year_days);t=q(elapsed_days)
    if y<=0 or t<0 or type(levels) is not int or not 1<=levels<=5:raise ValueError('invalid period convention')
    return [(p,a*y,b*y) for p,a,b in dasha_reference(moon,t/y,levels)]

def evidence(out,state,inp=None):
    inp=inp or {}; sb=strength(out['birth_longitudes'],inp)
    return {'sources':SOURCES,'shadbala':sb,'bhava_bala':houses(state,inp,sb),'lunar_qualification':lunar_qualification(state,inp),'ashtaka_witness_audit':ashtaka_audit(),'dasha_elapsed_days':None if 'dasha_time' not in inp else dasha_days(out['birth_longitudes']['Moon'],**inp['dasha_time']),'profile':'BPHS supplied-prerequisite precision profile; no independent longitude derivation'}

# Literal favorable house-index transcription of online English witness 66.43–60.
# Contributor digits 0..7 follow P[:7], Lagna. Do not repair discrepancies or use
# this witness in the production calculation until Sanskrit collation resolves them.
AV_WITNESS=(
 ('026','026','137','0267','34','13457','0256','026','02346','012367','0123467','357'),
 ('134','24','0123567','345','2356','01267','01345','034','15','0123457','01234567',''),
 ('267','2','0137','26','03','013457','26','256','6','02467','01234567','45'),
 ('23567','12567','35','12567','356','01347','26','124567','02356','12367','01234567','034'),
 ('0237','0123457','046','0237','13567','3567','01247','024','01357','023457','0123457','6'),
 ('157','157','123567','12567','134567','23','','014567','1234567','456','01234567','012'),
 ('07','0','1267','07','246','1234567','0','03','3','0237','01234567','2345'),
)
def ashtaka_audit():
    from extended import RAW
    codes='123456789ABC'; rows=[]
    for target,hs in enumerate(AV_WITNESS):
        for c in range(8):
            literal=sum(1<<h for h,contributors in enumerate(hs) if str(c) in contributors)
            legacy=sum(1<<codes.index(k) for k in RAW[c][target])
            rows.append({'target':V[target],'contributor':(*V,'Lagna')[c],'witness_mask':literal,'existing_mask':legacy,'difference_mask':literal^legacy})
    return {'source':'https://divyachadhava.com/en/sanatan-sahitya/bphs-chapter-66-ashtakavarg','verses':'66.43–60 English witness, transcription candidate','rows':rows,'matching_masks':sum(not r['difference_mask'] for r in rows),'existing_total':sum(r['existing_mask'].bit_count() for r in rows),'witness_total':sum(r['witness_mask'].bit_count() for r in rows),'status':'diagnostic only; source translation and Sanskrit collation unresolved'}
