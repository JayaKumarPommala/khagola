'use strict'
// Legacy aggregate is a generated compatibility mirror, never a runtime dependency.
const fs=require('node:fs'),path=require('node:path')
const P=require('../runtime/classical-muhurta.cjs')
const target=path.resolve(__dirname,'../src/svm/classical-muhurta-profiles.json')
const data=JSON.stringify(Object.fromEntries(Object.keys(P.profiles).map(id=>[id,P.profiles[id]])),null,2)+'\n'
if(process.argv.includes('--check')){
 if(fs.readFileSync(target,'utf8')!==data)throw Error('legacy Muhurta profile mirror is stale; regenerate')
 console.log('Muhurta profile mirror matches witness-local sources')
}else{fs.writeFileSync(target,data);console.log('Updated legacy Muhurta profile mirror')}
