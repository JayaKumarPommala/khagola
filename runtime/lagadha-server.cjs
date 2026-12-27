'use strict'
// Local-only JSON API; no external ephemeris, credentials or network dependencies.
const http=require('node:http')
const {chart}=require('./sky.cjs')
function handler(req,res,options={}){
 const send=(code,body)=>{if(res.writableEnded)return;res.writeHead(code,{'Content-Type':'application/json; charset=utf-8','Cache-Control':'no-store'});res.end(JSON.stringify(body));if(options.logger)try{options.logger(Object.freeze({event:'http_complete',status:code}))}catch{}}
 if(req.method==='GET'&&req.url==='/health')return send(200,{status:'ok',model:'lagadha',schema:'khagola.sky/1'})
 if(req.method!=='POST'||!['/chart','/birth'].includes(req.url))return send(404,{error:'POST /chart or /birth'})
 const chunks=[];let bytes=0,tooLarge=false
 req.on('data',chunk=>{bytes+=chunk.length;if(bytes>65536){tooLarge=true;send(413,{error:'request exceeds 64 KiB'});return}if(!tooLarge)chunks.push(chunk)})
 req.on('end',()=>{if(tooLarge)return;try{send(200,chart(JSON.parse(Buffer.concat(chunks).toString('utf8')),options))}catch(e){send(400,{status:'error',error:e.message,trap:e.status??null,...(e.diagnostics?{diagnostics:e.diagnostics}:{})})}})
 req.on('error',()=>send(400,{error:'request interrupted'}))
}
function createServer(options={}){return http.createServer((req,res)=>handler(req,res,options))}
module.exports={createServer,handler}
if(require.main===module){const port=Number(process.env.PORT??8080);if(!Number.isInteger(port)||port<1||port>65535)throw Error('invalid port');createServer({logger:process.env.KHAGOLA_LOG==='1'?record=>console.error(JSON.stringify(record)):undefined}).listen(port,'127.0.0.1',()=>console.log('Lagadha API listening at http://127.0.0.1:'+port))}
