// Stops retain both the source point and the model curb. Identity is the
// public stop ID, never a normalized name or the nearest location.
const stopIndex29=new Map(sourceStops29.map(([id,title,x,z,a,form,u,v,estimated])=>
 [id,{id,title,x,z,a,form,u,v,estimated,visits:[],numbers:new Set(),records:new Set()}]))
let selectedStop29=null,stopsReady29=false
function indexStops29(){
 if(stopsReady29)return
 prepareLines25()
 for(const r of registry25)for(const [id]of r.stops)stopIndex29.get(id)?.records.add(r.no)
 for(const [no,parts]of byNumber25)for(const r of parts){
  for(let j=0;j<r.stops.length;j++){
   const [s,title,id,seq]=r.stops[j],p=stopIndex29.get(id)
   if(!p)throw Error('Missing stop '+id)
   const leg=r.clock.find(q=>q.from===s)
   const next=leg&&r.stops.find(t=>t[0]===leg.to)
   p.numbers.add(no)
   const a=linePoint25(r,s-4.7),b=linePoint25(r,s+4.7)
   const checkSide=p.form!=='pin'&&((b[0]-a[0])*cos(p.a)+(b[1]-a[1])*sin(p.a)<0)
   p.visits.push({no,r,s,seq,leg,next,checkSide,prev:r.stops[j-1]})
  }
 }
 stopsReady29=true
}
function oldStop29(x,z){
 for(const p of stopIndex29.values())if((p.u-x)**2+(p.v-z)**2<28*28||(p.x-x)**2+(p.z-z)**2<28*28)return false
 return true
}
function buildStops29(){
 const steel29=swatch('324954'),glass29=swatch('78a499'),wood=swatch('c78b50')
 const pale=swatch('e6ece3'),trim=swatch('0c6861'),safety=swatch('ffc54c')
 for(const {x,z,a,title,form,id}of stopIndex29.values()){
  if(form==='pin'||form==='song')continue
  const base=altitude(x,z)+.13,c=cos(a),s=sin(a)
  function part(u,y,v,w,h,d,m){box(x+c*u-s*v,base+y,z+s*u+c*v,w,h,d,m,a)}
  function sign(u,y,v,w,h){
   board({x:x-s*v,z:z+c*v,dx:c,dz:s},u,base+y,w,h,.009,{index:-1,stopId29:id,stopTitle29:title})
  }
  if(form==='roof'){
   part(0,-.43,0,4.72,.43,1.68,swatch('bdc5bb'))
   part(0,0,-.71,4.43,.026,.19,safety)
   for(const k of [-1,1]){
    part(k*2.08,.12,.09,.059,1.98,1.16,glass29)
    for(const v of [-.52,.65])part(k*2.08,0,v,.1,2.32,.1,steel29)
    part(k*1.05,.12,.65,2,2.11,.047,glass29)
    part(k*.85,0,.21,.11,.46,.37,steel29)
    part(k*2.08,.96,.06,.088,.062,1.15,pale)
   }
   part(0,0,.65,.09,2.27,.09,steel29)
   part(0,.44,.2,2.78,.11,.43,wood)
   part(0,.73,.46,2.78,.24,.085,wood)
   part(-1.59,.86,.55,.71,1.02,.053,pale)
   for(let j=0;j<4;j++)part(-1.59,1.66-.16*j,.5,.56,.049,.083,j?steel29:trim)
   part(0,2.26,0,4.62,.17,1.81,steel29)
   part(0,2.43,0,4.72,.068,1.88,trim)
   part(0,2.13,-.83,3.12,.38,.14,trim)
   sign(0,2.15,-.903,3.07,.34)
  }else{
   // A two-piece sign with one printed face keeps the static CPU mesh
   // within its initial allocation. The route list is painted on demand.
   part(0,-.27,0,.115,2.09,.115,steel29)
   part(0,1.32,0,.94,1.56,.115,trim)
   sign(0,1.34,-.061,.91,1.52)
  }
 }
}
function stopArtwork29(p,fill,textFit){
 fill(0,0,1,1,'#0c625b')
 if(p.w>2){textFit(p.stopTitle29,.5,.52,.93,.69,'white');return}
 indexStops29()
 const lines=[...stopIndex29.get(p.stopId29).numbers]
 fill(0,0,1,.038,'#ffbf46')
 fill(.044,.32,.912,.645,'#f7faf4')
 textFit('BUS',.5,.18,.68,.168,'#ffffff')
 textFit(p.stopTitle29,.5,.439,.846,.116,'#123938')
 fill(.11,.545,.78,.012,'#8dbfb1')
 for(let i=0;i<3&&i*2<lines.length;i++){
  const txt=lines.slice(i*2,i*2+2).join('  ·  ')+(i===2&&lines.length>6?' …':'')
  textFit(txt,.5,.64+i*.124,.79,.083,'#15514f')
 }

}
function stopLabels29(c){
 if(eye||scale<1.35||!showLand&&!selectedStop29)return
 indexStops29()
 const seen=[],small=width<=750
 c.save();c.font='bold '+(small?11:12)+'px sans-serif'
 function paintStop(p){
  const isSelected=p===selectedStop29
  const [x,y]=project(p.x,altitude(p.x,p.z)+3,p.z)
  if(x<5||y<35||x>width-5||y>heightPx-28)return
  const title=p.title,wide=isSelected||scale>=2.6
  const w=wide?min(164,c.measureText(title).width+37):26
  const u=clamp(x-w/2,5,width-5-w),v=y-36
  const rect=[u-4,v-5,u+w+4,y-2]
  if(!isSelected&&[...seen,...hits].some(b=>b[0]<rect[2]&&b[2]>rect[0]&&b[1]<rect[3]&&b[3]>rect[1]))return
  c.fillStyle='#ffffff';c.beginPath();c.roundRect(u-1,v-1,w+2,26,10);c.fill()
  c.fillStyle=p.numbers.size?'#075e59':'#5b6972'
  c.beginPath();c.roundRect(u,v,w,24,9);c.fill()
  c.beginPath();c.moveTo(x-4,v+23);c.lineTo(x,y-5);c.lineTo(x+4,v+23);c.fill()
  c.fillStyle='white'
  const t=u+13
  c.beginPath();c.roundRect(t-6,v+5,12,13,3);c.fill()
  c.fillRect(t-5,v+17,2,3);c.fillRect(t+3,v+17,2,3)
  c.fillStyle='#185652';c.fillRect(t-4,v+7,8,5);c.fillRect(t-4,v+14,2,2);c.fillRect(t+2,v+14,2,2)
  if(wide){c.fillStyle='white';c.fillText(title,u+(w+16)/2,v+12,w-30)}
  rect.push({stop29:p.id});hits.unshift(rect);seen.push(rect)
  if(p.form!=='pin'&&scale>=3){
   const [u2,v2]=project(p.x,altitude(p.x,p.z)+1.35,p.z)
   const r=clamp(scale*.56,9,35)
   hits.push([u2-r,y-2,u2+r,v2+r,{stop29:p.id}])
  }
 }
 if(selectedStop29)paintStop(selectedStop29)
 if(showLand)for(const p of stopIndex29.values())if(p!==selectedStop29)paintStop(p)
 c.restore()
}
function closeStop29(){
 if(!selectedStop29)return
 selectedStop29=null;$('stopCard29').hidden=true;dirty=true
 if(location.hash.startsWith('#stop-'))try{history.replaceState(null,'',location.pathname+location.search)}catch{}
 leaveScene()
}
function departure29(v){
 if(!v?.leg||!v.next)return null
 const r=v.r,time=v.leg.depart
 // Start in the last four seconds of the dwell. At the first stop there
 // is no previous leg, so start at departure. Never reschedule the fleet.
 const bus={...r.pool[0],path:{name:r.no+'번'},seq:0,delay26:0,playback25:true,
  r:{...r,phase:max(0,time-4)-simTime}}
 return busPose25(bus,simTime)?bus:null
}
function boardStop29(v){
 const bus=departure29(v)
 if(!bus)return false
 closeStop29();enterMode('ride',bus);return true
}
function stopNode29(root,tag,label,cls){
 const node=document.createElement(tag)
 if(cls)node.className=cls
 node.textContent=label;root.append(node)
 return node
}
function directions29(p){
 const names=[...new Set(p.visits.map(v=>v.next?.[1]).filter(Boolean))]
 if(!names.length)return p.numbers.size?'지도 내 구간 끝':'주행 경로 미연결'
 return names.slice(0,2).join(' · ')+(names.length>2?' 외':'')+' 방면'
}
function openStop29(id,no){
 const p=stopIndex29.get(id)
 if(!p)return false
 indexStops29()
 $('busDialog25')?.close?.()
 const key='stop-'+id
 const roof=p.form==='roof'||p.form==='song',pin=p.form==='pin'
 focusScene([key,p.title,p.x,p.z,p.a+PI+.26,.48,pin?48:roof?20:17,pin?83:roof?36:31,1.36,846],false)
 selectedStop29=p
 try{history.replaceState(null,'','#'+key)}catch{}
 const card=$('stopCard29'),rows=$('stopRows29')
 $('stopName29').textContent=p.title
 $('stopMeta29').textContent=id.slice(-6)+' · 등록 '+p.records.size+'개 · '+(p.numbers.size?'모의 운행 '+p.numbers.size+'개':'주행 경로 미연결')
 $('stopLink29').href='https://tagobus.com/stop/35030/'+id
 $('stopDismiss29').onclick=closeStop29
 $('stopFind29').onclick=()=>{closeStop29();openBus25();$('lineQ25').value=p.title;listLines25()}
 rows.replaceChildren()
 const visits=new Map()
 for(const v of p.visits){
  const k=v.no+'|'+(v.next?.[2]||'end')+'|'+(v.r.stops.at(-1)[2])
  if(!visits.has(k))visits.set(k,v)
 }
 for(const v of [...visits.values()].sort((a,b)=>Number(b.no===no)-Number(a.no===no)||Number(!a.next)-Number(!b.next))){
  const row=stopNode29(rows,'div','','stopRow29')
  stopNode29(row,'b',v.no+'번')
  const dst=stopNode29(row,'span','')
  if(v.next){
   stopNode29(dst,'strong','다음  '+v.next[1])
   stopNode29(dst,'small',v.r.stops.at(-1)[1]+'까지')
   if(v.checkSide)stopNode29(dst,'small','모형 차로 방향 확인 필요','stopWarn29')
   const btn=stopNode29(row,'button','탑승')
   btn.setAttribute('aria-label',v.no+'번 '+v.next[1]+' 방향 모의 탑승')
   btn.onclick=()=>boardStop29(v)
  }else{
   stopNode29(dst,'strong','지도 내 구간 끝')
   if(v.prev)stopNode29(dst,'small',v.prev[1]+'에서 도착')
  }
 }
 if(!p.visits.length)stopNode29(rows,'div','노선표에 등록된 '+[...p.records].join(' · ')+'번은 이 지점까지 주행 경로가 연결되지 않았어요.','stopNote29')
 if(p.estimated||pin||hypot(p.u-p.x,p.v-p.z)>15)
  stopNode29(rows,'div',p.estimated?'노선도에서 추정한 위치예요.':pin?'시설물 확인 전이라 위치만 표시했어요.':'도로에 맞춰 정류장 모형 위치를 조정했어요.','stopNote29')
 card.hidden=false;rows.scrollTop=0;dirty=true
 return true
}
function stopSearch29(el,term){
 indexStops29()
 const q=term.replace(/정류장$/,'').replace(/[·.]/g,'')
 const opts=term?[...stopIndex29.values()].filter(p=>
  (!$('active25').checked||p.numbers.size)&&(p.title.toLowerCase().replace(/[\s·.]/g,'').includes(q)||
   q.length>=4&&p.id.toLowerCase().endsWith(q))):['ISB308000098','ISB308000754','ISB308000893'].map(id=>stopIndex29.get(id))
 if(!opts.length)return 0
 const nav=stopNode29(el,'nav','','stopMatches29')
 stopNode29(nav,'h3',term?'정류장 '+opts.length+'곳':'정류장 둘러보기')
 const list=stopNode29(nav,'div','')
 for(const p of opts){
  const btn=stopNode29(list,'button','')
  stopNode29(btn,'b',p.title)
  stopNode29(btn,'small',p.id.slice(-6)+' · '+directions29(p))
  btn.onclick=()=>openStop29(p.id)
 }
 return opts.length
}
