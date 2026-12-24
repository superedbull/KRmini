// Export the same local coordinates and widths the renderer uses, before any corrections.
const fs=require('node:fs')
const use=(name,until)=>fs.readFileSync(name+'.js','utf8').split(until)[0]
const data=Object.fromEntries(Object.entries({D:'district',S:'stores',ST:'streets',F:'fronts',OBS:'observations',TREES:'trees'}).map(([k,f])=>[k,require('./data/'+f+'.json')]))
data.REVIEWED=require('./data/verified-widths.json')
data.CLEAR={roads:{},widths:{},points:{},lanes:[{},{}],foot:[{},{}],parks:[{},{}],traffic:{}}
if(!process.argv.includes('--raw'))data.SETBACKS=require('./data/setbacks.json')
const testing=process.argv.includes('--check')
if(testing)data.CLEAR=require('./data/clearance.json')
const src=[use('survey'),use('urban'),use('relief'),use('engine','const world='),use('street','function streets('),use('architecture','function normalStrip'),use('madong','function churchPaving'),use('pavement','function pavement('),use('pilot'),use('junctions','function signalState')].join('\n')
const result=new Function(...Object.keys(data),'const document={getElementById:()=>null};\n'+src+`
mdGroundData()
locateJunctions()
${testing?`
clearParking()
let traj=[]
for(let path of routes){
 const bus=path===mainRoad
 for(let shift of path.walk?[.36,-.36]:bus?[1.62,-1.62,4.92,-4.92,8.22,-8.22,7.9,-7.9]:path.one?[0]:path.w>9?[path.w*.26,-path.w*.26]:[1.35,-1.35]){
  for(let a of path.a){
   const count=Math.ceil(a.l/.55)
   for(let k=0;k<count;k++){
    const s=a.s+a.l*(k+.5)/count
    let [x,z,b,blocked]=along(path,s,shift,true)
    if(!blocked)traj.push([path.id,s,x,z,b,path.walk?0:bus&&abs(shift)===7.9?2:1])
   }
  }
 }
}
return {traj,junctions:crossings6,parking:F.parking,bays:F.bays,roads:fineRoads.length,routes:routes.length}
`:''}
return {
 levels:D.buildings.map(b=>b[5]),
 pilotPavement:(()=>{
   const survey=crossings6.find(c=>c.arms[0].sampled)
   if(!survey)throw Error("Pilot junction not found")
   const pieces=pilotPaint(null,survey)
   if(pieces.length!==5)throw Error("Expected four approaches and one junction")
   return pieces
 })(),
 buildings:D.buildings.map((b,i)=>[b[1],b[14],b[0],b[6],i===2466?linkPiers[0]:b[8].slice(0,b[13]*2),b[4],i===2466?[[0,1,linkPiers[1],[]]]:b[17]]),
 roads:D.roads.map(([k,name,a,n,one])=>[k,name,a,widthOf(k,name,a,n,one),n,one]),
 trees:TREES, lanes:F.lanes, foot:D.paths5, parks:F.parks.map(t=>t[1]), cars:F.parking,bays:F.bays,
 routes:routes.map((r,i)=>[r.name,ST.routes[i][4],r.w,r.walk,r.one]),points:ST.points,junctions:crossings6
}
`)(...Object.values(data))
process.stdout.write(JSON.stringify(result))
