"""SC-I01 R4: independently testable subgates; no predictive claims."""
from fractions import Fraction as F
from core import P, L, sign, house
from math import asin,sin,cos,radians,degrees,isfinite
# Selected BPHS 24.109–120; deliberately concise thematic extraction, not full translation.
CAREER=('learning and recognition','resources and recognition','initiative and communication','property and family duties','learning and resources','competition and financial constraints','partnership and communication','interruption of activity','standing and resources','skill and integrity','resources and satisfaction','expenses and concerns')
CAREER_SOURCE='https://divyachadhava.com/en/sanatan-sahitya/bphs-chapter-24-effects-of-the-bhava-lords'
def career_lord(asc,positions):
    if asc not in range(12): raise ValueError('ascendant index')
    lord=L[(asc+9)%12]; h=house(sign(positions[lord]),asc)
    return {'lord':lord,'house':h,'verse':108+h,'theme':CAREER[h-1],'source':CAREER_SOURCE,'status':'partial traditional theme; not prediction; strength unresolved'}
def reconcile_pair(a,b,strength=None):
    """BPHS 24.145–148 conditional evidence; caller supplies comparable semantic classification and strength tier."""
    if a not in ('support','challenge','unrelated','unknown') or b not in ('support','challenge','unrelated','unknown'):raise ValueError('invalid evidence')
    factors={None:None,'full':F(1),'medium':F(1,2),'low':F(1,4)}
    if strength not in factors:raise ValueError('invalid tier')
    if 'unknown' in (a,b):status='unresolved'
    elif {a,b}=={'support','challenge'}:status='cancel_if_same_subject'
    elif 'unrelated' in (a,b):status='retain_distinct'
    else:status='retain_agreement'
    return {'status':status,'traditional_fraction':factors[strength],'source':'BPHS 24.145–148','final_judgment':None}
def ghati_profiles():
    return {'parent_ghatis':150,'literal_12_ghati':{'children':12,'allocated':144,'residual':6},'equal_partition':{'child_ghatis':F(25,2),'allocated':150,'status':'mathematical alternative, not verified textual reading'},'active_vidasha':None}
def declination_geometry(longitude,latitude,obliquity):
    """Coordinate rotation only. All angles supplied in same frame. No inferred latitude."""
    if not all(isfinite(float(v)) for v in (longitude,latitude,obliquity)) or abs(latitude)>90 or not 0<=obliquity<=90:raise ValueError('invalid angle')
    l,b,e=map(radians,(longitude,latitude,obliquity)); z=sin(b)*cos(e)+cos(b)*sin(e)*sin(l)
    return degrees(asin(max(-1,min(1,z))))
MYTHOLOGY={
 'Sun':[{'account':'Vivasvan among Aditi’s sons','source':'Bhagavata Purana 6.6.39','url':'https://www.wisdomlib.org/hinduism/book/the-bhagavata-purana/d/doc1127150.html'}],
 'Jupiter':[{'account':'Angiras and Shraddha; alternative maternal tradition Surupa','source':'Bhagavata Purana 4.1.34–35; Brahmanda Purana genealogy','url':'https://www.wisdomlib.org/hinduism/book/the-bhagavata-purana/d/doc1127085.html','variant_url':'https://www.wisdomlib.org/hinduism/book/the-brahmanda-purana/d/doc362858.html'}],
 'Venus':[{'account':'Shukra in Bhrigu’s lineage; variant genealogies for Ushanas','source':'Mahabharata section LXXXV; Wilson Vishnu Purana commentary I.10','url':'https://www.wisdomlib.org/hinduism/book/the-mahabharata-mohan/d/doc826410.html','variant_url':'https://www.wisdomlib.org/hinduism/book/vishnu-purana-wilson/d/doc115946.html'}],
 'Rahu':[{'account':'Viprachitti and Simhika; distinct from the later severed-head account','source':'Bhagavata Purana 6.6.37','url':'https://www.wisdomlib.org/hinduism/book/the-bhagavata-purana/d/doc1127150.html'}]}
