'use strict'
const A=require('node:assert/strict'),P=require('../runtime/classical-muhurta.cjs'),R=require('../runtime/rules.cjs'),T=require('../runtime/muhurta-contracts.cjs'),O=require('../runtime/muhurta-operators.cjs'),F=require('../runtime/rational.cjs'),DV=require('../runtime/dipaka-vara.cjs')
const D=P.create('muhurta-dipaka'),frame='conventional_equal_sidereal',BASIS='ashvini_first_28_abhijit_after_uttarashadha',OVERLAY='final_quarter_uttarashadha_first_fifteenth_shravana'
let count=0,category='',counts={}
const eq=(a,b)=>{A.deepEqual(a,b);count++;counts[category]=(counts[category]??0)+1}
const fail=f=>{A.throws(f);count++;counts[category]=(counts[category]??0)+1}
const natal=i=>({index:i,frame,source:'synthetic natal classification',convention:'equal_sidereal_12_v1'})
const run=(k,c,o={})=>D.evaluate({frame,...c},{fields:k,...o}).results[k]
const tables={ghata_tithi:[0,4,1,1,2,4,3,0,2,3,2,4],ghata_vara:[0,6,1,3,6,6,4,5,5,2,4,5],ghata_nakshatra:[9,12,14,16,18,21,19,26,1,3,5,8],ghata_candra:[0,4,8,1,5,9,2,6,3,7,10,11]}
const cycles=w=>({policy:DV.POLICY,axis:'model_day',source:'synthetic cycle',cycles:[-1,0,1].map(i=>({sunrise:String(i),sunset:F.str(F.add(F.Q(i),F.Q(1,2))),next_sunrise:String(i+1),weekday:(w+i+7)%7}))})
category='ghata_tithi'
for(let j=0;j<12;j++)for(let t=0;t<30;t++){const r=run('ghata_tithi',{phase:{elongation_deg:String(12*t+1)}},{janmaRashi:natal(j)});eq(r.raw_match,t%5===tables.ghata_tithi[j]);eq(r.status,'determined')}
category='ghata_vara'
for(let j=0;j<12;j++)for(let w=0;w<7;w++){const r=run('ghata_vara',{day:'1/2',day_axis:'model_day'},{janmaRashi:natal(j),ghataVaraPolicy:'digital_weekday_candidate',dipakaVara:cycles(w)});eq(r.raw_match,w===tables.ghata_vara[j]);eq(r.source_tier,'digital_transcription_candidate')}
eq(run('ghata_vara',{day:'1/2'},{janmaRashi:natal(0),dipakaVara:cycles(0)}).status,'unavailable')
eq(run('ghata_vara',{day:'1/2',sunrise:{start:'0',end:'1',weekday:0,source:'fixture'}},{janmaRashi:natal(0),ghataVaraPolicy:'digital_weekday_candidate'}).status,'unavailable')
category='ghata_star_sign'
for(let j=0;j<12;j++){
 for(let n=0;n<27;n++)eq(run('ghata_nakshatra',{longitudes:{moon:F.str(F.Q(40*n+1,3))}},{janmaRashi:natal(j)}).raw_match,n===tables.ghata_nakshatra[j])
 for(let n=0;n<12;n++)eq(run('ghata_candra',{longitudes:{moon:String(30*n+1)}},{janmaRashi:natal(j)}).raw_match,n===tables.ghata_candra[j])
}
category='ghata_guards'
eq(run('ghata_tithi',{phase:{elongation_deg:'12',elongation_error_deg:'1/3600'}},{janmaRashi:natal(2)}).status,'underdetermined')
eq(run('ghata_tithi',{phase:{elongation_deg:'12',elongation_error_deg:'1/3600'}},{janmaRashi:natal(1)}).raw_match,false)
eq(run('ghata_nakshatra',{longitudes:{moon:'280'},angular_error_deg:{moon:'1/3600'}},{janmaRashi:natal(5)}).status,'underdetermined')
eq(run('ghata_nakshatra',{longitudes:{moon:'280'},angular_error_deg:{moon:'1/3600'}},{janmaRashi:natal(0)}).raw_match,false)
eq(run('ghata_candra',{longitudes:{moon:'0'},angular_error_deg:{moon:'1/3600'}},{janmaRashi:natal(11)}).status,'underdetermined')
eq(run('ghata_candra',{longitudes:{moon:'0'},angular_error_deg:{moon:'1/3600'}},{janmaRashi:natal(1)}).raw_match,false)
eq(run('ghata_candra',{longitudes:{moon:'359'}},{janmaRashi:natal(11)}).raw_match,true)
eq(run('ghata_candra',{longitudes:{moon:'359'}},{}).status,'unavailable')
eq(run('ghata_candra',{longitudes:{moon:'359'}},{janmaRashi:{...natal(11),source:null}}).status,'unavailable')
eq(run('ghata_candra',{longitudes:{moon:'359'}},{janmaRashi:{...natal(11),frame:'tropical'}}).status,'unavailable')
eq(run('ghata_nakshatra',{nakshatra28:{index:21}},{janmaRashi:natal(5)}).status,'unavailable')
fail(()=>run('ghata_tithi',{phase:{elongation_deg:'12'}},{janmaRashi:natal(12)}))
// Current tithi class is derived from the snapshot; callers cannot inject ordinals.
fail(()=>R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':'ghata_tithi'},ruleInputs:{'muhurta-dipaka':{janmaRashi:natal(0),tithi_class:5}}}))
fail(()=>O.indexedMatches([0],[5],tables.ghata_tithi,5))
eq(run('ghata_nakshatra',{nakshatra:{index:21,convention:BASIS}},{janmaRashi:natal(5)}).status,'unavailable')
eq(run('ghata_nakshatra',{nakshatra:{index:21,frame:'tropical'}},{janmaRashi:natal(5)}).status,'unavailable')
eq(run('ghata_nakshatra',{nakshatra:{index:21,convention:'equal_sidereal_27_no_abhijit_v1',frame}},{janmaRashi:natal(5)}).raw_match,true)
category='vedha'
const pairs=[[3,21],[1,16],[4,20],[9,22],[12,26],[14,24],[6,18],[11,27],[0,10],[2,15],[5,19],[7,17],[8,23],[13,25]],partner=Array(28)
for(const [a,b] of pairs){partner[a]=b;partner[b]=a}
const v=(star,transitStars,mode='explicit_text_attested',transitsComplete=true)=>({vedha28:{convention:BASIS,source:'synthetic explicit discrete input',star,transitStars,mode,transitsComplete}})
for(let i=0;i<28;i++)for(let j=0;j<28;j++){
 const a=run('pancashalaka_vedha',{},v(i,[j])),b=run('pancashalaka_vedha',{},v(i,[j],'geometric_reconstruction')),hit=i===3&&j===21||i===21&&j===3
 eq(a.raw_match,hit?true:null);eq(a.status,hit?'determined':'unavailable');eq(b.raw_match,partner[i]===j);eq(b.attested_match,hit)
}
for(let i=0;i<28;i++){eq(partner[partner[i]],i);eq(partner[i]===i,false)}
eq(run('pancashalaka_vedha',{},v(3,[])).raw_match,false)
eq(run('pancashalaka_vedha',{},v(3,[0,21])).raw_match,true)
eq(run('pancashalaka_vedha',{},v(3,[21],'explicit_text_attested',false)).raw_match,true)
eq(run('pancashalaka_vedha',{},v(3,[],'geometric_reconstruction',false)).status,'underdetermined')
eq(run('pancashalaka_vedha',{},v(3,null)).status,'unavailable')
eq(run('pancashalaka_vedha',{nakshatra:{index:3}}).status,'unavailable')
eq(run('pancashalaka_vedha',{},v(3,[21],'printed_diagram_collated')).status,'unavailable')
eq(run('pancashalaka_vedha',{},v(3,[21],'secondary_completion')).status,'unavailable')
fail(()=>run('pancashalaka_vedha',{},v(28,[21])));fail(()=>run('pancashalaka_vedha',{},v(3,[28])))
fail(()=>O.graph([[0,1],[0,2]],3));fail(()=>O.graph([[0,1]],4,true))
const shape=x=>({raw_match:x.raw_match,attested_match:x.attested_match,status:x.status,graph_complete:x.graph_complete,reason:x.reason??null})
eq(shape(run('pancashalaka_vedha',{},v(3,[0]))),{raw_match:null,attested_match:false,status:'unavailable',graph_complete:false,reason:'unattested_edge_coverage'})
eq(shape(run('pancashalaka_vedha',{},v(3,[]))),{raw_match:false,attested_match:false,status:'determined',graph_complete:false,reason:null})
eq(shape(run('pancashalaka_vedha',{},v(3,null))),{raw_match:null,attested_match:null,status:'unavailable',graph_complete:null,reason:'explicit_28_star_input_required'})
const evidence=P.profiles['muhurta-dipaka'].fields.pancashalaka_vedha.edge_evidence
eq(evidence.length,14)
eq(evidence.filter(e=>e.dipaka_source_tier==='digital_text_attested').map(e=>e.pair),[[3,21]])
eq(evidence.filter(e=>e.comparative_evidence.some(x=>x.graph==='pancashalaka')).length,8)
eq(evidence.filter(e=>e.comparative_evidence.some(x=>x.graph==='saptashalaka')).length,4)
eq(evidence.filter(e=>!e.comparative_evidence.length).map(e=>e.pair),[[2,15],[8,23]])
eq(run('pancashalaka_vedha',{},v(1,[16],'geometric_reconstruction')).partner_evidence.comparative_evidence[0].graph,'pancashalaka')
eq(run('pancashalaka_vedha',{},v(0,[10],'geometric_reconstruction')).partner_evidence.comparative_evidence[0].graph,'saptashalaka')
eq(run('pancashalaka_vedha',{},v(2,[15],'geometric_reconstruction')).partner_evidence.comparative_evidence,[])
eq(run('pancashalaka_vedha',{},v(1,[16])).partner_evidence,null)
category='overlay'
for(const [moon,hit] of [['276',false],['830/3',true],['278',true],['280',true],['2528/9',false],['281',false]]){
 const r=run('abhijit_overlay',{longitudes:{moon}},{abhijitPolicy:OVERLAY});eq(r.raw_match,hit);eq(r.exclusive_star_classification,false)
}
for(const moon of ['830/3','2528/9'])eq(run('abhijit_overlay',{longitudes:{moon},angular_error_deg:{moon:'1/3600'}},{abhijitPolicy:OVERLAY}).status,'underdetermined')
eq(run('abhijit_overlay',{longitudes:{moon:'278'}}).status,'unavailable')
eq(run('abhijit_overlay',{frame:'tropical',longitudes:{moon:'278'}},{abhijitPolicy:OVERLAY}).status,'unavailable')
eq(O.angularMembership('359','0','350','20'),[1]);eq(O.angularMembership('10','0','350','20'),[0]);eq(O.angularMembership('0','10','350','20'),[0,1]);eq(O.angularMembership('0','180','350','20'),[0,1])
// One arcsecond on each side of the exact half-open endpoints.
const arcsecond=F.Q(1,3600)
for(const [angle,hit] of [
 [F.sub(F.parse('830/3'),arcsecond),false],
 [F.add(F.parse('830/3'),arcsecond),true],
 [F.sub(F.parse('2528/9'),arcsecond),true],
 [F.add(F.parse('2528/9'),arcsecond),false]
]){
 const moon=F.str(angle)
 eq(run('abhijit_overlay',{longitudes:{moon}},{abhijitPolicy:OVERLAY}).raw_match,hit)
 eq(run('abhijit_overlay',{longitudes:{moon},angular_error_deg:{moon:'1/1800'}},{abhijitPolicy:OVERLAY}).status,'underdetermined')
}
category='integration_and_precision'
const ctx={day:'1/2',day_axis:'model_day',frame,longitudes:{moon:'278'},phase:{elongation_deg:'48'}}
const sel=R.select({rules:['muhurta-dipaka'],ruleFields:{'muhurta-dipaka':['ghata_tithi','ghata_candra','ghata_nakshatra','pancashalaka_vedha','abhijit_overlay']},ruleInputs:{'muhurta-dipaka':{janmaRashi:natal(5),abhijitPolicy:OVERLAY,...v(3,[21])}},ruleContext:{ruleIdentities:true}})
const r=R.evaluateContext(ctx,sel),rec=r.ruleIdentitiesByProvider['muhurta-dipaka'],rs=r.rulesByProvider['muhurta-dipaka'].results
eq(rs.ghata_tithi.raw_match,true);eq(rs.abhijit_overlay.raw_match,true);eq(rs.pancashalaka_vedha.raw_match,true)
eq(rec.ghata_tithi.dependencies,['janma_rashi','tithi_class']);eq(rec.ghata_candra.dependencies,['janma_rashi','lunar_rashi']);eq(rec.pancashalaka_vedha.value,true);eq(rec.abhijit_overlay.value,true)
eq(D.fields().includes('ghata_vara'),false);eq(D.fields().includes('abhijit_overlay'),false);eq(D.fields('all').includes('ghata_candra'),true)
const x={...ctx,longitudes:{moon:'81.000000000000000001'}},y={...ctx,longitudes:{moon:'81.000000000000000002'}}
eq(T.cacheKey(x,T.COMMON.nakshatra)===T.cacheKey(y,T.COMMON.nakshatra),false)
eq(T.cacheKey(x,T.COMMON.nakshatra),T.cacheKey({...x,longitudes:{moon:'81000000000000000001/1000000000000000000'}},T.COMMON.nakshatra))
const sameIndex={...ctx,nakshatra:{index:20,convention:'equal_sidereal_27_no_abhijit_v1',frame}}
eq(T.cacheKey(sameIndex,T.COMMON.nakshatra)===T.cacheKey({...sameIndex,nakshatra:{...sameIndex.nakshatra,convention:BASIS}},T.COMMON.nakshatra),false)
eq(T.cacheKey(sameIndex,T.COMMON.nakshatra)===T.cacheKey({...sameIndex,nakshatra:{...sameIndex.nakshatra,frame:'tropical'}},T.COMMON.nakshatra),false)
console.log('PASS '+count+' Ghata, Vedha, Abhijit and precision assertions '+JSON.stringify(counts))
