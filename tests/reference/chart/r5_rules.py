"""BPHS 24 thematic index, not a literal translation or prediction engine."""
from core import P,L,sign,house
from r4_rules import CAREER,CAREER_SOURCE
# One broad subject label per verse; conditional and sensitive claims deliberately not rendered.
ROWS=(
'initiative scholarship resources family recognition rivalry partnership scholarship devotion career gains spending',
'family resources courage property earnings rivalry profession property diligence recognition gains spending',
'initiative effort siblings resources family rivalry service employment partnership earnings commerce spending',
'property resources charity administration earnings independence education comforts devotion recognition charity comforts',
'education resources siblings learning friendship family service family authorship recognition authorship family',
'recognition communication rivalry resources finances kinship recognition rivalry commerce communication gains spending',
'skills resources family integrity resources conflict skills partnership enterprise devotion resources spending',
'beliefs resources siblings property resources competition business longevity beliefs livelihood resources spending',
'recognition scholarship siblings property learning rivalry partnership resources fortune leadership gains hospitality',
'|'.join(CAREER),
'gains resources skills property education travel partnership setbacks recognition standing gains charity',
'spending speech siblings property pilgrimage conflict spending gains relationships expenditure resources expenditure')
TABLE=tuple(tuple(r.split('|') if i==9 else r.split()) for i,r in enumerate(ROWS))
assert len(TABLE)==12 and all(len(r)==12 for r in TABLE)
# Explicit known conditions needing independent qualification; this is not exhaustive.
CONDITIONAL={6,7,12,15,16,18,19,29,53,91,92,94,95,96}
SOURCE2='https://nithinpalal.com/granthalaya/horashastra/24'
def placement_theme(owned,occupied):
 if type(owned)!=int or type(occupied)!=int or not 1<=owned<=12 or not 1<=occupied<=12:raise ValueError('house 1..12')
 v=12*(owned-1)+occupied
 return {'owned_house':owned,'occupied_house':occupied,'verse':v,'theme':TABLE[owned-1][occupied-1],'source':CAREER_SOURCE,'cross_reference':SOURCE2,'qualification_required':True,'explicit_condition_flag':v in CONDITIONAL,'status':'partial thematic index, not full interpretation'}
def all_lord_themes(asc,x):
 if type(asc)!=int or not 0<=asc<12:raise ValueError('ascendant index')
 return [dict(placement_theme(h,house(sign(x[L[(asc+h-1)%12]]),asc)),lord=L[(asc+h-1)%12]) for h in range(1,13)]
