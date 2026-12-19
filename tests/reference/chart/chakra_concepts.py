"""SC-I01 supplementary concepts. No theological claim is a numerical rule."""
from fractions import Fraction as F
from datetime import datetime, timezone
from core import P, divisions, house, sign, dasha, panchanga, norm
from frozen_requirements import validate_result
SOURCES={
 'AS_TEXT':'https://indike.org/pramana/in.sampradaya.vaisnava.pancaratra.samhita.divyasamhita.ahirbudhnya',
 'AS_STUDY':'https://jnanalaya.kailasa.ai/books/ahirbudhnya-samhita-adyar-part-3/chapter-1-ahirbudhnya-samhita-adyar-part-3',
 'AS_TRANSLATION':'https://123deta.com/document/qo56k50y-%E5%AF%86%E6%95%99%E6%96%87%E5%8C%96Vol199No1684%E6%9D%BE%E5%8E%9F%E5%85%89%E6%B3%95CHAPTERSONPANCARATRATHEOLOGYINTHEAHIRBUDHNYASAMHITA2PL16L7.html',
 'BPHS74':'https://nithinpalal.com/granthalaya/horashastra/74'}
CONCEPTS={
 'kriya':{'classification':'theological','meaning':'Active divine power associated with Sudarshana; not a processing-speed formula.','locator':'Ahirbudhnya Samhita ch. 3; Schrader overview pp. 102–103','runtime_rule':False},
 'bhuti':{'classification':'theological','meaning':'Manifestation or material aspect of divine power.','locator':'Ahirbudhnya Samhita ch. 3','runtime_rule':False},
 'wheel':{'classification':'distinct textual tradition','meaning':'Schrader describes a twelve-spoked great wheel among multiple cosmological wheels. This is not a prescription to modify the astrological chart.','locator':'Schrader overview pp. 105–106','runtime_rule':False},
 '108_blades':{'classification':'unverified','meaning':'No supporting passage located in the material reviewed; not admitted as a rule.','runtime_rule':False}}
def pada_grid(longitude):
 x=norm(longitude); k=int(x*108//360)
 return {'index':k+1,'sign':k//9,'nakshatra':k//4+1,'pada':k%4+1,'lower_degree':F(10*k,3),'upper_degree':F(10*(k+1),3)}
def relative_vector(s,refs):
 if not isinstance(s,int) or not 0<=s<12 or len(refs)!=3 or any(not isinstance(r,int) or not 0<=r<12 for r in refs):raise ValueError('Invalid sign/reference')
 return [(s-r)%12+1 for r in refs]
def cycle_vector(refs,year):
 if not isinstance(year,int) or year<1:raise ValueError('Invalid life year')
 h=(year-1)%12; s=(refs[0]+h)%12
 return {'cycle_year':h+1,'sign_aligned':{'sign':s,'houses':relative_vector(s,refs)},'same_house':{'signs':[(r+h)%12 for r in refs],'houses':[h+1]*3}}
def snapshot(result, birth, selected, validated=False):
 if not validated: validate_result(result)
 b=datetime.fromisoformat(birth);t=datetime.fromisoformat(selected)
 if b.utcoffset() is None or t.utcoffset() is None or t<b:raise ValueError('Invalid time')
 dt=t-b; days=F(dt.days)+F(dt.seconds,86400)+F(dt.microseconds,86400000000)
 refs=[next(c['sign'] for c in ring if c['house']==1) for ring in result['rings']]
 x=result['birth_longitudes'];tr=result['transit_longitudes']; c=cycle_vector(refs,result['life_year'])
 # Shares one instant, not one period length. Cross-check existing evidence rather than alter it.
 elapsed=days/F('365.2425'); da=result['dasha'] if validated else dasha(x['Moon'],elapsed)
 return {'selected_utc':t.astimezone(timezone.utc).isoformat(),'elapsed_days':str(days),'annual':c,'references':refs,'classical_eligible':len(set(refs))==3,'pada_natal':{p:pada_grid(x[p]) for p in P},'pada_transit':{p:pada_grid(tr[p]) for p in P},'dasha_lords':[p for p,_,_ in da],'panchanga':{k:v for k,v in result['selected_panchanga'].items() if k not in ('civil_weekday','vara_status')} if validated else panchanga(tr['Sun'],tr['Moon']),'graha_house_vectors':{p:relative_vector(sign(x[p]),refs) for p in P},'concepts':CONCEPTS,'sources':SOURCES,'status':'Mathematical synchronization of existing candidate inputs; no new predictive rules.'}
