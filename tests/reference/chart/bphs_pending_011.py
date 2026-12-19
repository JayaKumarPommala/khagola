"""BPHS 28.2–14 and 10.8–9: explicit supplied-input profiles."""
from fractions import Fraction as F
from sc_observe import exact_decimal as q
from bphs_precision import ray_pair
from classical_completion import tri_and,tri_or
from core import P,EX

SOURCES={'P12':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-28/','P08':'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-10/'}

def ray_components(angle):
    """28.2–3: folded angle, whole signs plus one, doubled residual in sixtieths."""
    a=q(angle)%360; a=min(a,360-a); signs=int(a//30); residual=a-30*signs
    return {'folded_angle':a,'signs':signs,'double_degrees':2*residual,'ray':1+signs+2*residual/60}

def derived_rays(planet,longitude,motion_center=None,tropical_sun=None,sun=None):
    if planet not in EX:raise ValueError('visible graha required')
    if motion_center is None:
        if planet=='Sun' and tropical_sun is not None:motion_center=q(tropical_sun)-90
        if planet=='Moon' and sun is not None:motion_center=q(longitude)-q(sun)
    u=ray_components(q(longitude)-EX[planet]-180)
    c=None if motion_center is None else ray_components(motion_center)
    return {'exaltation':u,'motion':c,'result':None if c is None else ray_pair(u['ray'],c['ray']),'profile':'28.2–6 sexagesimal interpretation; 28.4 folded center; textual variants not authenticated'}

def weighted_results(strengths,pairs):
    """28.13 candidate weighted mean; six supplied component pairs, no invented defaults."""
    if len(strengths)!=6 or len(pairs)!=6:raise ValueError('six components required')
    if any(s is None or p is None or any(x is None for x in p) for s,p in zip(strengths,pairs)):return None
    w=list(map(q,strengths)); p=[tuple(map(q,v)) for v in pairs]
    if any(len(v)!=2 for v in p) or any(v<0 for v in w) or any(x<0 or x>60 for v in p for x in v):raise ValueError('nonnegative weights and 0..60 result pairs required')
    total=sum(w)
    if not total:return None
    return {'good':sum(s*v[0] for s,v in zip(w,p))/total,'bad':sum(s*v[1] for s,v in zip(w,p))/total,'profile':'28.13 normalized weighting candidate; signed Drik Bala not accepted as weight'}

def hemmed_rules(benefic,malefic):
    """10.8–9: supplied whole-sign occupancy flags; historical predicates only."""
    if len(benefic)!=12 or len(malefic)!=12 or any(v is not None and type(v) is not bool for v in [*benefic,*malefic]):raise ValueError('twelve tri-state flags required')
    h=[tri_and(malefic[i],benefic[(i-1)%12],benefic[(i+1)%12]) for i in range(12)]
    k=tri_or(*(benefic[i] for i in (0,3,6,9)));t=tri_or(*(benefic[i] for i in (0,4,8)))
    return {'hemmed':h,'8_both_houses':tri_and(h[3],h[9],k,t),'8_either_house_variant':tri_and(tri_or(h[3],h[9]),k,t),'9_house_conditions':[tri_and(v,k,t) for v in h],'scope':'historical textual conditions, not health or lifespan predictions; angular/trinal and both/either interpretations explicit'}

def evidence(out,state,inp):
    x=out['birth_longitudes']
    return {'sources':SOURCES,'rays':{p:derived_rays(p,x[p],**v) for p,v in inp.get('ray_inputs',{}).items()},'weighted':{p:weighted_results(**v) for p,v in inp.get('weighted_inputs',{}).items()},'hemmed':None if 'hemmed_inputs' not in inp else hemmed_rules(**inp['hemmed_inputs'])}
