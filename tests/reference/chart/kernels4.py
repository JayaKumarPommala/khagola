"""Independent mathematical kernels; explicit candidate profiles, not calibrated ephemeris."""
from kernels3 import *
from math import tan,isfinite

def kali_mean(days):
    keys=['Sun','Moon','Mars','Mercury_sighrocca','Jupiter','Venus_sighrocca','Saturn','Rahu']
    from motion_patterns import means
    return means(days)

def julian_day_number(y,m,d,gregorian=True):
    # Astronomical year numbering: 3102 BCE = -3101.
    a=(14-m)//12; yy=y+4800-a; mm=m+12*a-3
    return d+(153*mm+2)//5+365*yy+yy//4+ ((- (yy//100)+yy//400-32045) if gregorian else -32083)

def kali_days(y,m,d,gregorian=True):
    return julian_day_number(y,m,d,gregorian)-julian_day_number(-3101,2,18,False)

def lagna_geometry(phase,latitude,obliquity):
    # phase relative to same ecliptic origin as longitude. No date-to-phase calibration here.
    if not all(map(isfinite,(phase,latitude,obliquity))) or abs(latitude)>=90 or not 0<=obliquity<90: raise ValueError('invalid geometry')
    t,p,e=map(radians,(phase,latitude,obliquity)); x=-(sin(t)*cos(e)+tan(p)*sin(e));y=cos(t)
    if abs(x)+abs(y)<1e-12:raise ValueError('degenerate horizon')
    return degrees(atan2(y,x))%360

class LagnaFrame:
    """Reusable location terms for the existing mathematical geometry profile."""
    __slots__=('cos_e','lat_term')
    def __init__(self,latitude,obliquity):
        if not all(map(isfinite,(latitude,obliquity))) or abs(latitude)>=90 or not 0<=obliquity<90:raise ValueError('invalid geometry')
        p,e=map(radians,(latitude,obliquity));self.cos_e=cos(e);self.lat_term=tan(p)*sin(e)
    def angle(self,phase):
        if not isfinite(phase):raise ValueError('invalid geometry')
        t=radians(phase);x=-(sin(t)*self.cos_e+self.lat_term);y=cos(t)
        if abs(x)+abs(y)<1e-12:raise ValueError('degenerate horizon')
        return degrees(atan2(y,x))%360

def corrected_candidates(days,apogees):
    return corrected_from_phases(kali_mean(days),apogees)

def corrected_from_phases(m,apogees):
    out={}
    for p in P[:7]:
        if p in ('Mercury','Venus'): base=m['Sun']; u=m[p+'_sighrocca']
        else: base=m[p];u=m['Sun'] if p not in P[:2] else None
        out[p]=corrected(p,float(base),float(apogees[p]),None if u is None else float(u))
    out['Rahu']=m['Rahu'];out['Ketu']=(m['Rahu']+180)%360
    return out

def ideal_periods(days):
    t=F(days)
    if t<0:raise ValueError('negative age')
    y=int(t//360);m=int(t%360//30);d=int(t%30//F(5,2));g=int(t%F(5,2)//F(1,5))
    # 12 ghatis = 1/5 day. 12 such periods cover only 2.4 days, so do not invent closure.
    return {'year':y+1,'annual':y%12+1,'monthly':(y+m)%12+1,'short':(y+m+d)%12+1,'ghati_status':'unresolved; 12 x 0.2 != 2.5 days','profile':'idealized 360-day; 30-day month; 2.5-day subdivision'}

def lunar_yogas(a,x):
    moon=sign(x['Moon']); hs={house(sign(x[p]),moon) for p in P[2:7]}; before=12 in hs;after=2 in hs
    basic='Durudhura' if before and after else 'Sunapha' if after else 'Anapha' if before else 'Kemadruma'
    exceptions=[]
    if basic=='Kemadruma':
        if house(moon,a) in K:exceptions.append('Moon angular from Lagna')
        if 1 in hs:exceptions.append('Moon conjunction')
        if hs&K:exceptions.append('Planet angular from Moon')
    return {'formation':basic,'exception_candidates':exceptions,'profile':'Phaladipika 6.5 candidate; five non-luminary visible planets'}

def rashi_drishti(s):
    return [t for t in range(12) if t!=s and ((s%3==2 and t%3==2) or (s%3<2 and t%3==1-s%3 and (t-s)%12 not in (1,11)))]

def karakas(x):
    roles=['Atma','Amatya','Bhratri','Matri','Putra','Jnati','Dara']; ranks=sorted([(norm(x[p])%30,p) for p in P[:7]],reverse=True)
    if len({v for v,p in ranks})!=7:return {'status':'unresolved tie','ranks':ranks}
    return {'status':'seven-planet profile','roles':dict(zip(roles,[p for v,p in ranks]))}

def paksha_bala(s,m):
    d=(norm(m)-norm(s))%360;return min(d,360-d)/3

def evidence(a,x,year,elapsed,state=None):
    out=integrated3(a,x,year,elapsed,state);out['lunar_yoga']=lunar_yogas(a,x);out['karakas']=karakas(x);out['rashi_drishti']=[rashi_drishti(i) for i in range(12)];out['paksha_angular_kernel']=paksha_bala(x['Sun'],x['Moon']);out['interpretation_policy']='independent findings; no invented precedence or probability';return out
