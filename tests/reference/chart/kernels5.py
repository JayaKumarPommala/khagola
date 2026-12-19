"""Checkpoint 5: independent candidate computation; no network or ephemeris."""
from kernels4 import *
from datetime import datetime, timezone
from math import isfinite
YUGA_DAYS=1577917828
PRE_KALI_YEARS=1955880000
APOGEE_REVS={'Sun':387,'Mars':204,'Mercury':368,'Jupiter':900,'Venus':535,'Saturn':39}

def apogees_reference(days,venus_variant=535):
    if venus_variant not in (535,635): raise ValueError('unsupported witness')
    rates={**APOGEE_REVS,'Venus':venus_variant}
    out={p:(F(PRE_KALI_YEARS,4320000000)*r*360+F(days)*r*360/(YUGA_DAYS*1000))%360 for p,r in rates.items()}
    out['Moon']=(90+F(days)*488203*360/YUGA_DAYS)%360
    return out

def apogees(days,venus_variant=535):
    from motion_patterns import apogees as linked
    return linked(days,venus_variant)

def utc_days(instant):
    from binary_numeric import ticks,DAY
    return F(ticks(instant),DAY)

def grahas(days,venus_variant=535):
    import os
    if os.environ.get("SC_PATTERNS") in ("matrix","residue"):
        if os.environ.get("SC_PATTERNS")=="residue":
            from residue_patterns import phases as linked
            return corrected_from_phases(*linked(days,venus_variant,"crt"))
        from matrix_patterns import phases
        return corrected_from_phases(*phases(days,venus_variant))
    from motion_patterns import corrected_ratio, correction_input
    n,d=correction_input(days)
    return corrected_ratio(n,d,venus_variant)

def gmst_phase_reference(instant,longitude):
    if instant.utcoffset() is None or not isfinite(longitude) or abs(longitude)>180:raise ValueError('invalid input')
    u=instant.astimezone(timezone.utc); d=elapsed_days(datetime(2000,1,1,12,tzinfo=timezone.utc),u)
    return (15*(18.697375+24.065709824279*float(d))+longitude)%360

GMST_EPOCH=datetime(2000,1,1,12,tzinfo=timezone.utc)
def gmst_phase(instant,longitude):
    if instant.utcoffset() is None or not isfinite(longitude) or abs(longitude)>180:raise ValueError('invalid input')
    delta=instant.astimezone(timezone.utc)-GMST_EPOCH
    ticks=delta.days*86400000000+delta.seconds*1000000+delta.microseconds
    return (15*(18.697375+24.065709824279*(ticks/86400000000))+longitude)%360

def candidate_lagna(instant,latitude,longitude,ayanamsa,obliquity=23.44):
    if not isfinite(ayanamsa):raise ValueError('explicit finite ayanamsa required')
    return (lagna_geometry(gmst_phase(instant,longitude),latitude,obliquity)-ayanamsa)%360

def ghati_audit():
    return {'parent_ghatis':150,'specified_child_ghatis':12,'twelve_children_ghatis':144,'unallocated_ghatis':6,'equal_child_ghatis':F(25,2),'status':'unresolved; no active ghati result'}

def naisargika():
    return {p:F(60*i,7) for i,p in enumerate(['Saturn','Mars','Mercury','Jupiter','Venus','Moon','Sun'],1)}

def strength_components(x):
    return {p:{'uchcha':uccha(p,x[p]),'naisargika':v,'total_shadbala':None} for p,v in naisargika().items()}

def lord_relationships(a,x,state=None):
    # Candidate exchange and conjunction evidence, not universal Raja/Dhana qualification.
    out=[]
    positions={p:state.graha_sign(i) if state is not None else sign(x[p]) for i,p in enumerate(P)}
    for h in range(1,13):
        for j in range(h+1,13):
            s,t=(a+h-1)%12,(a+j-1)%12;p,q=L[s],L[t]
            if p==q:continue
            if positions[p]==t and positions[q]==s:out.append({'houses':[h,j],'lords':[p,q],'relation':'exchange'})
    return out

def nadi(n):
    if not isinstance(n,int) or not 1<=n<=27:raise ValueError('nakshatra 1..27')
    return ('Adi','Madhya','Antya','Antya','Madhya','Adi')[(n-1)%6]

def nadi_score(a,b):return 8 if nadi(a)!=nadi(b) else 0

def daylight_windows(sunrise,sunset,weekday):
    # Numeric day fractions on a shared local timeline; Sunday=0.
    sunrise,sunset=F(sunrise),F(sunset)
    if not 0<=weekday<=6 or sunset<=sunrise:raise ValueError('invalid daylight')
    span=sunset-sunrise; i=[7,1,6,4,5,3,2][weekday]
    return {'rahu_kalam':[sunrise+i*span/8,sunrise+(i+1)*span/8],'abhijit':[sunrise+7*span/15,sunrise+8*span/15]}

def birth_candidate(birth,selected,latitude,longitude,ayanamsa,venus_variant=535,state_sink=None):
    if selected<birth:raise ValueError('selected date before birth')
    if state_sink is not None and 'feature044_options' in state_sink:
        from feature044 import chart_inputs
        opts=state_sink['feature044_options']
        x,transit,lagna,state_sink['feature044']=chart_inputs(birth,selected,opts['latitude'],opts['longitude'],opts['offset'],venus_variant,opts)
    else:
        x=grahas(utc_days(birth),venus_variant); transit=grahas(utc_days(selected),venus_variant)
        lagna=candidate_lagna(birth,latitude,longitude,ayanamsa)
    a=sign(lagna); age=selected.year-birth.year-((selected.month,selected.day,selected.hour,selected.minute,selected.second)<(birth.month,birth.day,birth.hour,birth.minute,birth.second))
    # Civil anniversary profile; require same fixed offset to avoid silently mixing civil calendars.
    if birth.utcoffset()!=selected.utcoffset():raise ValueError('use same civil offset for anniversary profile')
    days=elapsed_days(birth,selected); elapsed=days/F('365.2425')
    from chakra_bitmap import ChakraBitmap
    state=ChakraBitmap.build(a,x)
    if state_sink is not None:state_sink["natal"]=state;state_sink["lagna"]=lagna
    out=evidence(a,x,age+1,elapsed,state)
    out.update(input_status='experimental classical longitude + modern geometric Lagna with supplied frame offset; not validated unified frame',birth_longitudes=x,transit_longitudes=transit,sade_sati=sade(x['Moon'],transit['Saturn']),strength_components=strength_components(x),exchange_evidence=lord_relationships(a,x,state),ghati_audit=ghati_audit(),subdivision_candidate=ideal_periods(days),venus_apogee_variant=venus_variant,annual_profile='civil anniversary; separate from 360-day profile')
    return out
