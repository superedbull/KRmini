(()=>{
 'use strict'
 const $=id=>document.getElementById(id)
 const put=(id,value)=>{$(id).textContent=value}
 const number=n=>n.toLocaleString('ko-KR',{maximumFractionDigits:2})
 const measure=(n,unit,positive=false)=>(n<.01&&(positive||n>0)?'<0.01':number(n))+' '+unit
 const labels={apartments:'아파트',house:'주택',retail:'상가',commercial:'상업시설',industrial:'산업시설',school:'학교',greenhouse:'온실',warehouse:'창고',hotel:'숙박시설',place_of_worship:'종교시설',hospital:'의료시설',residential:'주거시설'}
 const title=r=>r[2]||r[3]||r[0]||'건물 '+r[1]
 const road=r=>r[6]||r[7]
 const held=r=>r[15]==='표시 보류'
 const through=r=>r[7]==='차도'&&r[12]>0
 const summary=r=>held(r)?'표시 보류':through(r)?'차도 중심선 관통':r[7]
 const mobile=matchMedia('(max-width:780px)')
 const size=20
 let rows=[],plots=[],keys=[],hits=[],pos=0,city='',controller
 const fold=v=>v.toLocaleLowerCase('ko-KR').replace(/\s+/g,'')
 function search(){
  const needle=fold($('query').value),kind=$('kind').value,dong=$('dong').value
  const apt=$('apart').getAttribute('aria-pressed')==='true'
  const order=$('order').value
  hits=[]
  rows.forEach((r,i)=>{
   if(apt&&r[4]!=='apartments'||dong&&r[0]!==dong)return
   if(kind&&!(kind==='active'?through(r)&&!held(r):kind==='through'?through(r):kind==='held'?held(r):kind===r[7]))return
   if(needle&&!keys[i].includes(needle))return
   hits.push(i)
  })
  if(order==='priority')hits.sort((i,j)=>Number(through(rows[j]))-Number(through(rows[i]))||Number(rows[j][7]==='차도')-Number(rows[i][7]==='차도')||Number(rows[j][12]>0)-Number(rows[i][12]>0)||rows[j][10]-rows[i][10])
  else hits.sort((i,j)=>rows[j][order]-rows[i][order])
  put('count','검토 후보 '+number(hits.length)+'건')
  $('results').hidden=$('inspect').hidden=!hits.length
  $('empty').hidden=!!hits.length
  if(hits.length)select(0,true)
  else put('empty',apt&&!needle&&!kind&&!dong?
   $(city).textContent+' 검토 범위에서 아파트로 분류된 건물의 평면 겹침 후보는 0건입니다.':
   '일치하는 후보가 없습니다. 검색어나 필터를 바꿔 보세요.')
 }
 function clear(active=false){
  for(const id of ['kind','dong','query'])$(id).value=''
  if(active===true)$('kind').value='active'
  $('order').value=active===true?'12':'priority'
  $('apart').setAttribute('aria-pressed','false')
  search()
 }
 function select(index,redraw=false){
  if(index<0||index>=hits.length)return
  const page=Math.floor(index/size)
  const flip=redraw||Math.floor(pos/size)!==page
  pos=index
  const list=$('list')
  if(flip){
   list.replaceChildren()
   hits.slice(page*size,(page+1)*size).forEach((id,j)=>{
    const r=rows[id],item=document.createElement('button')
    item.className='item'
    const cell=(tag,v)=>{
     const el=document.createElement(tag);el.textContent=v;item.append(el)
    }
    cell('b',title(r));cell('strong',measure(r[10],'㎡',true))
    cell('small',r[1]+' · '+road(r)+' '+r[5]);cell('em',summary(r))
    item.onclick=()=>{
     select(page*size+j)
     if(mobile.matches)$('inspect').scrollIntoView({block:'start'})
    }
    list.append(item)
   })
   put('page',number(page+1)+' / '+number(Math.ceil(hits.length/size))+' 쪽')
   $('earlier').disabled=!page
   $('later').disabled=(page+1)*size>=hits.length
   $('pager').hidden=hits.length<=size
  }
  list.querySelector('[aria-current]')?.removeAttribute('aria-current')
  const current=list.children[pos%size]
  current.setAttribute('aria-current','true')
  const box=list.getBoundingClientRect(),rect=current.getBoundingClientRect()
  if(rect.top<box.top)list.scrollTop+=rect.top-box.top
  else if(rect.bottom>box.bottom)list.scrollTop+=rect.bottom-box.bottom
  const r=rows[hits[pos]]
  put('index',number(pos+1)+' / '+number(hits.length))
  $('prev').disabled=pos===0;$('next').disabled=pos===hits.length-1
  put('badge',summary(r))
  put('name',title(r))
  const address=r[3]&&r[3]!==title(r)?r[3]:''
  put('address',[r[0]&&!title(r).includes(r[0])&&!address.startsWith(r[0])?r[0]:'',address,labels[r[4]]||'건물',r[1]].filter(Boolean).join(' · '))
  put('area',measure(r[10],'㎡',true))
  put('share',measure(r[11],'%',true))
  put('length',plots[hits[pos]][2].length?measure(r[12],'m'):'—')
  put('street',[road(r),r[5],r[9]>0?'기본 폭 '+measure(r[9],'m'):''].filter(Boolean).join(' · '))
  $('held').hidden=!held(r)
  $('open').href='./maps/'+city+'.html'+(held(r)?'?footprints=1':'')+'#building-'+String(r[1]).replace(/^B/,'')
  diagram()
 }
 function diagram(){
  const plot=$('plot'),W=plot.clientWidth,H=plot.clientHeight
  if(!W||!H||!hits.length)return
  const [walls,roads,axes]=plots[hits[pos]]
  let x0=Infinity,z0=Infinity,x1=-Infinity,z1=-Infinity
  for(const ring of walls)for(let i=0;i<ring.length;i+=2){
   x0=Math.min(x0,ring[i]);z0=Math.min(z0,ring[i+1])
   x1=Math.max(x1,ring[i]);z1=Math.max(z1,ring[i+1])
  }
  const zoom=Math.min((W-58)/Math.max(8,x1-x0),(H-34)/Math.max(8,z1-z0))*.84
  const x=(x0+x1)/2,z=(z0+z1)/2
  const paths=(rings,close=true)=>rings.map(r=>{
   const points=[]
   for(let i=0;i<r.length;i+=2)points.push(((r[i]-x)*zoom+W/2).toFixed(2)+','+((r[i+1]-z)*zoom+H/2).toFixed(2))
   return points.length?'M'+points.join(' ')+(close?'Z':''):''
  }).join('')
  const body=paths(walls),lane=paths(roads),center=paths(axes,false)
  const bound=W*.24/zoom,base=10**Math.floor(Math.log10(bound))
  const metres=base*(bound/base>=5?5:bound/base>=2?2:1)
  const tick=metres*zoom
  put('scale',number(metres)+' m')
  $('scale').style.width=tick+'px'
  $('axis').hidden=!center
  plot.setAttribute('viewBox','0 0 '+W+' '+H)
  // All path coordinates above are formatted numbers. Labels stay in text nodes.
  plot.innerHTML=`
   <defs>
    <pattern id="grid" width="${tick}" height="${tick}" patternUnits="userSpaceOnUse">
      <path d="M0 ${tick}V0H${tick}" stroke="#d4dcd7" stroke-width="1.25"/>
    </pattern>
    <clipPath id="shell"><path d="${body}" clip-rule="evenodd"/></clipPath>
   </defs>
   <rect width="100%" height="100%" fill="url(#grid)"/>
   <path d="${lane}" fill="var(--road)" stroke="#7d9499" stroke-width="1"/>
   <path d="${body}" fill="var(--wall)" stroke="#8c7958" stroke-width="1.5"/>
   <path d="${lane}" fill="var(--hit)" clip-path="url(#shell)"/>
   <path d="${center}" stroke="#f7f4ea" stroke-width="2.4" stroke-dasharray="7 6"/>
   <path d="${center}" stroke="#425860" stroke-width="1.25" stroke-dasharray="7 6"/>`
 }
 async function load(){
  city=location.hash==='#sokcho'?'sokcho':'iksan'
  controller?.abort()
  controller=new AbortController()
  const {signal}=controller
  for(const id of ['iksan','sokcho']){
   if(id===city)$(id).setAttribute('aria-current','page')
   else $(id).removeAttribute('aria-current')
  }
  const label=$(city).textContent
  document.title=label+' 도로와 건물 검토 · 미니 코리아'
  $('workspace').hidden=$('problem').hidden=$('csv').hidden=true
  put('scope',label+' 자료를 불러오는 중…')
  const url='./audit/'+city
  try{
   const response=await fetch(url+'.json',{signal})
   if(!response.ok)throw Error('HTTP '+response.status)
   const data=await response.json()
   if(signal.aborted)return
   if(data.city!==city||data.plots.length!==data.rows.length)throw Error('검토 자료 불일치')
   rows=data.rows;plots=data.plots
   keys=rows.map(r=>fold(r.slice(0,9).join('|')+'|'+(labels[r[4]]||'')))
   const areas=[...new Set([...Object.keys(data.scoped||{}),...rows.map(r=>r[0])].filter(Boolean))].sort((a,b)=>a.localeCompare(b,'ko-KR'))
   $('dong').replaceChildren(new Option('모든 동',''),...areas.map(v=>new Option(v,v)))
   put('scope','건물 '+number(data.buildings)+'개 · 도로 및 통로 '+number(data.surfaces)+'개 대조')
   $('csv').href=url+'.csv'
   $('csv').download=city+'.csv'
   $('csv').hidden=$('workspace').hidden=false
   $('activeThrough').hidden=city!=='iksan'
   clear(location.hash==='#iksan-active')
  }catch(error){
   if(signal.aborted)return
   console.error(error)
   put('scope',label+' 도로와 건물 검토')
   $('problem').hidden=false;$('workspace').hidden=true
  }
 }
 $('query').oninput=search
 for(const id of ['order','kind','dong'])$(id).onchange=search
 $('apart').onclick=()=>{
  $('apart').setAttribute('aria-pressed',String($('apart').getAttribute('aria-pressed')!=='true'))
  search()
 }
 $('reset').onclick=clear
 $('prev').onclick=()=>select(pos-1)
 $('next').onclick=()=>select(pos+1)
 for(const [id,step] of [['earlier',-1],['later',1]])$(id).onclick=()=>{
  select((Math.floor(pos/size)+step)*size)
  if(mobile.matches)$('results').scrollIntoView({block:'start'})
 }
 $('retry').onclick=load
 window.addEventListener('hashchange',load)
 if('ResizeObserver' in window)new ResizeObserver(diagram).observe($('plan'))
 else window.addEventListener('resize',diagram)
 load()
})()
