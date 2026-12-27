// Extract the trusted generated map in a DOM stub, with the same roads as the renderer.
// Adapted from the Iksan project audit/experiments/overlap82/export.cjs.
const fs=require('node:fs'),assert=require('node:assert/strict')
let key='custom'
const cityName=process.argv[2],iksan=cityName==='iksan'
assert(iksan||cityName==='sokcho')
const code=fs.readFileSync(__dirname+'/../dist/maps/'+cityName+'.js','utf8')
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:k==='webgl2'&&process.argv[3]==='gpu'?{}:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''}
const Option=function(){},Path2D=function(){},innerWidth=390,innerHeight=740,devicePixelRatio=2.625,requestAnimationFrame=()=>{}
window.cityUI={bind(){},select(){}}
const matchMedia=()=>({matches:true}),navigator={};document.addEventListener=()=>{}
window.matchMedia=matchMedia

const marker='// Preserve the coverage of subpixel road paint at district scale.'
const query=String.raw`
 {
 const base=r=>({id:r.id,name:r.name,k:r.k,a:r.a,w:r.w,bridge:D.roads[r.id]?.[5]??null,profile:r.profile||null,trail:!!r.trail,plain74:!!r.plain74})
 const actual=[],supplement=[]
 if(!iksan){
  const extras=[]
const meta=[],tstack=[]
let series=[],entry=[],trans=[1,0,0,1,0,0]
function xy(x,z){const [a,b,c,d,e,f]=trans;return [a*x+c*z+e,b*x+d*z+f]}
function plus(a,b,c,d,e,f){const [A,B,C,D,E,F]=trans;trans=[A*a+C*b,B*a+D*b,A*c+C*d,B*c+D*d,...xy(e,f)]}
const draw=(s,w,p=series)=>{
 if(!p.length)return
 if(s===roadAsphalt){
 let which=key==='custom'?'custom':key
 for(let r of p)if(r.length>1)meta.push({s,w,r,which,cap:gx.lineCap})
 }
}
const gx=new Proxy({
 save(){tstack.push([trans,this.strokeStyle,this.fillStyle,this.lineWidth,this.lineCap])},
 restore(){[trans,this.strokeStyle,this.fillStyle,this.lineWidth,this.lineCap]=tstack.pop()},
 translate(x,z){plus(1,0,0,1,x,z)},rotate(a){plus(cos(a),sin(a),-sin(a),cos(a),0,0)},scale(x,z){plus(x,0,0,z,0,0)},
 beginPath(){series=[];entry=[]},moveTo(x,z){entry=[xy(x,z)];series.push(entry)},
 lineTo(x,z){if(!entry.length)this.moveTo(x,z);else entry.push(xy(x,z))},
 closePath(){if(entry.length)entry.push(entry[0])},
 stroke(){draw(this.strokeStyle,this.lineWidth)},fill(){draw(this.fillStyle,0)},
 rect(x,z,w,h){this.moveTo(x,z);this.lineTo(x+w,z);this.lineTo(x+w,z+h);this.lineTo(x,z+h);this.closePath()},
 fillRect(x,z,w,h){draw(this.fillStyle,0,[[xy(x,z),xy(x+w,z),xy(x+w,z+h),xy(x,z+h),xy(x,z)]])}
},{get:(o,k)=>o[k]||(()=>{})})
locateJunctions()
roadPaint(gx,()=>true,0,0,9000,false,2)

 const byId=new Map(fineRoads.map(r=>[r.id,r]))
 const roads=[]
 for(const q of meta){
   const a=q.r.flat(),w=q.w,flat=q.cap==='butt'
   if(q.which[0]==='R'){
     const id=Number(q.which.slice(1)),r=byId.get(id)
     const split=[668,1846,796].includes(id)
     roads.push({id,a,w,flat,name:r?.name||'',k:r?.k||'service',bridge:split||bridgeIds.has(id)})
   }else if(q.which[0]==='F')extras.push({id:q.which,a,w,flat,k:'parking_aisle'})
   else if(w||a.length>=6) supplement.push({id:'C'+supplement.length,a:w?a:null,poly:w?null:a,w,flat,k:'local_paint'})
 }
 for(const b of paths5Extents)extras.push({id:'P'+b.i,a:b.a,w:F.footWidths?.[b.i]??3.48,k:'path',trail:true})
 const axis=bridgeSections.flatMap(p=>[p.x,p.z])
 supplement.push({id:'D1',a:axis,name:'설악금강대교로',w:bridgeRoute.w,k:'upper_deck'})
 const hidden=[...new Set([...retiredParts,...replacedByModel])]
 const protectedIds=D.buildings.flatMap((b,i)=>F.shops[i]?.length||streetFronts.has(i)||b[0]!=='yes'||b[1]||b[5]!==1||(iksan?b[16]!=='2010-01-28':b[6]!==0)||b[7]?[i]:[])
 return {protectedIds,frame:[D.lon,D.lat,D.dx,D.dy],buildings:D.buildings,hidden,custom:[],roads,extras,supplement}
 }
 const g=streetPasses81(ctx,0,0,40000,true,1)
 let step; do{step=g.next()}while(!step.done)
 for(const r of step.value)actual.push({...base(r),marsh:r.trail&&marshWalks.has(r.a)})
 const aux=(set,profiles,prefix,k,w,trail=false)=>set.map(({a},i)=>({a:prefix==='G'?a.concat(a.slice(0,2)):a,w,id:prefix+i,name:'',k,profile:profiles[1][i]||null,trail}))
 const extras=[...aux(lanesExtents,CLEAR.lanes,'L','parking_aisle',5.32),...aux(paths5Extents,CLEAR.foot,'P','path',3.48,true),...aux(gardenWalks,CLEAR.parks,'G','park',3.1,true)]
 const strip=(id,name,k,a,w,poly=null,trail=false,flat=true)=>supplement.push({id,name,k,a,w,poly,trail,flat})
 // One surface is drawn for the library instead of three separate strokes.
 // Retain the three aisle centrelines and check the full paved area too.
 if(typeof library16!=='undefined'&&library16){
  for(const key of Object.keys(library16.lines)){
   const r=fineRoads.find(r=>r.id===+key)
   if(!r || actual.some(s=>s.id===r.id))throw Error('Check library audit R'+key)
   actual.push(base(r))
  }
  const {at,court}=library16,outline=[]
  for(let i=0;i<court.length;i+=2)outline.push(...at(court[i],court[i+1]))
  strip('LIB16','부송도서관 주차장','local_paint',null,null,outline)
 }
 // The outer R2956 ring and the R2957/58 track are already in actual.
 if(typeof pyeongdong13!=='undefined'&&pyeongdong13){
  const {circle,drive,w}=pyeongdong13.yard
  strip('PD13D','평동로2길 원형 포장','drive',null,null,circle.slice(0,-2))
  strip('PD13L','평동로2길 내부 통로','drive',drive,w,null,false,false)
 }
 const linear=rows=>rows.flatMap(p=>[p.x,p.z])
 const edges=(rows,d)=>[-d,d].flatMap((offset,i)=>(i?rows.slice().reverse():rows).flatMap(r=>{const [x,,z]=r.pt(offset);return [x,z]}))
 for(const deck of railDeck78.decks)strip('D'+deck.id,D.roads[deck.id][1],'upper_deck',linear(deck.rows),deck.half*2,edges(deck.rows,deck.half))
 for(const q of railDeck78.foot?.spans||[])for(const [j,path] of [q.span,...q.stairs].entries())strip('D'+q.id+'.'+j,'육교','footbridge',path.a.concat(path.b),1.62,null,true)
 if(railOn)strip('D1818',D.roads[1818][1],'upper_deck',D.roads[1818][2],8.5)
 if(gunikPaintData79)strip('GUN79','군익로','repaint',linear(gunik79.rows),null,gunikPaintData79.a)
 if(mwNorth79)for(const q of mwNorth79.spans)strip(q.east?'MWNE79':'MWNW79','무왕로','repaint',linear(q.rows),null,q.a)
 if(mwSouth79){
  for(const [i,p] of mwSouth79.ground.entries())strip('MWS79.'+i,'무왕로','repaint',p.a,16.7)
  for(const [i,p] of mwSouth79.ramps.entries())strip('MWR79.'+i,'무왕로','repaint',null,null,p.a)
 }
 if(inHwa78)inHwaRoad78(ctx,()=>true,(a,w,c,fill)=>{if(c==='#626b70'&&fill)strip('IN78','나룻2교','under_rail',inHwa78.road,7.14,a)})
 if(infillWest)for(let k=0;k<4;k++){
  const n=ceil((passageS[k+1]-passageS[k])/3.2),q=Array.from({length:n+1},(_,j)=>crossAt(mix(passageS[k],passageS[k+1],j/n)))
  strip('U'+k,'중앙지하차도',k===0||k===3?'ramp_cut':'underground',linear(q),16.32,edges(q.map(t=>({pt:t.p})),8.16))
 }
 for(const [id,p] of [['JE76',jeilDrive76],['HS71',hansolDrive71]])if(p)strip(id,'단지 출입','drive',null,null,p.a)
 if(typeof jugong94!=='undefined'&&jugong94)for(const [id,points,width] of jugong94.drives)strip(id,'모현주공2단지','drive',points,width)
 const hidden=[...new Set([...retiredParts,...hiddenHall62,...hiddenRail78,...(typeof hiddenRear93==="undefined"?[]:hiddenRear93),...(typeof hiddenCentral94==="undefined"?[]:hiddenCentral94)])]
 const custom=[...D.buildings.keys()].filter(i=>oldFootprints.has(D.buildings[i])&&!hidden.includes(i))
 if(seodong61)custom.push(20269)
 if(riverArea)custom.push(30715)
 const protectedIds=D.buildings.flatMap((b,i)=>F.shops[i]?.length||streetFronts.has(i)||b[0]!=='yes'||b[1]||b[5]!==1||(iksan?b[16]!=='2010-01-28':b[6]!==0)||b[7]?[i]:[])
 // Preserve the registry roof while testing the posts and walls at grade.
 const gateBases=[]
 if(typeof gate14!=='undefined'&&gate14){
  custom.push(34908)
  for(const [u,v] of gate14.poles)gateBases.push(Array.from({length:14},(_,k)=>{
   const t=2*Math.PI*k/14
   return gate14.at(u+.475*Math.cos(t),v+.475*Math.sin(t))
  }).flat())
  for(const [u,v,w,d] of [...gate14.walls,...gate14.annex])
   gateBases.push([[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([l,t])=>gate14.at(u+l*w*.5,v+t*d*.5)))
  if(gateBases.length!==13)throw Error('Recheck sanctuary gate supports')
 }
 return {protectedIds,frame:[D.lon,D.lat,D.dx,D.dy],buildings:D.buildings,hidden,custom,linkPiers,gateBases,roads:actual,extras,supplement}
 }
`
const section=code.slice(0,code.lastIndexOf('})();'))
const body=iksan?section.replace(marker,'return segments;\n '+marker):section
.replace("stroke(b.a,0,F.laneWidths?.[b.i]??5.32,uniformRoads?roadAsphalt:'#8d9393')","{key='F'+b.i;stroke(b.a,0,F.laneWidths?.[b.i]??5.32,uniformRoads?roadAsphalt:'#8d9393');key='custom'}")
.replace("stroke(b.a,0,b.w,uniformRoads?roadAsphalt:b.w<5?'#8b8d89':b.w<8?'#6c7174':'#565d62')","{key='R'+b.id;stroke(b.a,0,b.w,uniformRoads?roadAsphalt:b.w<5?'#8b8d89':b.w<8?'#6c7174':'#565d62');key='custom'}")
try{
 const data=eval(body+query+'\n})();')
 fs.writeFileSync(process.argv[3],JSON.stringify(data))
 console.log(cityName, data.buildings.length, data.hidden.length, data.roads.length, data.extras.length, data.supplement.length)
}catch(err){console.error(err.stack.slice(0,700));process.exitCode=1}
