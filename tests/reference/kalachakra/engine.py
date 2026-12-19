"""Kālachakra timing. Angles in degrees, elapsed in daśā years, signs zero-based."""
from fractions import Fraction as F
from .domain import S, L, P, norm, house, dasha
from .domain import exact_decimal
from . import diagnostics as diag

YEARS = 0x5108a3c125aa607

def years(s):
    return (YEARS >> (5*s)) & 31

def row(p):
    """Global zero-based pada -> nine four-bit sign codes, earliest low."""
    if type(p) is not int or not 0 <= p < 108:
        raise ValueError('pada index outside 0..107')
    family = (p >> 2) % 6
    reverse = family >= 3
    q = (p & 3) ^ (3 if reverse else 0)
    offset = 9*q + 12*(family in (1,3))
    word = 0
    for i in range(9):
        j = (offset + (8-i if reverse else i)) % 24
        s = j if j < 12 else (19-j) % 12
        if j in (15,16):
            s = 7-s
        word |= s << (4*i)
    return word

def at(word,i):
    return (word >> (4*i)) & 15

def total(word):
    return sum(years(at(word,i)) for i in range(9))

from .gati import DEFAULT_POLICY, WIDTH, step, transition, annotations

CIVIL_YEAR = F('365.2425')

def year_days(policy):
    return 360 if policy=='tutorial' else CIVIL_YEAR

def division(p):
    return (7-p)%12 if p//12%2 else p%12

def endpoints(p,w):
    first = 8*(p//12%2)
    return S[at(w,first)], S[at(w,8-first)]

def balance_fraction(pos,balance):
    """Time methods accept elapsed and total ghatis for the entire birth star."""
    if balance is None:
        return pos-int(pos)
    if not isinstance(balance,dict) or set(balance)!={'method','elapsed','total'}:
        raise ValueError('Supply method, elapsed and total star ghatis')
    method=balance['method']
    if method not in ('mean15','actual'):
        raise ValueError('Unknown birth balance method')
    elapsed,span=map(exact_decimal,(balance['elapsed'],balance['total']))
    if not 0<=elapsed<span:
        raise ValueError('Elapsed star time must be within its positive duration')
    quarter=span/4
    if elapsed//quarter != int(pos)%4:
        raise ValueError('Time and Moon longitude identify different quarters')
    part=(elapsed%quarter)/(15 if method=='mean15' else quarter)
    if part>=1:
        raise ValueError('Mean divisor exhausts the birth row. Use actual duration.')
    return part

def _civil_origin(result,birth):
    from datetime import datetime
    clock=F(0)
    if isinstance(birth,datetime):
        if result['policy']!='tutorial':
            seconds=birth.hour*3600+birth.minute*60+birth.second
            clock=F(seconds*1000000+birth.microsecond,86400000000)
        birth=birth.date()
    return birth,clock

def _rounding_window(result,digits):
    """Bounds in days for a fixed occurrence, with the birth pada known."""
    if type(digits) is not int or not 0<=digits<=30:
        raise ValueError('fraction_digits must be 0..30')
    if result['balance_method']!='angular':
        raise ValueError('angular balance required')
    span=total(row(result['birth_pada']-1))
    fraction=result['birth_elapsed']/span
    half=F(1,2*10**digits)
    scale=span*result['year_days']
    # A larger fraction advances the boundary. Conservatively include
    # rounding ties, but a known pada cannot have elapsed fraction 1.
    return min(half,1-fraction)*scale,min(half,fraction)*scale,half*scale

@diag.traced
def projected_dates(result,birth,*,fraction_digits=None):
    """Without precision metadata, return the original ISO date pairs.

    fraction_digits describes a nearest-rounded elapsed fraction of a
    known birth pada, never the number of decimal places in degrees.
    With it, return date bounds for the same selected period occurrences.
    """
    from datetime import timedelta
    birth,clock=_civil_origin(result,birth)
    if diag.enabled():
        diag.boundary(result,clock)
    def iso(days):
        return (birth+timedelta(days=days//1)).isoformat()
    if fraction_digits is None:
        return {key:tuple(iso(clock+x*result['year_days']) for x in result[key][1:])
                for key in ('major','minor')}
    early,late,_=_rounding_window(result,fraction_digits)
    def project(x):
        center=clock+x*result['year_days']
        lo,hi=iso(center-early),iso(center+late)
        return dict(nominal=iso(center),earliest=lo,latest=hi,
                    date=lo if lo==hi else None,ambiguous=lo!=hi)
    return {key:tuple(project(x) for x in result[key][1:]) for key in ('major','minor')}

@diag.traced
def timing(moon, elapsed=0, *, policy=DEFAULT_POLICY,balance=None):
    requested=policy
    if policy=='tutorial':
        policy='family'
    if not isinstance(policy,str) or policy not in WIDTH:
        raise ValueError('unknown continuation policy')
    t = exact_decimal(elapsed)
    if t < 0:
        raise ValueError('negative age')
    pos = norm(moon)*3/10
    p = int(pos)
    w = row(p)
    span = total(w)
    birth=p
    natal_pair=endpoints(p,w)
    consumed=balance_fraction(pos,balance)*span
    if diag.enabled():
        diag.emit('birth_balance',policy=requested,method=balance['method'] if balance else 'angular',
                  birth_pada=birth+1,row_years=span,elapsed_fraction=consumed/span,
                  elapsed_row_years=consumed,days_per_arcsecond=F(span,12000)*year_days(requested)
                  if balance is None else None)
    start=-consumed
    # Each complete four-row block spans 354 years.
    previous = None
    period = span if policy=="repeat" else 354*(WIDTH[policy]//4)
    cycles = (t-start)//period
    if cycles:
        start += cycles*period
        if policy=="family" and p%12>=8:
            p-=8 if p%24<12 else 4
        previous = at(row(step(p,policy,-1)),8)
    while t >= start+span:
        previous = at(w,8)
        start += span
        p = step(p,policy)
        w = row(p)
        span = total(w)
    for i in range(9):
        s = at(w,i)
        end = start+years(s)
        if t < end:
            break
        previous,start = s,end
    before = at(w,i-2) if i>=2 else at(row(step(p,policy,-1)),7+i)
    after = at(w,i+1) if i<8 else at(row(step(p,policy)),0)
    g = transition(previous,s,before,after)
    sub = start
    for k in range(9):
        j = (i+k)%9
        b = at(w,j)
        stop = sub + F(years(s)*years(b),span)
        if t < stop:
            break
        sub = stop
    rev = (p//12)%2
    active_pair=endpoints(p,w)
    selected=natal_pair if requested=='tutorial' else active_pair
    if diag.enabled():
        diag.emit('selection',active_pada=p+1,major=S[s],minor=S[b],major_slot=i+1,
                  minor_slot=j+1,gati=g,previous=S[previous] if previous is not None else None,
                  major_start=start,major_end=end,minor_start=sub,minor_end=stop,
                  contained=start<=sub<=t<stop<=end)
    return dict(birth_pada=birth+1,active_pada=p+1,savya=not rev,
                year_days=year_days(requested),continuation=policy,
                balance_method=balance['method'] if balance else 'angular',
                birth_elapsed=consumed,birth_division=S[birth%12],
                birth_table_division=S[division(birth)],table_division=S[division(p)],
                table_slot=9-i if rev else i+1,minor_table_slot=9-j if rev else j+1,
                minor_offset=k,elapsed_years=t,
                natal_anchors=natal_pair,active_anchors=active_pair,
                anchor_basis='natal' if requested=='tutorial' else 'active',
                deha=selected[0],jiva=selected[1],row_bits=w,
                row_years=span,index=i,major=(S[s],start,end),remaining=end-t,
                minor_index=j,minor=(S[b],sub,stop),entry=g,policy=requested,
                sources=annotations(previous,s,g,not rev))

@diag.traced
def chart(state,moon,elapsed=0,*,policy=DEFAULT_POLICY,natal=None,balance=None,vimshottari=dasha):
    if state.graha_sign(1) != int(norm(moon)//30):
        raise ValueError('Moon sign disagrees with bitmap')
    result = timing(moon,elapsed,policy=policy,balance=balance)
    for basis in ('natal','active'):
        result[basis+'_occupants']=tuple(state.occupants(S.index(a)) for a in result[basis+'_anchors'])
    s = at(result['row_bits'],result['index'])
    result.update(anchor_occupants=result[result['anchor_basis']+'_occupants'],
                  houses=tuple(house(s,a) for a in state.anchors),
                  occupants=state.occupants(s),aspectors=state.aspects(s),
                  lord=L[s],lord_sign=S[state.graha_sign(P.index(L[s]))],
                  vimshottari=vimshottari(moon,result['elapsed_years']*result['year_days']/CIVIL_YEAR,2))
    from .rules import rules
    result['rules']=rules(state,moon,result,s,natal)
    from .evidence import evidence
    result['evidence']=evidence(result)
    from .detail import context
    result['detail']=context(result)
    if diag.enabled():
        for child in result['detail']['subperiods']:
            diag.emit('subdivision',level=child['level'],sign=child['sign'],
                      slot=child['slot'],start=child['start'],end=child['end'])
    return result
