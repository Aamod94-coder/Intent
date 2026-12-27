'use strict'
const assert=require('node:assert/strict'),I=require('./dist/engine'),Lab=require('./dist/lab'),R=require('./dist/reader')
const cases={
 limit:["Never replace any skipped rows","Do not keep going until five qualify","Don't replace skipped rows","Never backfill","Do not filter first","Do not continue"],
 filter:["Keep going until five qualify","Continue until five qualify","Replace any skipped rows","Backfill rejected tickets"],
 unclear:["Remove duplicates from the first 5","Exclude invalid entries from the first batch","Backfill if allowed","Never stop at row 5","No need to backfill","Please avoid backfilling","Do not backfill but continue until five qualify","Review the first five tickets excluding rejected ones","No backfill unless approved"]
}
for(const [k,examples] of Object.entries(cases))for(const e of examples)assert.equal(R.predict(e),k,e)
for(let i=0;i<4;i++){
 let rows=I.parse(I.sample(i)).rows,c=I.cases[i]
 for(const key of ['limit','filter']){
 const answer=Lab.execute(rows,5,c.op,c.skip,key)
 assert.deepEqual(answer,I.run(rows,5,c.op,c.skip)[key==='limit'?'a':'b'])
 }}
let state=87231
const random=n=>{state=(Math.imul(1664525,state)+1013904223)>>>0;return Math.floor(state*n/2**32)}
let ties=0
for(let j=0;j<3000;j++){
 const size=1+random(200),n=1+random(size)
 const rows=Array.from({length:size},(_,i)=>({id:'X'+i,v:[' No ','NO','Yes','  yeS','Other','other','X','1','01'][random(9)]}))
 let val=rows[random(size)].v,op=['only','exclude','unique'][random(3)]
 const r=I.run(rows,n,op,val)
 function select(list){
 const first=new Map()
 return list.filter(({v})=>{let key=v.trim().toUpperCase()
 if(op==='unique'){if(first.has(key))return false;first.set(key,true);return true}
 return (key===val.trim().toUpperCase())===(op==='only')}).map(x=>x.id)
 }
 assert.deepEqual(r.a,select(rows.slice(0,n)))
 assert.deepEqual(r.b,select(rows).slice(0,n))
 if(!r.extra.length&&size<=20){
 ties++
 const witness=I.swap(rows,n,op,val)
 let exists=false
 for(let i=0;i<n;i++)for(let k=n;k<size;k++){
 const copy=rows.slice();[copy[i],copy[k]]=[copy[k],copy[i]]
 if(select(copy.slice(0,n)).length!==select(copy).slice(0,n).length)exists=true
 }
 assert.equal(!!witness,exists)
 }}
console.log('3000 seeded tables passed including',ties,'independent swap searches, plus 19 language checks and 8 plan calls')
