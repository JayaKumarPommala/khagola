"""One request-level orchestration of implemented BPHS profiles, not a source promotion.
All kernels receive the same natal bitmap. Shared inputs are explicit and conflicts
are rejected. Legacy endpoints remain available unchanged.
"""
from fractions import Fraction
from classical_text_workers import evidence
from core import P
from sc_observe import exact_decimal as q

MODULES=('pending_002','pending_004','pending_005','pending_006','pending_007','pending_008','pending_009','pending_010','pending_011')
SHARED=('qualified_nature','strength_tiers','strengths','dignities','karaka_policy','special_lagnas','argala_subperiod_sign','time_axis','name_anka','weekday_lord','vela_lagnas','war_contests')

def prepare(inputs,days):
    if inputs is None:inputs={}
    if not isinstance(inputs,dict):raise ValueError('bphs_inputs must be an object')
    allowed=set(MODULES)|{'shared','precision_cycle','elapsed_vighatis','time_parts','rays'}
    if set(inputs)-allowed:raise ValueError('unknown BPHS input keys: '+', '.join(sorted(set(inputs)-allowed)))
    shared=inputs.get('shared',{})
    if not isinstance(shared,dict) or set(shared)-set(SHARED):raise ValueError('invalid shared BPHS inputs')
    prepared={k:inputs[k] for k in ('precision_cycle','elapsed_vighatis','time_parts','rays') if k in inputs}
    for name in MODULES:
        v=inputs.get(name,{})
        if not isinstance(v,dict):raise ValueError(name+' must be an object')
        prepared[name]=dict(v)
    def set_fact(m,k,v):
        dest=prepared[m] if m else prepared
        if k in dest and dest[k]!=v:raise ValueError('conflicting shared BPHS input: '+str(m)+'.'+k)
        dest[k]=v
    for k in ('qualified_nature','strength_tiers'):
        if k in shared:set_fact(None,k,shared[k])
    if 'qualified_nature' in shared:
        for m in ('pending_004','pending_010'):set_fact(m,'nature',shared['qualified_nature'])
    if 'strengths' in shared:
        for m in ('pending_002','pending_006','pending_007'):set_fact(m,'strengths',shared['strengths'])
    if 'dignities' in shared:
        for m in ('pending_006','pending_008'):set_fact(m,'dignities',shared['dignities'])
    if 'karaka_policy' in shared:
        for m in ('pending_006','pending_007'):set_fact(m,'karaka_policy',shared['karaka_policy'])
    if 'special_lagnas' in shared:
        s=shared['special_lagnas']
        if not isinstance(s,dict) or set(s)!={'sun_at_reference','elapsed_ghatis'}:raise ValueError('special_lagnas requires supplied Sun and elapsed Ghatis')
        for k,v in s.items():set_fact('pending_002',k,v)
        set_fact('pending_007','special_lagnas',s)
    if 'argala_subperiod_sign' in shared:set_fact('pending_008','active_sign',shared['argala_subperiod_sign'])
    for m in ('pending_005','pending_010'):
        if 'elapsed_days' in prepared[m] and q(prepared[m]['elapsed_days'])!=days:raise ValueError('elapsed_days conflicts with request dates')
        prepared[m]['elapsed_days']=days
    if 'vimshottari' in prepared['pending_005']:
        v=dict(prepared['pending_005']['vimshottari'])
        if 'elapsed_days' in v and q(v['elapsed_days'])!=days:raise ValueError('Vimshottari elapsed_days conflicts with request dates')
        v['elapsed_days']=days;prepared['pending_005']['vimshottari']=v
    from bphs_input_bridge import apply
    facts=apply(prepared,shared)
    if "weekday_lord" in shared or "vela_lagnas" in shared:
        if facts is None or "weekday_lord" not in shared:raise ValueError("Vela requires shared time axis and weekday lord")
        from bphs_precision import WEEK,VELA
        from bphs_completion_014 import vela_inputs
        set_fact(None,"time_parts",vela_inputs(shared["time_axis"],shared["weekday_lord"],shared.get("vela_lagnas")))
    if 'war_contests' in shared:
        from bphs_completion_015 import war_adjustments
        derived=war_adjustments(shared['war_contests'])
        supplied=prepared['pending_004'].get('war',{})
        if any(k not in derived or v is None or q(v)!=derived[k] for k,v in supplied.items()):raise ValueError('conflicting war strengths')
        prepared['pending_004']['war']=derived
    return prepared

def calculate_all(out,state,days,inputs=None):
    prepared=prepare(inputs,days)
    result=evidence(out,state,prepared)
    from bphs_input_bridge import time_facts,avastha_evidence
    shared=(inputs or {}).get("shared",{})
    if "time_axis" in shared or "name_anka" in shared:
        facts=time_facts(**shared["time_axis"]) if "time_axis" in shared else None
        result["shared_time_evidence"]={"facts":facts,"shayanadi":avastha_evidence(out,facts,shared.get("name_anka"))}
    # Keep candidate variants separate; use the selected contribution-list profile
    # consistently for its own interpretation, never overwrite the legacy counts.
    selected=result['pending_009']['ashtaka_selected']
    result['integration']={'iteration':'SC-I01','modules':list(MODULES),'elapsed_days':days,
        'references':list(state.anchors),'active_sign':out['active_sign'],'life_year':out['life_year'],
        'grahas':list(P),'scope':'All implemented BPHS extensions executed; unresolved source variants and missing prerequisites preserved.',
        'legacy_sarva':out['ashtakavarga']['sarva'],'selected_sarva':selected['sarva'],
        'selected_profile':selected['profile'],'source_authentication_complete':False,
        'missing_inputs':{'special_lagnas':result['pending_002']['special_lagnas'] is None,
            'vimshottari_traversal':result['pending_005']['vimshottari'] is None,
            'shadbala_totals':[p for p,r in result['pending_004']['shadbala'].items() if r['total'] is None],
            'bhava_bala_totals':[r['house'] for r in result['pending_004']['bhava_bala'] if r['total'] is None],
            'ray_inputs':[p for p in P[:7] if p not in result['pending_011']['rays']]}}
    return result
