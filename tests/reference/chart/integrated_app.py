"""SC-I01 consolidated application; standard-library runtime, explicit candidate profiles."""
from classical8 import *
from ay_research2 import research_metadata
from ay_research3 import metadata as ay3_metadata
from master_kernels import akriti_candidates, ayana, luminary_cheshta
from next_kernels import nabhasa_all, lord_verse_index, strength_total
from r3_rules import functional, vedha, moola
from r4_rules import career_lord, ghati_profiles, MYTHOLOGY
from r5_rules import all_lord_themes
from r6_rules import evidence as r6_evidence
from frozen_requirements import validate_result
from chakra_concepts import snapshot
from chakra_bitmap import ChakraBitmap
from http.server import BaseHTTPRequestHandler, ThreadingHTTPServer
from pathlib import Path
import json
ROOT=Path(__file__).parent
THEMES=['Identity and self','Wealth and family','Skills and initiative','Home and property','Education and children','Service and obligations','Partnership','Transformation and research','Learning and dharma','Career and standing','Gains and networks','Expenditure and reflection']
def _calculate(d):
    from shared_evidence import POOL
    pool=POOL.get()
    if pool is not None:pool.clear()
    b=datetime.fromisoformat(d['birth']); t=datetime.fromisoformat(d['selected'])
    if b.utcoffset() is None or t.utcoffset() is None: raise ValueError('Explicit UTC offsets required')
    if t<b: raise ValueError('Selected date precedes birth')
    age=t.year-b.year; age-=t<anniversary(b,age+1)
    if not 0<=age<120: raise ValueError('Life year must be 1–120')
    # preserve previous engine, reconcile civil anniversary index including leap birth
    state_sink={}
    if d.get("feature_profile") in ("native044","native045","native046","native047","native048","native049","native050","native051","native052","native053"):
        state_sink["feature044_options"]=d
        d={**d,**dict.fromkeys(("bphs_integrated","chapter74_details","classical_completion_details","classical_pending_details","source_worker_details","interpretation_details","qualified_interpretation_details","classical_text_details"),True)}
    out=compute8(d,state_sink); state=state_sink["natal"]; x=out['birth_longitudes']; tr=out['transit_longitudes']; a=state.anchors[0]
    refs=state.anchors; h=age%12
    active,active_houses=state.annual(age+1)
    out.update(active_sign=active,active_houses=list(active_houses),life_year=age+1,cycle=age//12+1,completed_age=age)
    cl=out["classical8"]["sudarshana_candidate"]
    if cl["year"]!=age+1:cl=classical(a,x,age+1,nature8(x,state),state)
    out['classical8']['sudarshana_candidate']=cl;out['classical_sudarshana']=cl
    out['reading_evidence']=[{'reference':name,'selected':out['rings'][j][out['active_sign']]} for j,name in enumerate(('Lagna','Chandra','Surya'))]
    out['readings']={mode:[{'reference':row['reference'],'eligible':row['eligible'],'theme':THEMES[house(s,refs[j])-1], 'evidence':row['houses'][(s-refs[j])%12]} for j,row in enumerate(cl['rings']) for s in [(a+h)%12 if mode=='sign' else (refs[j]+h)%12]] for mode in ('sign','house')}
    out['graha_details']={p:{'longitude':x[p],'transit':tr[p],**divisions(x[p]),'dignity':dignity(p,x[p]) if p in EX else 'school-dependent','houses':[house(state.graha_sign(i),r) for r in refs]} for i,p in enumerate(P)}
    out['selected_panchanga']=panchanga(tr['Sun'],tr['Moon']);out['selected_panchanga']['civil_weekday']=t.strftime('%A');out['selected_panchanga']['vara_status']='sunrise convention requires supplied sunrise'
    out['compatibility']=None
    if d.get('partner_moon') not in (None,''):
        moon=F(str(d['partner_moon']));
        if not 0<=moon<360: raise ValueError('Partner Moon longitude must be 0–360 degrees, exclusive of 360')
        role=d.get('matching_role','bride');
        if role not in ('bride','groom'):raise ValueError('Invalid matching role')
        out['compatibility']=matching(x['Moon'],moon) if role=='bride' else matching(moon,x['Moon'])
    out['muhurta']=None
    if d.get('sunrise') or d.get('sunset'):
        def minute(v):
            h,m=map(int,v.split(':'));
            if not (0<=h<24 and 0<=m<60):raise ValueError('Invalid local time')
            return h*60+m
        rise=minute(d['sunrise']); sunset=minute(d['sunset']); out['muhurta']={'units':'local minutes after midnight','profile':'supplied mathematical daylight boundaries',**daylight_windows(rise,sunset,(t.weekday()+1)%7)}
    out['mythology']={'Sun':'Birth not specified in transcripts; teacher of Hanuman in popular account','Moon':'Atri’s light; directional goddesses; Brahma Purana','Mars':'Shiva and Earth; alternative Varaha and Earth','Mercury':'Chandra and Tara; Vishnu Purana','Jupiter':'Teacher of Devas; birth not specified','Venus':'Teacher of Asuras; birth not specified','Saturn':'Surya and Chhaya; Markandeya Purana','Rahu':'Svarbhanu’s immortal head in later tradition','Ketu':'Svarbhanu’s body in later tradition'}
    out['limitations']=['Five planetary correction sequences lack independent final-longitude validation.','Lagna uses supplied frame offset and modern geometry; unified classical frame unresolved.','Ghati subdivision and calendar conventions unresolved.','Full Shadbala, Bhava Bala, Yoga/Dosha catalogue, alternative Dashas, Argala and rule precedence incomplete.','Compatibility is a candidate scoring profile, not a relationship recommendation.','No final predictive judgment.']
    out['ayurdaya_research']=research_metadata()
    out['strength_research_ay3']=ay3_metadata()
    out['master_conditional']={'akriti':akriti_candidates(a,[sign(x[p]) for p in P[:7]]),'profile':'exact occupied sign sets; geometric candidates only','ayana':None,'complete_shadbala':None}
    out["next_classical"]={"nabhasa":nabhasa_all(a,x),"lord_verse_index":lord_verse_index(a,x),"shadbala_total":strength_total({}),"status":"candidate patterns and verse locators; not full interpretation"}
    out["r3_classical"]={"functional":functional(a),"vedha":vedha(sign(x["Moon"]),{p:sign(tr[p]) for p in P[:7]}),"moolatrikona":{p:moola(p,x[p]) for p in P[:7]}}
    out["r4_classical"]={"career_lord":career_lord(a,x),"ghati_profiles":ghati_profiles(),"mythology_sources":MYTHOLOGY,"reconciliation":"conditional kernel only; no automatic final judgment"}
    out["r5_house_lord_themes"] = all_lord_themes(a,x)
    out["r6_strength_evidence"] = r6_evidence(x,out["classical8"]["nature"])
    out["frozen_contract"] = validate_result(out)
    out["chakra_concepts"] = snapshot(out,d["birth"],d["selected"],validated=True)
    out["chakra_bitmap"]={"natal":state.metadata(),"transit":ChakraBitmap.build(a,tr).metadata(),"status":"shared structural masks; numerical rules unchanged"}
    if d.get('binary_diagnostics') is True:
        from binary_numeric import pack_angles,ticks,paksha_units,angle_at,flags
        w=pack_angles(x)
        out['binary_numeric']={'natal_longitude_hex':hex(w),'transit_longitude_hex':hex(pack_angles(tr)), 'birth_ticks':ticks(b),'selected_ticks':ticks(t),'paksha_numerator':paksha_units(angle_at(w,0),angle_at(w,1)),'paksha_denominator':10800000,'mangal_flags':flags(out['mangal'].values()),'status':'quantized diagnostic only; exact rules remain authoritative'}
    if d.get('chapter74_details') is True:
        from chakra_periods import chapter74
        dt=t-b
        days=F(dt.days)+F(dt.seconds,86400)+F(dt.microseconds,86400000000)
        out['chapter74_details']=chapter74(state,days,nature8(x,state))
    if d.get("classical_completion_details") is True:
        from classical_completion import integrated_evidence, four_level_evidence
        out["classical_completion_details"]=integrated_evidence(out,state)
        out["classical_completion_details"]["timing"]=four_level_evidence(state,elapsed_days(b,t),nature8(x,state))
    if d.get("classical_pending_details") is True:
        from classical_pending import integrated_pending, classical_lagna_evidence
        out["classical_pending_details"]=integrated_pending(out,state,b,elapsed_days(b,t)/F('365.2425'),d.get('classical_inputs'))
        out["classical_pending_details"]["classical_lagna"]=classical_lagna_evidence(x['Sun'],d.get('classical_inputs') or {})
    if d.get("source_worker_details") is True:
        from source_workers import evidence
        out["source_worker_details"]=evidence(out,state,b,t,d.get('classical_inputs'))
    if d.get("interpretation_details") is True:
        from interpretation import build
        out["interpretation_details"]=build(out,state)
    if d.get("qualified_interpretation_details") is True:
        from interpretation_finish import build as qualified_build
        out["qualified_interpretation_details"]=qualified_build(out,state,b,elapsed_days(b,t)/F('365.2425'),d.get('classical_inputs'))
    if d.get("classical_text_details") is True:
        from classical_text_workers import evidence as text_evidence
        out["classical_text_details"]=text_evidence(out,state,d.get("classical_text_inputs"))
    if d.get('bphs_integrated') is True:
        from bphs_integrated import calculate_all
        if d.get('response_profile','full')!='full':raise ValueError('Integrated BPHS requires full response')
        inputs=d.get('bphs_inputs')
        if d.get('feature_profile')=='native045':
            from feature045 import prerequisites
            inputs,out['automatic_prerequisites045']=prerequisites(b,d,state_sink['feature044'])
        if d.get('feature_profile')=='native046':
            from feature046 import derive
            inputs,out['automatic_prerequisites046']=derive(b,d,state_sink['feature044'],out)
        if d.get('feature_profile')=='native047':
            from feature047 import derive
            inputs,out['automatic_prerequisites047']=derive(b,d,state_sink['feature044'],out)
        if d.get('feature_profile')=='native048':
            from feature048 import derive
            inputs,out['automatic_prerequisites048']=derive(b,d,state_sink['feature044'],out)
        if d.get('feature_profile')=='native049':
            from feature049 import derive
            inputs,out['automatic_prerequisites049']=derive(b,d,state_sink['feature044'],out)
        if d.get('feature_profile') in ('native050','native051','native052','native053'):
            from feature050 import derive
            inputs,out['automatic_prerequisites050']=derive(b,d,state_sink['feature044'],out)
            if d.get('feature_profile') in ('native051','native052','native053'):
                from classical051 import motion_bridge
                out['automatic_prerequisites050']['motion051']=motion_bridge(b,d,inputs,out)
        if d.get('feature_profile') in ('native052','native053'):
            verdicts=d.get('war_pair_verdicts',{})
            if d.get('feature_profile')=='native053':
                from classical053 import resolve
                verdicts,out['symbolic_war053']=resolve(d.get('war_symbolic_pairs'),verdicts)
            inputs.setdefault('pending_004',{})['war_pair_verdicts052']=verdicts
        out['bphs_integrated']=calculate_all(out,state,elapsed_days(b,t),inputs)
    if d.get('feature_profile') in ('native050','native051','native052','native053') or d.get('classical_gate050') is True:
        from classical050 import packed_evidence,supplied_aspects,epoch_audit
        supplied=(inputs or {}).get('pending_004',{}) if d.get('bphs_integrated') is True else {}
        known,words=supplied_aspects(supplied.get('chakra_aspect_masks',{}))
        out['classical_gate050']=packed_evidence(state,age+1,known,words)
        out['classical_gate050']['epoch']=epoch_audit()
    if d.get('feature_profile') in ('native051','native052','native053') or d.get('classical_gate051') is True:
        from classical051 import root_epoch,varga_evidence
        out['classical_gate051']={'epoch':root_epoch(),'varga':varga_evidence(out)}
        if d.get('feature_profile') in ('native051','native052','native053') and 'bphs_integrated' in out:
            from classical051 import war_basis_evidence
            out['classical_gate051']['war_basis']=war_basis_evidence(out)
    if d.get('feature_profile') in ('native052','native053') or d.get('classical_gate052') is True:
        from classical052 import evidence
        out['classical_gate052']=evidence(out,d.get('war_pair_verdicts'))
    if d.get('feature_profile')=='native053':
        from classical053 import evidence
        if 'bphs_integrated' not in out and ('war_symbolic_pairs' in d or 'war_pair_verdicts' in d):
            raise ValueError('war qualification requires integrated BPHS')
        out['classical_gate053']=evidence(out,out.get('symbolic_war053'))
    if "feature044" in state_sink:
        out["native044"]=state_sink["feature044"]
        out["input_status"]="V043 native mathematical profile; BPHS source qualifications remain explicit"
    if 'kala_policy' in d or 'kala_balance' in d:
        from core import kalachakra
        if d.get('response_profile','full')!='full':
            raise ValueError('Kālachakra requires full response')
        from kalachakra import year_days,projected_dates
        mode=d.get('kala_policy','family')
        from kalachakra import diagnostics as diag
        from contextlib import nullcontext
        with diag.accuracy_trace(source='birth_model') if diag.enabled() else nullcontext():
            kc=kalachakra(state,x['Moon'],F(elapsed_days(b,t))/year_days(mode),
                          policy=mode,natal=x,balance=d.get('kala_balance'))
            kc['projected_dates']=projected_dates(kc,b)
        kc['detail']['yoga_context']={
            'basic':out.get('yogas',[]),'qualified':out['classical8']['yoga'],
            'scope':'Natal formations, without inferred period activation'}
        out['kalachakra']=kc
    return out
from sc_observe import Trace, audit, calculation_scope
import os, time, logging

def calculate(d):
    start=time.perf_counter_ns()
    try:
        with calculation_scope():
            if os.environ.get('SC_TRACE')=='1':
                with Trace() as trace: result=_calculate(d)
                audit('calculation_trace', **trace.report())
            else: result=_calculate(d)
        return result
    except Exception as exc:
        audit('calculation_error',error_type=type(exc).__name__)
        raise
    finally:
        audit('calculation_time',elapsed_ns=time.perf_counter_ns()-start)

def response_view(result, profile='full'):
    """Explicit transport projection; full calculation remains authoritative."""
    if profile == 'full': return result
    if profile != 'selected': raise ValueError('Unknown response profile')
    fields=('life_year','cycle','completed_age','active_sign','active_houses','readings','graha_details','selected_panchanga','frozen_contract','limitations')
    return {key:result[key] for key in fields}

class Handler(BaseHTTPRequestHandler):
    def reply(self,status,content,ctype):
        self.send_response(status);self.send_header('Content-Type',ctype);self.send_header('Content-Length',str(len(content)));self.end_headers();self.wfile.write(content)
    def do_GET(self):
        if self.path=='/':self.reply(200,(ROOT/'index.html').read_bytes(),'text/html; charset=utf-8')
        else:self.send_error(404)
    def do_POST(self):
        if self.path!='/calculate':self.send_error(404);return
        try:
            n=int(self.headers['Content-Length']);
            if not 0<n<=65536:raise ValueError('Invalid request size')
            start=time.perf_counter_ns();raw=self.rfile.read(n);audit('http_read',elapsed_ns=time.perf_counter_ns()-start,bytes=len(raw))
            start=time.perf_counter_ns();data=json.loads(raw);audit('json_parse',elapsed_ns=time.perf_counter_ns()-start)
            profile=data.get('response_profile','full')
            if profile not in ('full','selected'):raise ValueError('Unknown response profile')
            if profile=='selected' and ('kala_policy' in data or 'kala_balance' in data or data.get('bphs_integrated') is True or data.get('classical_pending_details') is True or data.get('source_worker_details') is True or data.get('interpretation_details') is True or data.get('qualified_interpretation_details') is True or data.get('classical_text_details') is True):raise ValueError('Classical pending details require full response')
            if profile=='selected' and os.environ.get('SC_PATTERNS')=='direct' and os.environ.get('SC_TRACE')!='1' and data.get('binary_diagnostics') is not True:
                from direct_selected import selected_calculate
                start=time.perf_counter_ns()
                if os.environ.get('SC_JSON')=='packed_legacy':
                    from packed_evidence import packed_scope
                    with packed_scope():v=selected_calculate(data)
                else:v=selected_calculate(data)
                audit('selected_calculation_time',elapsed_ns=time.perf_counter_ns()-start)
            else:
                from shared_evidence import serialization_scope
                if os.environ.get("SC_PATTERNS")=="direct":
                    with serialization_scope():
                        if os.environ.get('SC_JSON')=='packed_legacy':
                            from packed_evidence import packed_scope
                            with packed_scope():v=response_view(calculate(data),profile)
                        else:v=response_view(calculate(data),profile)
                else:v=response_view(calculate(data),profile)
            status=200
        except (ValueError,TypeError,KeyError,ZeroDivisionError,OverflowError,AssertionError) as e:
            audit('http_error',error_type=type(e).__name__);v={'error':str(e) or 'Invalid input'};status=400
        start=time.perf_counter_ns()
        from direct3_json import encode
        mode=os.environ.get('SC_JSON','legacy') if os.environ.get('SC_PATTERNS')=='direct' else 'legacy'
        if mode=='packed_legacy':
            from packed_evidence import encode as packed_encode
            content=packed_encode(v)
        else:content=encode(v,mode)
        audit('json_serialization',elapsed_ns=time.perf_counter_ns()-start,bytes=len(content),status=status)
        start=time.perf_counter_ns();self.reply(status,content,'application/json');audit('http_write',elapsed_ns=time.perf_counter_ns()-start,status=status)
if __name__=='__main__':
    if os.environ.get('SC_TRACE')=='1':logging.basicConfig(level=logging.INFO)
    ThreadingHTTPServer(('127.0.0.1',8765),Handler).serve_forever()
