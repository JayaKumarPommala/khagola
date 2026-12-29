'use strict'
// Deprecated compatibility access. Dedicated adapters live with their witness profiles.
const hooks={}
Object.defineProperties(hooks,{
 'muhurta-martanda':{enumerable:true,get:()=>require('./muhurta-martanda.cjs').adapter},
 'muhurta-kalpadruma':{enumerable:true,get:()=>require('./muhurta-kalpadruma.cjs').adapter},
 'muhurta-mala':{enumerable:true,get:()=>require('./muhurta-mala.cjs').adapter},
 'muhurta-padavi-subrahmanya':{enumerable:true,get:()=>require('./muhurta-padavi-subrahmanya.cjs').adapter},
 vidyamadhaviya:{enumerable:true,get:()=>require('./vidyamadhaviya.cjs').adapter}
})
module.exports=Object.freeze(hooks)
