"""SC-I01 source-specific partial gates; no live observations."""
from itertools import product
from classical8 import nature8, P, sign, L, lordship8
from master_kernels import akriti_candidates

K={0,3,6,9}; A={0,6}; B={3,9}

def four_nabhasa(asc, positions, nature):
    """BPHS Nabhasa 8–11 candidate. Dala = three exclusively qualifying angles;
    Vajra/Yava = both complementary conditions (not English disjunction).
    Unknown nature propagates; nodes excluded. Return consensus across assignments."""
    planets=P[:7]
    if asc not in range(12) or any(positions[p] not in range(12) for p in planets): raise ValueError('invalid sign')
    if any(nature[p] not in ('support','challenge','unknown') for p in planets): raise ValueError('invalid nature')
    unknown=[p for p in planets if nature[p]=='unknown']; results=[]
    for choices in product(('support','challenge'),repeat=len(unknown)):
        n=dict(nature);n.update(zip(unknown,choices))
        good={(positions[p]-asc)%12 for p in planets if n[p]=='support'}
        bad={(positions[p]-asc)%12 for p in planets if n[p]=='challenge'}
        results.append(dict(Mala=len(good&K)==3 and not bad&K, Sarpa=len(bad&K)==3 and not good&K,
            Vajra=good==A and bad==B,Yava=good==B and bad==A))
    return {k:results[0][k] if all(r[k]==results[0][k] for r in results) else None for k in results[0]}

def nabhasa_all(asc,x):
    s={p:sign(x[p]) for p in P[:7]}; result=akriti_candidates(asc,list(s.values())); result.update(four_nabhasa(asc,s,nature8(x)))
    occupied=set(s.values()); modal={v%3 for v in occupied}
    result.update({n:modal=={i} for i,n in enumerate(('Rajju','Musala','Nala'))})
    result.update({n:len(occupied)==i+1 for i,n in enumerate(('Gola','Yuga','Shula','Kedara','Pasha','Dama','Veena'))})
    special=[n for n,v in result.items() if n not in ('Gola','Yuga','Shula','Kedara','Pasha','Dama','Veena') and v is True]
    unknown=[n for n,v in result.items() if v is None]
    return {'candidates':result,'sankhya_status':'suppressed' if special else 'unresolved' if unknown else 'candidate','special_matches':special,'unknown':unknown,'profile':'candidate exact occupancy; exclusive Dala; conjunctive Vajra/Yava; not final precedence'}

def lord_verse_index(asc,x):
    """BPHS 24.1–144 locator; not extraction of verse content."""
    return [{'owned_house':h,'lord':L[(asc+h-1)%12],'occupied_house':(sign(x[L[(asc+h-1)%12]])-asc)%12+1,'verse':(h-1)*12+(sign(x[L[(asc+h-1)%12]])-asc)%12+1} for h in range(1,13)]

def strength_total(components):
    """Aggregation only; never promote incomplete components."""
    keys=('sthana','dig','kala','cheshta','naisargika','drik')
    return None if any(components.get(k) is None for k in keys) else sum(components[k] for k in keys)
