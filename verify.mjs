import assert from 'node:assert/strict'
import worker from './worker.mjs'
import reader from './dist/reader.js'
import lab from './dist/lab.js'
const env={RATE:{limit:async()=>({success:true})},AI:{run:async()=>({response:{order:'limit',reason:'first rows'}})}}
const request=(kind='read',instruction='example',origin='https://example.org')=>worker.fetch(new Request('https://example.org/api/intent',{method:'POST',headers:{'Content-Type':'application/json',origin},body:JSON.stringify({kind,instruction})}),env)
assert.equal((await(await request()).json()).answers.length,3)
assert.equal((await request('review','test','https://different.org')).status,403)
assert.equal((await request('unknown')).status,400)
assert.equal((await request('review','x'.repeat(1201))).status,400)
env.AI.run=async()=>({response:'bad'})
assert.equal((await request()).status,503)
env.AI.run=async()=>({response:{order:'other',reason:'bad'}})
assert.equal((await request()).status,503)
env.AI.run=async()=>({response:JSON.stringify({question:'What day?',alternative:'Monday or Tuesday',rewrite:'Choose the day'})})
assert.equal((await request('review')).status,200)
env.RATE.limit=async()=>({success:false})
assert.equal((await request()).status,429)
const rows=[9,1,4,4,-1].map((v,i)=>({v,id:String(i)}))
let tests=0
for(let n=1;n<=5;n++)for(let cut=-3;cut<=12;cut++)for(let dir of ['high','low'])for(let op of ['lt','le','gt','ge'])for(let plan of ['limit','filter']){
 const ref=dir==='high'?[0,2,3,1,4]:[4,1,2,3,0]
 const want=ref.slice(0,plan==='limit'?n:5).filter(i=>{const a=rows[i].v-cut;return op==='lt'?a<0:op==='gt'?a>0:op==='le'?a<=0:a>=0}).slice(0,n).map(String)
 assert.deepEqual(lab.rank(rows,n,dir,op,cut,plan),want);tests++
}
assert.throws(()=>lab.rank(rows,1,'low','lt','NaN','filter'))
assert.equal(lab.inspect('Share a report by Friday for top performers who joined recently.').length>=4,true)
console.log(tests,'numeric comparisons passed. Worker contract checks used mock replies.')
