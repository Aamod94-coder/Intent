import reader from './dist/reader.js'
const data={
 limit:['Check only the first 12 entries and leave gaps.','Never backfill tickets that you skip.','Stop at row 8 regardless of eligibility.','Scan just positions one to ten.','Do not continue after the tenth ticket.','No substitutions are permitted.','Select the first eight rows then exclude failures.','Omit ineligible rows without replacing them.','Check only the first 4 then discard errors.','Do not fill gaps in the queue.'],
 filter:['Keep going until 6 tickets pass.','Stop once 4 qualify.','Give me the first 8 qualifying records.','Continue until 8 qualify, skipping blocked rows.','Backfill rejected tickets from later rows.','Replace any skipped records with later entries.','Stop only after collecting six valid items.','Ignore rejects then take five.','Filter first and take the first 7 remaining entries.','Fill gaps from later tickets.'],
 unclear:['Review the first five tickets excluding rejected ones.','Process five records excluding closed ones.','Check the first 7 and skip pending items.','Exclude invalid entries from the first batch.','Review the first five excluding failures.']}
console.log('intended,predicted,text')
for(let [expected,items] of Object.entries(data))for(let text of items){
 if(Object.values(reader.samples).flat().includes(text))throw Error('duplicate example')
 console.log(expected+','+reader.predict(text)+',"'+text+'"')
}
