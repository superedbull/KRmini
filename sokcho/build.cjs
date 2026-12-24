// Build the page of one region from the shared modules in ../web without changing them.
//   node sokcho/build.cjs [region] [output.html]     region is a directory with region.json, default sokcho
// Set VWORLD_API_KEY to use the V-World base map. The key goes only into <region>/dist/, which Git ignores.
const fs=require('node:fs'),path=require('node:path')
const out=process.argv[3]&&path.resolve(process.argv[3])
process.chdir(__dirname)
const region=process.argv[2]||'sokcho',home='../'+region+'/'
const REGION=JSON.parse(fs.readFileSync(home+'region.json','utf8'))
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
 engine:[['/7200','/9600',3],['max(.000023,stepSize*.65)','max(.000023,stepSize*.65*clamp(1.5/zoom,1.,4.))'],['>.492)s=3.;','>.492)s=4.;']],
 street:[["r.name==='무왕로'&&r.w>18",'true'],['t.y=altitude(x,z)+.10','t.y=altitude(x,z)+.10+deckLift(t.path,x,z)']],
 identity:[['CU익산|CU영등|CU어양|CU부송','CU'+REGION.short],['세븐익산','세븐'+REGION.short],['id===1519','id===-1']],
 // Estates without an entry in the Iksan table have no secondary colour.
 residences:[["profile:'plain',mark:s.title||'digits',seen:[]}","profile:'plain',mark:s.title||'digits',seen:[],detail:s.band}"]],
 venues:[['6575','-1',3]],
 pavement:[['pitchX=98.04,pitchZ=1444.63,pitchA=-.0598','[pitchX,pitchZ,pitchA]=D.pitch||[9e5,9e5,0]']],
 search:[["'익산시'",JSON.stringify(REGION.sigungu)],["<br>익산시 '","<br>"+REGION.sigungu+" '"],['전북(?:특별자치도)?','강원(?:특별자치도|도)?'],["(b===681?'35.945007,126.962133':lat+','+lon)","lat+','+lon"],
  ["else title=p.name||'선택한 지점'","else{title=p.name||'선택한 지점';subtitle=esc(p.note||'')}"]],
 overlay:[['  return\n }\n bg.beginPath()',"  bg.fillStyle='rgb('+blend([150*L.day+20,190*L.day+30,205*L.day+45],L.sky2,.45).map(round).join(',')+')';bg.fillRect(0,max(0,line),width,heightPx)\n  drawRidges(L)\n  return\n }\n bg.beginPath()"]],
 explore:[[" $('needle').style.transform='rotate('+(-eye.a)+'rad)'"," if(showLand)drawPeakNames(c)\n $('needle').style.transform='rotate('+(-eye.a)+'rad)'"],
  ['미니 익산  ·  국토교통부 GIS건물통합정보 2026.12',REGION.title+'  ·  지도·건물 V-World(국토교통부) 2026.12'],['Iksan-view.png',REGION.id+'-view.png']],
 districtNav:[["skip:s.profile==='plain'",'skip:!s.title||/주건축물|^제?\\d/.test(s.title)'],[/blockLinks=\{[^}]*\}/.exec(web('districtNav'))[0],'blockLinks={}'],
  [" if(i===11435)return {x:351,z:217,a:-.839,e:.363,k:calcScale(off()?117:226),px:0,py:0,lift:61}\n",''],
  ['  for(let o of opts)if(typeBoxes.length','  placeSights(c,small,add);c.font=font\n  for(let o of opts)if(typeBoxes.length'],
  ['c.measureText(o.name).width*.5+(o.apt?10:4)','c.measureText(o.sight?sightTitle(o):o.name).width*.5+(o.apt||o.sight?10:4)'],
  ['  if(o.apt){\n   c.fillStyle',"  if(o.sight){drawSight(c,o,small);c.font=font}else if(o.apt){\n   c.fillStyle"]],
 controls:[['미니 익산 사용 안내',REGION.title+' 사용 안내']]
}
function shared(f){
 let s=web(f)
 if(f==='explore')s=s.replace(between(f,s,'const views=[','\n]\n')+'\n]\n',()=>"const views=(SIGHTS.filter(s=>s.n).length>=4?SIGHTS.filter(s=>s.n):SIGHTS.slice(0,8)).map(s=>[(s.n?s.n+'경 · ':'')+s.name,s.x,s.z,...s.view])\n")
 if(f==='neighborhood')s=s.slice(s.indexOf('const roadRules='))
 if(f==='model'){
  s=s.replace(between(f,s,' mdGroundData();',' for(let i=0;i<D.buildings.length;i++){'),()=>' clearParking();locateJunctions();groundMesh()\n')
  s=patch(f,s,[['  if(i===2466){coveredWalk(i);continue}\n  if(i===681){madong(i,D.buildings[i]);continue}\n','  if(replacedByModel.has(i))continue\n'],
   ['  if(i===6158||i===6142){mallModel(i,face,y,h);continue}\n',''],['special=medical||i===3553||i===dtShop','special=medical'],
   ['groceryBlock=i===11487||i===11504||i===11505,coffee=i===sbBusong||i===11492||i===11518','groceryBlock=false,coffee=false'],['  if(i===6342||i===7188||i===7306||i===7334)pilotFacade(i,face,y,h,f)\n',''],[' seonhwaDetail();streets()',' landmarkModels();streets()'],
   ['  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)','  if(!pitchedRoof(i,top,n,y,cap,wall))for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)'],['if(dep>6&&len>10&&f>1)','if(dep>6&&len>10&&f>1&&!ROOFS.form[i])']])
 }
 return patches[f]?patch(f,s,patches[f]):s
}
const own=f=>read(f+'.js')
const js=[own('land'),shared('urban'),shared('engine'),own('relief'),...['cpu','street','identity','frontage','venues','madong','streetFinish','pavement','pilot','junctions','trees6','paint6','residences','life','sidewalk','architecture','medical','retail','model','search','overlay'].map(shared),
 own('houses'),own('basemap'),own('sights'),...['explore','neighborhood','districtNav','frame'].map(shared),own('models'),REGION.special?read(home+'special.js'):'',shared('controls'),own('overrides')].join('\n')
const key=(process.env.VWORLD_API_KEY||'').trim()
if(key&&!/^[\w-]+$/.test(key))throw Error('VWORLD_API_KEY has unexpected characters')
const data=f=>read(home+'data/'+f+'.json')
const clear={roads:{},widths:{},lanes:[{},{}],foot:[{},{}],parks:[{},{}],traffic:{},points:{},cars:[],bays:[],trees:{}}
const code="(function(){'use strict';\nconst VWORLD_KEY="+JSON.stringify(key)+',REGION='+JSON.stringify(REGION).replace(/</g,'\\u003c')+',D='+data('district')+',S='+data('stores')+',TREES='+data('trees')+',ST='+data('streets')+',F='+data('fronts')+',RIDGE='+data('skyline')+',ROOFS='+data('roofs')+',CLEAR='+JSON.stringify(clear)+';\n'+js+'\n})();'
new Function(code)
if(code.includes('</script>'))throw Error('escape')
const D=JSON.parse(data('district')),count=f=>D.buildings.filter(f).length.toLocaleString('ko-KR')
const template=read('../web/template.html'),oldSources=between('template',template,'<div id="mapSources" hidden>','</dialog>')
const sources=patch('sources',read('sources.html'),[['{{buildings}}',count(()=>true)],['{{heights}}',count(b=>b[6]===6||b[6]===8)],['{{floors}}',count(b=>b[6]===6||b[6]===7)],['{{guessed}}',count(b=>b[6]===0||b[6]===2)],['{{stores}}',JSON.parse(data('stores')).length.toLocaleString('ko-KR')],['{{sigungu}}',REGION.sigungu],
 ['{{notes}}',[REGION.eight?'<p>'+REGION.eight+'의 이름과 순서는 <a href="'+REGION.eightSource+'" target="_blank" rel="noopener">'+REGION.eightSourceName+'</a>을 따랐습니다.</p>':'',...(REGION.notes||[]).map(t=>'<p>'+t+'</p>')].join('\n')]])
// Tab icon: a hill over the sea. Inline, so the page stays one file.
const icon='data:image/svg+xml,'+encodeURIComponent('<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><rect width="32" height="32" rx="7" fill="#09685d"/><path fill="#fff" d="M4 21 12 9l5 7 3-4 8 9z"/><path fill="#7fd0e6" d="M4 23h24v5H4z"/></svg>')
const numbered=(REGION.sights||[]).filter(s=>s.n).length,tour=numbered>=4?numbered:Math.min(8,(REGION.sights||[]).length)
const towns=(REGION.towns||[]).map(([t])=>'<button data-town="'+t+'">'+t+'</button>').join('')
const page=patch('template',template,[
 [oldSources,sources],['<title>미니 익산 · 동네 산책</title>','<title>'+REGION.title+' · 동네 산책</title>'],['익산 동부 3D 지도',REGION.short+' 3D 지도'],['</svg>미니 익산</h1>','</svg>'+REGION.title+'</h1>'],['IKSAN&nbsp;',REGION.english+'&nbsp;'],
 ['<button data-town="영등동">영등동</button><button data-town="어양동">어양동</button><button data-town="부송동">부송동</button>',towns],
 ['국토교통부 GIS건물통합정보 2026.12 · 상가 2026.09</span>','건물 2026.12 · 상가 2026.09</span><a href="https://www.vworld.kr/" target="_blank" rel="noopener">© V-World</a>'],
 ['미니 익산 사용 안내',REGION.title+' 사용 안내'],['<b>미니 익산</b>','<b>'+REGION.title+'</b>'],
 ['동네 둘러보기에서 아파트 단지와 동을 골라 외벽을 볼 수 있습니다.','둘러보기에서 명소로 이동하거나 아파트 단지와 동을 고를 수 있습니다.']
]).replace('{{style}}',()=>read('../web/ui.css')).replace('{{tools}}',()=>patch('tools',read('../web/tools.html'),[['동네 둘러보기',REGION.short+' 둘러보기'],['무왕로 따라가기',JSON.parse(data('streets')).routes[0][0]+' 따라가기'],['7개 장소 · 42초',tour+'개 장소 · '+tour*6+'초']]))
 .replace('{{png}}',icon).replace('{{touch}}',icon).replace('{{icon}}',icon)
 .replace('{{src}}',()=>'data:image/webp;base64,'+fs.readFileSync(home+'data/ground.webp').toString('base64')).replace('{{code}}',()=>code)
const target=out||path.resolve(home+'dist/index.html')
fs.mkdirSync(path.dirname(target),{recursive:true})
fs.writeFileSync(target,page)
console.log(region,'page',Buffer.byteLength(page),key?'V-World base map':'no V-World key: local ground only')
