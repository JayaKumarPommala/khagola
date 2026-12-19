"""Textual research utilities; no individualized longevity or death forecast."""
from fractions import Fraction as F
from core import P, L, norm, sign, house
from extended import varga

# BPHS 27.12: day and night each divided into three parts.
def tribhaga(elapsed, duration, daytime):
    elapsed,duration=F(str(elapsed)),F(str(duration))
    if not 0<=elapsed<duration: raise ValueError('Elapsed must be inside positive interval')
    p=(('Mercury','Sun','Saturn') if daytime else ('Moon','Venus','Mars'))[int(3*elapsed/duration)]
    return {q:60 if q in (p,'Jupiter') else 0 for q in P[:7]}

def natonnata(nata):
    n=F(str(nata))
    if not 0<=n<=30: raise ValueError('Nata must be 0–30 ghatis')
    return {p:60 if p=='Mercury' else 2*n if p in ('Moon','Mars','Saturn') else 60-2*n for p in P[:7]}

def drekkana_record(lon):
    s=sign(lon); j=int(norm(lon)%30//10); d=varga(lon,3)
    return {'rashi':s,'division':j+1,'drekkana_sign':d,'lord':L[d]}

# Documentary flags only, deliberately not a lifespan calculator.
REGISTER=[
 {'id':'AY2-01','source':'BPHS 43.9','condition':'Combustion','exception':'Venus and Saturn','status':'text reviewed; numerical reductions not integrated'},
 {'id':'AY2-02','source':'BPHS 43.9','condition':'Enemy sign','exception':'Retrograde placement','status':'text reviewed; order and dignity dependencies unresolved'},
 {'id':'AY2-03','source':'BPHS 43.10–11','condition':'Visible-half placement','exception':'Separate benefic treatment','status':'text reviewed; full deductions unresolved'},
 {'id':'AY2-04','source':'BPHS 43.20–21','condition':'Amsayu adjustments','exception':'Own sign, exaltation, own divisions','status':'text reviewed; full arithmetic and precedence unresolved'},
 {'id':'AY2-05','source':'BPHS 44.2–5','condition':'Second and seventh house relationships','exception':'Contextual planetary classification','status':'documented; no fatal-event inference'},
 {'id':'AY2-06','source':'BPHS 44.10–14','condition':'Historical category boundaries','exception':'English witnesses differ on short-life threshold','status':'variant unresolved'},
]
def research_metadata():
    return {'scope':'historical textual study only','registry':REGISTER,'individual_lifespan':None,'death_date':None,'accident_cause':None,'empirical_validation':'not established'}

def audit_split(train,test):
    # Synthetic identifiers only; prevent subject leakage.
    if set(train)&set(test):raise ValueError('Subject leakage')
    if not train or not test:raise ValueError('Empty partition')
    return True
