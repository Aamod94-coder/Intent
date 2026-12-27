'use strict';
const Intent=(()=>{
const cases=[
 {name:'Review queue',field:'Status',noun:'tickets',skip:'Rejected',values:['Open','Open','Rejected','Open','Rejected','Open','Open','Open','Open','Rejected'],verb:'Review',op:'exclude',prefix:'T'},
 {name:'Dispatch list',field:'City',noun:'orders',skip:'Pune',values:['Pune','Thane','Kalyan','Mumbai','Pune','Thane','Nashik','Delhi','Pune','Agra'],verb:'Dispatch',op:'only',prefix:'D'},
 {name:'Survey responses',field:'Respondent',noun:'responses',values:['Riya','Jay','Riya','Meera','Anil','Jay','Dev','Lina','Zain','Dev'],verb:'Select',op:'unique',prefix:'S'},
 {name:'Hidden disagreement',field:'Status',noun:'tickets',skip:'Rejected',values:['Open','Open','Open','Open','Open','Rejected','Open','Open','Open','Rejected'],verb:'Review',op:'exclude',prefix:'T'}]
function check(ok,msg){if(!ok)throw Error(msg)}
const norm=x=>x.trim().toLowerCase()
function parse(s){
 check(typeof s==='string'&&s.length<=50000,'Use a smaller input (50,000 characters maximum).')
 let lines=s.replace(/^\uFEFF/,'').replace(/[\r\n]+$/,'').split(/\r?\n/)
 check(lines.length>=2&&lines.length<=201,'Include a header and 1–200 data rows.')
 const sep=lines[0].includes('\t')?'\t':','
 const seen=new Set()
 let cells=lines.map((l,i)=>{
 check(sep!==","||!l.includes("\t"),"Line "+(i+1)+": mixed separators.")
 const a=l.split(sep).map(x=>x.trim())
 check(a.length===2&&a.every(x=>x.length&&x.length<=48&&!/["\x00-\x1f]/.test(x)),'Line '+(i+1)+': use exactly two nonempty fields, up to 48 characters each. No quotes or extra separators.')
 if(i===0)check(norm(a[0])==='id'&&norm(a[1])!=='id','Use ID and one different column heading.')
 else {check(/^[a-zA-Z0-9_-]+$/.test(a[0])&&a[0]!=='NONE'&&!seen.has(norm(a[0])),'Line '+(i+1)+': ID must be unique and cannot be NONE. Use letters, digits, _ or - only.');seen.add(norm(a[0]))}
 return a})
 return {field:cells[0][1],rows:cells.slice(1).map(([id,v])=>({id,v}))}
}
function sample(i){let c=cases[i];return 'ID,'+c.field+'\n'+c.values.map((v,j)=>c.prefix+(101+j)+','+v).join('\n')}
function run(rows,n,op,val){
 check(Number.isInteger(n)&&n>0&&n<=rows.length,'Choose a count from 1 to '+rows.length+'.')
 check(['only','exclude','unique'].includes(op),'Choose a rule.')
 check(op==='unique'||rows.some(r=>norm(r.v)===norm(val)),'Choose a value in the data.')
 const seen=new Set()
 const matches=rows.map(({v})=>{let x=norm(v),first=!seen.has(x);seen.add(x);return op==='unique'?first:(x===norm(val))===(op==='only')})
 const a=[],b=[]
 rows.forEach((r,i)=>{if(matches[i]){if(i<n)a.push(r.id);if(b.length<n)b.push(r.id)}})
 return {a,b,matches,extra:b.slice(a.length)}
}
function compare(ids,ref){
 const missing=ref.filter(x=>!ids.includes(x)),added=ids.filter(x=>!ref.includes(x))
 return {missing,added,order:!missing.length&&!added.length&&ref.some((x,i)=>ids[i]!==x),exact:JSON.stringify(ids)===JSON.stringify(ref)}
}
function answer(s,rows){
 check(s.trim(),'Enter IDs or NONE for an empty answer.')
 const ids=s.trim()==='NONE'?[]:s.split(',').map(x=>x.trim())
 check(new Set(ids).size===ids.length&&ids.every(x=>rows.some(r=>r.id===x)),'Use unique, exact row IDs separated by commas.')
 return ids
}
function spec(c,n,op,val,side){
 const rule=op==='unique'?'keep only the first occurrence of each '+c.field:(op==='only'?'keep only':'exclude')+' rows where '+c.field+' equals “'+val+'”'
 const tail=' Use input order and ignore case and surrounding spaces in field values.'
 if(side==='a')return 'Take rows 1 through '+n+' of the data. Within those rows, '+rule+'. Never backfill.'+tail
 if(side==='b')return 'From the entire table, '+rule+'. Take the first '+n+' remaining rows, or all if fewer qualify.'+tail
 return c.verb+' the first '+n+' '+c.noun+', '+(op==='unique'?'removing duplicates by '+c.field:(op==='only'?'including only':'excluding')+' rows where '+c.field+' equals “'+val+'”')+'.'
}
return {cases,parse,sample,run,compare,answer,spec,norm}
})()
if(typeof module!=='undefined')module.exports=Intent

// Test every single swap crossing the cutoff, stopping at the first counterexample.
Intent.swap=function(rows,n,op,val){
 if(n===rows.length||op==='unique'&&n===1)return null
 for(let i=n-1;i>=0;i--)for(let j=n;j<rows.length;j++){
 if(Intent.norm(rows[i].v)===Intent.norm(rows[j].v))continue
 const copy=rows.slice()
 ;[copy[i],copy[j]]=[copy[j],copy[i]]
 const x=Intent.run(copy,n,op,val)
 if(x.extra.length)return {i,j,a:x.a,b:x.b}
 }
 return null
}
