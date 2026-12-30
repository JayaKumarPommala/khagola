'use strict'
// Source-neutral operators. Tables and interpretation policies belong
// to their calling witness; no Jyotisa authority is selected here.
function relative(from,to){
 if(![from,to].every(i=>Number.isInteger(i)&&i>=0&&i<12))throw Error('invalid equal sidereal sign index')
 return (to-from+12)%12+1
}
function temporary(from,to,friendHouses){return friendHouses.has(relative(from,to))?'friend':'enemy'}
function compound(natural,temporal,table){
 if(natural==='own')return 'own'
 if(!Object.hasOwn(table,natural)||!['friend','enemy'].includes(temporal))return null
 return table[natural][temporal==='friend'?1:0]
}
function aspect(from,to,fractions,full){const h=relative(from,to);return full.includes(h)?'1':fractions[h]??'0'}
module.exports={relative,temporary,compound,aspect}
