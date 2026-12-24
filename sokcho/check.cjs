// CPU-side checks for the Sokcho scene. Run after build.cjs. This does not measure GPU speed.
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const html=fs.readFileSync(path.join(__dirname,'dist/index.html'),'utf8')
const code=html.split('<script>')[1].split('</script>')[0]
const visible=html.split('<script>')[0].replace(/<style>[\s\S]*?<\/style>/,'')
for(const word of ['익산','영등동','무왕로','원광'])assert(!visible.includes(word),'Iksan text left in the page: '+word)
const ctx=new Proxy({measureText:t=>({width:String(t).length*12}),createLinearGradient:()=>ctx,createRadialGradient:()=>ctx,getImageData:()=>({data:new Uint8Array(64)})},{get:(x,n)=>x[n]||(()=>{})})
function element(){return {dataset:{},style:{},value:'',hidden:false,firstElementChild:{after(){}},classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?ctx:null},append(){},blur(){},replaceChildren(){},addEventListener(){},insertAdjacentHTML(){},focus(){}}}
const nodes={drawer:{...element(),hidden:true}},document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),body:element()},window=element(),location={hash:'',search:''},history={replaceState(){}}
const requested=[],Image=class{set src(v){requested.push(v)}}
const Option=function(){},Path2D=function(){},innerWidth=1366,innerHeight=896,devicePixelRatio=1,requestAnimationFrame=()=>{}
const check=String.raw`
 resize();city();indexEstates();buildStreetMap()
 {
 // Terrain against surveyed summits and water levels.
 const summit=(lon,lat)=>{const [x,z]=loc(lon,lat);let h=0;for(let u=-60;u<=60;u+=10)for(let v=-60;v<=60;v+=10)h=max(h,altitude(x+u,z+v));return h}
 for(const [name,lon,lat,h,tol] of [['청대산',128.572197,38.178305,231.9,8],['대포산',128.59331,38.17981,72,8],['노적봉',128.60216,38.17534,42,6],['국사봉',128.5613028,38.2209528,83.6,10]]){
  const own=summit(lon,lat);console.log('summit',name,'survey',h,'model',own.toFixed(1));assert(abs(own-h)<=tol,name+' '+own)
 }
 for(const [name,lon,lat,h] of [['동해',128.6195,38.2100,0],['청초호',128.5869,38.1963,0],['영랑호',128.5813,38.2182,.4]]){const y=altitude(...loc(lon,lat));assert(abs(y-h)<.01,name+' '+y)}
 assert(D.buildings.every((b,i)=>roofs[i]-altitude(b[2],b[3])>1.9))
 const wet=D.buildings.filter(b=>altitude(b[2],b[3])<.05);console.log('buildings standing on water level',wet.length);assert(wet.length<40)
 // Scene mesh.
 assert(buf.subarray(0,ptr).every(Number.isFinite))
 const total=ptr/9,{list,packed}=partitionCity(buf,ptr);assert.equal(packed.length,ptr);assert.equal(list.reduce((n,g)=>n+g.count,0),total)
 console.log({buildings:D.buildings.length,triangles:total/3,trees:TREES.length,routes:routes.length,cars:traffic.length,estates:residentialLabels.length,signs:panels.length,signals:crossings6.length})
 assert(residentialLabels.length>60)
 // Nothing from Iksan may be attached by building number or name.
 assert(!panels.some(p=>/익산/.test([p.venue,p.txt,p.style?.name].join())&&!/익산/.test(S[p.idStore]?.[0]||'')))
 assert.equal(D.buildings.filter(b=>b[14]&&/영등동|어양동|부송동|마동|신동/.test(b[14])).length,0)
 assert(replacedByModel.size===2)
 // Bridges carry traffic above the harbour, and lane positions stay on the deck.
 const mid=nearestAlong(bridgeRoute,...loc(128.5935,38.2045))[0],[bx,bz]=along(bridgeRoute,mid);assert(deckLift(bridgeRoute,bx,bz)>12)
 for(const t of traffic.filter(t=>t.path===bridgeRoute)){placeCar(t);assert(t.y>=deckLevel(t.z))}
 ptr=0;buf=new Float32Array(27*60000)
 // The eight official views in order, each with its own label, at desktop and phone size.
 assert.deepEqual(SIGHTS.filter(s=>s.n).map(s=>s.name),['속초등대전망대','범바위','청대산','청초호','조도','외옹치','설악해맞이공원','학무정'])
 for(const s of SIGHTS)assert(inside(s.x,s.z),s.name)
 let shown=0
 for(const [w,h] of [[1366,896],[390,844]]){
  width=w;heightPx=h;hudKey=''
  for(let i=0;i<SIGHTS.length;i++){
   visitSight(i);limit();prepareCamera();pavement();exteriorDetail();prepareStill(viewStamp());moving();labels()
   assert(visibleBatches(list,view).length>0)
   assert(stillMesh.every(Number.isFinite)&&buf.subarray(0,ptr).every(Number.isFinite))
   if(typeBoxes.some(o=>o.sight&&o.i===i))shown++;else console.log('label hidden',w,SIGHTS[i].name,project(SIGHTS[i].x,SIGHTS[i].y,SIGHTS[i].z).map(round))
  }
  for(let i=0;i<SCENES.length;i++){visitScene(i);prepareCamera();baseMap(daylight());pavement();prepareStill(viewStamp());moving();labels();assert(buf.subarray(0,ptr).every(Number.isFinite))}
  exitMode()
 }
 assert.equal(shown,2*SIGHTS.length)
 // Tiles that arrive while the camera is still must appear.
 visitSight(0);limit();prepareCamera();pavement();{const r=patchMap.revision;pavement();assert.equal(patchMap.revision,r);refreshGround();pavement();assert(patchMap.revision>r)}
 // Every real peak is higher than the coast in the horizon data.
 for(const [name,lon,lat] of farPeaks){const h=ridgeHeight(...loc(lon,lat));console.log('ridge',name,round(h));assert(h>450)}
 for(const m of ['ride','tour','walk','drone']){enterMode(m);tick(.1);exitMode()}
 $('landToggle').onclick();labels();assert(!showLand&&hits.length===0);$('landToggle').onclick()
 for(const t of ['전체','동명동','대포동'])resetTowns(t)
 if(VWORLD_KEY){assert(requested.length>50&&requested.every(u=>/^https:\/\/api\.vworld\.kr\/req\/wmts\/1\.0\.0\/[\w-]+\/Base\/1[4-9]\/\d+\/\d+\.png$/.test(u)));console.log('V-World tiles requested',requested.length)}
 console.log('sight labels',shown,'/',2*SIGHTS.length)}
`
try{eval(code.slice(0,code.lastIndexOf('})();'))+check+'\n})();')}catch(e){console.error(e.stack.slice(0,900));process.exitCode=1}
