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
 let outgoing
 function waitFor(id,enter){
  const [slug,name,area]=places.find(p=>p[2].some(a=>a[0]===id))
  const sub=area.find(a=>a[0]===id)[1]
  const url=base+'assets/'+slug
  const card=document.createElement('div')
  card.className='mk-wait'
  card.setAttribute('role','status')
  card.setAttribute('aria-live','polite')
  card.style.setProperty('--scene','url("'+url+'-sm.webp")')
  card.innerHTML='<img class="mk-shot" src="'+url+'-sm.webp" fetchpriority="high" alt=""><div class="mk-caption"><strong>'+name+'</strong><em lang="en">'+slug+'</em><i class="mk-progress" aria-hidden="true"></i><span>'+(sub===name?'':sub+' · ')+(enter?'지도 로딩 중':'연결 중')+'</span><div class="mk-actions" hidden><a href="'+dir+id+'.html">다시 시도</a><a href="'+(base||'./')+'">도시 선택</a></div></div>'
  document.body.append(card)
  if(enter){
   const full=new Image()
   full.onload=()=>{card.querySelector('img').src=full.src}
   full.src=url+'.webp'
  }
  return card
 }
 document.addEventListener('click',e=>{
  const link=e.target.closest('a[data-map]')
  if(!link||e.defaultPrevented||e.button||e.ctrlKey||e.metaKey||e.altKey||e.shiftKey)return
  if(modal.open)modal.close()
  if(outgoing)outgoing.remove()
  outgoing=waitFor(link.dataset.map,false)
 })
 addEventListener('pageshow',()=>{outgoing?.remove();outgoing=null})
 if(!here)return
 const start=performance.now()
 const curtain=waitFor(here,true)
 const status=el('status'), label=el('loading')
 const actions=curtain.querySelector('.mk-actions')
 const slow=setTimeout(()=>{actions.hidden=false},14000)
 const observer=new MutationObserver(check)
 function check(){
  const ready=status.hidden
  if(!ready&&!label.textContent.includes('없습니다')&&!label.textContent.includes('다시')&&!label.textContent.includes('실패'))return
  clearTimeout(slow)
  observer.disconnect()
  if(!ready){
   curtain.classList.add('mk-failed')
   const graphics=/webgl|그래픽/i.test(label.textContent)
   curtain.querySelector('span').textContent=graphics?'이 브라우저에서 3D 그래픽을 시작할 수 없어요.':'지도를 불러오지 못했어요. 다시 시도해 주세요.'
   actions.hidden=false
   return
  }
  const delay=reduced.matches?0:Math.max(0,1250-performance.now()+start)
  requestAnimationFrame(()=>requestAnimationFrame(()=>setTimeout(()=>{
   curtain.classList.add('mk-done')
   setTimeout(()=>curtain.remove(),reduced.matches?0:340)
  },delay)))
 }
 observer.observe(status,{attributes:true,attributeFilter:['hidden'],subtree:true,childList:true,characterData:true})
 window.addEventListener('error',e=>{
   if(!status.hidden&&(e.target===el('mk-engine')||e.target===el('texture')||e.filename?.includes(here+'.js')))label.textContent='지도 로드 실패'
 },true)
 check()
})()
