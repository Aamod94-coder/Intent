'use strict'
function switchTab(name){
 document.querySelectorAll('.pane').forEach(x=>x.hidden=x.id!==name)
 document.querySelectorAll('[data-pane]').forEach(b=>b.setAttribute('aria-current',String(b.dataset.pane===name)))
 window.scrollTo(0,0)
}
document.querySelectorAll('[data-pane],[data-open]').forEach(b=>b.onclick=()=>switchTab(b.dataset.pane||b.dataset.open))
$('hiddenDemo').onclick=()=>{switchTab('sheet');load(3)}
function play(k){
 const r=I.run(I.parse(I.sample(0)).rows,5,'exclude','Rejected')
 $('tickets').innerHTML=I.cases[0].values.slice(0,7).map((x,i)=>{
 const id='T'+(101+i),keep=k&&r[k].includes(id)
 return '<div class="ticket '+(keep?'kept':x==='Rejected'?'skip':'')+'">'+id+'<span>'+(keep?'✓ Review':x)+'</span></div>'
 }).join('')
 if(!k)return
 document.querySelectorAll('.vote').forEach(b=>b.setAttribute('aria-pressed',String(b.dataset.vote===k)))
 $('outcome').innerHTML='<b>'+ (k==='a'?'You treated five as the cutoff.':'You treated five as the target.')+'</b><p>Both readings fit. Only the second includes T106 and T107.</p><button class=link id=continue>Compare and clarify →</button>'
 $('continue').onclick=()=>{switchTab('sheet');load(0);$(k).click()}
}
document.querySelectorAll('.vote').forEach(b=>b.onclick=()=>play(b.dataset.vote))
play()
function review(){
 const input=$('brief').value.trim()
 if(!input){$('questions').textContent='Enter a brief to start.';return}
 const flags=Lab.inspect(input)
 $('questions').innerHTML='<h2>'+flags.length+' review prompts</h2><p class=muted>Answer relevant questions. Leave the rest blank.</p>'+flags.map((f,i)=>'<label for="q'+i+'">'+esc(f.q)+'</label><small>'+esc(f.title+' · “'+f.evidence+'”')+'</small><input id=q'+i+' maxlength=240>').join('')+'<label for=extra>Other requirements</label><input id=extra maxlength=360><div class=paper id=draft style="white-space:pre-wrap"></div><button class=primary id=copyDraft>Copy brief</button>'
 const update=()=>{
 const details=flags.map((f,i)=>$('q'+i).value.trim()?f.title+': '+$('q'+i).value.trim():'').concat($('extra').value.trim()).filter(Boolean)
 $('draft').textContent=input+(details.length?'\n\nClarifications\n'+details.join('\n'):'')
 $('copyDraft').textContent='Copy brief'
 }
 $('questions').querySelectorAll('input').forEach(x=>x.oninput=update)
 $('copyDraft').onclick=()=>copyText($('draft').textContent,$('copyDraft'));update()
}
$('analyze').onclick=review
$('brief').oninput=()=>{$('questions').textContent='Review again to update suggestions.';mountReview()}
$('clearBrief').onclick=()=>{$('brief').value='';$('brief').oninput();$('brief').focus()}
function scores(){
 try{
 const data=I.parse($('scores').value),n=+$('take').value,dir=$('dir').value,op=$('op').value,cut=$('cut').value.trim()
 const [a,b]=['limit','filter'].map(o=>Lab.rank(data.rows,n,dir,op,cut,o))
 const rule=data.field+' '+$('op').selectedOptions[0].textContent+' '+cut
 const sort='Rank by '+data.field+' ('+$('dir').selectedOptions[0].textContent.toLowerCase()+'). Break ties in input order.'
 $('scored').innerHTML='<h2>'+ (b.length-a.length)+(b.length-a.length===1?' additional row':' additional rows')+' after filtering first</h2>'+[a,b].map((list,i)=>'<div class=paper><b>'+(i?'B · Filter before taking '+n:'A · Take '+n+' before filtering')+'</b><p>'+ids(list)+'</p></div><p>'+esc(i?'Keep rows with '+rule+'. '+sort+' Take up to '+n+' rows.':sort+' Take '+n+' rows. From those keep only '+rule+'. Do not backfill.')+'</p>').join('')
 }catch(e){$('scored').textContent=e.message}
}
$('scoreRun').onclick=scores
$('rank').oninput=()=>$('scored').textContent='Run again after editing.'
let cloud=false
function mountReview(){
 if(!cloud)return
 $('cloudReview').innerHTML='<button id=askModel>Get AI review</button><p class=muted>Sends this brief to Cloudflare Workers AI. Remove sensitive information first.</p><div id=aiText></div>'
 const target=$('aiText')
 $('askModel').onclick=()=>ask('review',$('brief').value,target,$('askModel'))
}
function mountRuns(){
 if(!cloud||!side||!$('verification'))return
 const panel=document.createElement('div')
 $('verification').after(panel)
 panel.innerHTML='<hr><b>Three model readings</b><p class=muted>Only the instruction goes to Cloudflare, including field names and filter values. Rows stay here. One model, three requests. Results can agree or abstain.</p><div class=actions><button id=beforeAI>Test original</button><button id=afterAI>Test revision</button></div><div id=beforeOut></div><div id=afterOut></div>'
 for(const [key,text] of [['before',model.original],['after',revised()]]){
 const btn=$(key+'AI'),target=$(key+'Out')
 btn.onclick=()=>ask('read',text,target,btn)
 }
}
async function ask(kind,instruction,target,btn){
 if(!instruction.trim()){target.textContent='Enter an instruction first.';return}
 btn.disabled=true;target.textContent='Requesting model output…'
 try{
 const response=await fetch('/api/intent',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({kind,instruction}),signal:AbortSignal.timeout(45000)})
 if(!response.ok)throw Error(response.status===429?'Wait one minute and retry.':'Cloud unavailable. Local checks still work.')
 const {answers,model:name}=await response.json()
 if(!target.isConnected)return
 if(!Array.isArray(answers)||answers.length!==(kind==='review'?1:3)||answers.some(x=>!x||(kind==='read'?!['limit','filter','unclear'].includes(x.order)||typeof x.reason!=='string':!['question','alternative','rewrite'].every(k=>typeof x[k]==='string'))))throw Error('Incomplete model response. Retry or use the browser tools.')
 if(kind==='review'){
 const x=answers[0]
 target.innerHTML='<div class=paper><b>Question</b><p>'+esc(x.question)+'</p><b>Readings</b><p>'+esc(x.alternative)+'</p><b>Suggested rewrite</b><p>'+esc(x.rewrite)+'</p></div>'
 }else{
 target.innerHTML='<h3>'+esc(btn.textContent)+'</h3>'+answers.map((x,i)=>{
 const result=x.order==='unclear'?null:Lab.execute(config.rows,model.n,model.op,model.val,x.order)
 return '<div class=paper><b>'+(i+1)+' · '+(result?(I.compare(result,model[side]).exact?'Matches':'Differs')+' · '+ids(result):'Needs clarification')+'</b><p>'+esc(x.reason)+'</p></div>'
 }).join('')
 }
 target.insertAdjacentHTML('beforeend','<small>'+esc(name)+'</small>')
 }catch(e){target.textContent=e.name==='TimeoutError'?'Timeout. Try again later.':e.message}
 finally{btn.disabled=false}
}
switchTab('challenge');review();scores()
if(/^https?:$/.test(location.protocol))fetch('/api/status').then(r=>r.ok?r.json():null).then(x=>{
 if(x?.available){cloud=true;document.querySelector('.local').textContent='● Workers AI enabled';mountReview();mountRuns()}
}).catch(()=>{})
function mountReader(){
 const box=document.createElement('div')
 $('verification').after(box)
 box.innerHTML='<hr><h3>Try a different wording</h3><p class=muted>A small browser classifier predicts cutoff or backfill from English phrases. It uses 38 labelled examples plus explicit wording checks. It is not an LLM. Keep the same count and filter. Only the order is predicted.</p><label for=phrase>Instruction</label><textarea id=phrase rows=4 maxlength=1200></textarea><div class=actions><button id=predict>Predict &amp; execute</button><button id=replaceText>Use revision</button></div><div id=prediction aria-live=polite></div>'
 const field=$('phrase'),target=$('prediction')
 field.value=model.original
 field.oninput=()=>target.textContent=''
 $('replaceText').onclick=()=>{field.value=revised();field.oninput()}
 $('predict').onclick=()=>{
 const input=field.value.trim()
 if(!input){target.textContent='Enter an instruction first.';return}
 const count=input.match(/\b(?:first|take|until|limit(?: to)?|top)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i)
 if(count){
 const spelled='zero one two three four five six seven eight nine ten'.split(' ')
 const n=/^\d+$/.test(count[1])?Number(count[1]):spelled.indexOf(count[1].toLowerCase())
 if(n!==model.n){target.textContent='The wording changes the count. Set the row limit to '+n+' and rerun the comparison.';return}
 }
 const k=Reader.predict(input)
 if(k==='unclear'){target.innerHTML='<div class=warn>Inconclusive. Specify whether to replace skipped rows.</div>';return}
 const answer=Lab.execute(config.rows,model.n,model.op,model.val,k)
 target.innerHTML='<div class=paper><b>Predicted '+(k==='limit'?'cutoff':'backfill')+'</b><p>IDs: '+ids(answer)+'</p><p>'+(I.compare(answer,model[side]).exact?'IDs match':'IDs differ from')+' the confirmed result. Check the order even if IDs match.</p></div>'
 }
}
const priorHelp=$('help').onclick
$('help').onclick=()=>{
 if(!$('sheet').hidden)return priorHelp()
 openBox('Explore INTENT','<p>Start with the quick challenge. Your choice changes which tickets are selected. Compare both rules in Test rows, then confirm what you meant.</p><p>Review instructions looks for similar English phrases. It does not guarantee clarity. Rank &amp; filter shows the difference between selecting a ranked group before or after a numerical test.</p><p>Under Test rows, try Predict &amp; execute after choosing A or B. It predicts only the order of operations using a small trained classifier. Change the setup to modify the actual count or filter.</p><p>Browser mode processes your data here. If Workers AI is enabled, cloud buttons send instruction text only when clicked. Use synthetic data. Refresh clears the session.</p>')
}
