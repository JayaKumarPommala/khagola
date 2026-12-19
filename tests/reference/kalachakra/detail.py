"""Comparisons, source context and exact proportional subdivisions for SC-I01."""
from fractions import Fraction as F
from .domain import S,P,L
from .engine import at,row,years,WIDTH
from .evidence import M49,M64,M65,V49,V64,V65
from .domain import natural
from .gati import step,transition

LEVELS=('Pratyantardaśā','Sūkṣma','Prāṇa')
CARDINAL=('east','south','west','north')
STRENGTH=('south','north','south','east','east','north','west',None,None)

def children(w,idx,start,end,span):
    """Partition a parent exactly. Start at its own occurrence, including repeats."""
    left=start
    for k in range(9):
        slot=(idx+k)%9
        s=at(w,slot)
        right=left+(end-start)*F(years(s),span)
        yield slot,S[s],left,right
        left=right

def subdivisions(r):
    w=r['row_bits']
    t=r['elapsed_years']
    idx=r['minor_index']
    _,lo,hi=r['minor']
    for level in LEVELS:
        idx,name,lo,hi=next(v for v in children(w,idx,lo,hi,r['row_years']) if t<v[3])
        yield dict(level=level,slot=idx+1,sign=name,start=lo,end=hi)

def compare(r):
    # Compare at the end of the current row, holding the age/year scale fixed.
    w=r['row_bits']
    end=r['major'][2]+sum(years(at(w,i)) for i in range(r['index']+1,9))
    p=r['active_pada']-1
    variants={}
    for policy in WIDTH:
        q=step(p,policy)
        nw=row(q)
        a,b=at(w,8),at(nw,0)
        variants[policy]=dict(pada=q+1,first=S[b],second=S[at(nw,1)],
            entry=transition(a,b,at(w,7),at(nw,1)))
    return dict(at_year=end,from_sign=S[at(w,8)],options=variants)

def parallels(r):
    a=S.index(r['table_division'])
    slot=r['table_slot']-1
    j=P.index(r['evidence']['minor_lord'])
    x,y=M49[a][slot],M65[a][slot]
    notes=[]
    if (a,slot)==(9,6):notes.append('49.29 damaged reading')
    if a==9 and j in (0,6):notes.append('64.41 and 64.44 both name Saturn. Sun unassigned.')
    if (a,j) in ((5,3),(8,3)):notes.append('Mercury per Mishra commentary or text')
    return dict(basis='direct' if r['savya'] else 'reflected comparison only',
                division=S[a],slot=slot+1,ch49=(V49[a],x),ch65=(V65[a],y),
                ch64=(V64[a],M64[a][j]),equal_tags=x==y,notes=tuple(notes),
                saturn_variants=(('64.41','displacement'),('64.44','paternal kin, illness and authority'))
                     if (a,j)==(9,6) else ())

def context(r):
    s=S.index(r['major'][0])
    pair=r['sources']['pair']
    votes={'contextual':r['entry'],'leo_to_cancer':pair==(5,4),
           'either_direction':pair in ((4,5),(5,4))}
    strength={g:STRENGTH[i] for i,g in enumerate(P) if r['occupants']>>i&1}
    lord=r['lord'];minor=r['evidence']['minor_lord']
    other={-1:'enemy',0:'neutral',1:'friend',2:'same'}[natural(lord,minor)]
    return dict(subperiods=tuple(subdivisions(r)),extension='BPHS 51.1–2 proportional recursion, experimental for Kālachakra',
                rollover=compare(r),table=parallels(r),markati=votes,
                relation_major_to_minor=other,relation_asymmetric=other!=r['evidence']['relation'],
                directions=dict(sign=CARDINAL[s%4],sign_basis='inferred from water triplicity' if s==3 else 'BPHS 4',lord_strength=STRENGTH[P.index(lord)],
                    occupant_strength=strength,pair_passage=r['sources']['passage_114_119']),
                node_mask=r['occupants']&384,
                reading_scope='Historical annotations only. No synthesized prognosis or prescribed remedy.')
