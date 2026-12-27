const I=require('./dist/engine'), assert=require('node:assert/strict')
const eq=assert.deepEqual
for(const s of ['','ID,F','ID,F\n,abc','ID,F\n1,A\n1,B','ID,F\n1,A\n2,B,C','ID,a\nNONE,V','ID,ID\n1,A','ID,F\n1,"a"','Name,F\n1,A','ID,X\n1,A\n\n2,B','ID,X\n1,A\n2,B\t','ID,X\n'+Array.from({length:201},(_,i)=>i+',x').join('\n')])assert.throws(()=>I.parse(s),s)
const data=I.parse('\uFEFFID\tType\r\na\tOne\r\nb\tone\r\nc\ttwo\r\n').rows
for(const n of [0,-1,4,2.4,Infinity,NaN])assert.throws(()=>I.run(data,n,'unique'))
eq(I.run(data,2,'unique').b,['a','c'])
eq(I.run(data,1,'exclude','one').a,[])
eq(I.answer('NONE',data),[])
for(const s of ['a,a','ab','a,',''])assert.throws(()=>I.answer(s,data))
assert(I.compare(['b','a'],['a','b']).order)
assert(I.compare([],[]).exact)
eq(I.compare(['b','c'],['a','b']),{missing:['a'],added:['c'],order:false,exact:false})
let total=0
for(let length=1;length<=10;length++)for(let mask=0;mask<2**length;mask++){
 const rows=Array.from({length},(_,i)=>({id:'r'+i,v:String((mask>>i)&1)}))
 for(const op of ['only','exclude','unique'])for(let n=1;n<=length;n++){
 const val=rows[0].v
 const x=I.run(rows,n,op,val)
 const ref=r=>r.filter((a,i)=>op==='unique'?r.findIndex(b=>a.v===b.v)===i:op==='only'?a.v===val:a.v!==val).map(a=>a.id)
 eq(x.a,ref(rows.slice(0,n)));eq(x.b,ref(rows).slice(0,n));eq(x.extra,x.b.filter(y=>!x.a.includes(y)));total++
 }}
console.log('Rule comparisons verified',total)
let same=0
for(let mask=1;mask<1023;mask++)for(let n=1;n<=9;n++){
 const rows=Array.from({length:10},(_,i)=>({id:String(i),v:String(mask>>i&1)}))
 if(I.run(rows,n,'exclude','1').extra.length)continue
 const w=I.swap(rows,n,'exclude','1')
 assert(w&&w.b.length>w.a.length)
 same++
}
eq(same,2017)
console.log('Verified counterexamples',same)
