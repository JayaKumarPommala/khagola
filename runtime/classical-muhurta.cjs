'use strict'
// Lazy witness registry. Legacy profiles access resolves only the named witness.
const E=require('./muhurta-engine.cjs')
const registry=Object.freeze({
 'muhurta-martanda':()=>require('./muhurta-modules/muhurta-martanda.cjs'),
 'muhurta-dipaka':()=>require('./muhurta-modules/muhurta-dipaka.cjs'),
 'vidyamadhaviya':()=>require('./muhurta-modules/vidyamadhaviya.cjs'),
 'muhurta-kalpadruma':()=>require('./muhurta-modules/muhurta-kalpadruma.cjs'),
 'muhurta-mala':()=>require('./muhurta-modules/muhurta-mala.cjs'),
 'muhurta-padavi-purushottama':()=>require('./muhurta-modules/muhurta-padavi-purushottama.cjs'),
 'muhurta-padavi-subrahmanya':()=>require('./muhurta-modules/muhurta-padavi-subrahmanya.cjs'),
 'muhurta-darpana':()=>require('./muhurta-modules/muhurta-darpana.cjs'),
 'muhurta-padavi-eap1320':()=>require('./muhurta-modules/muhurta-padavi-eap1320.cjs'),
 'muhurta-padavi-eap908':()=>require('./muhurta-modules/muhurta-padavi-eap908.cjs')
})
function load(id){if(!Object.hasOwn(registry,id))throw Error('unknown classical witness');return registry[id]()}
const profiles=Object.freeze(Object.defineProperties({},Object.fromEntries(Object.keys(registry).map(id=>[id,{enumerable:true,get:()=>load(id).profile}]))))
function manifest(id){return load(id).manifest}
function create(id){const m=load(id);return E.create(id,m.profile,m.adapter,m.manifest)}
function dipakaWeekday(c,o){return load('muhurta-dipaka').adapter.inputs.dipaka_vara(c,o)}
module.exports={create,profiles,manifest,activity:E.activity,halfTithis:E.halfTithis,monthlyTithis:E.monthlyTithis,weekday:E.weekday,planetNakshatras:E.planetNakshatras,sunNakshatras:E.sunNakshatras,dipakaWeekday}
