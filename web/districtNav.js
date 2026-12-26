// Name the complex once. Keep anchor selection independent of source polygon order.
const blocksByEstate=new Map(),residentialLabels=[],blockLinks={'o2-101':global101,'o2-102':global101+1,'o2-103':global101+2,forena:11435,koaroo:11469,raon:11451,hillstate:11474,desian:11440,xi:7425,jeil:5981,areum:10249,hyundai:6799,donga:9430}
function indexEstates(){
 const nav=document.createElement('div')
 nav.id='blockNav'
 nav.innerHTML='<select class="tripSelect" id="schoolPicker" aria-label="학교 둘러보기"><option value="">학교와 운동장 둘러보기</option></select><input id="roadQuery" class="tripSelect" type="search" aria-label="도로명 필터" placeholder="도로명 또는 동네 이면도로" autocomplete="off"><select class="tripSelect" id="roadPicker" aria-label="거리별 건물 둘러보기"><option value="">길 따라 건물 둘러보기</option></select><select id="estatePicker" aria-label="아파트 단지 선택"><option value="">아파트 단지별 보기</option></select><div id="blockRow" hidden><select id="blockPicker" aria-label="동 선택"></select><button id="visitBlock">외벽 보기</button><button id="visitRoof">옥상 보기</button></div>'
 $('hops').firstElementChild.after(nav)
 tripPickers()
 let choose=$('estatePicker'),unit=$('blockPicker')
 D.buildings.forEach((b,i)=>{
  if(b[0]!=='apartments')return
  const s=styleFor(b),town=b[14].split(' ')[0],key=town+' '+s.name
  if(!blocksByEstate.has(key))blocksByEstate.set(key,[])
  blocksByEstate.get(key).push({i,town,name:s.name,num:s.num,photo:apartmentEvidence(b).kind==='individual',x:b[2],z:b[3],y:roofs[i],skip:s.profile==='plain'&&!s.urbanity&&!b[1].startsWith('수도산코아루이지움')})
 })
 let last,group
 for(let key of [...blocksByEstate.keys()].sort((a,b)=>a.localeCompare(b,'ko',{numeric:true}))){
  let list=blocksByEstate.get(key),{town,name}=list[0]
  if(last!==town){
   group=document.createElement('optgroup');group.label=town;choose.append(group);last=town
  }
  list.sort((a,b)=>a.num.localeCompare(b.num,'ko',{numeric:true}))
  group.append(new Option(name,key))
  if(!list[0].skip){
   let x=0,z=0
   for(let p of list){x+=p.x/list.length;z+=p.z/list.length}
   residentialLabels.push({key,name,list,x,z})
  }
 }
 choose.onchange=()=>{
  unit.replaceChildren();$('blockRow').hidden=!choose.value
  if(!choose.value)return
  let list=blocksByEstate.get(choose.value)
  for(let {i,num} of list)unit.append(new Option(num?num+'동':list.length===1?'전경':'건물 '+(unit.length+1),i))
  unit.value=(list.find(b=>b.photo)||list[0]).i
 }
 for(const roof of [false,true])$(roof?'visitRoof':'visitBlock').onclick=()=>{
  let i=Number(unit.value)
  if(unit.value==='')return
  try{history.replaceState(null,'',(roof?'#roof-':'#apt-')+i)}catch{}
  visitBlock(i,roof)
 }
}
let estateFocus=-1,layoutStamp='',typeBoxes=[]
let hudBounds=[],hudKey=''
function reservedUI(){
 const key=[width,heightPx,!!eye,frameStats.enabled,drawer.hidden].join()
 if(hudKey!==key){
  hudKey=key
  // Read layout once per breakpoint or UI mode, never on every rotation.
  const selectors='header .head,header .towns,#side,#transport,#light,#dock'
  hudBounds=Array.from(document.querySelectorAll(selectors),el=>el.getBoundingClientRect()).filter(b=>b.width&&b.height)
  if(frameStats.enabled)hudBounds.push({left:width-252,right:width,top:heightPx-127,bottom:heightPx-92})
 }
 return hudBounds
}
// [NG-06] Offscreen bitmap sprite cache + width cache for 2D estate/road labels (eliminates per-frame roundRect/strokeText/measureText)
const labelWidthCache=new Map(),labelSpriteCache=new Map()
function getLabelSprite(name,apt,small,font){
 const key=(apt?'A':'R')+'|'+(small?1:0)+'|'+dpr+'|'+name
 let spr=labelSpriteCache.get(key)
 if(spr)return spr
 if(labelSpriteCache.size>512)labelSpriteCache.clear()
 const tmp=canvasOf(1,1),tg=tmp.getContext('2d')
 tg.font=font
 const tw=tg.measureText(name).width
 const hw=ceil(tw*.5+(apt?10:4))
 const padX=apt?4:6,W=hw*2+padX*2,H=apt?32:26
 const ox=hw+padX,oy=apt?14:13
 const c=canvasOf(max(1,ceil(W*dpr)),max(1,ceil(H*dpr))),g=c.getContext('2d')
 g.setTransform(dpr,0,0,dpr,0,0)
 g.font=font;g.textAlign='center';g.textBaseline='middle';g.lineJoin='round'
 if(apt){
  g.fillStyle='#163d452b';g.beginPath();g.roundRect(ox-hw,oy-10,hw*2,24,8);g.fill()
  g.fillStyle='#fcfffcf5';g.beginPath();g.roundRect(ox-hw,oy-12,hw*2,24,8);g.fill()
  g.fillStyle='#154b45';g.fillText(name,ox,oy+.5)
 }else{
  g.strokeStyle='#ffffffe8';g.lineWidth=4;g.strokeText(name,ox,oy)
  g.fillStyle='#294748';g.fillText(name,ox,oy)
 }
 spr={c,w:W,h:H,ox,oy,hw}
 labelSpriteCache.set(key,spr)
 return spr
}
function drawEstateLabels(c,small){
 const reserved=posterBounds?[...reservedUI(),posterBounds]:reservedUI()
 let stamp=stillFrame+'|'+estateFocus+'|'+hudKey
 const font='700 '+(small?12:13)+'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 c.font=font
 const interacting=typeof isInteracting==='function'&&isInteracting()
 // [NG-07d] During active drag/rotate/zoom, keep existing speech bubbles glued to their 3D world anchors (no jumping between buildings!); re-layout once on settle!
 if(interacting&&typeBoxes.length){
  for(let o of typeBoxes){
   const [px,py]=project(o.wx,o.wy,o.wz)
   o.offScreen=px< -o.w-20||px>width+o.w+20||py<24||py>heightPx-72
   o.anchor=px
   o.x=px
   o.y=o.apt?(py-16-(o.lift||0)):py
  }
 }else if(stamp!==layoutStamp){
  layoutStamp=stamp;typeBoxes=[]
  const opts=[],pad=small?14:23
  // Keep the endpoints readable when Baesan's eleven complexes compete
  // for the same row of labels. Regular exploration keeps distance order.
  const corridor=!eye&&cam.x===-4700&&cam.z===1252&&scale<1.5
  for(let g of residentialLabels){
   let best,priority=Infinity
   for(let p of g.list){
    let dist=eye?hypot(p.x-centerX,p.z-centerZ):0
    if(eye&&dist>600)continue
    let [x,y]=project(p.x,p.y+1.6,p.z)
    if(x<20||x>width-20||y<35||y>heightPx-90)continue
    let q=abs(x-width*.5)+abs(y-heightPx*.39)*.62+dist*.2+min(2,scale)*hypot(p.x-g.x,p.z-g.z)*.73
    if(p.i===estateFocus)q-=width*1.6
    if(q<priority){priority=q;best={x,y:y-16,p,wx:p.x,wy:p.y+1.6,wz:p.z,key:g.key,name:g.name,priority:q-min(11,g.list.length)*7,apt:true}}
   }
   if(best){
    if(corridor){
     if(g.name==='익산더샵'||g.name==='배산휴먼시아 5단지')best.priority-=width*1.25
     else if(best.p.i>=35610&&best.p.i<35684)best.priority-=width*.39
    }
    opts.push(best)
   }
  }
  opts.sort((a,b)=>a.priority-b.priority)
  function add(o){
   const y=o.y,wk=(small?1:0)+'|'+o.name
   let tw=labelWidthCache.get(wk)
   if(tw===undefined){tw=c.measureText(o.name).width;labelWidthCache.set(wk,tw)}
   const w=tw*.5+(o.apt?10:4)
   const x=o.apt?clamp(o.x,pad+w+1,width-w-(y<379?86:pad+1)):o.x
   if(o.apt&&abs(x-o.x)>w+36)return
   if(x-w<pad||x+w>width-pad||y<27||y>heightPx-(small?142:99))return
   if(x-w<(small?width-50:379)&&y<(small?110:90)||x+w>width-76&&y<379)return
   if(reserved.some(b=>x+w+5>b.left&&x-w-5<b.right&&y+19>b.top&&y-15<b.bottom))return
   if(typeBoxes.some(v=>abs(x-v.x)<v.w+w+(o.apt?13:26)&&abs(y-v.y)<(o.apt?42:60)))return
   typeBoxes.push({...o,w,x,anchor:o.x,offScreen:false})
   return true
  }
  for(let o of opts)if(typeBoxes.length<(small?7:21)){
   if(add(o)||!corridor||o.priority>0)continue
   for(let lift of [46,92])if(add({...o,lift,y:o.y-lift}))break
  }
  if(scale>.78||eye)for(let p of [...roadNames,...landmarks]){
   if(!['road','park','water','hospital','school','university'].includes(p.t))continue
   if(eye&&hypot(centerX-p.x,centerZ-p.z)>400)continue
   let [x,y]=project(p.x,p.y,p.z)
   if(x<20||x>width-20||y<40||y>heightPx-95)continue
   add({x,y,wx:p.x,wy:p.y,wz:p.z,name:p.name})
   if(typeBoxes.length>(small?12:35))break
  }
 }
 for(let o of typeBoxes){
  if(o.offScreen)continue
  let x=round(o.x),y=round(o.y),w=ceil(o.w)
  if(o.apt){
   if(o.lift){
    c.lineWidth=1.5;c.strokeStyle='#214b46be'
    c.beginPath();c.moveTo(x,y+10);c.lineTo(o.anchor,y+o.lift+16);c.stroke()
   }
   const spr=getLabelSprite(o.name,true,small,font)
   c.drawImage(spr.c,x-spr.ox,y-spr.oy,spr.w,spr.h)
   let tip=clamp(o.anchor,x-w+10,x+w-10)
   c.fillStyle='#fcfffcf5';c.beginPath();c.moveTo(tip-4,y+11);c.lineTo(tip,y+16);c.lineTo(tip+4,y+11);c.fill()
   hits.push([x-w,y-12,x+w,y+12,{b:o.p.i,x:o.p.x,z:o.p.z,y:o.p.y}])
  }else{
   const spr=getLabelSprite(o.name,false,small,font)
   c.drawImage(spr.c,x-spr.ox,y-spr.oy,spr.w,spr.h)
  }
 }
}
function blockView(i){
 let b=D.buildings[i],high=b[4],angle=.45
 if(i===11435)return {x:351,z:217,a:-.839,e:.363,k:calcScale(off()?117:226),px:0,py:0,lift:61}
 let ranked=panels.filter(q=>q.apt&&q.index===i&&(q.style.role==='primary'||q.style.part==='title'))
 let best=Infinity,view
 for(let p of ranked)for(let side of [-1,1]){
  let a=Math.atan2(-p.dz,-p.dx)+side*.79
  let x=p.x+(b[2]-p.x)*.42,z=p.z+(b[3]-p.z)*.42
  let score=-p.w*.25-p.y*.18-cos(a)*3
  for(let j=0;j<D.buildings.length;j++){
   if(j===i)continue
   const q=D.buildings[j],u=q[2]-p.x,v=q[3]-p.z,depth=-sin(a)*u+cos(a)*v
   if(depth<=0||depth>190||roofs[j]<p.y-high*.53+depth*.42)continue
   let spread=abs(cos(a-q[12]))*q[10]*.5+abs(sin(a-q[12]))*q[11]*.5
   let gap=abs(cos(a)*u+sin(a)*v)-spread
   if(gap<7)score+=(gap<0?3:1)*max(0,roofs[j]-p.y+high*.53-depth*.42)
  }
  if(score<best){best=score;view={x,z,a}}
 }
 let {x,z,a}=view||{x:b[2],z:b[3],a:.49}
 let wide=min(b[10],68),span=max(68,wide*.95+32,high*1.99+18)
 if(off())span=max(48,wide*.82,high*1.03)
 let lift=roofs[i]-altitude(x,z)-high*(high>70?.41:.43)
 return {x,z,a,e:angle,k:calcScale(span),px:0,py:0,lift}
}
// Fit the entire rooftop to the usable viewport with a slight oblique view.
function aerialBlockView(i){
 const b=D.buildings[i],a=b[8],e=1.31,turn=.14,c=cos(turn),s=sin(turn)
 let l=Infinity,r=-Infinity,t=Infinity,d=-Infinity
 for(let j=0;j<a.length;j+=2){
  const x=a[j],z=a[j+1],u=x*c+z*s,v=z*c-x*s
  l=min(l,u);r=max(r,u);t=min(t,v);d=max(d,v)
 }
 const u=(l+r)*.5,v=(t+d)*.5,x=u*c-v*s,z=u*s+v*c
 const k=min(14,width*(off()?.68:.72)/(r-l+20),heightPx*(off()?.46:.64)/((d-t)*sin(e)+24))
 return {x,z,a:turn,e,k,px:0,py:0,lift:roofs[i]-altitude(x,z)-4}
}
function visitBlock(i,roof=false){
 let b=D.buildings[i]
 if(!b||b[0]!=='apartments')return false
 $('hops').hidden=true;closeMenu();closePanel();exitMode();stopRotate();move=null;overview=false
 $('roadStep').hidden=true
 activeTown=b[14].split(' ')[0];cam=roof?aerialBlockView(i):blockView(i);estateFocus=i
 $('estatePicker').value=activeTown+' '+styleFor(b).name
 $('estatePicker').onchange();$('blockPicker').value=i
 limit();prepareCamera();dirty=true;return true
}

const frontageRuns=collectFrontages()
let sideFilter=''
function followStreet(arg,step,info){
 const list=frontageRuns[arg],name=info.street
 const label=info.address.startsWith(name+' ')?info.address:info.review?name+' 부근':name
 const both=list.some(r=>r[1].side==='왼쪽')&&list.some(r=>r[1].side==='오른쪽')
 if(!both)sideFilter=''
 const count=$('streetCounter'),side=$('sideFilter')
 const numbers=[]
 for(let n=0;n<list.length;n++)if(!sideFilter||list[n][1].side===sideFilter)numbers.push(n)
 const at=numbers.indexOf(step)
 count.textContent=label+' · '+(info.side||'구간')+' '+(at+1)+' / '+numbers.length
 count.title=info.address
 side.hidden=!both;side.textContent=sideFilter||'양쪽'
 side.onclick=()=>{
  sideFilter=sideFilter===''?'왼쪽':sideFilter==='왼쪽'?'오른쪽':''
  let n=step
  while(sideFilter&&list[n][1].side!==sideFilter)n=(n+1)%list.length
  goTrip('road-'+arg+'-'+n)
 }
 for(let [id,n] of [['previousAddress',-1],['nextAddress',1]]){
  $(id).hidden=numbers.length<2
  $(id).onclick=()=>goTrip('road-'+arg+'-'+numbers[(at+n+numbers.length)%numbers.length])
 }
}
function changeTrip(key){
 if(!/^(school-\d+|road-\d+-\d+)$/.test(key))return false
 const [kind,arg,step]=key.split('-'),school=kind==='school'
 const plan=school?campusViews[+arg]:frontageRuns[+arg]?.[+step]
 if(!plan)return false
 const i=school?plan.ids[0]:plan[0],b=D.buildings[i]
 let x,z,a=.22,e=.43,span,lift
 if(b){x=b[2];z=b[3];span=max(45,b[10]*1.65,b[4]*2.55);lift=b[4]*.47}
 if(school){
  const o=extents(plan.outline);x=(o.x+o.u)/2;z=(o.z+o.v)/2
  span=max(o.u-o.x,o.v-o.z)*(off()?1.37:2.14);e=.915;lift=5
 }else if(!b){
  x=plan[1].x;z=plan[1].z;e=.87;lift=2;span=167
 }else{
  let pts=Array.from({length:b[13]},(_,k)=>[b[8][2*k],0,b[8][2*k+1]])
  const f=[...plan[1].edges].filter(j=>pts[j]).map(j=>sectionOf(pts,j)).sort((p,q)=>q.l-p.l)[0]
  if(f){x=f.x;z=f.z;a=Math.atan2(-f.dz,-f.dx)+.24}
 }
 $('hops').hidden=true;closeMenu();closePanel();exitMode();stopRotate();move=null;overview=false;activeTown=''
 cam={x,z,a,e,k:calcScale(span),px:0,py:0,lift};limit();prepareCamera();dirty=true
 const nav=$('roadStep')
 nav.hidden=school
 if(!school){
  if(sideFilter&&sideFilter!==plan[1].side)sideFilter=''
  followStreet(+arg,+step,plan[1])
 }
 return true
}
function goTrip(key){
 if(!changeTrip(key))return
 try{history.replaceState(null,'','#'+key)}catch{}
}
function tripPickers(){
 const school=$('schoolPicker'),road=$('roadPicker')
 for(let [j,v] of [...campusViews.entries()].sort((a,b)=>a[1].name.localeCompare(b[1].name,'ko')))school.append(new Option(v.name,j))
 const search=$('roadQuery')
 function filterRoads(){
  road.replaceChildren(new Option('길 따라 건물 둘러보기',''))
  const text=search.value.trim().replace(/\\s/g,'')
  let matches=0
  frontageRuns.forEach((list,j)=>{
   if(!list.length||!avenueNames[j].replace(/\\s/g,'').includes(text))return
   const count=list.filter(r=>r[0]>=0).length
   const label=count?count.toLocaleString('ko')+'개 건물':'도로 전경'
   road.append(new Option(avenueNames[j]+' · '+label,j));matches++
  })
  if(!matches)road.replaceChildren(new Option('일치하는 도로가 없습니다',''))
  road.disabled=!matches
 }
 filterRoads();search.oninput=filterRoads
 search.onkeydown=e=>{
  if(e.key==='Enter'&&!e.isComposing&&road.options.length===2){road.selectedIndex=1;road.onchange()}
 }
 school.onchange=()=>{if(school.value!=='')goTrip('school-'+school.value);school.value=''}
 road.onchange=()=>{
  const n=road.value;if(n==='')return
  sideFilter='';let k=frontageRuns[n].findIndex(([i])=>i>=0)
  goTrip('road-'+n+'-'+max(0,k));road.value=''
 }
 $('tripClose').onclick=()=>{$('roadStep').hidden=true}
}
