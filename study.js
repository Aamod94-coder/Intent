const {run}=require('./dist/engine'), assert=require('node:assert/strict')
const records=['rejected,limit,layouts,agree,one_swap_exposes,total_extra_ids']
for(let rejected=1;rejected<10;rejected++)for(let n=1;n<=9;n++){
 let count=0,tie=0,flip=0,extra=0
 for(let mask=1;mask<1023;mask++){
 const rows=Array.from({length:10},(_,i)=>({id:String(i),v:mask>>i&1?'Rejected':'Open'}))
 if(rows.filter(r=>r.v==='Rejected').length!==rejected)continue
 count++
 const calc=r=>run(r,n,'exclude','Rejected').extra.length
 const d=calc(rows);extra+=d
 // independent count identity
 assert.equal(d,Math.min(rows.slice(0,n).filter(r=>r.v==='Rejected').length,rows.slice(n).filter(r=>r.v==='Open').length))
 if(d===0){
 tie++
 let witness=false
 for(let i=0;i<n;i++)for(let j=n;j<10;j++){
 const r=rows.slice(); [r[i],r[j]]=[r[j],r[i]]
 if(calc(r)>0)witness=true
 }
 if(witness)flip++
 }
 }
 assert.equal(tie,flip)
 records.push([rejected,n,count,tie,flip,extra].join(','))
}
console.log(records.join('\n'))
