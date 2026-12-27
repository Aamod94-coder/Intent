const assert=require('node:assert/strict')
const inspect=require('./dist/clarify')
const example='Identify the top-performing employees who joined recently and share a detailed report by Friday.'
const ids=s=>inspect(s).questions.map(q=>q.id)
assert.deepEqual(ids(example),['count','metric','recent','format','who','date','time','zone'])
assert.deepEqual(ids('Email HR a PDF report of the top 10 employees by sales who joined in the last 30 days by Friday, 1 Jan 2027 at 5 PM IST.'),[])
assert.deepEqual(ids('Send a PDF report to HR by Friday at 5 PM IST.'),['date'])
assert.deepEqual(ids('Send a report to HR by 1 January 2027 at 5 PM IST.'),['format'])
assert.deepEqual(ids('Rank the top 10 by revenue.'),[])
assert.deepEqual(ids('Review the first five tickets, excluding rejected tickets.'),['order'])
assert.deepEqual(ids('Remove duplicates by email and keep the last occurrence.'),[])
assert.equal(inspect('Draw a bicycle').supported,false)
for(const task of [example,'Review the first five tickets, excluding rejected tickets.','Prepare a report of our top performers, excluding employees who joined recently, and share it by Friday.','Remove duplicates.']){
 const r=inspect(task)
 for(let i=0;i<3;i++){
  const out=r.render(Object.fromEntries(r.questions.map(q=>[q.id,q.options[i%q.options.length]])))
  assert.deepEqual(ids(out),[],out)
  if(task.includes('excluding employees'))assert(out.includes('excluding employees'))
 }
}
console.log('Task checks and 12 revision round trips passed')
