(()=>{
 const el=id=>document.getElementById(id)
 // These are the available map builds, grouped under their parent municipalities.
 const places=[
   ['iksan','익산',[['iksan','익산']]],
   ['sokcho','속초',[['sokcho','속초']]],
   ['yangyang','양양',[['yangyang','양양'],['hajodae','하조대']]],
   ['goseong','고성',[['ganseong','간성'],['geojin','거진']]],
   ['inje','인제',[['inje','인제'],['yongdae','용대']]]
 ]
 const here=document.body.dataset.place
 const base=here?'../':''
 const dir=here?'':'maps/'
 const reduced=matchMedia('(prefers-reduced-motion: reduce)')
 const modal=document.createElement('dialog')
 modal.className='mk-panel'
 modal.setAttribute('aria-labelledby','mk-title')
 modal.innerHTML='<div class="mk-top"><h2 id="mk-title">도시 선택</h2><button class="mk-close" aria-label="닫기"></button></div>'+
   places.map(([slug,name,area])=>'<div class="mk-group"><img alt="" src="'+base+'assets/'+slug+'-sm.webp" loading="lazy"><b>'+name+'</b>'+
   area.map(([id,label])=>'<a '+(id===here?'aria-current="page"':'data-map="'+id+'" href="'+dir+id+'.html"')+'>'+label+'</a>').join('')+'</div>').join('')+
   (here?'<a class="mk-home" href="../">첫 화면</a>':'')
 document.body.append(modal)
 for (const panel of document.querySelectorAll('dialog.mk-panel')){
  panel.querySelector('.mk-close').onclick=()=>panel.close()
  panel.addEventListener('click',e=>{
   if(e.target!==panel)return
   const r=panel.getBoundingClientRect()
   if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom) panel.close()
  })
 }
 el('mk-switch').onclick=()=>modal.showModal()
 if(!here)el('tips').onclick=()=>el('mk-guide').showModal()
 const expand=!here&&el('expand')
 if(expand&&document.fullscreenEnabled){
  expand.hidden=false
  expand.onclick=async()=>{
   try {
    if(document.fullscreenElement) await document.exitFullscreen()
    else await document.documentElement.requestFullscreen()
   }catch{expand.hidden=true}
  }
  document.addEventListener('fullscreenchange',()=>{
   const on=!!document.fullscreenElement
   expand.title=on?'전체 화면 종료':'전체 화면'
   expand.setAttribute('aria-label',expand.title)
   expand.querySelector('path').setAttribute('d',on?'M4 9h5V4m6 0v5h5M9 20v-5H4m16 0h-5v5':'M9 4H4v5m11-5h5v5M4 15v5h5m6 0h5v-5')
  })
 }
 const home=new URL(base||'./',document.baseURI)
 const homeTitle=document.title
 const maps=new Map(places.flatMap(([slug,name,area])=>
   area.map(([id,sub])=>[id,{slug,name,sub,url:new URL('maps/'+id+'.html',home)}])))
 const host=window.frameElement?.hasAttribute('data-mini-map')?window.frameElement:null
 const afterPaint=fn=>requestAnimationFrame(()=>requestAnimationFrame(fn))
 function cover(id){
  const {slug,name,sub,url}=maps.get(id)
  const photo=new URL('assets/'+slug,home)
  const card=document.createElement('div')
  card.className='mk-wait'
  card.dataset.city=slug
  card.setAttribute('role','status')
  card.setAttribute('aria-live','polite')
  card.innerHTML='<div class="mk-photo"><img class="mk-shot" width="540" height="810" alt="" fetchpriority="high" decoding="sync"></div>'+
   '<div class="mk-caption"><strong>'+name+'</strong><em lang="en">'+slug+'</em>'+
   '<i class="mk-progress" aria-hidden="true"></i><span>'+(sub===name?'':sub+' · ')+'지도 로딩 중</span>'+
   '<div class="mk-actions" hidden><a href="'+url.href+'">다시 시도</a><a href="'+home.href+'">도시 선택</a></div></div>'
  const shot=card.querySelector('img'),actions=card.querySelector('.mk-actions')
  // Use the already decoded gallery art first. Keep it until the large image is ready.
  shot.src=photo.href+'-sm.webp'
  document.body.append(card)
  const full=new Image()
  full.onload=()=>{if(card.isConnected)shot.src=full.src}
  full.src=photo.href+'.webp'
  const began=performance.now()
  const slow=setTimeout(()=>{actions.hidden=false},14000)
  let timer
  const remove=()=>{clearTimeout(slow);clearTimeout(timer);card.remove()}
  function finish(message){
   clearTimeout(slow)
   if(message){
    card.classList.add('mk-failed')
    card.querySelector('span').textContent=message
    actions.hidden=false
    return
   }
   actions.hidden=true
   afterPaint(()=>{
    if(!card.isConnected)return
    timer=setTimeout(()=>{
     card.classList.add('mk-done')
     timer=setTimeout(remove,reduced.matches?0:340)
    },reduced.matches?0:Math.max(0,1250-performance.now()+began))
   })
  }
  function painted(fn){
   if(!shot.decode)return afterPaint(fn)
   // Don't start expensive scene work before the chosen cover can paint.
   // A missing image must never trap visitors on the loading screen.
   const deadline=new Promise(resolve=>setTimeout(resolve,900))
   Promise.race([shot.decode(),deadline]).catch(()=>{}).then(()=>afterPaint(fn))
  }
  return {finish,remove,painted}
 }

 // Keep the gallery document and its selected photo on screen during the
 // map request, JS compilation, terrain upload and first rendered frame.
 let active=null,outgoing=null
 function clear(){
  if(!active)return
  active.loader.remove()
  active.frame.remove()
  active=null
  document.documentElement.classList.remove('mk-in-map')
  for(const node of document.querySelectorAll('.bar,.gallery'))node.inert=false
  document.title=homeTitle
 }
 function show(id,push){
  const place=maps.get(id)
  if(!place){clear();return}
  clear()
  const {name,sub,url}=place
  const loader=cover(id)
  document.documentElement.classList.add('mk-in-map')
  for(const node of document.querySelectorAll('.bar,.gallery'))node.inert=true
  document.title=name+' · 미니 코리아'
  const frame=document.createElement('iframe')
  frame.setAttribute('data-mini-map',id)
  frame.title=(sub===name?name:name+' '+sub)+' 3D 지도'
  frame.className='mk-map-frame'
  frame.inert=true
  active={frame,loader,id}
  if(push){
   try{history.pushState({miniMap:id},'',url)}catch{location.assign(url);return}
  }
  frame.addEventListener('mini-switch',e=>{
   if(frame!==active?.frame)return
   if(maps.has(e.detail))show(e.detail,true)
   else if(e.detail==='home'){
    history.pushState(null,'',home)
    clear()
   }
  })
  let settled=false
  function display(message){
   if(settled||frame!==active?.frame)return
   settled=true
   if(!message)frame.inert=false
   loader.finish(message)
  }
  frame.addEventListener('mini-ready',e=>display(e.detail))
  // Direct pages remain usable if embedding is unavailable or a cached
  // map build predates the hand-off event.
  frame.onload=()=>{
   if(frame!==active?.frame)return
   const doc=frame.contentDocument
   if(doc?.URL==='about:blank')return
   if(!doc||doc.body?.dataset.place!==id){
    const target=doc&&new URL(doc.URL)
    location.replace(target?.origin===home.origin?target:url)
    return
   }
   if(settled||doc.body.hasAttribute('data-mini-hosted'))return
   const legacy=doc.getElementById('status')
   if(!legacy||legacy.hidden)display()
   else{
    const observer=new MutationObserver(()=>{if(legacy.hidden){observer.disconnect();display()}})
    observer.observe(legacy,{attributes:true,attributeFilter:['hidden']})
   }
  }
  loader.painted(()=>{
   if(active?.frame!==frame)return
   frame.src=url.href
   document.body.append(frame)
  })
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-map],a.mk-home')
  if(!link||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  const id=link.dataset.map||'home'
  if(!maps.has(id)&&!(host&&id==='home'))return
  e.preventDefault()
  if(modal.open)modal.close()
  if(host){
   host.dispatchEvent(new CustomEvent('mini-switch',{detail:id}))
  }else if(!here&&location.protocol!=='file:'){
   show(id,true)
  }else{
   // Direct map bookmarks and local-file previews retain native navigation.
   if(outgoing)return
   outgoing=cover(id)
   outgoing.painted(()=>{if(outgoing)location.assign(maps.get(id).url)})
  }
 })
 addEventListener('pageshow',()=>{outgoing?.remove();outgoing=null})
 if(!here){
  // Keep gallery links and images relative to the entry page after pushState.
  const baseTag=document.createElement('base')
  baseTag.href=home.href
  document.head.prepend(baseTag)
  addEventListener('popstate',e=>{
   if(active&&e.state?.miniMap===active.id)return
   show(e.state?.miniMap,false)
  })
  return
 }
 if(host)document.body.dataset.miniHosted=''
 // A visible Iksan frame can reload its own geometry on a relief change.
 // Its parent cover has already been removed by then.
 const curtain=host&&(here!=='iksan'||host.inert)?null:cover(here)
 const status=el('status'),label=el('loading')
 const observer=new MutationObserver(check)
 function check(){
  const message=label.textContent
  if(!status.hidden&&!/없습니다|다시|실패/.test(message))return
  observer.disconnect()
  const failure=status.hidden?'':/webgl|그래픽/i.test(message)?
   '이 브라우저에서 3D 그래픽을 시작할 수 없어요.':'지도를 불러오지 못했어요. 다시 시도해 주세요.'
  if(host)host.dispatchEvent(new CustomEvent('mini-ready',{detail:failure}))
  if(curtain)curtain.finish(failure)
 }
 observer.observe(status,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true,characterData:true})
 window.addEventListener('error',e=>{
   if(!status.hidden&&(e.target===el('mk-engine')||e.target===el('texture')||e.filename?.includes(here+'.js')))label.textContent='지도 로드 실패'
 },true)
 check()
})()
