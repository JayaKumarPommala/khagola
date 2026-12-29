'use strict'
// Run as a fresh Node process: native require.cache is part of this test.
const A=require('node:assert/strict')
const L=require('../runtime/lagadha.cjs')
let count=0,category='',counts={}
function eq(a,b){A.deepEqual(a,b);count++;counts[category]=(counts[category]??0)+1}
function fails(f){A.throws(f);count++;counts[category]=(counts[category]??0)+1}
const loaded=()=>Object.keys(require.cache).map(x=>x.replace(/\\/g,'/')).filter(x=>x.includes('runtime/muhurta-modules/')).map(x=>x.split('/').pop()).sort()
const aggregate=()=>Object.keys(require.cache).some(x=>x.endsWith('classical-muhurta-profiles.json'))
const req={day:'915/62',diagnostics:true,chartType:'D9'}
category='dependency_and_zero_work'
eq(loaded(),[])
const plain=L.chart(req)
eq(loaded(),[]);eq(aggregate(),false)
eq(Object.keys(require.cache).some(x=>x.endsWith('/runtime/muhurta-engine.cjs')),false)
const empty=L.muhurta({...req,modules:[]})
eq(loaded(),[]);eq(empty.layers,plain.layers);eq(empty.diagnostics.vm_calls,plain.diagnostics.vm_calls);eq(empty.diagnostics.vm_steps,plain.diagnostics.vm_steps);eq(empty.rulesByProvider,undefined)
category='single_selection'
const single=L.muhurta({...req,modules:[{id:'dipaka',fields:['solar_dagdha','nakshatra_nature']}],ruleContext:{ruleIdentities:true}})
eq(loaded(),['dipaka.cjs','muhurta-dipaka.cjs']);eq(aggregate(),false)
eq(Object.keys(single.rulesByProvider),['muhurta-dipaka'])
eq(single.diagnostics.events.filter(e=>e.event==='rules').map(e=>e.provider),['muhurta-dipaka'])
eq(single.diagnostics.events.filter(e=>e.event==='vm'&&e.program==='lagadha').length,1)
category='witness_isolation'
const M=require('../runtime/muhurta-shastra.cjs'),P=require('../runtime/classical-muhurta.cjs')
const before=loaded()
const pm=M.manifest({id:'padavi',witness:'purushottama'})
eq(loaded().filter(x=>!before.includes(x)),['muhurta-padavi-purushottama.cjs'])
eq(pm.witness,'purushottama');eq(pm.outputs.rikta_tithi_exclusion.availability,'implemented_subset');eq(pm.outputs.commentary_chronogram,undefined)
const p=L.muhurta({...req,modules:[{id:'padavi',witness:'purushottama',fields:['rikta_tithi_exclusion']}]})
eq(Object.keys(p.rulesByProvider),['muhurta-padavi-purushottama']);eq(loaded().some(x=>x.includes('subrahmanya')),false);eq(loaded().some(x=>x.includes('eap1320')),false)
const sm=M.manifest({id:'padavi',witness:'subrahmanya'});eq(sm.witness,'subrahmanya');eq(sm.outputs.rikta_tithi_exclusion,undefined);eq(sm.outputs.commentary_chronogram.availability,'research_only')
const eap=L.muhurta({...req,modules:[{id:'padavi',witness:'eap1320'}]})
eq(Object.keys(eap.rulesByProvider),['muhurta-padavi-eap1320']);eq(eap.rulesByProvider['muhurta-padavi-eap1320'].source_tier,'catalog_only')
eq(Object.values(eap.rulesByProvider['muhurta-padavi-eap1320'].results).every(x=>x.reason==='edition_collation_pending'),true)
eq(eap.diagnostics.vm_steps,plain.diagnostics.vm_steps)
const da=M.manifest('darpana');eq(da.witness,'lalmani-jammu');eq(loaded().includes('vidyamadhaviya.cjs'),false)
const vi=P.manifest('vidyamadhaviya');eq(vi.role,'reference');eq(da.id===vi.id,false);eq(da.outputs.visa_triple,undefined);eq(vi.outputs.visa_triple.availability,'implemented_subset')
eq(aggregate(),false)
category='shared_snapshot_and_isolation'
const R=require('../runtime/rules.cjs'),T=require('../runtime/muhurta-contracts.cjs')
const context={day:'1/2',day_axis:'model_day',frame:'conventional_equal_sidereal',astronomical_provider:'fixture',source_provenance:{sun:'fixture_sun',moon:'fixture_moon'},longitudes:{sun:'15',moon:'81'},phase:{elongation_deg:'66',half_tithi_index:11,tithi_30:6}}
const frozenInput=JSON.stringify(context)
const sel=R.select({rules:['muhurta-dipaka','muhurta-martanda'],ruleFields:{'muhurta-dipaka':['solar_dagdha','nakshatra_nature'],'muhurta-martanda':['nakshatra_nature','vishti_avoidance']},ruleContext:{ruleIdentities:true}})
const seen=[],caches=[]
for(const entry of sel.entries){const original=entry.p.evaluate;entry.p.evaluate=(c,o,d,cache)=>{
 seen.push(c);caches.push(cache);eq(Object.isFrozen(c),true);eq(Object.isFrozen(c.longitudes),true);eq(Object.isFrozen(o),true)
 fails(()=>{c.longitudes.moon='0'})
 return original(c,o,d,cache)
}}
const multi=R.evaluateContext(context,sel)
eq(seen[0]===seen[1],true);eq(caches[0]===caches[1],true);eq(caches[0].size(),4);eq(JSON.stringify(context),frozenInput)
eq(Object.keys(multi.rulesByProvider),['muhurta-dipaka','muhurta-martanda'])
eq(multi.rulesByProvider['muhurta-dipaka'].results.solar_dagdha.raw_match,true)
eq(multi.rulesByProvider['muhurta-martanda'].results.vishti_avoidance.raw_match,false)
const noRules=R.select({rules:['muhurta-dipaka','muhurta-martanda'],ruleFields:{'muhurta-dipaka':[],'muhurta-martanda':[]}})
const r0=R.evaluateContext(context,noRules);eq(r0.rulesByProvider['muhurta-dipaka'].results,{});eq(r0.rulesByProvider['muhurta-martanda'].results,{})
category='cache_contract'
const c=T.freeze({...context,longitudes:{...context.longitudes},phase:{...context.phase}})
const cache=T.createCache(c),contract=T.COMMON.nakshatra
let runs=0
const value=cache.read(c,'nakshatra',contract,()=>{runs++;return [6]})
eq(cache.read(c,'nakshatra',contract,()=>{runs++;return [0]})===value,true);eq(runs,1)
eq(Object.isFrozen(value),true);fails(()=>value.push(8))
for(const alt of [
 {...contract,convention:'explicit_28_star_v1'},
 {...contract,convention:'equal_27_with_abhijit_overlay_v1'},
 {...contract,scope:'witness',witness_id:'another'},
 {...contract,uncertainty:'different_error_model'},
 {...contract,coordinate_frame:'tropical'},
 {...contract,provenance_tier:'different_source'}
]){
 eq(T.cacheKey(c,contract)===T.cacheKey(c,alt,'another'),false)
 eq(cache.read(c,'nakshatra',alt,()=>[21]),[21]);eq(cache.size(),1)
}
eq(cache.read(c,'dipaka_vara',T.LOCAL.dipaka_vara,()=>[6]),[6]);eq(cache.size(),1)
eq(cache.read(T.freeze({...c,frame:'lahiri_sidereal'}),'nakshatra',contract,()=>[7]),[7]);eq(cache.size(),1)
eq(T.cacheKey(c,contract)===T.cacheKey({...c,frame:'lahiri_sidereal'},contract),false)
eq(T.cacheKey(c,contract)===T.cacheKey({...c,angular_error_deg:{moon:'1/10'}},contract),false)
eq(T.cacheKey(c,contract)===T.cacheKey({...c,source_provenance:{moon:'different'}},contract),false)
eq(T.cacheKey(c,contract)===T.cacheKey({...c,longitudes:{sun:'15',moon:'82'}},contract),false)
eq(T.cacheKey({...c,longitudes:{sun:'30/2',moon:'162/2'}},contract),T.cacheKey(c,contract))
eq(T.cacheKey(c,T.LOCAL.dipaka_vara,'a')===T.cacheKey(c,T.LOCAL.dipaka_vara,'b'),false)
fails(()=>T.createCache({day:'0'}))
category='manifest_and_legacy'
const mirror=require('../src/svm/classical-muhurta-profiles.json')
for(const id of Object.keys(mirror)){
 const manifest=P.manifest(id)
 eq(P.profiles[id],mirror[id]);eq(Object.keys(manifest.outputs),Object.keys(mirror[id].fields))
 eq(manifest.id,id);eq(manifest.pipeline.enabled,false)
 eq(Object.values(manifest.outputs).every(x=>x.reusable===false&&typeof x.semantic_id==='string'&&x.source_tier&&x.uncertainty&&x.unit&&x.coordinate_frame&&x.convention),true)
 for(const [name,out] of Object.entries(manifest.outputs))for(const dep of out.dependencies)eq(Object.hasOwn(manifest.inputs,dep),true)
}
const legacy=L.chart({...req,rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':['solar_dagdha','nakshatra_nature']},ruleContext:{ruleIdentities:true}})
eq(single.rulesByProvider,legacy.rulesByProvider);eq(single.ruleIdentitiesByProvider,legacy.ruleIdentitiesByProvider);eq(single.diagnostics.vm_steps,legacy.diagnostics.vm_steps)
console.log('PASS '+count+' Muhurta architecture assertions '+JSON.stringify(counts))
