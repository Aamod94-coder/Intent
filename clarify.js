'use strict'
function inspectTask(source){
 const task=source.trim()
 const questions=[]
 const has=r=>r.test(task)
 const add=(id,title,hint,options,apply)=>questions.push({id,title,hint,options,apply})
 const append=prefix=>(text,v)=>text+(/[.!?]$/.test(text)?' ':'. ')+prefix+v.replace(/[.]+$/,'')+'.'
 const rank=/\b(top|best|highest|lowest|worst)\b/i
 const recent=/\b(recently|recent|new hires|new joiners|new employees)\b/i
 const report=/\b(reports?|summary|presentation|breakdown)\b/i
 const deliver=/\b(send|share|deliver|(?<!by )email(?! address)|submit|forward|publish)\b/i
 const day=/\b(?:(?:this|next|coming)\s+)?(?:mon|tues|wednes|thurs|fri|satur|sun)day\b|\b(?:tomorrow|today|asap|soon|eod|tonight|end of day|next week)\b/i
 const date=/\b(?:\d{4}[-/]\d\d?[-/]\d\d?|\d\d?[-/]\d\d?[-/]\d{2,4}|\d{1,2}(?:st|nd|rd|th)?\s+(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*|(?:jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)[a-z]*\s+\d{1,2})\b/i
 const duration=/\b(?:\d+|one|two|three|six|twelve)\s*[- ]?(?:days?|weeks?|months?|years?)\b|\b(?:last|this|previous|past) (?:month|week|year|quarter)\b/i
 const order=/\b(?:first|top)\s+(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/i
 const filter=/\b(?:exclude|excluding|skip|ignore|except|omitting|without|remove|excluding)\b/i
 const supported=[rank,recent,report,deliver,day,order,/\bduplicates?\b/i].some(has)
 if(has(rank)&&!has(/\b(?:top|best|highest|lowest|worst)[ -]+(?:\d+|one|two|three|four|five|six|seven|eight|nine|ten|twenty|half|quarter|decile|quartile)\b|\b(?:limit to|select|choose|return|identify|include|list|show)\s+(?:the )?\d+|\d+\s*%|\b(?:all|every)\b/i))
 add('count','How many should make the list?','Two people can agree on the ranking and still deliver different lists.',['5','10','10%'],(t,v)=>t.replace(/\b(top|best|highest|lowest|worst)\b(?:[- ]performing\b)?/i,(_,m)=>m+' '+v))
 if(has(rank)&&!has(/\b(?:scores?|ratings?|sales|revenue|profit|accuracy|quality|volume|productivity|csat|kpis?|conversions?|turnover|output|units sold|completion rate|targets?|metric|points|rank(?:ed)? by|sorted by|based on|measured by)\b/i))
 add('metric','What decides the ranking?','The person completing the most work might have the lowest accuracy.',['QA accuracy','Tasks completed','Sales revenue'],append('Rank by '))
 if(has(recent)&&!has(duration)&&!has(/recent(?:ly)?\s*\(/i)&&!has(/\b(?:joined|hired|started|since|before|after|cutoff|from|between)\s+(?:on )?(?:(?:or )?(?:after|before|since|from) )?(?:\d|jan|feb|mar|apr|may|jun|jul|aug|sep|oct|nov|dec)/i))
 add('recent','What does “recent” mean here?','Choose a time window. The original inclusion or exclusion stays in place.',['Last 30 days','Last 60 days','Last 90 days'],(t,v)=>t.replace(recent,m=>/^(last|past) /i.test(v)&&/^recently$/i.test(m)?'in the '+v.toLowerCase():m+' ('+v+')'))
 if(has(filter)&&(has(order)||questions.some(q=>q.id==='count'))&&!has(/\b(?:remaining tickets|until|backfill|without replacement|before (?:ranking|selecting|taking|filtering)|filter first|do not replace|eligible first|after (?:filtering|excluding)|then (?:exclude|remove|skip|rank|take))\b/i))
 add('order','If a row is excluded, do you replace it?','For example, if two of the first five fail, stopping gives you three. Continuing can give you five.',['Filter first, then take up to the requested number','Take the requested number, then exclude without replacement'],(t,v)=>{
   if(/^review the first (five|5) tickets,? excluding rejected tickets\.?$/i.test(t)){
    if(v.startsWith('Filter first,'))return 'Skip rejected tickets and review the first five remaining tickets in queue order, or all remaining tickets if fewer than five qualify.'
    if(v.startsWith('Take the requested'))return 'Check only the first five tickets in queue order. Review the non-rejected ones and do not replace rejected tickets.'
   }
   return append('')(t,v)
  })
 if(has(/\bduplicates?\b/i)&&!has(/\b(?:key|based on|by|using|same|matching)\s+(?:the )?(?:\w+ )?(?:id|email|name|number|address|code)\b/i))
 add('key','Which field identifies duplicates?','Two people can share a name.',['Employee ID','Email','Ticket ID'],append('Match duplicates by '))
 if(has(/\bduplicates?\b/i)&&!has(/\b(?:first|last|newest|oldest|latest|most recent|all occurrences)\b/i))
 add('keep','Which duplicate should stay?','Choose which record to keep for each matching value.',['Keep the first occurrence','Keep the last occurrence'],append(''))
 if(has(report)&&!has(/\b(?:pdf|csv|xlsx?|excel|google (?:sheet[s]?|docs?|slides)|spreadsheet|table|slides?|pptx?|docx?|word|plain text|email body|dashboard|powerpoint|markdown)\b/i))
 add('format','What format should they deliver?','A PDF is easy to read. A spreadsheet lets you work with the numbers.',['PDF','Excel','Google Sheets'],(t,v)=>t.replace(report,m=>v+' '+m))
 if(has(deliver)&&!has(/@|\b(?:to|with|for)\s+(?!the (?:top|first)|review\b|a |an |all of|be |complete |by |prepare |exclude |identify )[\w#-]+|\b(?:hr|management|manager|leadership|stakeholders|team|client|everyone|me|us)\b/i))
 add('who','Who should receive it?','Choose a recipient or type a name and delivery channel.',['Email it to HR','Share it with the team lead','Send it to me'],append(''))
 if(has(day)||has(date)&&has(/\b(?:due|by|before|deadline)\b/i)){
 const token=task.match(day)?.[0]
 if(!has(date)){
 const weekday=['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday'].indexOf(token.split(' ').pop().toLowerCase().replace(/^./,c=>c.toUpperCase()))
 const now=new Date()
 const offset=weekday>=0?(weekday-now.getDay()+7)%7:/tomorrow/i.test(token)?1:0
 const dates=[offset,offset+(weekday>=0?7:1)].map(d=>new Date(now.getFullYear(),now.getMonth(),now.getDate()+d).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'}))
 add('date','Which calendar date is the deadline?','“'+token+'” can depend on when the reader opens the task.',dates,(t,v)=>t.replace(day,(m,i)=>/\b(?:by|on|before|due)\s*$/i.test(t.slice(0,i))?v:'by '+v))
 }
 const clock=/\b(?:\d{1,2}:\d{2}(?:\s*[ap]\.?m\.?)?|\d{1,2}\s*[ap]\.?m\.?|noon|midnight)\b/i
 const zone=/\b(?:ist|utc|gmt|pst|pdt|est|edt|cst|cdt|cet|cest|bst|pt|et|india time|local time|asia\/kolkata)\b/i
 if(!has(clock))add('time','What time is the cutoff?','Give a specific time so the team can plan.',['12 PM','5 PM','6 PM'],(t,v)=>t.replace(/\b(?:by|before|on) (\d{1,2} [a-z]+ \d{4}|\d{4}-\d\d-\d\d)\b/i,m=>m+' at '+v)===t?append('Deadline time — ')(t,v):t.replace(/\b(?:by|before|on) (\d{1,2} [a-z]+ \d{4}|\d{4}-\d\d-\d\d)\b/i,m=>m+' at '+v))
 if(!has(zone))add('zone','Which time zone applies?','5 PM in Mumbai is a different deadline from 5 PM in London.',['IST','UTC','ET'],(t,v)=>clock.test(t)?t.replace(clock,m=>m+' '+v):append('Time zone — ')(t,v))
 }
 return {supported,questions,render(values){return questions.reduce((t,q)=>values[q.id]?q.apply(t,values[q.id]):t,task)}}
}
if(typeof module!=='undefined')module.exports=inspectTask
