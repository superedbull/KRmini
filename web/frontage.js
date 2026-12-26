const panels=[],artSlots=[],paperSize=4096,boardInk=paint('26383c'),storeGlass=paint('354757')
const hashText=t=>[...t].reduce((a,s)=>(a*31+s.codePointAt(0))>>>0,7)
function canvasOf(w,h=w){let c=document.createElement('canvas');c.width=w;c.height=h;return c}
function sectionOf(face,j){
 let p=face[j],q=face[(j+1)%face.length],dx=q[0]-p[0],dz=q[2]-p[2],l=hypot(dx,dz)||.01
 return {x:(p[0]+q[0])/2,z:(p[2]+q[2])/2,dx:dx/l,dz:dz/l,a:Math.atan2(dz,dx),l}
}
function surface(e,u,y,w,h,m,out=.04){
 let at=(du,v)=>[e.x+(u+du)*e.dx+out*e.dz,v,e.z+(u+du)*e.dz-out*e.dx]
 // [OPT-04] CULL_FACE 호환을 위해 외벽 상점면 와인딩을 일관되게 외향 고정(docs/ENGINE_OPTIMIZATION.md)
 quad(at(w/2,y),at(w/2,y+h),at(-w/2,y+h),at(-w/2,y),m,1,-1)
}
function board(e,u,y,w,h,out,meta){
 panels.push({...meta,x:e.x+e.dx*u+out*e.dz,z:e.z+e.dz*u-out*e.dx,y:y+h/2,dx:e.dx,dz:e.dz,w,h,id:panels.length})
}
const apartments=[
 ['0d696a','edece4','578381'],['a45b3b','f4ede1','6f8b8c'],['345477','ecece7','799098'],['4c788d','e9ecec','638b86'],['976852','eee7db','8f9d9a'],['b4653d','f2eae0','719487'],['446456','e6e5da','5c897c']
].map(([c,w,r])=>({accent:'#'+c,wall:paint(w),band:paint(c),top:paint(r+' '+r+' '+r+' e8f0f2')}))
const ashTrim=paint('95a4af'),warmGrey=paint('bdb8aa'),honeyTrim=paint('dba148')
function housing(name,b){
 let num=(name.match(/(?:제)?(\d{1,4})동|(?:^|\s)([가나다])동$|\s(\d{3})$/)||[]).slice(1).find(Boolean)||''
 if(/[,~\-]\d+동$/.test(name))num=''
 name=name.replace(/\s(?:[가나다]동|\d{3})$|명칭없음/g,'')
 let title=name.replace(/제?\d{1,4}동/g,'').replace(/아파트|APT|제\d+단지$/gi,'').trim()
 if(/관리[소동]|상가|경비|창고/.test(name))title=''
 let id=/부영/.test(name)?5:/제일/.test(name)?2:/우남/.test(name)?4:/주공/.test(name)?6:/자이/.test(name)?0:/동아/.test(name)?3:hashText(title||b[14])%7
 let style={...apartments[id],num,title}
 if(b[14]==='영등동 768-1'&&b[4]>8&&/제일/.test(name))Object.assign(style,{top:white,band:ashTrim,wall:facades[6],word:'Jeil',accent:'#32475e',title:'제일'})
 if(b[14]==='부송동 1108'&&/부영/.test(name))Object.assign(style,{top:grey,band:warmGrey,wall:facades[2],word:'Booyoung',accent:'#443f39'})
 if(b[14]==='어양동 621'&&/어양주공 4단지/.test(name))Object.assign(style,{band:ashTrim,wall:facades[6],word:'LH',accent:'#38434a'})
 if(/어양주공|우미아파트|아름드리/.test(name))style.top=roofColors[2]
 return style
}
const tones=['#b53f29','#233754','#29564c','#384751','#fbf4de','#8a3230','#e8a639','#fef7e5','#192c38','#166489','#476a58','#d76430','#363450','#efe8da']
const swatches=tones.map(t=>paint(t.slice(1)))
function businessFronts(face,b,i){
 const groups=new Map()
 for(let [j,f,id] of F.shops[i]){
  let key=j+'_'+f
  if(!groups.has(key))groups.set(key,[])
  groups.get(key).push(id)
 }
 for(let [key,ids] of groups){
  let [j,fl]=key.split('_').map(Number),e=sectionOf(face,j),pitch=b[4]/b[5]
  let base=roofs[i]-b[4]+pitch*(fl-1),slot=e.l/ids.length
  const reach=typeof CLEAR==='undefined'?.55:CLEAR.frontage?.[i]?.[j]??.55
  ids.forEach((id,k)=>{
   let r=S[id],idx=hashText(r[0])%tones.length
   if(r[3]==='보건의료')idx=7
   if(r[3]==='부동산')idx=6
   let w=min(slot-.12,13),h=min(pitch-.1,4.5),u=(.5-(k+.5)/ids.length)*e.l
   if(h<1.55)return
   let head=min(1.28,h*.326)
   let meta={brand:shopBrand(id),idStore:id,index:i,fl,txt:r[0].replace(/(롯데마트|홈플러스)(도서)?문화비/,'$1'),category:r[3],tone:tones[idx],head:head/h}
   surface(e,u,base+.015,w,h,storeGlass,.075)
   surface(e,u,base+h-head,w,head,meta.brand?.paint??swatches[idx],.10)
   for(let j of [-1,1])surface(e,u+j*(w*.5-.06),base,.12,h,steel,.13)
   let cx=e.x+e.dx*u,cz=e.z+e.dz*u
   const ledge=min(reach,.36),visor=min(reach,.54)
   box(cx+e.dz*ledge/2,base+h-.075,cz-e.dx*ledge/2,w,.086,ledge,boardInk,e.a)
   if(fl===1){
    box(cx+e.dz*visor/2,base+h-head-.08,cz-e.dx*visor/2,w,.103,visor,meta.brand?.paint??swatches[idx],e.a)
    surface(e,u,base-.2,w,.39,slate,.115)
   }
   board(e,u,base+.035,w-.10,h-.07,.158,meta)
  })
 }
}
function drawBoard(p,c){
 const g=c.getContext('2d'),R=c.width
 // [NG-07b] Always reset transform & clear reused slot canvas cleanly before drawing
 g.setTransform(1,0,0,1,0,0);g.clearRect(0,0,R,R)
 g.setTransform(R,0,0,R,0,0)
 const fill=(x,y,w,h,v)=>{g.fillStyle=v;g.fillRect(x,y,w,h)}
 function textFit(s,x,y,w,h,color,face='sans-serif'){
  if(!s)return
  g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+Math.round(h*R)+'px "Malgun Gothic","Apple SD Gothic Neo","Noto Sans CJK KR",'+face
  g.fillStyle=color
  let stretch=clamp(p.h/p.w,.20,p.venue==='vertical'?4:1.55)
  g.translate(x*R,y*R);g.scale(stretch,1);g.fillText(s,0,0,w*R/stretch);g.restore()
 }
 if(p.gung){
  fill(0,0,1,1,'#f9f7ef')
  if(p.gung==='blade'){
   fill(.04,.13,.92,.074,'#387855')
   for(let [t,row,color] of [['꿀꿀이',.29,'#313f68'],['음매',.47,'#bd4560'],['화로구이',.65,'#493b31']])textFit(t,.5,row,.88,.133,color)
   fill(.03,.77,.94,.22,'#71372a')
  }else{
   fill(0,.948,1,.052,'#377a56')
   fill(.036,.56,.15,.107,'#367253')
   textFit('꿀꿀이',.348,.46,.282,.65,'#424f6d')
   textFit('음매',.584,.46,.178,.65,'#c04965')
   textFit('화로구이',.827,.49,.254,.41,'#3a3230')
  }
  return
 }
 if(p.siteText){g.clearRect(0,0,1,1);if(p.bg)fill(0,0,1,1,p.bg);textFit(p.siteText,.5,.5,.965,.84,p.ink);return}
 if(p.venue==='brand/martPoster'&&martPoster){paintMartArt(g,p);return}
 if(p.venue){venueArt(g,p.venue,fill,textFit);return}
 if(p.apt){
  // Clear the reused atlas tile so the bare wall shows through painted characters.
  g.clearRect(0,0,1,1)
  if(p.style.role){residenceArt(g,p,fill,textFit);return}
  if(p.style.part){endText(g,p,textFit);return}
  if(p.style.design){paintWord(g,p.style,fill,textFit);return}
  let {accent,title,num}=p.style
  if(p.style.word==='ss'){
   textFit('쌍용',.50,.255,.73,.21,'#3e514d')
   textFit(num,.5,.758,.65,.188,'#393a35');return
  }
  if(p.style.word==='eco'){
   textFit(num,.50,.49,.83,.356,'#34393e');return
  }
  if(p.style.word){
   let key=p.style.word
   if(key==='number'){textFit(num,.5,.5,.88,.59,accent);return}
   if(key==='Booyoung'){
    fill(.325,.082,.35,.198,'#c58a3e')
    for(let j of [1,-1]){
     g.save();g.translate(.5,.20);g.scale(j,1);g.fillStyle='white'
     g.beginPath();g.moveTo(.006,0);g.bezierCurveTo(.032,-.056,.04,.013,.075,-.056)
     g.lineTo(.147,-.056);g.bezierCurveTo(.10,-.005,.10,.088,.006,0);g.fill();g.restore()
    }
    textFit(key,.5,.445,.83,.166,accent);textFit(num,.5,.73,.73,.206,accent)
   }else if(key==='LH'){
    textFit('LH',.5,.356,.46,.238,accent);textFit(num,.5,.627,.57,.19,accent)
   }else{
    g.save();g.setTransform(1,0,0,1,0,0);g.textAlign='center';g.fillStyle=accent;g.font='italic '+round(R*.347)+'px Georgia, serif';g.fillText('Jeil',R*.5,R*.39,R*.80);g.restore()
    textFit(title,.5,.565,.73,.129,accent);textFit(num,.5,.814,.74,.205,accent)
   }
   return
  }
  let label=(title.includes('501,512-')?'제일':title).replace('익산 ','').replace('익산','').replace('부송 ','').replace('어양 ','').replace('어양동 ','')
  textFit(label,.5,.365,.94,.176,accent)
  textFit(num,.50,.698,.79,.245,accent)
  return
 }
 let {tone,head:t,fl,txt,category}=p
 const pale=['#fbf4de','#fef7e5','#efe8da','#e8a639'].includes(tone),ink=pale?'#222e38':'#fffaf0'
 fill(0,0,1,1,'#1d262f')
 const grad=g.createLinearGradient(0,t,0,1)
 grad.addColorStop(0,'#202731');grad.addColorStop(.11,'#3e525c');grad.addColorStop(.5,'#85a1ae');grad.addColorStop(.53,'#576c73');grad.addColorStop(1,'#26323a')
 let n=clamp(round(p.w/1.33),2,10),m=1/n
 fill(.01,t+.008,.98,1-t-.03,grad)
 for(let j=0;j<n;j++){
  let x=j*m
  fill(x+.012,t+.032,m-.024,.012,'#fef6d3')
  fill(x+.01,t+.078,m-.02,.012,'#bbc8c8')
  if(fl===1&&j!==floor(n/2)){
   fill(x+.01,.739,m-.02,.176,'#213139a8')
   for(let l=0;l<4;l++){
    let h=.022+.088*((j*31+l*13+p.idStore)%8)/8
    fill(x+m*(.10+l*.196),.79-h,m*.14,h,l===1?tone:'#d5ba8b')
   }
   fill(x+.007,.790,m-.014,.011,'#e7d6bf')
   fill(x+.014,.872,m-.028,.026,tone)
  }
  fill(x,t,.009,1-t,'#22272b');fill(x+.009,t,.003,1-t,'#9aa5a6')
 }
 g.beginPath();g.moveTo(.23,t);g.lineTo(.43,t);g.lineTo(.12,.91);g.lineTo(0,.91);g.closePath();g.fillStyle='#ffffff11';g.fill()
 if(fl===1){
  let x=floor(n/2)*m
  fill(x+.018,t+.154,m*.55,.047,'#faf4e0')
  fill(x+m*.77,.574,.008,.205,'#f6e8ce')
  fill(x+.005,.918,m-.005,.062,'#3f4a4b')
 }
 fill(0,0,1,t,tone);fill(.01,t-.017,.98,.006,ink);fill(0,t,1,.022,'#15242ccf')
 let health=category==='보건의료'
 if(health){fill(.058,t*.40,.077,t*.172,'#d84c50');fill(.084,t*.241,.024,t*.48,'#d84c50')}
 textFit(txt,health?.558:.5,t*.49,health?.767:.914,t*.52,health?'#154a7a':ink)
 if(p.brand)brandFace(g,p.brand,t,fill,textFit)
 if(fl>1){fill(.81,.788,.16,.145,tone);textFit(fl+'F',.89,.865,.128,.089,ink)}
}
let posterBounds=null,lastBoardsSig='',lastRankYaw=1e9,lastRankPitch=1e9,lastRankX=1e9,lastRankZ=1e9,lastRankScale=0,lastRankEye=-1,boardsDeferred=false,boardFrame=0
const boardSlotMap=new Map()
function addBoards(){
 if(!eye&&scale<.67){
  posterBounds=null
  if(gl&&lastBoardsSig==='')return false
  lastBoardsSig='';lastRankScale=0;return true
 }
 // [NG-06] + [NG-07c] Tight angle/position hysteresis skips micro-frame re-ranking while keeping new signs responsive during rotate/zoom
 const eyeFlag=eye?1:0
 if(gl&&!boardsDeferred&&lastBoardsSig!==''&&eyeFlag===lastRankEye){
  const moveLim=eye?5:24/max(.25,scale)
  const dYaw=abs(Math.atan2(sin(yaw-lastRankYaw),cos(yaw-lastRankYaw)))
  if(dYaw<.04&&abs(pitch-lastRankPitch)<.035&&abs(scale-lastRankScale)<lastRankScale*.04&&hypot(centerX-lastRankX,centerZ-lastRankZ)<moveLim){
   return false
  }
 }
 lastRankYaw=yaw;lastRankPitch=pitch;lastRankX=centerX;lastRankZ=centerZ;lastRankScale=scale;lastRankEye=eyeFlag
 boardFrame++
 posterBounds=null
 let candidates=[]
 for(let p of cameraRows(panels,80,540,175)){
  let u=p.x-centerX,v=p.z-centerZ
  let depth=eye?(u*si-v*co)*cp-(p.y-eye.y)*sp:1
  if(eye&&(depth<.1||depth>410))continue
  let dir=eye?(p.dx*v-p.dz*u)/(hypot(u,v)||1):-(p.dz*si+p.dx*co)
  if(dir<=.022)continue
  let [x,y]=project(p.x,p.y,p.z),k=eye?focal/depth:scale,w=k*p.w,h=k*p.h
  if(w<7||h<2||x< -w||x>width+w||y< -w-h||y>heightPx+w+h)continue
  // [NG-07c] 1.35x sticky-score hysteresis prevents boundary rank #4/#44 thrashing during zoom & rotate
  const cached=boardSlotMap.has(p.id)?1.35:1
  candidates.push({p,score:cached*(w*h*dir)*(p.venue?20:p.brand?4:p.apt?(p.style.role==="primary"?5:1.75):1)/(1+.65*abs(x-width/2)/width)})
 }
 candidates.sort((a,b)=>b.score-a.score)
 const topN=min(candidates.length,44)
 // [NG-02] + [NG-07c] O(1) persistent sign slot lookup + LRU eviction + live zoom/rotate painting (1 sign/frame)
 const keepAll=new Set(),keepBig=new Set(),keepSmall=new Set()
 for(let j=0;j<topN;j++){
  const id=candidates[j].p.id
  keepAll.add(id)
  if(j<4)keepBig.add(id);else keepSmall.add(id)
 }
 const interacting=typeof isInteracting==='function'&&isInteracting()
 const blockPaint=gl&&((typeof frameHeavyUsed!=='undefined'&&frameHeavyUsed)||patchMap.staging)
 const maxNewBytes=interacting?1024*1024:2*1024*1024 // Allow 1 sign/frame even while zooming/rotating (<=1ms CPU)!
 let newBytes=0,newCount=0,deferred=false
 const chosen=[]
 for(let j=0;j<topN;j++){
  const p=candidates[j].p,big=j<4,lo=big?0:4,hi=big?4:44
  const oldSlot=boardSlotMap.get(p.id)
  const hasValidOld=oldSlot!==undefined&&artSlots[oldSlot]?.id===p.id&&!artSlots[oldSlot].dirty
  let slot=oldSlot
  // [NG-07c] During zoom/rotate, keep an already-cached sign in its existing clean slot instead of thrashing big<->small!
  if(hasValidOld&&(interacting||(slot>=lo&&slot<hi))){
   slot=oldSlot
  }else if(slot===undefined||slot<lo||slot>=hi||artSlots[slot]?.id!==p.id){
   // LRU victim selection: always evict the least-recently-used unused slot so recently visible signs survive brief rotations!
   slot=-1
   const keepBand=big?keepBig:keepSmall
   let oldest=Infinity
   for(let s=lo;s<hi;s++){
    const cur=artSlots[s]
    if(!cur){slot=s;break}
    if(!keepBand.has(cur.id)&&!keepAll.has(cur.id)&&(cur.lastUsed||0)<oldest){oldest=cur.lastUsed||0;slot=s}
   }
   if(slot<0){
    oldest=Infinity
    for(let s=lo;s<hi;s++){
     const cur=artSlots[s]
     if(!keepBand.has(cur.id)&&(cur.lastUsed||0)<oldest){oldest=cur.lastUsed||0;slot=s}
    }
   }
  }
  if(slot<0){
   if(hasValidOld)slot=oldSlot
   else continue
  }
  let useBig=slot<4,R=useBig?1024:512,left=useBig?slot*1024:(slot-4)%8*512,top=useBig?0:1024+floor((slot-4)/8)*512
  if(artSlots[slot]?.id!==p.id){
   const szBytes=R*R*4
   const overBudget=gl&&(blockPaint||(interacting&&newCount>=1)||(newBytes>0&&newBytes+szBytes>maxNewBytes))
   if(overBudget){
    deferred=true
    if(hasValidOld){
     slot=oldSlot;useBig=slot<4;R=useBig?1024:512;left=useBig?slot*1024:(slot-4)%8*512;top=useBig?0:1024+floor((slot-4)/8)*512
    }else continue
   }else{
    const old=artSlots[slot]
    if(old&&boardSlotMap.get(old.id)===slot)boardSlotMap.delete(old.id)
    let c=old?.canvas||canvasOf(R)
    drawBoard(p,c)
    artSlots[slot]={canvas:c,id:p.id,left,top,dirty:true,R,justPainted:true,lastUsed:boardFrame}
    boardSlotMap.set(p.id,slot)
    newBytes+=szBytes;newCount++
   }
  }else if(gl&&artSlots[slot].dirty){
   deferred=true;continue
  }
  if(artSlots[slot])artSlots[slot].lastUsed=boardFrame
  chosen.push(p,slot,R,left,top)
  if(p.venue==='brand/martPoster'){
   let at=(r,t)=>[p.x+p.w*p.dx*(.5-r),p.y+p.h*(.5-t),p.z+p.w*p.dz*(.5-r)]
   const corners=[at(0,0),at(0,1),at(1,1),at(1,0)].map(q=>project(q[0],q[1],q[2]))
   const xs=corners.map(a=>a[0]),ys=corners.map(a=>a[1])
   if(min(...xs)>-1e6&&max(...xs)-min(...xs)>55)
    posterBounds={left:min(...xs),right:max(...xs),top:min(...ys),bottom:max(...ys)}
  }
 }
 boardsDeferred=deferred
 if(deferred)requestAnimationFrame(()=>{stillFrame='';dirty=true})
 if(gl){
  let sig=''
  for(let i=0;i<chosen.length;i+=5)sig+=chosen[i].id+':'+chosen[i+1]+','
  if(sig===lastBoardsSig&&newBytes===0)return false
  lastBoardsSig=sig
 }
 for(let i=0;i<chosen.length;i+=5){
  const p=chosen[i],slot=chosen[i+1],R=chosen[i+2],left=chosen[i+3],top=chosen[i+4]
  let at=(r,t)=>[p.x+p.w*p.dx*(.5-r),p.y+p.h*(.5-t),p.z+p.w*p.dz*(.5-r),(left+1+(R-2)*r)/4096,(top+1+(R-2)*t)/4096]
  glow=(p.apt?-3200:-3000)-slot;quad(at(0,0),at(0,1),at(1,1),at(1,0),white);glow=0
 }
 return true
}
// [OPT-01] 분리된 셰이더 프로그램(cutoutProg/groundProg)에 텍스처 유닛 바인딩(docs/ENGINE_OPTIMIZATION.md)
function bindArtwork(g,u,artProg,gndProg){
 const an=g.getExtension('EXT_texture_filter_anisotropic')
 const maxAniso=an?min(8,g.getParameter(an.MAX_TEXTURE_MAX_ANISOTROPY_EXT)):0
 function makeTex(n,aniso=false){
  const t=g.createTexture()
  g.bindTexture(g.TEXTURE_2D,t)
  g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,n,0,g.RGBA,g.UNSIGNED_BYTE,null)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR)
  g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,g.CLAMP_TO_EDGE);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,g.CLAMP_TO_EDGE)
  if(aniso&&an)g.texParameterf(g.TEXTURE_2D,an.TEXTURE_MAX_ANISOTROPY_EXT,maxAniso)
  return t
 }
 g.activeTexture(g.TEXTURE3);makeTex(4096,false)
 if(artProg)g.useProgram(artProg);g.uniform1i(u('artwork'),3)
 g.activeTexture(g.TEXTURE4)
 // [OPT-07] localMap 이중 버퍼 + 256/512px(4MB/프레임) 스트립 분할 업로드 및 지상 점진 스트리밍(docs/ENGINE_OPTIMIZATION.md)
 const localTex=[makeTex(1,true),makeTex(1,true)]
 const localSize=[[1,1],[1,1]]
 g.bindTexture(g.TEXTURE_2D,localTex[0])
 if(gndProg)g.useProgram(gndProg);g.uniform1i(u('localMap'),4)
 let activeSlot=0,activeLevels=0,revision=-1
 let stageSlot=-1,stageY=0,stageW=0,stageH=0,stageCanvas=null,stageRanges=new Float32Array(16),stageCo=1,stageSi=0,stageNeedMip=false
 let eyeStripLayer=-1,eyeStripY=0,eyeStripKey
 const sheetKey=q=>[q.x,q.z,q.w,q.h,q.W,q.H].join()
 const ranges=new Float32Array(16)
 let stripCvs=null,stripCtx=null
 const STRIP_H=256,EYE_STRIP_H=512 // <= 4 MB/frame keeps Chromium GPU IPC ring buffer unsaturated
 function ensureStrip(w,h){
  if(!stripCvs){stripCvs=canvasOf(max(w,1024),max(h,EYE_STRIP_H));stripCtx=stripCvs.getContext('2d',{alpha:false})}
  else if(stripCvs.width<w||stripCvs.height<h){stripCvs.width=max(stripCvs.width,w);stripCvs.height=max(stripCvs.height,h)}
 }
 g.activeTexture(g.TEXTURE1)
 return (deferMap=false)=>{
  let uploadedBytes=0,artUploaded=false
  g.activeTexture(g.TEXTURE3)
  // [OPT-08] 잎 아틀라스(id<0) 첫 프레임 즉시 업로드·지면 스트립 우선·간판 4MB 통합 예산·stillRevision 무효화(docs/ENGINE_OPTIMIZATION.md)
  for(let s of artSlots)if(s?.dirty&&s.id<0){
   g.texSubImage2D(g.TEXTURE_2D,0,s.left,s.top,g.RGBA,g.UNSIGNED_BYTE,s.canvas);s.dirty=false;artUploaded=true
  }
  const layers=patchMap.layers,n=patchMap.count,p=layers[0]
  if(revision!==patchMap.revision){
   revision=patchMap.revision
   if(!n||!p){
    stageSlot=-1;stageNeedMip=false;eyeStripLayer=-1;activeLevels=0
    if(gndProg)g.useProgram(gndProg);g.uniform1i(u('mapLevels'),0)
   }else if(n===1&&activeLevels===1&&p.canvas){
    // Start chunked double-buffered 256px strip upload (4 MB/frame) into the inactive texture slot.
    stageSlot=1-activeSlot;stageY=0;stageW=p.W;stageH=p.H;stageCanvas=p.canvas;stageNeedMip=false
    stageCo=p.co;stageSi=p.si;stageRanges.set([p.x,p.z,1/p.w,p.h?1/p.h:1],0)
    p.dirty=false
   }else if(n===4&&activeLevels===4){
    // Eye mode: queue all dirty 2048^2 quadrants; each uploads in 512px strips (4 MB/frame).
    // Painting a different quadrant must not restart a partly transferred layer.
    if(eyeStripLayer>=0&&layers[eyeStripLayer]?.dirty){
     const next=sheetKey(layers[eyeStripLayer])
     if(next!==eyeStripKey){eyeStripKey=next;eyeStripY=0}
    }
   }else if(n===4){
    // First entry into eye/ground mode: allocate 4096^2 texture (null, 0ms) and stream painted quadrants via 512px strips!
    stageSlot=-1;eyeStripLayer=-1;eyeStripY=0;activeLevels=4
    if(gndProg)g.useProgram(gndProg);g.uniform1i(u('mapLevels'),4)
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,localTex[activeSlot])
    const side=p.W||2048,X=side*2,Y=(p.H||2048)*2
    const sz=localSize[activeSlot]
    if(X!==sz[0]||Y!==sz[1]){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,X,Y,0,g.RGBA,g.UNSIGNED_BYTE,null);sz[0]=X;sz[1]=Y}
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
    for(let i=0;i<4;i++)ranges.set([1e9,1e9,1,1],i*4)
    g.uniform2f(u('roadAxis'),1,0);g.uniform4fv(u('roadArea[0]'),ranges)
   }else{
    // First activation of ortho mode (0/4 -> 1): upload synchronously so active slot is immediately valid.
    stageSlot=-1;eyeStripLayer=-1;activeLevels=n
    if(gndProg)g.useProgram(gndProg);g.uniform1i(u('mapLevels'),n)
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,localTex[activeSlot])
    const X=p.W,Y=p.H,sz=localSize[activeSlot],resize=X!==sz[0]||Y!==sz[1]
    if(resize){g.texImage2D(g.TEXTURE_2D,0,g.RGBA,X,Y,0,g.RGBA,g.UNSIGNED_BYTE,null);sz[0]=X;sz[1]=Y}
    ranges.set([p.x,p.z,1/p.w,p.h?1/p.h:1],0)
    if(p.dirty||resize){g.texSubImage2D(g.TEXTURE_2D,0,0,0,g.RGBA,g.UNSIGNED_BYTE,p.canvas);p.dirty=false;uploadedBytes+=X*Y*4}
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
    g.generateMipmap(g.TEXTURE_2D)
    g.uniform2f(u('roadAxis'),p.co,p.si);g.uniform4fv(u('roadArea[0]'),ranges)
   }
  }
  // Check if ground eye-mode strip needs to upload this frame (prioritize ground over background shop signs).
  if(activeLevels===4&&eyeStripLayer<0){
   for(let i=0;i<4;i++)if(layers[i]?.dirty&&layers[i]?.canvas){eyeStripLayer=i;eyeStripY=0;eyeStripKey=sheetKey(layers[i]);break}
  }
  const mapDeferred=deferMap||uploadedBytes>1024*1024||(typeof isInteracting==='function'&&isInteracting())
  // Advance staged ortho strip upload (skip on shadow or heavy art-upload frames).
  if(stageSlot>=0){
   if(mapDeferred){
    patchMap.staging=true;requestAnimationFrame(()=>{dirty=true})
   }else if(stageNeedMip){
    // [NG-03] Separate 4096^2 generateMipmap onto its own frame so strip upload + mipmap never spike together
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,localTex[stageSlot])
    g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
    g.generateMipmap(g.TEXTURE_2D)
    activeSlot=stageSlot;stageSlot=-1;stageNeedMip=false;stageCanvas=null
    if(gndProg)g.useProgram(gndProg)
    g.uniform1i(u('mapLevels'),1)
    g.uniform2f(u('roadAxis'),stageCo,stageSi)
    g.uniform4fv(u('roadArea[0]'),stageRanges)
    stillRevision++
   }else{
    g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,localTex[stageSlot])
    const sz=localSize[stageSlot]
    if(stageY===0&&(sz[0]!==stageW||sz[1]!==stageH)){
     g.texImage2D(g.TEXTURE_2D,0,g.RGBA,stageW,stageH,0,g.RGBA,g.UNSIGNED_BYTE,null);sz[0]=stageW;sz[1]=stageH
    }
    const h=min(STRIP_H,stageH-stageY)
    ensureStrip(stageW,h)
    stripCtx.drawImage(stageCanvas,0,stageY,stageW,h,0,0,stageW,h)
    g.texSubImage2D(g.TEXTURE_2D,0,0,stageY,stageW,h,g.RGBA,g.UNSIGNED_BYTE,stripCvs)
    uploadedBytes+=stageW*h*4
    stageY+=h
    if(stageY>=stageH)stageNeedMip=true
    g.bindTexture(g.TEXTURE_2D,localTex[activeSlot])
    requestAnimationFrame(()=>{dirty=true})
   }
  }
  // Advance staged eye-mode quadrant strip upload (4 strips of 2048x512 = 4 MB/frame; 1 single mipmap once all 4 finish!).
  if(activeLevels===4&&eyeStripLayer>=0){
   if(mapDeferred){
    requestAnimationFrame(()=>{dirty=true})
   }else{
    const q=layers[eyeStripLayer]
    if(q?.canvas){
     g.activeTexture(g.TEXTURE4);g.bindTexture(g.TEXTURE_2D,localTex[activeSlot])
     // Do not project a partially replaced quadrant at its old coordinates.
     // Fall through to the coarser road map until all of its strips are ready.
     if(!eyeStripY&&ranges[eyeStripLayer*4]!==1e9){
      ranges.set([1e9,1e9,1,1],eyeStripLayer*4)
      g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR)
      if(gndProg)g.useProgram(gndProg)
      g.uniform4fv(u('roadArea[0]'),ranges)
      stillRevision++
     }
     const h=min(EYE_STRIP_H,q.H-eyeStripY)
     ensureStrip(q.W,h)
     stripCtx.drawImage(q.canvas,0,eyeStripY,q.W,h,0,0,q.W,h)
     g.texSubImage2D(g.TEXTURE_2D,0,(eyeStripLayer%2)*q.W,(eyeStripLayer>>1)*q.H+eyeStripY,q.W,h,g.RGBA,g.UNSIGNED_BYTE,stripCvs)
     uploadedBytes+=q.W*h*4
     eyeStripY+=h
     if(eyeStripY>=q.H){
      q.dirty=false
      ranges.set([q.x,q.z,1/q.w,q.h?1/q.h:1],eyeStripLayer*4)
      eyeStripLayer=-1;eyeStripY=0
      let remaining=false
      for(let i=0;i<4;i++)if(!layers[i]?.canvas||layers[i]?.dirty){remaining=true;break}
      // [OPT-08] 지상 4개 레이어 완료 시 1회성 밉맵 생성(레이어별 반복 generateMipmap 제거, docs/ENGINE_OPTIMIZATION.md)
      if(!remaining){
       g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,g.LINEAR_MIPMAP_LINEAR)
       g.generateMipmap(g.TEXTURE_2D)
      }
      if(gndProg)g.useProgram(gndProg);g.uniform4fv(u('roadArea[0]'),ranges)
      stillRevision++
      if(remaining)requestAnimationFrame(()=>{dirty=true})
     }else requestAnimationFrame(()=>{dirty=true})
    }else{eyeStripLayer=-1;eyeStripY=0}
   }
  }
  // [NG-07b] Always upload any sign just painted this frame BEFORE drawCity() draws stillMesh (zero stale-slot flicker!)
  let moreArt=false
  const activeGest=typeof isInteracting==='function'&&isInteracting()
  g.activeTexture(g.TEXTURE3)
  for(let s of artSlots)if(s?.dirty&&s.id>=0){
   const szBytes=s.R*s.R*4
   if(!s.justPainted&&(activeGest||(uploadedBytes>0&&uploadedBytes+szBytes>4*1024*1024))){moreArt=true;continue}
   g.texSubImage2D(g.TEXTURE_2D,0,s.left,s.top,g.RGBA,g.UNSIGNED_BYTE,s.canvas)
   s.dirty=false;s.justPainted=false;artUploaded=true
   uploadedBytes+=szBytes
  }
  if(artUploaded){stillRevision++;if(boardsDeferred)stillFrame=''}
  if(moreArt&&!activeGest)requestAnimationFrame(()=>{stillFrame='';dirty=true})
  let moreEye=false
  if(activeLevels===4)for(let i=0;i<4;i++)if(!layers[i]?.canvas||layers[i]?.dirty){moreEye=true;break}
  patchMap.staging=stageSlot>=0||eyeStripLayer>=0||moreEye||moreArt
  g.activeTexture(g.TEXTURE1)
  return uploadedBytes
 }
}
