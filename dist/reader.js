'use strict'
// Multinomial naive Bayes, binary per-document features, Laplace smoothing.
// Deliberately small author-labelled templates for the cutoff/backfill distinction.
const Reader=(()=>{
const samples={
 limit:['do not backfill','never backfill','no backfill','do not replace skipped rows','do not replace excluded entries','no replacements','stop after reading the first five rows','stop at row five','never go past the cutoff','only check the first rows','take the first ten rows then exclude','take rows 1 through 5 of the data within those rows','inspect only rows one through five','inspect the first five records only','leave skipped positions empty','leave gaps','do not look beyond row five','do not continue','without replacing rejected tickets'],
 filter:['continue until five qualify','keep going until you have five','replace any skipped rows','backfill rejected rows','take five eligible tickets','first five qualifying entries','skip rejected rows first then take five','take the first five remaining rows','from the entire table take the first five remaining rows or all if fewer qualify','filter before taking five','filter first','keep scanning until five eligible rows','continue past the cutoff','find replacements','fill gaps','exclude invalid entries then select the first five','only stop once five qualify','replace rejected tickets','take up to five after filtering']
}
const features=s=>{
 const t=s.toLowerCase().replace(/\b(\d+|one|two|three|four|five|six|seven|eight|nine|ten)\b/g,'#').match(/[a-z]+|#/g)||[]
 return new Set([1,2,3].flatMap(n=>t.slice(n-1).map((_,i)=>t.slice(i,i+n).join(' '))))
}
const vocab=new Set(),counts={},sum={}
for(const [k,docs] of Object.entries(samples)){
 const c=counts[k]=new Map();sum[k]=0
 for(const d of docs)for(const f of features(d)){vocab.add(f);c.set(f,(c.get(f)||0)+1);sum[k]++}
}
// Veto statistical predictions when explicit language contradicts the model.
function explicit(s){
 const lower=s.toLowerCase().replace(/[’']/g,"'").replace(/\bdon't\b/g,'do not')
 if(/\b(no need to|avoid|refrain from|must not|do not|never)\s+(?:ever\s+)?(?:stop|halt|end)\b/.test(lower))return 'unclear'
 if(/\b(?:avoid|refrain from|no need to)\s+(?:back[ -]?fill(?:ing)?|replacing|replace)\b/.test(lower))return 'unclear'
 const cues=/\b(?:(?:do not|never|no|not|without)\s+(?:ever\s+)?(?:replace(?:ments)?|replacing|back[ -]?fill(?:ing)?|fill(?:ing)?(?: in)? (?:the )?gaps|keep going|continue|continuing|go past|scan past|filter first)|(?:back[ -]?fill(?:ing)?|replace (?:any |all |the )?(?:skipped|rejected|excluded)|fill (?:the )?gaps|keep (?:going|scanning) until|continue until|filter first|stop (?:at|after) (?:row|the first)|within those rows))\b/g
 let keep=false,stop=false
 for(const m of lower.matchAll(cues)){
  if(/^(do not|never|no |not |without|stop |within )/.test(m[0]))stop=true
  else keep=true
 }
 if(/\b(?:unless|except when|never not|not only|do not stop|not to|shouldn't|mustn't|cannot|can't)\b/.test(lower)||keep&&stop)return 'unclear'
 if(/\b(?:if allowed|if appropriate|if permitted|if approved|if authorized|if authorised|depending on)\b/.test(lower))return 'unclear'
 if(stop)return 'limit'
 if(/\b(?:from|among|inside|within) (?:the )?first\b/.test(lower))return 'unclear'
 if(keep&&/\b(not|without|never|no|avoid|nor)\b/.test(lower))return 'unclear'
 if(keep)return 'filter'
 if(/\b(not|never|without|don't|no)\b/.test(lower))return 'unclear'
 return null
}
function predict(s){
 const guard=explicit(s)
 if(guard)return guard
 const fs=[...features(s)].filter(x=>vocab.has(x))
 const scores=Object.keys(samples).map(k=>fs.reduce((r,f)=>r+Math.log(((counts[k].get(f)||0)+1)/(sum[k]+vocab.size)),0))
 const gap=scores[0]-scores[1]
 const order=Math.abs(gap)<1.4||!fs.some(x=>x.includes(' '))?'unclear':gap>0?'limit':'filter'
 return order
}
return {predict,samples}
})()
if(typeof module!=='undefined')module.exports=Reader
