"""BPHS 74 evidence evaluator. No invented outcome scores or hidden precedence."""
from kernels6 import *
from shared_evidence import shared,POOL
from chakra_bitmap import ChakraBitmap,BITS,names,nature_masks,count_primary

SOURCE='BPHS 74, Sanskrit witness https://enjoylearningsanskrit.com/scriptures/parashara/chapter-74/ ; comparison https://vedicpupil.in/library/books/brihat-parashara-hora-shastra/chapter-74'

EX_SIGN={p:sign(v) for p,v in EX.items()}
BASE_NATURE={'Mars':'challenge','Saturn':'challenge','Jupiter':'support','Venus':'support','Rahu':'challenge','Ketu':'challenge','Moon':'unknown','Mercury':'unknown'}

def planet_nature(p,reference,x,overrides=None):
    # Context-dependent Moon and Mercury deliberately require an explicit classification.
    n=('support' if sign(x['Sun'])==reference else 'challenge') if p=='Sun' else BASE_NATURE[p]
    if p in ('Moon','Mercury') and overrides: n=overrides.get(p,n)
    if n not in ('support','challenge','unknown','exempt'):raise ValueError('invalid nature')
    if n=='challenge' and p in EX and dignity(p,x[p])=='exalted':return 'exempt'
    return n

def nature_profile(reference,state,overrides=None):
    pos=state.graha_signs;out={}
    for i,p in enumerate(P):
        n=('support' if pos[0]==reference else 'challenge') if p=='Sun' else BASE_NATURE[p]
        if p in ('Moon','Mercury') and overrides:n=overrides.get(p,n)
        if n not in ('support','challenge','unknown','exempt'):raise ValueError('invalid nature')
        if n=='challenge' and p in EX_SIGN and pos[i]==EX_SIGN[p]:n='exempt'
        out[p]=n
    return out

def _house_evidence_original(reference,s,x,overrides=None,state=None,natures_all=None,varga_cache=None):
    state=state if state is not None else ChakraBitmap.build(reference,x)
    om,am=state.occupants(s),state.aspects(s);occ=names(om);asp=names(am);lord=L[s]
    primary=occ or asp or [lord]; method='occupation' if occ else 'aspect' if asp else 'lord_fallback'
    allp=list(dict.fromkeys(occ+asp)); allp=allp or [lord]
    natures={p:(natures_all[p] if natures_all is not None else planet_nature(p,reference,x,overrides)) for p in allp}
    counts=count_primary(om or am or BITS[lord],nature_masks(natures))
    # Count indication only; strength and varga conditions may override it.
    delta=counts['support']-counts['challenge']; unknown=counts['unknown']
    indication='unresolved' if unknown and abs(delta)<=unknown else 'support' if delta>0 else 'challenge' if delta<0 else 'mixed_or_neutral'
    return dict(sign=s,house=house(s,reference),lord=lord,occupants=occ,aspectors=asp,primary=primary,method=method,planet_natures=natures,primary_counts=counts,count_indication=indication,lord_contact=lord in occ+asp,lord_sign=state.graha_sign(P.index(lord)),varga_evidence={p:(dict(varga_cache[p]) if varga_cache is not None else {str(d):varga(x[p],d) for d in (1,2,3,9,12,30)}) for p in allp},strength_status='not_final',sources=['74.8','74.9','74.10','74.11','74.12','74.13','74.14','74.15','74.16','74.17'])

def house_evidence(reference,s,x,overrides=None,state=None,natures_all=None,varga_cache=None):
    pool=POOL.get()
    if pool is None or varga_cache is None or natures_all is None:
        return _house_evidence_original(reference,s,x,overrides,state,natures_all,varga_cache)
    state=state if state is not None else ChakraBitmap.build(reference,x)
    # Scope is one chart, one serialization. Store only the invariant structural fields once.
    key=('struct',s)
    structural=pool.get(key)
    if structural is None:
        om,am=state.occupants(s),state.aspects(s);occ=names(om);asp=names(am);lord=L[s]
        primary=occ or asp or [lord];method='occupation' if occ else 'aspect' if asp else 'lord_fallback'
        allp=list(dict.fromkeys(occ+asp)) or [lord]
        structural=(om,am,occ,asp,lord,primary,method,allp,{p:varga_cache[p] for p in allp},state.graha_sign(P.index(lord)))
        pool[key]=structural
    om,am,occ,asp,lord,primary,method,allp,ve,ls=structural
    natures={p:natures_all[p] for p in allp}
    key=('house',reference,s,tuple(natures.values()))
    row=pool.get(key)
    if row is not None:return row
    counts=count_primary(om or am or BITS[lord],nature_masks(natures))
    delta=counts['support']-counts['challenge'];unknown=counts['unknown']
    indication='unresolved' if unknown and abs(delta)<=unknown else 'support' if delta>0 else 'challenge' if delta<0 else 'mixed_or_neutral'
    row=dict(sign=s,house=house(s,reference),lord=lord,occupants=occ,aspectors=asp,primary=primary,method=method,planet_natures=natures,primary_counts=counts,count_indication=indication,lord_contact=lord in occ or lord in asp,lord_sign=ls,varga_evidence=ve,strength_status='not_final',sources=HOUSE_SOURCES)
    pool[key]=row
    return row

HOUSE_SOURCES=('74.8','74.9','74.10','74.11','74.12','74.13','74.14','74.15','74.16','74.17')

def temporary_evidence(reference,x,overrides=None,state=None):
    state=state if state is not None else ChakraBitmap.build(reference,x)
    natures=nature_profile(reference,state,overrides)
    from packed_evidence import PACKED,PackedTemporary
    if PACKED.get():return PackedTemporary(reference,state,natures)
    challenge=nature_masks(natures)["challenge"]
    out=[]
    for p in P:
        h=house(state.graha_sign(P.index(p)),reference); n=natures[p]
        if n=='support' and h in (1,4,5,7,8,9,10):out.append(dict(verse=24,planet=p,house=h,kind='support'))
        if p=='Rahu':out.append(dict(verse=24,planet=p,house=h,kind='challenge'))
        if n=='challenge' and h in (3,6,11):out.append(dict(verse=25,planet=p,house=h,kind='support'))
        if n=='support' and h in (6,12):out.append(dict(verse=25,planet=p,house=h,kind='text_variant_unresolved'))
    for h in range(1,13):
        mask=state.occupants((reference+h-1)%12)&challenge
        if mask.bit_count()>1:out.append(dict(verse=25,house=h,planets=names(mask),kind='multiple_challenging_planets',threshold_status='candidate; many not quantified'))
    return out

def classical(a,x,year,overrides=None,state=None,av=None,prior=None):
    if not 0<=a<12 or year<1 or set(x)!=set(P):raise ValueError('invalid chart')
    state=state if state is not None else ChakraBitmap.build(a,x)
    refs=state.anchors; enabled=len(set(refs))==3; h=(year-1)%12
    result=[]
    from packed_evidence import PACKED,PackedRing,base_house_words,encode_vargas,nature_word
    packed=PACKED.get()
    varga_cache=encode_vargas(prior,x) if packed else {p:{str(d):prior[p][d] if prior is not None else varga(x[p],d) for d in (1,2,3,9,12,30)} for p in P}
    bases=base_house_words(state) if packed else None
    for name,r in zip(('Lagna','Chandra','Surya'),refs):
        s=(r+h)%12
        natures_all=nature_profile(r,state,overrides)
        if packed:
            nw=nature_word(natures_all); rows=PackedRing(bases,r,nw,varga_cache)
        else:rows=[house_evidence(r,(r+i)%12,x,overrides,state,natures_all,varga_cache) for i in range(12)]
        result.append(dict(reference=name,eligible=enabled or name=='Lagna',houses=rows,annual_sign=s,annual_lord=L[s],annual_evidence=temporary_evidence(s,x,overrides,state)))
    return dict(source=SOURCE,applicable=enabled,mode='three_reference' if enabled else 'lagna_only',year=year,annual_house=h+1,rings=result,ashtakavarga=ashtakavarga(a,x) if av is None else av if packed or POOL.get() is not None else { "bhinna": {p:list(v) for p,v in av["bhinna"].items()}, "prastara": {p:[list(row) for row in v] for p,v in av["prastara"].items()}, "sarva":list(av["sarva"]) },reconciliation={'status':'unresolved','verses':[27,28],'reason':'comparable strength and Ashtakavarga outcome not established; no fabricated ranking'},calendar_status='annual index only; shorter periods provisional',interpretation_status='traditional evidence, not a prediction')

def compute7(d,state_sink=None):
    from app6 import compute
    state_sink={} if state_sink is None else state_sink
    out=compute(d,state_sink); a=state_sink['natal'].anchors[0]
    b=datetime.fromisoformat(d['birth']); t=datetime.fromisoformat(d['selected']); age=t.year-b.year; age-=t<anniversary(b,age+1)
    out['classical_sudarshana']=classical(a,out['birth_longitudes'],age+1,state=state_sink['natal'],av=out["ashtakavarga"],prior=out["vargas"])
    return out
