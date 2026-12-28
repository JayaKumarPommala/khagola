'use strict'
const {parse}=require('./frontend.cjs')
const {lower,run}=require('../runtime/svm.cjs')
const models={'rule-membership':['svm/rule-membership.kha'],'ss-planet':['svm/ss-planet.kha'],'ss-manda':['svm/ss-manda.kha'],'siddhantic-yoga':['svm/siddhantic-yoga.kha'],'muhurta-cintamani':['svm/muhurta-cintamani.kha'],atharvana:['svm/atharvana.kha'],sky:['svm/sky.kha'],'lagadha-rules':['svm/lagadha-rules.kha'],lagadha:['svm/common.kha','svm/lagadha.kha'],'surya-siddhanta':['svm/common.kha','svm/surya-siddhanta.kha']}
function compile(files){return lower(parse(false,files))}
function model(name){if(!Object.hasOwn(models,name))throw Error('unknown model');return compile(models[name])}
module.exports={compile,model,run}
if(require.main===module){
 try{const [name,n='0',d='1',flag]=process.argv.slice(2)
 if(flag&&flag!=='--trace')throw Error('expected --trace')
 const r=run(model(name),[n,d],{trace:flag==='--trace'})
 console.log(JSON.stringify(r,null,2));process.exitCode=r.status
 }catch(e){console.error(e.message);process.exitCode=1}
}
