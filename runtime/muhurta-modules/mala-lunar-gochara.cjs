'use strict'
// Mālā 5.12,16–18,22; 1.77–78,95–96; 7.8–10.
// No Cintamani provider import. Explicit current-sign reconstruction only.
const O=require('../muhurta-operators.cjs'),C=require('../rule-certainty.cjs'),E=require('../muhurta-engine.cjs'),R=require('../muhurta-relation-math.cjs')
const POLICY='mala_522_current_sign_d9'
const VEDHA=['mala_narada_natal','mala_kashyapa_planet','mala_kashyapa_outside_no_vedha']
const ASPECT=['nonzero_sign','full_sign']
const BODIES=['sun','mars','mercury','jupiter','venus','saturn','rahu','ketu']
const uniq=a=>[...new Set(a)].sort()
const known=x=>({values:[x],missing:false})
const unknown=()=>({values:[false,true],missing:true})
const union=xs=>{const values=uniq(xs.flatMap(x=>x.values));return {values,missing:values.length>1&&xs.some(x=>x.missing)}}
function combine(xs,and){
 if(xs.some(x=>x.values.length===1&&x.values[0]===!and))return known(!and)
 if(xs.every(x=>x.values.length===1&&x.values[0]===and))return known(and)
 return {values:[false,true],missing:xs.some(x=>x.missing)}
}
const or=xs=>combine(xs,false),and=xs=>combine(xs,true)
const not=x=>({values:x.values.map(v=>!v).sort(),missing:x.missing})
const member=(xs,p)=>xs?{values:uniq(xs.map(p)),missing:false}:unknown()
const unavail=reason=>({status:'unavailable',raw_match:null,value:null,reason,identity_input:null})
function evaluate(c,o,d){
 const a=o.malaMoonGocara
 if(!a||a.policy!==POLICY||!VEDHA.includes(a.vedha)||!ASPECT.includes(a.aspect)||typeof a.source!=='string'||!a.source.trim())return unavail('explicit_mala_522_policy_required')
 const natal=O.janmaRashi(c,o),moons=O.signOfPosition(c,'moon')
 if(!natal||!moons)return unavail('compatible_natal_and_current_moon_sign_required')
 const ts=E.monthlyTithis(c),phases=ts?uniq(ts.map(i=>i<15)):[false,true],positions=Object.fromEntries(BODIES.map(b=>[b,O.signOfPosition(c,b)]))
 const cells=C.sectors(c.longitudes.moon,'10/3',c.angular_error_deg?.moon??'0').indices
 const traces=[],outputs=[]
 const inv=Object.fromEntries(Object.entries(d.ordinary).map(([h,p])=>[p,Number(h)]))
 const fixed=d.fixed_papa
 const names=d.grahas
 for(const cell of cells)for(const bright of phases){
  const m=Math.floor(cell/9),d9=cell%12,lord=d.lords[d9],h=R.relative(natal[0],m)
  const special=bright&&Object.hasOwn(d.bright,h),forward=special||Object.hasOwn(d.ordinary,h)
  const partner=special?d.bright[h]:forward?d.ordinary[h]:inv[h]
  const origin=a.vedha==='mala_narada_natal'?natal[0]:m
  const vedha=a.vedha==='mala_kashyapa_outside_no_vedha'?known(false):or(BODIES.filter(b=>b!=='mercury').map(b=>member(positions[b],s=>R.relative(origin,s)===partner)))
  const pre=forward?not(vedha):vedha
  // Mālā uses paksa, not the external midpoint Moon policy.
  const lunarPapa=!bright
  // 1.78 says association with a papa graha. Same-sign selected
  // reconstruction includes nodes in 1.77, unlike Varaha's four-list.
  const mercuryNature=positions.mercury?union(positions.mercury.map(s=>or([...fixed.map(b=>member(positions[b],p=>p===s)),known(lunarPapa&&m===s)]))):unknown()
  const nature=b=>b==='moon'?known(lunarPapa):b==='mercury'?mercuryNature:known(fixed.includes(b))
  const contact=(b,offset)=>and([nature(b),member(positions[b],s=>(s-m+12)%12===offset)])
  const pairs=[]
  for(const b of BODIES)for(const e of BODIES)if(b!==e)pairs.push(and([contact(b,11),contact(e,1)]))
  const enclosure=or(pairs),conjunction=or(BODIES.map(b=>contact(b,0))),seventh=or(BODIES.map(b=>contact(b,6)))
  const saumya=not(nature(lord))
  const nat=lord==='moon'?'own':d.natural_table[names.indexOf('moon')][names.indexOf(lord)]
  // The same-work table defines the full compound relation. For this
  // field only the great_friend cell is relevant. Direction/D1 selected.
  const temp=lord==='moon'?[]:positions[lord]?.map(s=>R.temporary(m,s,new Set(d.temporary_friends)))??null
  const compounds=nat==='own'?['own']:temp?uniq(temp.map(t=>R.compound(nat,t,d.compound))):null
  const adhimitra=nat!=='friend'?known(false):compounds?member(compounds,x=>x==='great_friend'):unknown()
  const aspect=member(positions.jupiter,s=>{const x=R.aspect(s,m,d.aspect_fractions,d.jupiter_full);return a.aspect==='full_sign'?x==='1':x!=='0'})
  const spoil=or([enclosure,conjunction,seventh]),restore=and([or([saumya,adhimitra]),aspect])
  const result=union(pre.values.map(v=>v?not(spoil):restore))
  const missing= result.values.length>1&&(result.missing||pre.missing||!ts)
  outputs.push({...result,missing})
  traces.push({moon_sign:m,cell,d9,lord,natal_house:h,bright,partner,forward,vedha_origin:a.vedha==='mala_kashyapa_outside_no_vedha'?null:origin,vedha,pre,mercury_nature:mercuryNature,malefic_enclosure:enclosure,malefic_conjunction:conjunction,malefic_seventh:seventh,saumya_navamsa:saumya,natural_moon_to_lord:nat,temporary:temp,compound:compounds,adhimitra_navamsa:adhimitra,jupiter_aspect:aspect,result})
 }
 const z=union(outputs)
 // Missing phase may change the result across otherwise determined branches.
 const status=z.values.length===1?'determined':z.missing||!ts?'unavailable':'underdetermined'
 const raw=status==='determined'?z.values[0]:null
 return {status,raw_match:raw,value:raw===null?null:raw?'favorable':'adverse',possible:z.values.map(v=>v?'favorable':'adverse'),reason:status==='determined'?null:status==='unavailable'?'missing_required_evidence':'angular_uncertainty',branches:traces,identity_input:status==='determined'?{policy:POLICY,vedha:a.vedha,aspect:a.aspect,natal:natal[0],cells,tithi30:ts,positions}:null,source_event:{selection:a.source,natal:o.janmaRashi.source,luminaries:c.source_provenance??null,positions:Object.fromEntries(BODIES.map(b=>[b,c.planet_positions?.[b]?.source??null]))},qualification:'Mālā current-sign lunar Gocara 5.12,16–18,22 only. Conservative admitted-set reconstruction. Excludes ingress/exit timing, 5.29 emergency rule, total Bala, performer-wide Gocara and effective Krakaca cancellation.'}
}
module.exports={evaluate,POLICY,VEDHA,ASPECT}
