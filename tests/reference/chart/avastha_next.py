"""Selected BPHS 45.7–18,30–37 profile; explicit unknown inputs, no sky data."""
from fractions import Fraction as F
from core import P,L,norm,sign,house,dignity
from chakra_bitmap import BITS
from r3_rules import moola
SOURCE='https://sanskritdocuments.org/doc_z_misc_sociology_astrology/horaashaastraEng34-45.html'
D24_SOURCE='https://www.vedicastrologer.org/articles/para_d24.pdf'
DEE=('Dipta','Svastha','Pramudita','Shanta','Dina','Vikala','Duhkhita','Khala','Kopa')
LAJ=('Lajjita','Garvita','Kshudhita','Trushita','Mudita','Kshobhita')
SHAY=('Shayana','Upaveshana','Netrapani','Prakasha','Gamana','Agamana','Sabha','Agama','Bhojana','Nrityalipsa','Kautuka','Nidra')
def d24_reverse(x):
    x=norm(x); j=int(x%30*4//5);return (3-j if sign(x)%2 else 4+j)%12

def shayanadi(x,p,moon,lagna,ghati):
    if type(ghati)!=int or not 1<=ghati<=60:raise ValueError('running ghati 1..60 required')
    if p not in P[:7]:raise ValueError('seven-Graha numbering profile')
    x=norm(x);s=int(x*3//40)+1;n=int(x%30*3//10)+1;a=int(norm(moon)*3//40)+1
    return ((s*(P.index(p)+1)*n+a+ghati+sign(lagna)+1)-1)%12+1

def either(*v):return True if True in v else None if None in v else False
def both(*v):return False if False in v else None if None in v else True
def neg(v):return None if v is None else not v
def hit(mask,yes,unknown):return True if mask&yes else None if mask&unknown else False
def pack(flags):
    return {'true_mask':sum(1<<i for i,v in enumerate(flags) if v is True),'unknown_mask':sum(1<<i for i,v in enumerate(flags) if v is None)}
def evaluate(p,x,state,friends,inputs):
    s=state.graha_sign(P.index(p));lord=L[s];d=dignity(p,x[p]);own=lord==p
    relation=friends[p][lord]['compound'] if not own else None
    occ=state.occupants(s)&~BITS[p];asp=state.aspects(s)&~BITS[p]
    enemy=friend=unknown=0
    for k in P:
        if k==p:continue
        v=friends[p].get(k,{}).get('compound')
        if v is None:unknown|=BITS[k]
        elif v<0:enemy|=BITS[k]
        elif v>0:friend|=BITS[k]
    mal=sum(BITS[k] for k in ('Sun','Mars','Saturn','Rahu','Ketu'));ben=BITS['Jupiter']|BITS['Venus'];u=BITS['Moon']|BITS['Mercury']
    # Explicit natural-nature profile, no Chapter 74 exaltation exception applied here.
    for k,v in inputs.get('avastha_natures',{}).items():
        if k not in ('Moon','Mercury') or v not in ('benefic','malefic'):raise ValueError('invalid avastha nature')
        u&=~BITS[k]
        if v=='benefic':ben|=BITS[k]
        else:mal|=BITS[k]
    def rel(test):return False if own else None if relation is None else test(relation)
    mc=hit(occ,mal,u);ma=hit(asp,mal,u);ba=hit(asp,ben,u);bc=hit(occ,ben,u)
    combustion=inputs.get('avastha_combustion',{}).get(p)
    if combustion is not None and type(combustion)!=bool:raise ValueError('combustion must be boolean')
    dee=pack((d=='exalted',own,rel(lambda v:v==2),rel(lambda v:v==1),rel(lambda v:v==0),mc,rel(lambda v:v==-1),rel(lambda v:v==-2),combustion))
    laj=pack((house(s,state.anchors[0])==5 and bool(occ&sum(BITS[k] for k in ('Sun','Mars','Saturn','Rahu','Ketu'))),d=='exalted' or moola(p,x[p]),either(rel(lambda v:v<0),hit(occ|asp,enemy,unknown),bool(occ&BITS['Saturn'])),both(s in (3,7,11),ma,neg(ba)),either(rel(lambda v:v>0),bc,ba,bool(occ&BITS['Jupiter'])),both(bool(occ&BITS['Sun']),either(mc,ma,hit(asp,enemy,unknown)))))
    ghati=inputs.get('running_ghati');sh=None if ghati is None else shayanadi(x[p],p,x['Moon'],inputs['natal_lagna'],ghati)
    return {'deeptadi':dee,'lajjitadi':laj,'shayanadi':sh,'shayanadi_substate':None}
