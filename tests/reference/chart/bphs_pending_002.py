"""Exact supplied-input BPHS profiles. No planetary position derivation."""
from fractions import Fraction as F
from core import P, EX, L
from bphs_precision import ray_pair
from sc_observe import exact_decimal as q

SOURCES={'P11/P15':'https://nithinpalal.com/granthalaya/horashastra/5', 'P13':'https://nithinpalal.com/granthalaya/horashastra/32', 'P12':'https://nithinpalal.com/granthalaya/horashastra/28', 'P14':'https://nithinpalal.com/granthalaya/horashastra/29'}
ROLES8=('Atma','Amatya','Bhratri','Matri','Pitri','Putra','Jnati','Dara')
ROLES7=('Atma','Amatya','Bhratri','Matri/Putra','Pitri','Jnati','Dara')

def special_lagnas(sun_at_reference,elapsed_ghatis):
    """5.2–8; reference Sun and elapsed Ghatis explicitly supplied."""
    s,t=q(sun_at_reference),q(elapsed_ghatis)
    if not 0<=t<60: raise ValueError('elapsed Ghatis outside reference day')
    return {name:(s+rate*t)%360 for name,rate in [('Bhava',6),('Hora',12),('Ghati',30)]}

def sign_index(s):
    if type(s) is not int or not 0<=s<12: raise ValueError('sign index 0..11 required')
    return s

def varnada(a,h):
    """5.11–14; explicit sign indices, inclusive counts. Zero-count ambiguity preserved."""
    a,h=sign_index(a),sign_index(h)
    c,d=(a+1 if a%2==0 else 12-a),(h+1 if h%2==0 else 12-h)
    n=c+d if a%2==h%2 else abs(c-d)
    return {'counts':[c,d],'combined':n,'sign':None if n==0 else (n-1)%12 if n%2 else (-n)%12,'source':'BPHS 5.11–14; result parity convention per English witness; zero count unresolved'}

def karakas(x,scheme=8):
    """32.1–6,13–17: seven merged mother/child or eight with reversed Rahu."""
    if scheme not in (7,8):raise ValueError('scheme must be 7 or 8')
    scores={p:q(x[p])%30 for p in P[:scheme]}
    if scheme==8:scores['Rahu']=30-scores['Rahu']
    ordered=sorted(scores,key=scores.get,reverse=True); roles=ROLES8 if scheme==8 else ROLES7
    result={};missing=[];i=0
    while i<len(ordered):
        j=i+1
        while j<len(ordered) and scores[ordered[j]]==scores[ordered[i]]:j+=1
        result[roles[i]]=ordered[i:j];missing.extend(roles[i+1:j]);i=j
    return {'scheme':scheme,'roles':result,'missing_roles':missing,'scores':scores,'status':'fixed-karaka fallback required' if missing else 'ranked','source':'BPHS 32.1–6,13–17; seven merged Matri/Putra variant; exact ties, no arbitrary tie-break'}

def fixed_parents(strengths):
    def select(a,b):
        if strengths.get(a) is None or strengths.get(b) is None:return None
        x,y=q(strengths[a]),q(strengths[b]);return a if x>y else b if y>x else None
    return {'father':select('Sun','Venus'),'mother':select('Moon','Mars'),'source':'BPHS 32.18–19'}

def ray(angle):
    """28.2–4 candidate: doubled residual degrees as sexagesimal fractions."""
    a=q(angle)%360; d=min(a,360-a);return 1+d/30

def rays(p,longitude,motion_angle):
    if p not in EX:raise ValueError('visible Graha required')
    u=ray(q(longitude)-(EX[p]+180));c=ray(motion_angle)
    return {'exaltation_ray':u,'motion_ray':c,**ray_pair(u,c),'profile':'BPHS 28.2–6 candidate; sexagesimal reading, supplied Cheshta Kendra; source ambiguity retained'}

def pada(a,l):
    """29.2–5 named exception profile; legacy behavior preserved separately."""
    a,l=sign_index(a),sign_index(l);r=(2*l-a)%12
    return (r+9)%12 if r in (a,(a+6)%12) else r

def evidence(out,state,inp=None):
    inp=inp or {}; x=out['birth_longitudes']; a=state.anchors[0]
    special=None if 'sun_at_reference' not in inp or 'elapsed_ghatis' not in inp else special_lagnas(inp['sun_at_reference'],inp['elapsed_ghatis'])
    h=inp.get('hora_sign') if special is None else int(special['Hora']//30)
    return {'sources':SOURCES,'special_lagnas':special,'varnada':None if h is None else varnada(a,h),'karakas7':karakas(x,7),'karakas8':karakas(x,8),'fixed_parents':fixed_parents(inp.get('strengths',{})),'rays':{p:rays(p,x[p],k) for p,k in inp.get('motion_angles',{}).items()},'padas':[pada(s,state.graha_sign(P.index(L[s]))) for s in range(12)],'scope':'selected textual profiles; unresolved inputs and editions not inferred'}
