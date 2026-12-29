'use strict'
// Compatibility facade. The common Muhurta engine has no named-text branches.
const E=require('./muhurta-engine.cjs')
const profiles=E.freeze(require('../src/svm/classical-muhurta-profiles.json'))
function create(id){
 if(!Object.hasOwn(profiles,id))throw Error('unknown classical witness')
 const adapter=id==='muhurta-dipaka'?require('./muhurta-modules/dipaka.cjs'):require('./muhurta-modules/specialized.cjs')[id]??{}
 return E.create(id,profiles[id],adapter)
}
function dipakaWeekday(c,o){return require('./muhurta-modules/dipaka.cjs').inputs.dipaka_vara(c,o)}
module.exports={create,profiles,activity:E.activity,halfTithis:E.halfTithis,monthlyTithis:E.monthlyTithis,weekday:E.weekday,planetNakshatras:E.planetNakshatras,sunNakshatras:E.sunNakshatras,dipakaWeekday}
