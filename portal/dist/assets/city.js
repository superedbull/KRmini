// Shared map interface. Reuse each engine's native controls and its event bindings.
(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const node=(tag,id,content='')=>{
  const item=document.createElement(tag)
  item.id=id;item.innerHTML=content
  return item
 }
 const add=(id,...children)=>$(id).append(...children.map(x=>typeof x==='string'?$(x):x))
 const svg=path=>'<svg aria-hidden="true" viewBox="0 0 24 24">'+path+'</svg>'
 const play=svg('<path d="M7 4.5v15l12-7.5z" fill="currentColor" stroke-linejoin="round"/>')
 const pause=svg('<path d="M8.5 5v14m7-14v14" stroke-width="4" stroke-linecap="butt"/>')
 const building=svg('<path d="M2 21h20M4 21V6l10-4v19M14 8h6v13M8 9v1m3-2v1m-3 5v1m3-2v1m6-2v1m0 3v1"/>')
 const road=svg('<path d="m2 5 6-2.5 8 3 6-2.5v16l-6 2.5-8-3L2 21zM8 2.5v16m8-13v16"/>')
 const chevron=svg('<path d="m9 5 7 7-7 7"/>')
 const close=svg('<path d="M6 6l12 12M18 6 6 18"/>')
 const place=document.body.dataset.place
 const city={iksan:'익산',sokcho:'속초',yangyang:'양양',ganseong:'고성',geojin:'거진',inje:'인제',yongdae:'용대',hajodae:'하조대'}[place]
 const body=document.body
 const region=$('mk-switch')
 region.textContent=city
 region.title='도시 선택'
 region.setAttribute('aria-label',city+' · 도시 선택')
 const top=node('div','city-top','<div id="line-clock"></div><div id="line-season"></div>')
 body.append(top)
 $('help').innerHTML=svg('<circle cx="12" cy="12" r="9"/><path d="M11 11h1v5m-1.5 0h3M12 7.5v.2"/>')
 $('help').setAttribute('aria-label','지도 안내 및 설정')
 $('help').title='지도 안내 및 설정'
 $('sweep').innerHTML=play+pause
 $('sweep').setAttribute('aria-label','하루 재생')
 $('sweep').setAttribute('aria-pressed','false')
 $('motion').innerHTML=play+pause
 $('speed').setAttribute('aria-label','교통 재생 속도')
 $('time').setAttribute('aria-valuetext',$('clock').textContent)
 const slider=node('div','day-track','<div aria-hidden="true"><span>00</span><span>06</span><span>12</span><span>18</span><span>24</span></div>')
 slider.prepend($('time'))
 const len=node('button','duration','2분')
 len.setAttribute('aria-label','하루 재생 길이 2분')
 len.title='하루 재생 길이'
 const period=node('input','day-length')
 period.type='hidden';period.value=2
 len.onclick=()=>{
  period.value=({1:2,2:5,5:10,10:1})[period.value]
  len.textContent=period.value+'분'
  len.setAttribute('aria-label','하루 재생 길이 '+len.textContent)
 }
 const controls=['sweep','clock'].map($).concat(slider,len,period)
 const season=$('seasons')
 season.hidden=true;season.setAttribute('aria-hidden','true')
 const seasons=node('div','season-strip')
 seasons.setAttribute('role','group');seasons.setAttribute('aria-label','계절')
 const drawSeasons=()=>[...seasons.children].forEach((btn,i)=>btn.setAttribute('aria-pressed',String(i===+season.value)))
 for(const [i,k] of ['봄','여름','가을','겨울'].entries()){
  const btn=node('button','season-'+i,'<i aria-hidden="true"></i>'+k)
  btn.onclick=()=>{season.value=i;season.dispatchEvent(new Event('change',{bubbles:true}));drawSeasons()}
  seasons.append(btn)
 }
 drawSeasons()
 const options=node('div','city-options')
 $('directions').prepend(options)
 $('landToggle').textContent='지명'
 $('landToggle').hidden=false
 $('home').textContent='중심 보기'
 $('home').setAttribute('aria-label','도심으로 이동')
 $('home').title='도심으로 이동'
 options.append(...['landToggle','flat','cycle','night','home'].map($))
 options.append($('shopToggle'))
 const switcher=node('button','city-other','도시 선택')
 switcher.onclick=()=>{$('guide').close();region.click()}
 options.append(switcher)
 options.addEventListener('click',e=>{
  if(e.target.closest('button')&&$('guide').open)$('guide').close()
 })
 const instructions=$('directions').querySelectorAll('p')
 if(instructions.length>1)instructions[1].textContent='왼쪽 위의 지역명을 누르면 도시를 바꿀 수 있습니다. 아래에서 동네를 선택하거나 전경으로 돌아가세요. 도로에서는 길을 따라 건물과 단지, 학교를 살펴볼 수 있습니다.'
 for(const p of instructions)p.textContent=p.textContent.replace(/현장 탐색/g,'건축 산책').replace(/둘러보기에서/g,'도로에서')
 $('light').replaceChildren(...controls,season)
 add('line-clock','mk-switch','light','help')
 $('explore').innerHTML=building+'건축 산책'+chevron
 $('explore').setAttribute('aria-controls','menu')
 $('menu').querySelector('h2').textContent='건축 산책'
 add('line-season','explore',seasons)
 $('neighbour').innerHTML=road+'도로'
 $('neighbour').title='도로와 건물 둘러보기'
 $('neighbour').setAttribute('aria-expanded','false')
 $('neighbour').setAttribute('aria-controls','hops')
 const tools=node('div','city-tools')
 body.append(tools)
 add('city-tools','neighbour','snap')
 $('transport').querySelector('.sep')?.remove()
 $('return').textContent='지도 복귀'
 $('needle').innerHTML='<span>N</span>'+svg('<path d="M12 0 20 12H4Z" fill="#da6645"/><path d="M12 24 4 12h16Z" fill="#1e3434"/>')
 if($('find61'))body.append($('find61'))
 const lens=node('div','zoom-group')
 lens.append($('plusBtn'),$('minusBtn'))
 $('side').replaceChildren($('north'),lens)
 const measure=node('div','map-measure')
 measure.append($('meters'),$('scale'))
 body.append(measure)
 // Keep attribution visible and preserve the detailed, per-city source dialog.
 $('credit').querySelectorAll('.desktop').forEach(x=>x.hidden=true)
 const search=document.querySelector('.search')
 const menu=$('menu')
 const finder=$('find61')||node('button','open-finder')
 if(!finder.parentElement)finder.onclick=()=>{
  search.hidden=!search.hidden
  if(search.hidden){$('panelClose').click();$('query').value='';$('category').value=''}
  else $('query').focus()
 }
 finder.innerHTML=svg('<use href="#find"/>')+'장소 검색'
 finder.setAttribute('aria-label','장소 및 상호 검색')
 const openHops=node('button','open-hops',building+'건물 둘러보기')
 openHops.onclick=()=>$('neighbour').click()
 const more=node('div','visit-options')
 more.append(finder,openHops)
 menu.querySelector('.row').after(more)
 // Search stays usable while the results panel is visible.
 const exitSearch=node('button','exit-search',close)
 exitSearch.setAttribute('aria-label','검색 닫기')
 exitSearch.onclick=()=>finder.click()
 search.append(exitSearch)
 body.append(search)
 finder.addEventListener('click',()=>$('closeNav').click())
 function changed(){
  body.classList.toggle('is-searching',!search.hidden)
  body.classList.toggle('is-visiting',!menu.hidden)
  body.classList.toggle('is-roads',!$('hops').hidden)
  $('neighbour').setAttribute('aria-expanded',String(!$('hops').hidden))
 }
 const changes=new MutationObserver(changed)
 for(const ref of [search,menu,$('hops')])changes.observe(ref,{attributes:true,attributeFilter:['hidden']})
 changed()
 for(const ctl of [$('neighbour'),$('explore'),region]){
  ctl.addEventListener('click',()=>{if(!search.hidden)exitSearch.click()},true)
 }
 $('pins').addEventListener('pointerdown',()=>{if(!menu.hidden)$('closeNav').click()})
 const towns=document.querySelector('.towns')
 towns.id='town-strip'
 towns.setAttribute('aria-label','지역 바로가기')
 towns.setAttribute('role','group')
 body.append(towns)
 towns.addEventListener('click',()=>{if(!search.hidden)exitSearch.click()},true)
 const original=[...towns.querySelectorAll('[data-town]')]
 const areaPanel=node('dialog','area-panel','<div class="row"><h2>전체 동</h2><div class="grow"></div><button class="icon" aria-label="닫기">'+close+'</button></div><div id="areas"></div>')
 areaPanel.setAttribute('aria-label','전체 동')
 areaPanel.querySelector('button').onclick=()=>areaPanel.close()
 areaPanel.addEventListener('click',e=>{
  if(e.target!==areaPanel)return
  const r=areaPanel.getBoundingClientRect()
  if(e.clientX<r.left||e.clientX>r.right||e.clientY<r.top||e.clientY>r.bottom)areaPanel.close()
 })
 body.append(areaPanel)
 const allBtn=node('button','all-areas','전체 동')
 allBtn.setAttribute('aria-haspopup','dialog')
 allBtn.onclick=()=>areaPanel.showModal()
 let names=[],active=''
 const title=key=>key==='전체'?'전경':key
 function highlight(key){
  active=key
  let match=false
  for(const b of original){
   const pick=b.dataset.town===key
   b.setAttribute('aria-pressed',String(pick));b.classList.toggle('active',pick)
   if(pick&&!b.hidden)match=true
  }
  for(const b of $('areas').children)b.setAttribute('aria-pressed',String(b.textContent===key))
  const other=!match&&names.includes(key)
  allBtn.classList.toggle('active',other)
  allBtn.textContent=other?key:'전체 동'
  allBtn.title='전체 동'
 }
 function setup(extra,go){
  const current=original.filter(b=>b.isConnected&&!b.hidden)
  const available=current.map(b=>b.dataset.town)
  names=Array.from(new Set([...available,...extra])).filter(n=>n!=='전체').sort((a,b)=>a.localeCompare(b,'ko'))
  const more=names.length+1>8
  if(more){
   if(place==='sokcho'&&!available.includes('청호동')&&names.includes('청호동')){
    const b=document.createElement('button')
    b.dataset.town=b.textContent='청호동';b.onclick=()=>go('청호동')
    original.push(b);current.push(b);towns.append(b)
   }
   current.slice(7).forEach(b=>b.hidden=true)
   for(const key of names){
    const b=document.createElement('button')
    b.textContent=key
    b.onclick=()=>{areaPanel.close();go(key)}
    $('areas').append(b)
   }
   towns.append(allBtn)
  }
  for(const b of current)b.textContent=title(b.dataset.town)
  const n=current.filter(b=>!b.hidden).length+(more?1:0)
  towns.style.setProperty('--cols',n<=4?n:Math.ceil(n/2))
  body.classList.toggle('one-row',n<=4)
  if(n===5)towns.classList.add('five')
  highlight(active)
  $('hops').querySelector('h2').textContent='도로와 건물'
  $('hopClose')?.setAttribute('aria-label','도로와 건물 닫기')
 }
 window.cityUI={bind:setup,select:highlight}
})()
