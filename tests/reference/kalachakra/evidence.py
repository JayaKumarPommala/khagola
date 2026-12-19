"""Indexed textual motifs. All entries describe traditional literature."""
from .domain import S,L,P
from .domain import natural
from .engine import row,at,division
from .rules import polarity
# Savya rows in the order of BPHS 49 and 65. Never index by sign alone.
V49='6–8 8–10 11–13 13–15 16–17 18–20 20–22 23–25 25–27 28–30 30–32 33–35'.split()
V65='1–3 4–6 6–8 9–11 11–13 14–16 16–18 19–21 21–23 24–26 26–28 29–31'.split()
V64='2 3–6 6–10 11–16 17–21 22–26 27–31 32–36 37–40 41–44 45–49 50–55'.split()
def matrix(s):
    return tuple(tuple(None if t=='?' else t.replace('_',' ') for t in line.split()) for line in s.strip().splitlines())
M49=matrix("""
illness harvest learning income rivalry marital_strain authority mortality income
misconduct trade success fire recognition rivalry marital_strain eyesight livelihood_obstacles
income fever maternal_kin rivalry theft armaments injury disputes enjoyment
distress official_disapproval family_respect favour paternal_obstacles education_and_income water harvest abundance
disputes gains income animals children rivalry livestock_trade animals travel
wealth gains kinship maternal_support children rivalry affection illness children
gains kinship paternal_support maternal_dispute family_gains rivalry marital_dispute water gains
financial_loss official_conflict land gains reptiles water trade illness gains
gains land success success savings disputes gains illness children
children harvest wellbeing toxicity gains rivalry property animals tree_hazard
gains eyesight travel wealth success rivalry discontent mortality wellbeing
wealth recognition gains gains fever rivalry marital_dispute water fortune
""")
M65=matrix("""
illness harvest learning income rivalry marital_harmony authority mortality income
misconduct trade success fire recognition rivalry marital_strain eyesight toxicity
income fever maternal_kin rivalry theft learning injury disputes enjoyment
enjoyment official_conflict kinship reputation paternal_obstacles education_and_income disgrace business_loss enjoyment
disputes gains income animals mixed rivalry property distress travel
wealth gains sibling_support maternal_support children rivalry affection illness children
gains sibling_support paternal_support maternal_distress trade property marital_strain water property
financial_loss official_conflict land gains illness enjoyment trade financial_loss property
gains land success property comfort disputes trade illness children
children wealth wellbeing animals gains rivalry wealth rivalry toxicity
gains eyesight travel wealth success learning discontent mortality property
wealth official_support harvest trade fever education_and_income marital_dispute water fortune
""")
# Sun Moon Mars Mercury Jupiter Venus Saturn. ? means no secure match.
M64=matrix("""
rivalry wellbeing illness wellbeing wellbeing wellbeing ?
authority companionship separation companionship learning companionship disputes
? ? family_loss study achievement wealth travel
conflict household illness friendship recognition friendship distress
rivalry travel illness household study household ?
family_conflict gains travel gains learning gains hardship
? ? family_conflict household observance comfort travel
rivalry abundance injury abundance devotion abundance separation
conflict study illness study devotion study ?
? devotion illness devotion devotion devotion displacement
? ? rivalry household recognition education travel
disputes learning family_conflict property recognition property loss
""")
PLANET=('strain','recognition','injury','resources','family','education','adversity')
def evidence(r):
    p=r['active_pada']-1
    a=p%12
    i=r['index']
    major=r['lord']
    minor=L[S.index(r['minor'][0])]
    j=P.index(minor)
    rel=natural(minor,major)
    c=r['rules']
    nature=polarity(1<<j,c['support_bits'],c['challenge_bits'])
    modified='support' if rel==1 and nature=='challenge' else 'challenge' if rel==-1 and nature=='support' else nature
    bits=(r['occupants']|1<<P.index(major))&127
    result=dict(division=S[a],slot=i+1,minor_lord=minor,minor_nature=nature,
                relation={2:'same',1:'friend',0:'neutral',-1:'enemy'}[rel],
                adjusted=modified,grahas={P[k]:PLANET[k] for k in range(7) if bits>>k&1},
                ch49=None,ch65=None,ch64=None,source_notes=[],comparison='reverse wheel')
    mapped=division(p)
    target=row(mapped)
    if at(target,r['table_slot']-1)!=at(r['row_bits'],i) or at(target,r['minor_table_slot']-1)!=at(r['row_bits'],r['minor_index']):
        raise ValueError('reflected occurrence mismatch')
    result['reverse_parallel']=None
    if not r['savya']:
        # Only expose the specific chapter 64 parallel attested in Mishra.
        if mapped==10 and r['major'][0]=='Taurus' and i==8 and r['minor_offset']<3:
            result['reverse_parallel']=('64.45' if minor=='Venus' else '64.49',M64[mapped][j])
            result['source_notes'].append('Mishra comparison · Aquarius division, second Taurus major.')
        if mapped==9 and minor=='Sun':
            result['source_notes'].append('64.41 and 64.44 both name Saturn. Sun unassigned.')
    if r['savya']:
        if row(a)!=r['row_bits'] or S[at(row(a),i)]!=r['major'][0]:
            raise ValueError('row alignment error')
        if a==9 and i==6:
            result['source_notes'].append('49.29 damaged reading. Property is provisional.')
        if a==9 and j in (0,6):
            result['source_notes'].append('64.41 and 64.44 both name Saturn. Sun unassigned.')
        if (a,j) in ((5,3),(8,3)):
            result['source_notes'].append('Mercury supported by Mishra, verse 25 (Sanskrit).' if a==5 else 'Mercury supported by Mishra, verse 38 (Hindi gloss).')
        x,y=M49[a][i],M65[a][i]
        result.update(ch49=(V49[a],x),ch65=(V65[a],y),ch64=(V64[a],M64[a][j]),
                      comparison='incomplete' if x is None or y is None else 'same tag' if x==y else 'different tags')
    return result
