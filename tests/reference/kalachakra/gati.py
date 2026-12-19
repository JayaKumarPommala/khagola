"""Zero-based signs and padas. Interpretive tags are historical source annotations."""
DEFAULT_POLICY = 'family'
WIDTH={'family':8,'zodiac':108,'triad':12,'star':4,'repeat':1}

def step(p,policy,d=1):
    if policy=='family':
        base=p-p%12
        i=p%12
        if i>=8:
            if 8<=i+d<12:
                return p+d
            i-=8 if base%24==0 else 4
        return base+(i+d)%8
    n=WIDTH[policy]
    return p-p%n+(p+d)%n

def transition(a,b,before=None,after=None):
    if a is None:
        return None
    if any(type(x)!=int or not 0<=x<12 for x in (a,b,before,after) if x is not None) or b is None:
        raise ValueError('invalid sign')
    if (a,b) in ((5,3),(4,2),(2,4),(3,5)):
        return 'manduki'
    if (a,b) in ((11,7),(7,11),(8,0),(0,8)):
        return 'simhavalokana'
    if (before,a,b,after) in ((5,3,4,2),(2,4,3,5)):
        return 'markati'
    if (a,b) in ((3,4),(4,3)):
        if before is None or after is None or abs(before-a)==2 or abs(after-b)==2:
            return 'unresolved'
    return 'ordinary' if (a-b)%12 in (1,11) else 'unresolved'

# BPHS 46, broad historical themes, never personal forecasts
THEMES={
 (True,'manduki'):('101–102','family and social strain, external hazards'),
 (True,'markati'):('103','resources, elder relatives, diminished energy'),
 (True,'simhavalokana'):('104–105','relationships, property, disruption'),
 (False,'manduki'):('106–108','household, children, status'),
 (False,'markati'):('106–108','authority, displacement, father, water'),
 (False,'simhavalokana'):('106–108','dwelling and father')}
PAIR={(12,8):'fever',(6,4):'kinship loss',(5,3):'spouse health',(5,4):'mortality motif',(9,1):'extended family'}
GEOGRAPHY={(6,4):'east positive, north travel positive, west and south negative',
 (5,3):'east negative, southwest positive',(4,5):'south negative, return west',
 (12,8):'north negative',(9,10):'north negative',(9,1):'adversity and confinement',
 (9,8):'property, gains and marriage',(5,4):'west negative'}

def annotations(a,b,g,savya):
    pair=None if a is None else (a+1,b+1)
    return dict(pair=pair,special_102=('maternal, authority and illness motifs'
                if savya and g=='manduki' and pair==(5,3) else None),
                sanskrit_110=('mortality motif' if pair==(4,5) else None),
                sanskrit_parallel=("Mishra II, verse 58" if pair==(4,5) else None),
                direction_disputed=pair in ((4,5),(5,4)),group_46=THEMES.get((savya,g)),
                pair_109_111=PAIR.get(pair),passage_114_119=GEOGRAPHY.get(pair))
