'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const {createHash}=require('node:crypto')
const facilities=require('./facilities.cjs')
const data=require('./data/district.json')

// Recreate only the source record keys, without building the road index,
// reading generated CSVs, or writing any files into dist.
const frame=['sokcho',data.lon,data.lat,data.dx,data.dy],seen=new Map()
const lots=data.buildings.map((b,i)=>{
 const id='B-'+createHash('sha256').update(JSON.stringify([frame,b])).digest('hex').slice(0,16)
 const n=(seen.get(id)||0)+1
 seen.set(id,n)
 return {i,b,task:n===1?id:id+'.'+n}
})
function collect(source){
 const files={}
 const summary=facilities(source,'audit',(dir,name,fields,rows)=>{
  assert.equal(dir,'audit')
  const header=fields.split(' ')
  assert.equal(new Set(header).size,header.length)
  assert(rows.every(r=>r.length===header.length))
  files[name]={header,rows}
 })
 const {header,rows}=files['facility-review']
 const evidence=files['facility-evidence'].rows
 return {summary,rows,evidence,header,files,value:(i,k)=>rows[i][header.indexOf(k)]}
}
const {summary,rows,evidence,header,files,value}=collect(lots)
test('Every GIS record keeps its own key. Extra envelopes have only model references.',()=>{
 assert.equal(summary.gis,21506)
 assert.equal(summary.supplemental,5+102+26+14)
 assert.equal(summary.total,lots.length+summary.supplemental)
 assert.equal(new Set(rows.map(r=>r[0])).size,summary.total)
 assert.deepEqual(summary.unmatched,[])
 assert(rows.slice(0,lots.length).every(([task,type,i,model],j)=>task===lots[j].task&&type==='GIS'&&i===j&&!model))
 assert.equal(files['apartment-sites'].rows.length,144)
 const extra=rows.slice(lots.length)
 assert(extra.every(([key,type,i])=>key.startsWith('M-')&&type==='원장외모형'&&i==null))
 assert.deepEqual(extra.slice(0,5).map(r=>r[3]),['ST.harbor9.ids[0]','ST.harbor9.ids[1]','ST.daepo9.ids[0]','ST.daepo9.ids[1]','ST.daepo9.ids[2]'])
})
test('All 13 statuses have matching totals and each exception has exactly one dated evidence record',()=>{
 const items=Object.keys(summary.items)
 assert.equal(items.length,13)
 const review=new Map(rows.map(r=>[r[0],r]))
 const pairs=new Set()
 for(const [task,item,status,day,note,doc] of evidence){
  const row=review.get(task)
  assert(items.includes(item)&&row&&row[header.indexOf(item)]===status)
  assert(['일부확인','재검토'].includes(status))
  assert.equal(day,doc.endsWith('10.md')?'2026-12-27':'2026-12-26')
  assert(note&&doc===row.at(-1)&&/^sokcho\/(campus9|harbor9|daepo9|estate9|aptEast9|aptNorth9|aptSouth9|east10|west10|passes10|homes10)\.md$/.test(doc))
  pairs.add(task+'/'+item)
 }
 assert.equal(pairs.size,summary.reviewedItems)
 assert.equal(evidence.length,pairs.size)
 assert.equal(new Set(evidence.map(r=>r[0])).size,summary.reviewedBuildings)
 for(const item of items){
  const col=header.indexOf(item),counts={대기:0,일부확인:0,재검토:0}
  for(const r of rows){
   const state=r[col]
   counts[state]++
   if(state!=='대기')assert(pairs.has(r[0]+'/'+item))
  }
  assert.deepEqual(counts,summary.items[item])
 }
})
test('Component evidence never marks an adjacent building or an unseen component as inspected',()=>{
 assert.equal(value(14323,'지하주차장입구'),'일부확인')
 assert.equal(value(14324,'지하주차장입구'),'대기')
 assert.equal(value(14324,'어린이집'),'일부확인')
 assert.equal(value(14372,'문주'),'재검토')
 assert.equal(value(14372,'경비실'),'재검토')
 assert.equal(value(4239,'경비실'),'일부확인')
 assert.equal(value(5062,'천장·차양'),'일부확인')
 assert.equal(value(5054,'천장·차양'),'대기')
 assert.equal(value(7601,'옥상'),'재검토')
 assert.equal(value(3506,'상가'),'일부확인')
 assert.equal(value(18776,'주차구획'),'대기')
 assert.equal(summary.items.운동시설.대기,rows.length-2)
 assert.deepEqual(evidence.filter(r=>r[1]==='운동시설').map(r=>[r[0],r[2]]).sort(),
  [['M-apt-5397-7','재검토'],['M-apt-6887-3','일부확인']])
})
test('Changed and future cadastral records start pending even with reused indices',()=>{
 const changed={...lots[5062],task:'B-changed'}
 const future={...lots[5062],task:'B-new',i:lots.length}
 const result=collect([changed,future])
 for(const field of Object.keys(summary.items)){
  assert.equal(result.value(0,field),'대기')
  assert.equal(result.value(1,field),'대기')
 }
 assert(result.summary.unmatched.includes(lots[5062].task))
 assert.throws(()=>collect([changed,changed]),/중복/)
})
