'use strict'
// Generic SVM integer profile. No astronomical constants or host floating point.
function lower(ir){
 if(ir.app)throw Error("integer profile only");
 const names=[...ir.procs.keys()],procs=[];
 for(const p of ir.procs.values()){
  const code=[],blocks=[];
  for(const x of p.code){
   const i=code.length,a={op:x.op,n:x.n,m:x.m};
   if(x.op==="const")a.arg=x.arg;
   if(x.op==="get"||x.op==="set")a.arg=ir.cells.get(x.arg);
   if(x.op==="call")a.arg=names.indexOf(x.arg);
   if(x.op==="if"||x.op==="while")blocks.push({kind:x.op,i});
   if(x.op==="do")blocks.at(-1).test=i;
   if(x.op==="else"){const b=blocks.at(-1);code[b.i].target=i+1;b.alt=i;}
   if(x.op==="end"){const b=blocks.pop();if(b.kind==="while"){code[b.test].target=i+1;a.target=b.i;}else code[b.alt??b.i].target=i+1;}
   code.push(a);
  }
  procs.push({name:p.name,n:p.n,m:p.m,kind:p.kind,code});
 }
 return {version:"svm-ir-0.1",cells:ir.cells.size,entry:names.indexOf("entry"),procs};
}
function run(program,input=[],options={}){
 const MIN=-(1n<<63n),MAX=(1n<<63n)-1n;
 let steps=0,loops=0;
 const limit=options.limit??1000000,loopLimit=options.loopLimit??10000;
 function fail(status,message){throw Object.assign(Error(message),{status});}
 function word(x){if(typeof x!=="bigint"||x<MIN||x>MAX)fail(2,"word overflow");return x;}
 function read(x){if(typeof x==="bigint"||typeof x==="string"&&/^-?\d+$/.test(x)||typeof x==="number"&&Number.isSafeInteger(x))return word(BigInt(x));fail(1,"exact integer required");}
 function idx(x,n){if(x<0n||x>=BigInt(n))fail(1,"index");return Number(x);}
 function div(a,b){if(b<=0n)fail(2,"nonpositive divisor");let q=a/b,r=a%b;if(r<0n){q--;r+=b;}return [q,r];}
 const bit=x=>x?1n:0n, u64=x=>BigInt.asUintN(64,x),s64=x=>BigInt.asIntN(64,x);
 try{
  if(program.version!=="svm-ir-0.1"||!Array.isArray(input)||input.length>32||!Number.isSafeInteger(limit)||limit<1||!Number.isSafeInteger(loopLimit)||loopLimit<0)fail(1,"invalid request");
  const ins=Array(32).fill(0n),out=Array(128).fill(0n),mem=Array(256).fill(0n),cells=Array(program.cells).fill(0n),trace=[];
  input.forEach((v,i)=>ins[i]=read(v));
  function exec(id,args,depth){
   if(depth>256)fail(3,"call depth");
   const p=program.procs[id],s=args.slice();
   let pc=0
   try{for(;pc<p.code.length;){
    if(++steps>limit)fail(3,"instruction budget");
    const x=p.code[pc],op=x.op;
    if(s.length<x.n)fail(1,"stack underflow");
    const a=s.splice(s.length-x.n,x.n),[u,v,w,z]=a;let result,next=pc+1;
    switch(op){
     case "const":result=BigInt(x.arg);break;case "get":result=cells[x.arg];break;case "set":cells[x.arg]=u;break;
     case "call":result=exec(x.arg,a,depth+1)[0];break;
     case "if":case "do":if(u===0n)next=x.target;break;case "else":next=x.target;break;case "end":if(x.target!==undefined)next=x.target;break;
     case "while":if(++loops>loopLimit)fail(3,"loop budget");break;
     case "+":result=u+v;break;case "-":result=u-v;break;case "*":result=u*v;break;
     case "/":result=div(u,v)[0];break;case "%":result=div(u,v)[1];break;
     case "gcd":{if(u<0n||v<0n)fail(2,"negative gcd");let a=u,b=v;while(b)[a,b]=[b,a%b];result=a;break;}
     case "muldiv":case "mulrem":{if(u<0n||v<0n||w<=0n)fail(2,"wide unsigned domain");const [q,r]=div(u*v,w);word(q);result=op==="muldiv"?q:r;break;}
     case "below":if(v<=0n||z<=0n)fail(2,"nonpositive denominator");result=bit(u*z<w*v);break;
     case "eq":result=bit(u===v);break;case "ne":result=bit(u!==v);break;case "lt":result=bit(u<v);break;case "le":result=bit(u<=v);break;case "gt":result=bit(u>v);break;case "ge":result=bit(u>=v);break;
     case "and":result=u&v;break;case "or":result=u|v;break;case "xor":result=u^v;break;case "not":result=bit(u===0n);break;
     case "shl":case "shr":if(v<0n||v>63n)fail(2,"shift count");result=s64(op==="shl"?u64(u)<<v:u64(u)>>v);break;
     case "count":{let a=u64(u),b=0n;while(a){a&=a-1n;b++;}result=b;break;}
     case "input":result=ins[idx(u,32)];break;case "emit":out[idx(v,128)]=u;break;case "fetch":result=mem[idx(u,256)];break;case "store":mem[idx(v,256)]=u;break;
     case "require":if(u===0n)fail(1,"assertion");break;default:fail(1,"unknown opcode");
    }
    if(x.m===1)s.push(word(result));else if(x.m!==0)fail(1,"arity");
    if(options.trace&&trace.length<10000)trace.push({procedure:p.name,pc,op,stack:s.map(String)});
    pc=next;
   }}catch(e){if(options.diagnostics&&e.status&&!e.trap)e.trap={procedure:p.name,pc,op:p.code[pc]?.op??null};throw e}
   if(s.length!==p.m)fail(1,"return arity");
   if(p.kind==="neuron"&&s[0]!==0n&&s[0]!==1n)fail(1,"non-boolean neuron");
   return s;
  }
  exec(program.entry,[],0);
  return {status:0,output:out.map(String),steps,loops,...(options.trace?{trace}: {})};
 }catch(e){if(!e.status)throw e;return {status:e.status,error:e.message,steps,loops,...(options.diagnostics&&e.trap?{trap:e.trap}:{})};}
}
module.exports={lower,run}
