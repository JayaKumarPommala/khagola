"""Named BPHS witness rules. Supplied inputs only; no motion derivation."""
from fractions import Fraction as F
from core import P, norm
from bphs_pending_002 import karakas, fixed_parents
from source_workers import baladi
SOURCES={n:'https://enjoylearningsanskrit.com/scriptures/parashara/chapter-'+str(n)+'/' for n in (31,32,45)}
def avastha(longitude,dignity=None):
    """45.3–6: numeric fractions only where explicitly given."""
    i=baladi(norm(longitude)); names=('Bala','Kumara','Yuva','Vriddha','Mrita')
    groups={'own':'Jagrat','exalted':'Jagrat','friend':'Svapna','great_friend':'Svapna','neutral':'Svapna','enemy':'Sushupti','great_enemy':'Sushupti','debilitated':'Sushupti'}
    if dignity is not None and dignity not in groups:raise ValueError('explicit dignity category required')
    j=groups.get(dignity)
    return {'baladi':names[i],'baladi_fraction':(F(1,4),F(1,2),F(1),None,F(0))[i],'jagradadi':j,'jagradadi_result':{'Jagrat':'full','Svapna':'medium','Sushupti':'zero'}.get(j),'source':'BPHS 45.3–6; small and medium not assigned invented fractions'}
def karaka_selection(x,policy='tie_exact',strengths=None):
    """32.1–5,16–19. Explicit seven/eight alternatives and tie-triggered reading."""
    if policy not in ('seven','eight','tie_exact'):raise ValueError('unknown scheme')
    seven=karakas(x,7);scores=seven['scores'];tie=len(set(scores.values()))<7
    scheme=8 if policy=='eight' or policy=='tie_exact' and tie else 7
    row=karakas(x,scheme);return {'policy':policy,'visible_exact_tie':tie,'ranking':row,'parents':fixed_parents(strengths or {}),'source':'BPHS 32.1–5,16–19; exact tie profile; precision of source comparison remains explicit'}
def argala(state,reference,reverse=False,weakness=None):
    """31.3–8: nominal directional profile, explicit weakness input; quarter exception separate."""
    if type(reference) is not int or not 0<=reference<12 or type(reverse) is not bool:raise ValueError('invalid reference')
    weakness=weakness or {};d=-1 if reverse else 1;out=[]
    for h,b in ((4,10),(2,12),(11,3),(5,9)):
        sm=state.occupants((reference+d*(h-1))%12);bm=state.occupants((reference+d*(b-1))%12);s,n=sm.bit_count(),bm.bit_count();w=weakness.get(str(h))
        if w is not None and type(w) is not bool:raise ValueError('weakness must be bool or null')
        status='absent' if not s else 'unobstructed' if n<s or w is True else 'obstructed_candidate' if w is False else 'unresolved_strength'
        out.append({'house':h,'blocker_house':b,'support_mask':sm,'blocker_mask':bm,'grade':('absent','inferior','medium','excellent')[min(s,3)],'status':status,'quarter_exception':'unresolved'})
    return out

def evidence(out,state,inp):
    x=out['birth_longitudes'];return {'sources':SOURCES,'avasthas':{p:avastha(x[p],inp.get('dignities',{}).get(p)) for p in P[:7]},'karakas':karaka_selection(x,inp.get('karaka_policy','tie_exact'),inp.get('strengths')),'argala':{p:argala(state,state.graha_sign(i),p in ('Rahu','Ketu'),inp.get('weakness',{}).get(p)) for i,p in enumerate(P)},'profile':'named candidate; reverse counting and quarter exception require further collation'}
