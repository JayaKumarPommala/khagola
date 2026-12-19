"""Exact rational phase decomposition of existing SC-I01 motion model.
No physical observations. Corrected candidates retain original float evaluation order.
"""
from fractions import Fraction as F
from math import gcd,lcm
from types import MappingProxyType
YUGA=1577917828
PRE=1955880000
REV=MappingProxyType(dict(zip(('Sun','Moon','Mars','Mercury_sighrocca','Jupiter','Venus_sighrocca','Saturn','Rahu'),(4320000,57753336,2296832,17937060,364220,7022376,146568,-232238))))
APO=MappingProxyType({'Sun':387,'Mars':204,'Mercury':368,'Jupiter':900,'Venus':535,'Saturn':39})
# Phase in turns = offset + rate * days, reduced rational constants.
def compile_phase(offset,rate):
    d=lcm(offset.denominator,rate.denominator)
    return offset.numerator*(d//offset.denominator),rate.numerator*(d//rate.denominator),d
MEAN=MappingProxyType({k:compile_phase(F(1,2) if k=='Rahu' else F(0),F(r,YUGA)) for k,r in REV.items()})
APOGEE=MappingProxyType({v:MappingProxyType({**{k:compile_phase(F(PRE*r,4320000000),F(r,YUGA*1000)) for k,r in dict(APO,Venus=v).items()},'Moon':compile_phase(F(1,4),F(488203,YUGA))}) for v in (535,635)})
def phase(comp,n,d):
    from bit_core import phase_fields
    return F(*phase_fields(comp,n,d))
def means(days):
    state=mean_state(days)
    return {k:F(*state.degree_pair(i)) for i,k in enumerate(MEAN)}
def apogees(days,variant=535):
    if variant not in APOGEE:raise ValueError('unsupported witness')
    t=F(days);n,d=t.numerator,t.denominator
    from packed_apogee import ApogeeState
    state=ApogeeState(n,d,variant)
    return {k:F(*state.degree_pair(i)) for i,k in enumerate(("Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"))}
def integer_day_period(comp):
    _,r,d=comp;return d//gcd(abs(r),d)
def exact_period(comp):
    _,r,d=comp;return F(d,abs(r))
def correction_dependencies():
    from core import P
    return {p:('Sun' if p in ('Mercury','Venus') else p,p,None if p in P[:2] else p+'_sighrocca' if p in ('Mercury','Venus') else 'Sun') for p in P[:7]}


def mean_state_ratio(n,d=1):
    from packed_motion import CompressedMeanState
    return CompressedMeanState(n,d)

def mean_state_ticks(ticks):
    from packed_motion import CompressedMeanState
    return CompressedMeanState.from_ticks(ticks)

def mean_state(days):
    from packed_motion import CompressedMeanState as MeanState
    if type(days) is int:return MeanState(days)
    if isinstance(days,F):return MeanState(days.numerator,days.denominator)
    t=F(days);return MeanState(t.numerator,t.denominator)

# Direct integer-to-correction boundary; no intermediate mean/apogee maps.
def correction_input(days):
    if type(days) is int:return days,1
    if isinstance(days,F):return days.numerator,days.denominator
    t=F(days);return t.numerator,t.denominator

def apogee_degrees(p,n,d,variant=535):
    from bit_core import phase_fields
    a,b=phase_fields(APOGEE[variant][p],n,d)
    return a/b

def corrected_ratio(n,d=1,variant=535):
    """Preserve existing float correction order. Exact nodes decoded only into final result."""
    from kernels3 import corrected
    from packed_motion import CompressedMeanState
    if variant not in APOGEE:raise ValueError('unsupported witness')
    import os
    mode=os.environ.get("SC_MANDA")
    if mode == "corrected_bitmap":
        from corrected_bitmap import CorrectedBitmap
        return CorrectedBitmap(n,d,variant).legacy_output()
    if mode == "sighra_integer":
        from packed_apogee import JointMotionState
        from packed_sighra import corrected_ticks,OUT
        joint=JointMotionState(n,d,variant)
        out={p:corrected_ticks(i,joint)*360/OUT for i,p in enumerate(("Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"))}
        out["Rahu"]=F(*joint.mean_degree_pair(7));out["Ketu"]=F(*joint.mean_degree_pair(8))
        return out
    if mode in ("guarded","polynomial","tuned","short","native"):
        from packed_apogee import JointMotionState
        from manda_fast import corrected_state, manda_turn
        if mode=="polynomial":
            from manda_poly import manda_turn
        if mode=="tuned":
            from manda_tuned import manda_turn
        if mode=="short":
            from manda_short import manda_turn
        if mode=="native":
            from manda_native import manda_turn
        joint=JointMotionState(n,d,variant)
        out={p:corrected_state(i,p,joint,manda_turn) for i,p in enumerate(("Sun","Moon","Mars","Mercury","Jupiter","Venus","Saturn"))}
        out["Rahu"]=F(*joint.mean_degree_pair(7));out["Ketu"]=F(*joint.mean_degree_pair(8))
        return out
    state=CompressedMeanState(n,d)
    from packed_apogee import ApogeeState
    apo=ApogeeState(n,d,variant)
    integer_manda=mode in ("integer","precision")
    if integer_manda:
        if mode=="precision":
            from manda_precision import corrected_mixed
        else:
            from packed_manda import corrected_mixed
    sun=state.degree_float(0)
    out={}
    for i,p in enumerate(('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn')):
        inner=i==3 or i==5
        base=sun if inner or i==0 else state.degree_float(i)
        u=None if i<2 else state.degree_float(i) if inner else sun
        out[p]=corrected_mixed(i,p,base,apo.degree_float(i),u) if integer_manda else corrected(p,base,apo.degree_float(i),u)
    out['Rahu']=F(*state.degree_pair(7));out['Ketu']=F(*state.degree_pair(8))
    return out
