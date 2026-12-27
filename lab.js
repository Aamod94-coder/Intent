'use strict'
// Small on-device nearest-neighbour classifier. Each example is a positive
// prototype, not an observation from a person or an LLM.
const Lab=(()=>{
const engine=typeof module!=='undefined'&&module.exports?require('./engine'):Intent
const topics=[
['Ranking','Which metric decides rank, and how should ties be handled?','top performers|best performing|leading customers|most valuable|worst performing|highest quality|lowest rated|top|best|rank|performance|most important'],
['Recency','What exact date or duration defines this group?','joined recently|recent hires|last few days|new employees|recently|latest|recent|newly joined|old records|new joiners'],
['Deadline','What date, time and time zone apply?','by friday|end of day|next week|tomorrow|asap|soon|eod|urgent|by monday|by tuesday|by wednesday|by thursday|by saturday|by sunday|this week|quickly|at the earliest|by tonight'],
['Selection order','Do you check only the first N rows or continue until N qualify?','first five|first ten|first|initial rows|first batch|first fifteen'],
['Duplicates','Which field identifies a duplicate, and which occurrence survives?','repeated entries|unique records|deduplicate|duplicates|duplicate|unique|remove repetitions|deduplication'],
['Eligibility','Which records qualify? Specify the exact criteria and how to handle blanks.','exclude|excluding|except|only|ignore|skip|valid|eligible|active users|ineligible|inactive|rejected|excluding rejected|invalid'],
['Delivery','What format, fields and delivery channel should the recipient receive?','send|share|report|prepare a summary|email|deliver|submit|presentation|publish|summary'],
['Preservation','Which details must remain unchanged? Give an example of a forbidden edit.','keep everything else|without changing|preserve|retain|unchanged|only change|as is|same format|fix only'],
['Threshold','What numeric threshold and units apply? Does equality count?','greater than|less than|over|above|below|under|high value|low volume|large orders|small amounts|at least|high priority']]
function tokens(s){return s.toLowerCase().match(/[a-z0-9]+/g)||[]}
function grams(s){return new Set([...('^'+s+'$')].slice(0,-2).map((_,i)=>('^'+s+'$').slice(i,i+3)))}
function sim(a,b){if(a===b)return 1;if(a.length<6||b.length<6)return 0;let x=grams(a),y=grams(b);return 2*[...x].filter(k=>y.has(k)).length/(x.size+y.size)}
function inspect(s){
 const words=tokens(s)
 return topics.map(([title,q,train])=>{
 let best=0,evidence=''
 for(const phrase of train.split('|')){
 let p=phrase.split(' ')
 for(let i=0;i<=words.length-p.length;i++){
 if(Math.abs(words[i].length-p[0].length)>3)continue
 const score=p.reduce((v,w,j)=>v+sim(w,words[i+j]),0)/p.length
 if(score>best||score===best&&phrase.length>evidence.length){best=score;evidence=words.slice(i,i+p.length).join(' ')}
 }}
 return {title,q,evidence,best}
 }).filter(x=>x.best>=.72)
}
const plans=['limit','filter']
function execute(rows,n,op,val,order){
 if(!plans.includes(order))throw Error('Unsupported operation order')
 const r=engine.run(rows,n,op,val)
 return order==='limit'?r.a:r.b
}
// Compare two workflows on a numeric table. Sort only after validating all values.
function rank(rows,n,dir,op,threshold,order){
 if(!['high','low'].includes(dir)||!['lt','le','gt','ge'].includes(op)||!plans.includes(order)||!Number.isInteger(n)||n<1||n>rows.length)throw Error('Check rank settings.')
 function num(v){if(!/^-?\d{1,10}(\.\d{1,4})?$/.test(String(v).trim()))throw Error('Use plain decimal numbers, at most 10 whole digits and 4 decimal places.');return Number(v)}
 let cut=num(threshold),sorted=rows.map(r=>({...r,score:num(r.v)})).sort((a,b)=>(a.score-b.score)*(dir==='high'?-1:1))
 return (order==='limit'?sorted.slice(0,n):sorted).filter(({score:x})=>({lt:x<cut,le:x<=cut,gt:x>cut,ge:x>=cut})[op]).slice(0,n).map(r=>r.id)
}
return {inspect,execute,rank}
})()
if(typeof module!=='undefined')module.exports=Lab
