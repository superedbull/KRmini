// Build the page of one region from the shared modules in ../web without changing them.
//   node sokcho/build.cjs [region] [output.html]     region is a directory with region.json, default sokcho
// Set VWORLD_API_KEY to use the V-World base map. The key goes only into <region>/dist/, which Git ignores.
const fs=require('node:fs'),path=require('node:path')
const out=process.argv[3]&&path.resolve(process.argv[3])
process.chdir(__dirname)
const region=process.argv[2]||'sokcho'
if(!/^[a-z][a-z0-9_-]*$/.test(region))throw Error('Invalid region id')
const home='../'+region+'/'
const REGION=JSON.parse(fs.readFileSync(home+'region.json','utf8'))
if(REGION.id!==region)throw Error('Mismatched region directory')
const read=p=>fs.readFileSync(p,'utf8').replace(/\r\n/g,'\n')
// Every replacement must match exactly the expected number of times, so a change in web/ cannot go unnoticed.
function patch(name,text,rules){
 for(const [from,to,times=1] of rules){
  const parts=text.split(from)
  if(parts.length-1!==times)throw Error(name+': expected '+times+', found '+(parts.length-1)+' · '+String(from).slice(0,70))
  text=parts.join(to)
 }
 return text
}
const between=(name,text,a,b)=>{const i=text.indexOf(a),j=text.indexOf(b,i);if(i<0||j<0)throw Error(name+': missing '+a);return text.slice(i,j)}
const web=f=>read('../web/'+f+'.js')
const patches={
 // Deeper view range, shadow bias that follows the zoom, and no brightness step where the shadow map ends:
 // wide level water shows all three.
 urban:[[between('urban',web('urban'),'for(let i=0;i<grid.length;i++){','function sourceAltitude('),'']],
 engine:[['/7200','/9600',3],['>.492)return 3.;','>.492)return 4.;'],
  ['alpha:false,antialias:true,preserveDrawingBuffer:false','alpha:true,antialias:true,preserveDrawingBuffer:false,premultipliedAlpha:true'],
  ['   G.depthMask(false);G.bindVertexArray(skyVAO);G.drawArrays(G.TRIANGLES,0,3);G.depthMask(true)\n',''],
  ['max(.000023,stepSize*.65)','max(.000023,stepSize*.65*clamp(1.5/max(.05,uEyeZoom.w),1.,4.))'],
  ['ground,localMap,shoreAtlas;', 'ground,localMap,shoreAtlas,wetMask;\n uniform vec4 wetGrid;'],
  ['if(sampleColor.r<.289 && sampleColor.b-sampleColor.r>.153 && sampleColor.g-sampleColor.r>.121 && sampleColor.b>=sampleColor.g){',
   'vec2 water=texture(wetMask,(wp.xz-wetGrid.xy)*wetGrid.zw).rg;\n  if(water.r>.25 && sampleColor.b-sampleColor.r>.09 && sampleColor.g-sampleColor.r>.045 && sampleColor.b>=sampleColor.g){\n   sampleColor=mix(sampleColor,mix(vec3(.105,.39,.56),vec3(.15,.43,.47),water.g),.55);'],
  ['float shallow=smoothstep(.196,.272,sampleColor.r);','float shallow=1.-smoothstep(.25,1.,water.r);']],
 identity:[['CU익산|CU영등|CU어양|CU부송','CU'+REGION.short],['세븐익산','세븐'+REGION.short],['id===1519','id===-1']],
 architecture:[['for(let [x,z,r] of TREES){\n  let y=altitude(x,z),s=hashUnit(floor(x*3753+z*92)),m=leaves[floor(s*leaves.length)]',
  'for(let [x,z,r,wood] of TREES){\n  const y=altitude(x,z),h=hashUnit(floor(x*3753+z*92)),s=wood?.38+.619*h:h,m=leaves[floor(s*leaves.length)]'],
  ['const studied=roofStudy(b,style)','const studied=F.roofs[i]>=0?{top:roofColors[F.roofs[i]],groups:null}:null']],
 sidewalk:[['||hypot(p.x+1361,p.z-611)<55','']],
 junctions:[['b.survey=pilotArm(r,b)','b.survey=null']],
 venues:[['6575','-1',3]],
 pavement:[['Object.assign(p,{canvas:dst,x,z,w,h','Object.assign(p,{stale:false,canvas:dst,x,z,w,h'],
  ['Object.assign(p,{canvas,x,z,w,h','Object.assign(p,{stale:false,canvas,x,z,w,h'],
  ['Object.assign(p,{canvas:b.canvas,x:b.x,z:b.z,w:b.w,h:b.h','Object.assign(p,{stale:false,canvas:b.canvas,x:b.x,z:b.z,w:b.w,h:b.h'],
  ['const canScroll=gl&&p.canvas','const canScroll=!p.stale&&gl&&p.canvas'],
  ['if(p.x!==undefined&&p.vw','if(!p.stale&&p.x!==undefined&&p.vw'],
  ['if(!p.canvas||!containsFrame','if(p.stale||!p.canvas||!containsFrame'],
  ['if(p.canvas&&abs(x-p.x)','if(!p.stale&&p.canvas&&abs(x-p.x)'],
  ['pitchX=98.04,pitchZ=1444.63,pitchA=-.0598','[pitchX,pitchZ,pitchA]=D.pitch||[0,0,0]']],
 search:[['...landmarks.filter(p=>!activeTown&&ok(norm(p.name)))','...SIGHTS.filter(p=>!activeTown&&ok(norm(p.name))),...landmarks.filter(p=>!activeTown&&ok(norm(p.name))&&!SIGHTS.some(s=>s.name===p.name))'],
  ["||activeTown==='모현동'&&S[i][2].startsWith('모현동')||activeTown==='인화동'&&S[i][2].startsWith('인화동')",''],
  ["'익산시'",JSON.stringify(REGION.sigungu)],["<br>익산시 '","<br>"+REGION.sigungu+" '"],['전북(?:특별자치도)?','강원(?:특별자치도|도)?'],["(b===681?'35.945007,126.962133':lat+','+lon)","lat+','+lon"],
  ["else title=p.name||'선택한 지점'","else{title=p.name||'선택한 지점';subtitle=esc(p.note||'')}"]],
 overlay:[[' if(gl){if(!back.hidden)back.hidden=true;return}\n',''],["const key='e|'+width","const key=[eye.x,eye.y,eye.z,eye.a,eye.e,focal,season].join('|')+'|e|'+width"],['  return\n }\n // A fully internal',"  bg.fillStyle='rgb('+blend([150*L.day+20,190*L.day+30,205*L.day+45],L.sky2,.45).map(round).join(',')+')';bg.fillRect(0,max(0,line),width,heightPx)\n  drawRidges(L)\n  return\n }\n // A fully internal"]],
 explore:[[" $('needle').style.transform='rotate('+(-eye.a)+'rad)'"," if(showLand)drawPeakNames(c)\n $('needle').style.transform='rotate('+(-eye.a)+'rad)'"],
  ['미니 익산  ·  국토교통부 GIS건물통합정보 2026.12',REGION.title+'  ·  지도·건물 V-World(국토교통부) 2026.12'],['Iksan-view.png',REGION.id+'-view.png']],
 districtNav:[["activeTown=b[14].split(' ')[0];cam=","const estateTown=b[14].split(' ')[0];activeTown='';cam="],
  ["$('estatePicker').value=activeTown+","$('estatePicker').value=estateTown+"],
  [" choose.onchange=()=>{"," choose.hidden=!blocksByEstate.size;choose.onchange=()=>{"],
  ["skip:s.profile==='plain'&&!s.urbanity&&!b[1].startsWith('수도산코아루이지움')",'skip:!s.title||/주건축물|^제?\\d/.test(s.title)'],
  ['photo:apartmentEvidence(b).kind===\'individual\'','photo:false'],
  ['const search=$(\'roadQuery\')',"school.hidden=!campusViews.length;const search=$('roadQuery')"],["학교와 운동장 둘러보기","학교 건물 둘러보기"],[/blockLinks=\{[^}]*\}/.exec(web('districtNav'))[0],'blockLinks={}'],
  [" if(i===11435)return {x:351,z:217,a:-.839,e:.363,k:calcScale(off()?117:226),px:0,py:0,lift:61}\n",''],
  ['  for(let o of opts)if(typeBoxes.length','  placeSights(c,small,add);c.font=font\n  for(let o of opts)if(typeBoxes.length'],
  ['o.y=o.apt?(py-16-(o.lift||0)):py','o.y=o.sight?(py-17):o.apt?(py-16-(o.lift||0)):py'],
  ["const y=o.y,wk=(small?1:0)+'|'+o.name\n   let tw=labelWidthCache.get(wk)\n   if(tw===undefined){tw=c.measureText(o.name).width;labelWidthCache.set(wk,tw)}\n   const w=tw*.5+(o.apt?10:4)",
   "const y=o.y,lname=o.sight?sightTitle(o):o.name,wk=(small?1:0)+(o.sight?'S|':'|')+lname\n   let tw=labelWidthCache.get(wk)\n   if(tw===undefined){tw=c.measureText(lname).width;labelWidthCache.set(wk,tw)}\n   const w=tw*.5+(o.apt||o.sight?10:4)"],
  ['  if(o.apt){\n   if(o.lift){',"  if(o.sight){drawSight(c,o,small);c.font=font}else if(o.apt){\n   if(o.lift){"]],
 // Mountain roads and paths can be hundreds of metres above the map origin.
 frame:[['r.bounds=[','const [low,high]=relief.range(left,top,right,bottom)\n   r.bounds=['],
  ['(bottom-top)/2+25]','(bottom-top)/2+25,(low+high)/2,(high-low)/2+20]'],
  ['[x,z,h,v]=r.bounds','[x,z,h,v,y,margin]=r.bounds'],
  ['w=sy+(Z*co-X*si)*sp*scale','w=sy+((Z*co-X*si)*sp-y*cp)*scale'],
  ['*sp+90*cp','*sp+margin*cp']],
 life:[[' for(let side of [-1,1]){\n  let top=[]',' if(D.pitch)for(let side of [-1,1]){\n  let top=[]'],
  ['if(hypot(centerX-pitchX','if(D.pitch&&hypot(centerX-pitchX'],
  ['return {n,l,pts,bx0:', 'const [low,high]=relief.range(bx0,bz0,bx1,bz1)\n  return {n,l,pts,cy:(low+high)/2,hy:(high-low)/2+10,bx0:'],
  ['w=sy+(Z*co-X*si)*sp*scale','w=sy+((Z*co-X*si)*sp-path.cy*cp)*scale'],
  ['*sp+45*cp','*sp+path.hy*cp']],
 cpu:[['const groundPixels=rasterCtx.getImageData(0,0,4096,4096).data',
  'let groundPixels=rasterCtx.getImageData(0,0,4096,4096).data,seenOverview=overviewRevision'],
  ['function drawCPU(L){','function drawCPU(L){\n  if(seenOverview!==overviewRevision){groundPixels=districtGround.getContext("2d").getImageData(0,0,4096,4096).data;seenOverview=overviewRevision}']],
 controls:[['미니 익산 사용 안내',REGION.title+' 사용 안내']],
 benchmark:[["'풍경채','상업지','유천습지'","'단지·건물','상가','명소'"],
  ['const [x,z,k]=n===6?[-1301,2872,5.2]:n===7?[-756,325,5]:n===8?[-957,3773,3.45]:[-612,170,4.5]','const [x,z,k]=regionalBenchmarks[n]||regionalBenchmarks.home']]
}
function shared(f){
 let s=web(f)
 // Keep each end marker so a missing upstream boundary fails the build.
 const span=(a,b,to='')=>{s=patch(f,s,[[between(f,s,a,b),to]])}
 if(region==='sokcho'){
  if(f==='search')s=patch(f,s,[
   ["inspect(visible[0]||places[0])","if(places[0]?.coast)visitCoast(places[0].coast);else inspect(visible[0]||places[0])"],
   ['if(d.place!==undefined)inspect(places[+d.place])','if(d.place!==undefined){const p=places[+d.place];if(p.coast)visitCoast(p.coast);else inspect(p)}']])
  if(f==='trees6')s=patch(f,s,[['function seasonalWeather(c){','function seasonalWeather(c){\n if(season===0&&oceanLife.sea(centerX,centerZ))return']])
  if(f==='street')s=patch(f,s,[[' scenery()',' scenery()\n oceanLife.draw(simTime)\n visitorParking.draw(simTime)']])
  if(f==='explore')s=patch(f,s,[[' if(railFollowing)followKTX()',' followCoast()']])
  if(f==='controls')s=patch(f,s,[[' railFollowing=false',' coastFocus=null;railFollowing=false'],['function fly(args){','function fly(args){coastFocus=null;']])
  if(f==='districtNav')s=patch(f,s,[["$('hops').firstElementChild.after(nav)","$('coastChoices').after(nav)"]])
 }
 if(f==='life')s=require('./clearance.cjs').life(s,patch)
 if(f==='search')span('function sourceInfo(i){','function naverView(')
 if(f==='street')return require('./traffic.cjs')(s,patch,D,ST)
 if(f==='explore')span('const views=[','function viewAt(',"const views=(SIGHTS.filter(s=>s.n).length>=4?SIGHTS.filter(s=>s.n):SIGHTS.slice(0,8)).map(s=>[(s.n?s.n+'경 · ':'')+s.name,s.x,s.z,...s.view])\n")
 if(f==='neighborhood')span(s.slice(0,48),'const roadRules=')
 if(f==='architecture')span(" s.ss=/쌍용아파트/",' return out',` s.wall=[creamAsh,frostTrim,porcelain,facades[6]][v%4]
 s.band=accents[v%accents.length]
 const out=elevation(b,s)
`)
 if(f==='residences')span('const jeilArchive=', 'function elevation(')
 if(f==='controls'){
  span("function homeCam(","function fullCam(")
  span("function resetTowns(","function pan(")
  span(' const estate=estateVisits.get(key)',' if(/^building-')
  span(' const views=new Map([','\n}\nwindow.addEventListener(\'hashchange\'', ' openRegionView(key)')
  span(' if(western)document.querySelectorAll',' if(started)return;started=true')
 }
 if(f==='pavement'&&region==='sokcho')s=patch(f,s,[
  ["!['stream','construction','proposed'].includes(t.k)","!retiredRoads.has(t.id)&&!['stream','construction','proposed'].includes(t.k)"]
 ])
 if(f==='avenues'){
  s=patch(f,s,[["'익산'",'REGION.short',2]])
  span('  if((i===11572','  for(const j of walls){',"  if(!walls.size||b[0]==='apartments'||replacedByModel.has(i)||(!b[1]&&!b[15]&&b[11]<1.5&&!shops))continue\n")
 }
 if(f==='model'){
  span(' mdGroundData();',' cityTiers.terrainEnd=ptr',' locateJunctions();groundMesh()\n')
  span('  if(retiredParts.has(i))','  if(apt){apartment',"  if(retiredParts.has(i)||replacedByModel.has(i))continue\n  if(typeof north6Street!=='undefined'&&north6Street.shell(i))continue\n  if(typeof quay5Street!=='undefined'&&quay5Street.shell(i))continue\n  if(typeof homes10Street!=='undefined'&&homes10Street.shell(i))continue\n  if(typeof campus9Street!=='undefined'&&campus9Street.shell(i))continue\n  if(typeof estate9Street!=='undefined'&&estate9Street.shell(i))continue\n  if(typeof harbor9Street!=='undefined'&&harbor9Street.shell(i))continue\n  if(typeof daepo9Street!=='undefined'&&daepo9Street.shell(i))continue\n  if(typeof beach8Street!=='undefined'&&beach8Street.shell(i))continue\n  if(typeof harbourStreet!=='undefined'&&harbourStreet.shell(i))continue\n")
  span('  if(typeof civicIds','  let bottom=')
  span('  let medical=','  storeyPitch=0','  join(bottom,face,wall,.99)\n')
  span('  if(i===11572','  steeple(')
  span('  if(i===6342','  if(F.shops[i])businessFronts')
  span(' courtObjects();schoolObjects()', ' cityParks();',' landmarkModels();streets()\n')
  s=patch(f,s,[['  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)','  if(!pitchedRoof(i,top,n,y,cap,wall))for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)'],['if(dep>6&&len>10&&f>1)','if(dep>6&&len>10&&f>1&&!ROOFS.form[i])']])
 }
 s=patches[f]?patch(f,s,patches[f]):s
 // Reserve the measured city budget once. Keep the engine growth fallback
 // for larger revisions. Stream uploads to limit transient driver copies.
 if(region==='sokcho'&&f==='engine')s=patch(f,s,[
  ["let gl=world.getContext('webgl2'", "let gl=new URLSearchParams(location.search).get('render')==='cpu'?null:world.getContext('webgl2'"],
  ['let buf=new Float32Array(27*310000)','let buf=new Float32Array(27*2160000)'],
  ['G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferData(G.ARRAY_BUFFER,src,G.STATIC_DRAW)',
   'G.bindBuffer(G.ARRAY_BUFFER,mesh);G.bufferData(G.ARRAY_BUFFER,src.byteLength,G.STATIC_DRAW)\n  for(let i=0;i<src.length;i+=9*131072)G.bufferSubData(G.ARRAY_BUFFER,i*4,src,i,min(9*131072,src.length-i))']
 ])
 if(region==='sokcho'&&f==='junctions')s=patch(f,s,[["g.fillStyle=w>=8?'#626c72':'#858987'","g.fillStyle=roadAsphalt"]])
 if(region==='sokcho'&&(f==='engine'||f==='cpu'))s=require('./sunsea.cjs')(s,patch,f)
 return region==='sokcho'&&f==='cpu'?require('./cpu6.cjs').apply(s,patch):s
}
const own=f=>read(f+'.js')
const D=JSON.parse(read(home+'data/district.json')),F=JSON.parse(read(home+'data/fronts.json'))
// Do not attach businesses in the main resort to the small namesake on a
// different parcel. This correction is deliberately scoped to the runtime.
if(region==='sokcho'){
 const stores=JSON.parse(read(home+'data/stores.json'))
 D.links.forEach((b,i)=>{
  if(D.buildings[b]?.[14]==='대포동 641-4'&&stores[i][6]==='대포동 995')D.links[i]=-1
 })
}
const registeredCount=D.buildings.length
const widths=require('./audit.cjs').displayWidths(D)
const ST=JSON.parse(read(home+'data/streets.json')),ROOFS=JSON.parse(read(home+'data/roofs.json'))
if(region==='sokcho'){
 require('./align.cjs')(D,ST,widths)
 require('./ureong.cjs')(D,ST,widths)
 require('./cheongdae.cjs')(D,ST,widths)
 require('./court.cjs')(D,ST,widths)
 require('./harrington.cjs')(D,ST,widths,F,ROOFS)
 require('./harbour.cjs')(D,ST,widths,F,ROOFS)
 for(const area of ['quay5','south5','central5','abai5','mirinae5','lake6','west6','north6','border6','blocks6','joy6','east6','fact7','seafood7','expo7','cheong7','terminal7','exit7','market8','beach8','north8','south8','campus9','estate9','harbor9','daepo9','center9'])require('./'+area+'.cjs')(D,ST,widths,F,ROOFS)
 for(const area of ['apartments9','passes10','west10','east10','homes10'])require('./'+area+'.cjs')(D,ST,widths,F,ROOFS)
 require('./visitors10.cjs')(ST)
}
const details=home+'site-details.json'
if(fs.existsSync(details))require('./details.cjs')(JSON.parse(read(details)),D,F)
const js=['const ASPHALT='+JSON.stringify(widths),own('land'),shared('urban'),shared('engine'),own('relief'),...(region==='sokcho'?[own('sea')]:[]),between('river',web('river'),'function waterfrontAtlas(){','function bindWaterfront('),own('water'),...['cpu','street','identity','frontage','venues','madong','streetFinish','pavement','pilot','junctions','trees6','paint6','residences','life','sidewalk','architecture','medical','retail','model','search','overlay'].map(shared),
 own('houses'),own('basemap'),own('sights'),own('models'),...(region==='sokcho'?['stays','shops','portshops','portnorth','port','cheongho','bridgefront','cheongdae','court','harrington','harbour','quay5','south5','central5','abai5','lake6','west6','north6','border6','blocks6','joy6','fact7','expo7','cheong7','market8','beach8','north8','south8','campus9','estate9','harbor9','daepo9','apartments9','passes10','west10','homes10','parking8','civic','oeongchi'].map(own):[]),REGION.special?read(home+'special.js'):'',...(region==='sokcho'?['expo','seorak','memorial','daepo','boats','tourists','coast'].map(own):[]),own('region'),...['explore','neighborhood','avenues','districtNav','frame','benchmark'].map(shared),own('overrides'),shared('controls')].join('\n')
const key=(process.env.VWORLD_API_KEY||'').trim()
if(key&&!/^[\w-]+$/.test(key))throw Error('VWORLD_API_KEY has unexpected characters')
if(key&&out&&!out.startsWith(path.resolve(home+'dist')+path.sep))console.warn('This single-file export contains the V-World key. Do not commit it.')
const data=f=>read(home+'data/'+f+'.json').replace(/</g,'\\u003c')
const clear={roads:{},widths:{},lanes:[{},{}],foot:[{},{}],parks:[{},{}],traffic:{},points:{},cars:[],bays:[],trees:{}}
const encode=obj=>JSON.stringify(obj).replace(/</g,'\\u003c')
const code="(function(){'use strict';\nconst VWORLD_KEY="+JSON.stringify(key)+',REGION='+JSON.stringify(REGION).replace(/</g,'\\u003c')+',D='+encode(D)+',S='+data('stores')+',TREES='+data('trees')+',ST='+encode(ST)+',F='+encode(F)+',RIDGE='+data('skyline')+',ROOFS='+encode(ROOFS)+',CLEAR='+JSON.stringify(clear)+';\n'+js+'\n})();'
new Function(code)
if(code.includes('</script>'))throw Error('escape')
const count=f=>D.buildings.slice(0,registeredCount).filter(f).length.toLocaleString('ko-KR')
const template=read('../web/template.html'),oldSources=between('template',template,'<div id="mapSources" hidden>','</dialog>')
const sources=patch('sources',read('sources.html'),[...require('./sources.cjs')(REGION,JSON.parse(data('roofs'))),['{{buildings}}',count(()=>true)],['{{heights}}',count(b=>b[6]===6||b[6]===8)],['{{floors}}',count(b=>b[6]===6||b[6]===7)],['{{guessed}}',count(b=>b[6]===0||b[6]===2)],['{{stores}}',JSON.parse(data('stores')).length.toLocaleString('ko-KR')],['{{sigungu}}',REGION.sigungu],
 ['{{notes}}',[REGION.eight?'<p>'+REGION.eight+'의 이름과 순서는 <a href="'+REGION.eightSource+'" target="_blank" rel="noopener">'+REGION.eightSourceName+'</a>을 따랐습니다.</p>':'',...(REGION.notes||[]).map(t=>'<p>'+t+'</p>')].join('\n')]])
// Tab icon: a hill over the sea. Inline, so the page stays one file.
const icon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#09685d"/><path fill="#fff" d="M4 21 12 9l5 7 3-4 8 9z"/><path fill="#7fd0e6" d="M4 23h24v5H4z"/></svg>')
const numbered=(REGION.sights||[]).filter(s=>s.n).length,tour=numbered>=4?numbered:Math.min(8,(REGION.sights||[]).length)
const towns=(REGION.towns||[]).map(([t])=>'<button data-town="'+t+'">'+t+'</button>').join('')
const page=patch('template',template,[
 [oldSources,region==='sokcho'?sources.replace('<h3>지도와 건물</h3>','<h3>미니 속초 9판 · 2026.12.26</h3><p>속초 둘러보기에서 아파트 29개 단지와 배치도, 항구 주차장, 호텔과 아파트 단지, 시청과 의회동을 둘러보세요. 건물의 일부 면과 시설 배치는 사진과 지도에 근거한 추정입니다. 네이버 일반지도·위성지도·거리뷰를 대조했습니다. 주차면과 차단기 위치, 내부 경로는 일부를 추정한 모형입니다. 주차 장면은 연출이며 실제 빈자리나 통행 가능 여부는 현장 안내를 확인하세요.</p><h3>지도와 건물</h3>'):sources],['<title>미니 익산 · 동네 산책</title>','<title>'+REGION.title+' · 동네 산책</title>'],['미니 익산 3D 지도',REGION.title+' 3D 지도'],['</svg>미니 익산</h1>','</svg>'+REGION.title+'</h1>'],
 [between('towns',template,'<button data-town="영등동">','</div>'),towns],
 ['국토교통부 GIS건물통합정보 2026.12 · 상가 2026.09</span>','건물 2026.12 · 상가 2026.09</span><a href="https://www.vworld.kr/" target="_blank" rel="noopener">© V-World</a>'],
 ['미니 익산 사용 안내',REGION.title+' 사용 안내'],['<b>미니 익산</b>','<b>'+REGION.title+'</b>'],
 ['동네 둘러보기에서 아파트 단지와 동을 골라 외벽을 볼 수 있습니다.','둘러보기에서 명소와 학교, 아파트 외벽과 옥상을 볼 수 있습니다. 도로명을 검색하면 길 양쪽의 건물을 순서대로 둘러볼 수 있습니다.']
]).replace('{{style}}',()=>read('../web/ui.css')).replace('{{tools}}',()=>patch('tools',read('../web/tools.html'),[['동네 둘러보기',REGION.short+' 둘러보기'],['무왕로 따라가기',JSON.parse(data('streets')).routes[0][0]+' 따라가기'],['7개 장소 · 42초',tour+'개 장소 · '+tour*6+'초']]))
 .replace('{{png}}',icon).replace('{{touch}}',icon).replace('{{icon}}',icon)
 .replace('{{src}}',()=>'data:image/webp;base64,'+fs.readFileSync(home+'data/ground.webp').toString('base64')).replace('{{code}}',()=>code)
const target=out||path.resolve(home+'dist/index.html')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,page)
console.log(region,'page',Buffer.byteLength(page),key?'V-World base map':'no V-World key: local ground only')
