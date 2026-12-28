#!/usr/bin/env node
// node tests/stops29.cjs dist/maps/iksan.js [--cpu]
const cpu=process.argv.includes("--cpu")
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv.slice(2).find(x=>!x.startsWith('--'))||__dirname+'/../dist/maps/iksan.js','utf8')
const end=engine.lastIndexOf('})();')
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    get childElementCount(){return this.children.length},dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'&&!cpu?{}:null,
    remove:noop,after:noop,children:[],append(n){this.children.push(n)},blur:noop,replaceChildren(){this.children=[]},showModal(){this.open=true},close(){this.open=false},
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const history={replaceState(o,s,v){location.hash=v.startsWith("#")?v:""}},location={hash:'',search:''}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}
nodes.relief22={...element(),dataset:{defaultFactor:'2'}}
function verify(){
 resize();buildCity14();prepareLines25()
 indexStops29()
 const all=[...stopIndex29.values()]
 assert.equal(all.length,403)
 assert.equal(all.filter(p=>p.numbers.size).length,400)
 assert.equal(all.filter(p=>p.estimated).length,3)
 assert.equal(all.filter(p=>p.form==='pin').length,4)
 const signs=panels.filter(q=>q.stopId29)
 assert.equal(signs.length,398)
 assert.equal(new Set(signs.map(q=>q.stopId29)).size,398)
 const fine=paintedRoads52.filter(r=>!['footway','path','cycleway','steps','pedestrian'].includes(r.k))
 let visitTotal=0,departures=0,misaligned=0,low=Infinity,treesNear=Infinity
 simTime=1797.5
 const poleIDs=new Set()
 for(const q of signs){
  const p=stopIndex29.get(q.stopId29)
  assert.equal(p.title,q.stopTitle29)
  poleIDs.add(q.stopId29)
  drawBoard(q,{getContext:()=>ctx,width:256})
  const roof=p.form==='roof'
  for(const t of (roof?[-2,-1,0,1,2]:[0])){
   const x=p.x+t*cos(p.a),z=p.z+t*sin(p.a)
   assert(!hitsLot(x,z,roof?1.16:.51),p.id)
   for(const r of fine){
    if(x<r.x-25||x>r.u+25||z<r.z-25||z>r.v+25)continue
    for(let i=0;i<r.a.length-2;i+=2){
     const u=r.a[i],w=r.a[i+1],dx=r.a[i+2]-u,dz=r.a[i+3]-w
     const k=clamp(((x-u)*dx+(z-w)*dz)/(dx*dx+dz*dz||1),0,1)
     const clearance=hypot(x-u-k*dx,z-w-k*dz)-r.w/2
     assert(clearance>(roof?.98:.38),p.id+' '+r.id+' '+clearance)
     low=min(low,clearance)
    }
   }
   for(const [u,w]of TREES){
    if(abs(x-u)>4||abs(z-w)>4)continue
    const d=hypot(x-u,z-w)
    assert(d>(roof?1.34:.58),p.id)
    treesNear=min(treesNear,d)
   }
  }
 }
 const before=liveFleet25.map(v=>[v.id,v.r.phase,v.delay26])
 const sheet=['정류소ID,이름,위도,경도,모형X,모형Z,이동m,좌표구분,모형,연결노선,지도상경유,탑승가능']
 const forms={roof:'승강장 추정',song:'송정 기존 승강장',pole:'공통 표지',pin:'위치만'}
 for(const p of all){
  if(!p.numbers.size)assert.equal(p.form,'pin')
  let n=0
  for(const v of p.visits){
   visitTotal++
   const bus=departure29(v)
   if(!v.next){
    assert.equal(v.s,v.r.stops.at(-1)[0],p.id)
    assert.equal(bus,null);continue
   }
   assert(bus,p.id+' '+v.no)
   assert.equal(bus.routeNo25,v.no)
   assert(Math.abs(bus.s-v.s)<.001,p.id+' '+v.no+' '+bus.s+' != '+v.s)
   const [x,z]=linePoint25(v.r,v.s)
   assert(hypot(bus.x-x,bus.z-z)<.002)
   if(p.form!=='pin'&&cos(p.a-bus.a)<0){assert(v.checkSide);misaligned++}
   assert(busPose25(bus,simTime+min(5,v.leg.arrive-v.leg.depart)))
   assert.equal(bus.next,v.next[1])
   assert(bus.s>=v.s&&bus.s<=v.leg.to+.001)
   departures++;n++
  }
  sheet.push([p.id,p.title,(D.lat-p.v/D.dy).toFixed(7),(D.lon+p.u/D.dx).toFixed(7),p.x,p.z,
   hypot(p.x-p.u,p.z-p.v).toFixed(2),p.estimated?'노선도 추정':'공개 좌표',forms[p.form],p.numbers.size,p.visits.length,n]
   .map(k=>'"'+String(k).replaceAll('"','""')+'"').join(','))
 }
 assert.deepEqual(before,liveFleet25.map(v=>[v.id,v.r.phase,v.delay26]))
 assert.equal(visitTotal,4541)
 assert.equal(departures,4276);assert.equal(misaligned,17)
 const csv='\ufeff'+sheet.join('\n')+'\n'
 if(process.argv.includes('--write'))fs.writeFileSync(__dirname+'/../audit/stops38.csv',csv)
 else assert.equal(fs.readFileSync(__dirname+'/../audit/stops38.csv','utf8')===csv,true)
 console.log({visitTotal,departures,misaligned,low,treesNear})
 openBus25()
 $('lineQ25').value='익산역동부';listLines25()
 const opts=$('lineRows25').children[0].children[1].children
 assert.equal(opts.length,2)
 assert.notEqual(opts[0].children[1].textContent,opts[1].children[1].textContent)
 opts[0].onclick()
 assert.equal(selectedStop29.id,'ISB308000098')
 assert.equal($('stopLink29').href,'https://tagobus.com/stop/35030/ISB308000098')
 assert.equal($('stopMeta29').textContent,'000098 · 등록 41개 · 모의 운행 39개')
 assert.equal($('busDialog25').open,false)
 assert.equal($('stopCard29').hidden,false)
 labels()
 assert(hits.find(h=>h[4]?.stop29==='ISB308000098'))
 assert($('stopMeta29').textContent.includes('모의 운행'))
 $('stopRows29').children[0].children[2].onclick()
 assert.equal(mode,'ride')
 assert.equal(focusCar.bus,true)
 assert.equal($('stopCard29').hidden,true)
 for(let i=0;i<65;i++)tick(.1)
 assert.equal(focusCar.next,'창인성당')
 exitMode()
 for(const id of ['ISB308000754','ISB308000323','ISB308000702','ISB308001344','ISB308000441']){
  location.hash='#stop-'+id;openingView()
  assert.equal(selectedStop29.id,id)
  if(id.endsWith('000323'))assert.equal($('stopMeta29').textContent,'000323 · 등록 85개 · 모의 운행 82개')
  const p=selectedStop29
  assert(hypot(cam.x-p.x,cam.z-p.z)<.2,id)
  assert.equal(!$('stopRows29').children.some(q=>q.children.length>2),!p.visits.some(v=>v.leg))
  closeStop29()
  assert.equal(selectedStop29,null)
 }
 // A direct link reveals the same public ID and workbook reference
 // as expanding a line in search. Unmatched records never get a fake cell.
 for(const [no,row,id] of [['2-4',15,'ISB308090427'],['16-1',9,'ISB308090357'],
  ['20-3',9,'ISB308090433'],['109',12,'ISB308001090'],['111',9,'ISB308001110'],['35-4',0,null]]){
  location.hash='#route-'+no
  openingView()
  assert.equal($('lineQ25').value,no)
  const item=$('lineRows25').children.find(n=>n.children[0]?.className==='line25')
  assert.equal(item.children[0].children[0].children[0].textContent,no+'번')
  const more=item.children[1],e=more.children[0]
  assert(!more.hidden&&e.className==='source30')
  if(!row){assert(e.children[0].textContent.includes('확인되지'));continue}
  assert(e.children[0].href.includes('iksan.go.kr/'))
  assert(e.children[2].textContent.endsWith('A'+row))
  if(no==='20-3')assert(e.children[2].textContent.includes('55,56,56-1~5'))
  assert.equal(e.children[3].href,'https://tagobus.com/route/35030/'+id)
  $('busDialog25').close()
 }
 const tally={}
 const openInfo=(label)=>{
  location.hash='#route-'+label;openingView()
  const item=$('lineRows25').children.find(n=>n.children[0]?.className==='line25')
  const [top,more]=item.children
  assert.equal(top.children[0].children[0].textContent,label.replace(/D$/,'')+'번')
  assert(!more.hidden)
  const count=more.childElementCount
  top.children[0].onclick();assert(more.hidden)
  top.children[0].onclick();assert(!more.hidden)
  assert.equal(more.childElementCount,count)
  $('busDialog25').close()
  return [top.children[1].textContent,more.children[0].children.at(-1).href]
 }
 for(const {no,id}of registry25){
  const [state,href]=openInfo(no)
  assert.equal(href,'https://tagobus.com/route/35030/'+id)
  tally[state]=(tally[state]||0)+1
  if(no.endsWith('D'))assert.deepEqual(openInfo(no.slice(0,-1)),[state,href])
 }
 assert.deepEqual(tally,{'따라가기':158,'지도 밖':55,'시간표 미확인':11})
 // Test the actual URL entry path and the driver through the intersection.
 for(const [no,east] of [['27',true],['75',false],['300',true]]){
  location.hash='#songhak-'+(east?'east':'west')+'_'+no
  openingView()
  assert.equal(mode,'ride')
  const v=focusCar,road=v.r.song31
  assert.equal(v.r.no,no)
  assert.equal(road.east,east)
  assert(v.playback25&&road.legs.length>0)
  for(const leg of road.legs){
   simTime=leg.arrive-v.r.phase-.1
   for(let j=0;j<6;j++){
    tick(.1)
    assert.equal(mode,'ride')
    assert.equal(focusCar,v)
    assert(Number.isFinite(eye.x+eye.y+eye.z))
    assert(v.y>=altitude(v.x,v.z))
   }
  }
  exitMode()
 }
 assert(!rideSection32('east','67')&&!rideSection32('toString','33'))
 for(const [dir,labels] of [['poly','67 67-1 67-4 2400'],['east','33 33-2 39 39-1 39-2 39-4 39-5 39-7 108'],['west','33 39 39-1 39-2 39-3 39-4'],
  ['bupyeong','73 75 78 111'],['mohsouth','59 59-1 75 75-1 300 300-1'],['mohnorth','59 59-1 75 300'],
  ['stadium','40-2 70'],['gold','69 69-1 69-2 69-3 70'],['busong','100 101'],['eoyang','108'],['sindong','41-7'],['desian','104 106 107 107-3'],['buyoung','104 107 107-1 107-2 107-3 107-5'],['samsung','106']]){
  const [from,to,label]=sections32[dir]
  for(const no of labels.split(' ')){
   location.hash='#section-'+dir+'_'+no
   openingView()
   assert.equal(mode,'ride')
   const v=focusCar
   assert(v.playback25&&v.r.no===no)
   assert(!liveFleet25.includes(v))
   const i=v.r.stops.findIndex((q,j)=>q[2]===from&&v.r.stops[j+1]?.[2]===to)
   assert(i>=0)
   const leg=v.r.clock[i]
   for(let time=leg.depart+.01;time<leg.arrive+7.98;time+=.5){
    simTime=time-v.r.phase
    assert(followVehicle25(v,.1))
    assert.equal(focusCar,v)
    assert.equal(v.next,leg.next)
    assert(Number.isFinite(eye.x+eye.y+eye.z))
   }
   exitMode()
   location.hash='#route-'+no
   openingView()
   const el=$('lineRows25').children.find(n=>n.children[0]?.className==='line25')
   const action=el.children[1].children.filter(c=>c.textContent===label+' 탑승')
   assert.equal(action.length,1)
   action[0].onclick()
   assert.equal(mode,'ride');assert.equal(focusCar.r.no,no)
   exitMode()
  }
 }
 console.log('Iksan 38 · stop search, directions, ride and hashes passed',cpu?'CPU':'GPU')
}
try{eval(engine.slice(0,end)+'\n('+verify.toString()+')()\n})();')}
catch(error){console.error(error.stack.slice(0,800));process.exitCode=1}
