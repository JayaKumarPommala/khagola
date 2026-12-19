"""SC-I01 P02/P03/P10/P11: shared supplied-time mathematical prerequisites.
No astronomical derivation. All times are rational Ghatis on one continuous axis.
"""
from fractions import Fraction as F
from sc_observe import exact_decimal as q
from core import P,sign
from avastha_next import shayanadi,SHAY
from bphs_pending_004 import third_of_interval
from bphs_pending_002 import special_lagnas

OFFSETS=dict(zip(P[:8],(5,2,2,3,5,3,3,4)))

def substate(planet,number,name_anka):
    if planet not in OFFSETS or type(number) is not int or not 1<=number<=12:raise ValueError('supported graha and state 1..12 required')
    if type(name_anka) is not int or not 1<=name_anka<=5:raise ValueError('supplied name Anka 1..5 required')
    first=(number*number+name_anka)%12; second=(first+OFFSETS[planet])%3
    return {'remainder12':first,'remainder3':second,'state':('Vicheshta','Drishti','Cheshta')[second], 'result':('small','moderate','large')[second],'source':'BPHS 45.34–38; supplied name Anka, Sanskrit witness does not assign Ketu offset'}

def time_facts(sunrise,sunset,next_sunrise,birth,apparent_midnight,sun_at_reference):
    a,b,c,t,m,s=map(q,(sunrise,sunset,next_sunrise,birth,apparent_midnight,sun_at_reference))
    if not a<b<c or c-a!=60 or not a<=t<c or not b<=m<c:raise ValueError('ordered sunrise, sunset, next sunrise and apparent midnight on a normalized 60-Ghati day required')
    elapsed=t-a
    if not 0<=elapsed<60:raise ValueError('elapsed Ghatis must be within 0..60')
    # Midnight distance folded on the 60-Ghati apparent day; no civil clock inference.
    u=(t-m)%60; nata=30-min(u,60-u)
    day=t<b; start,end=(a,b) if day else (b,c)
    return {'nata':nata,'third':third_of_interval(t-start,end-start,day),'birth_phase':'day' if day else 'night','elapsed_ghatis':elapsed,'elapsed_vighatis':elapsed*60,'sun_at_reference':s,'running_ghati':int(elapsed)+1,'special_lagnas':special_lagnas(s,elapsed),'source':'BPHS 27.8–12 and 5.2–8; supplied apparent midnight and sunrise day; twilight classification not derived'}

def apply(prepared,shared):
    if 'time_axis' not in shared:return None
    v=time_facts(**shared['time_axis']); p=prepared['pending_004']
    def assign(target,k,val):
        if k in target and target[k]!=val:raise ValueError('conflicting shared time input: '+k)
        target[k]=val
    # Do not silently overwrite independently supplied twilight classification.
    for k in ('nata','third','birth_phase'):assign(p,k,v[k])
    for k in ('sun_at_reference','elapsed_ghatis'):assign(prepared['pending_002'],k,v[k])
    assign(prepared['pending_007'],'special_lagnas',{k:v[k] for k in ('sun_at_reference','elapsed_ghatis')})
    assign(prepared,'elapsed_vighatis',v['elapsed_vighatis'])
    return v

def avastha_evidence(out,facts,anka):
    if anka is not None and (type(anka) is not int or not 1<=anka<=5):raise ValueError('supplied name Anka 1..5 required')
    x=out['birth_longitudes']; lagna=out['frame_audit']['lagna']; rows={}
    for p in P[:7]:
        n=None if facts is None else shayanadi(x[p],p,x['Moon'],lagna,facts['running_ghati'])
        rows[p]={'number':n,'state':None if n is None else SHAY[n-1],'substate':None if n is None or anka is None else substate(p,n,anka)}
    return rows
