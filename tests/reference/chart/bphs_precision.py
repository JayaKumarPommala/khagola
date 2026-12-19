"""BPHS-only precision additions, supplied mathematical inputs; no sky or ephemeris.
Chapter numbers refer to the named online witnesses, not a critical edition.
"""
from fractions import Fraction as F
from core import norm,sign,house
from sc_observe import exact_decimal as q
SOURCES={'derived':'https://www.siva.sh/brihat-parashara-hora-shastra/3/61-65','time':'https://www.siva.sh/brihat-parashara-hora-shastra/3/66-70','pranapada':'https://www.siva.sh/brihat-parashara-hora-shastra/3/71-75','rays':'https://nithinpalal.com/granthalaya/horashastra/28','ashtaka':'https://nithinpalal.com/granthalaya/horashastra/66'}
WEEK=('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn')
VELA={'Sun':'Kala','Mars':'Mrityu','Mercury':'Ardhaprahara','Jupiter':'Yamaghantaka','Saturn':'Gulika'}
DIGNITY={'exalted':60,'moolatrikona':45,'own':30,'great_friend':22,'friend':15,'neutral':8,'enemy':4,'great_enemy':2,'debilitated':0}
def solar_points(sun):
    s=norm(sun); d=(s+F(400,3))%360; v=(-d)%360; p=(v+180)%360; i=(-p)%360; u=(i+F(50,3))%360
    return dict(zip(('Dhuma','Vyatipata','Parivesha','Indrachapa','Upaketu'),(d,v,p,i,u)))
def time_parts(weekday, start, end, night=False):
    if weekday not in WEEK or type(night) is not bool: raise ValueError('explicit weekday lord and day/night required')
    a,b=q(start),q(end)
    if b<=a: raise ValueError('end must follow start on continuous time axis')
    width=(b-a)/8; offset=(WEEK.index(weekday)+4*night)%7
    return tuple({'lord':WEEK[(offset+j)%7] if j<7 else None,'start':a+j*width,'end':a+(j+1)*width} for j in range(8))
def vela_evidence(weekday,start,end,night=False,lagna_at_start=None):
    parts=time_parts(weekday,start,end,night); supplied=lagna_at_start or {}; result={}
    for row in parts:
        p=row['lord']
        if p in VELA:
            name=VELA[p]; value=supplied.get(name)
            result[name]={**row,'longitude':None if value is None else norm(value),'longitude_status':'missing supplied Lagna' if value is None else 'supplied', 'profile':'Gulika start per translation' if p=='Saturn' else 'start convention by extension, not explicit in verse 70'}
    return result
def pranapada(sun,elapsed_vighatis):
    s=norm(sun); t=q(elapsed_vighatis)
    if not 0<=t<3600:raise ValueError('elapsed Vighatis must be within supplied sunrise day')
    return (s+2*t+(0,240,120)[sign(s)%3])%360

def ray_pair(exaltation_ray,motion_ray):
    a,b=q(exaltation_ray),q(motion_ray)
    if not 1<=a<=7 or not 1<=b<=7:raise ValueError('supplied rays must be 1..7')
    good=(a+b)/2; ishta=5*(a+b-2)
    return {'good_ray':good,'bad_ray':8-good,'ishta':ishta,'kashta':60-ishta,'profile':'BPHS 28.5–6 supplied rays; 28.2–4 derivation unresolved'}
def dignity_pair(category,divisional=False):
    if category not in DIGNITY or type(divisional) is not bool:raise ValueError('explicit dignity category required')
    good=F(DIGNITY[category],2 if divisional else 1); return good,F(30 if divisional else 60)-good

def evidence(out,state,inputs=None):
    inp=inputs or {}; x=out['birth_longitudes']; points=solar_points(x['Sun']); a=state.anchors[0]
    rows={p:{'longitude':v,'sign':sign(v),'houses':[house(sign(v),r) for r in state.anchors]} for p,v in points.items()}
    result={'sources':SOURCES,'solar_points':rows,'pranapada':None,'time_velas':None,'ray_strength':{},'ashtakavarga_notation':{'favorable':'sthana/rekha','unfavorable':'karana/bindu','existing_table':'legacy favorable counts; BPHS independent contributor collation unresolved'},'scope':'derived points only; no additional Grahas or circles'}
    if 'elapsed_vighatis' in inp: result['pranapada']=pranapada(x['Sun'],inp['elapsed_vighatis'])
    if 'time_parts' in inp:result['time_velas']=vela_evidence(**inp['time_parts'])
    for p,pair in inp.get('rays',{}).items():
        if p not in WEEK:raise ValueError('classical visible Graha required')
        result['ray_strength'][p]=ray_pair(*pair)
    return result
