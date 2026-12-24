const COLORS={'음식':'#e5763f','보건의료':'#db5066','소매':'#3185c7','교육':'#936cc0','수리·개인':'#a6664a','예술·스포츠':'#4777ac','부동산':'#006f65','시설관리·임대':'#88924a','과학·기술':'#426971','숙박':'#af557e'}
const fmt=n=>n.toLocaleString('ko-KR')
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]))
const norm=s=>s.toLowerCase().replace(/[\s()·-]/g,'')
const nameOf=r=>r[0]+(r[1]?' '+r[1]:'')
const floorName=r=>r[8]?(/^\d{1,2}$/.test(r[8])?r[8]+'층':/^B\d$/i.test(r[8])?'지하 '+r[8][1]+'층':'층 정보 '+r[8]):''
const titleOf=r=>[r[7],r[11]&&r[11]+'동',floorName(r),r[12]&&r[12]+'호'].filter(Boolean).join(' · ')
const keyOf=r=>r[2]+'|'+(r[5]||r[6]), indexAddress=new Map(), pointIndex=new Map()
let buildingShops=D.buildings.map(()=>[])
const shops=S.map((r,i)=>{
 let [x,z]=loc(r[9],r[10]),k=keyOf(r),point=r[9]+'|'+r[10]
 if(!indexAddress.has(k))indexAddress.set(k,[])
 indexAddress.get(k).push(i)
 if(!pointIndex.has(point))pointIndex.set(point,[])
 pointIndex.get(point).push(i)
 let b=D.links[i];if(b>=0)buildingShops[b].push(i)
 if(typeof SETBACKS!=='undefined'&&SETBACKS[b]){x+=SETBACKS[b][0];z+=SETBACKS[b][1]}
 let rank=/^스타벅스|^맥도날드|^홈플러스도서문화비|^롯데마트문화비|^버거킹|^농협은행/.test(r[0])?100:/파리바게|올리브영|배스킨라빈스|투썸플레이스|이디야커피|병원$|내과의원$|치과의원$/.test(r[0])?42:/카페|약국|편의점|슈퍼마켓|한식|피자|제과|분식/.test(r[4])?13:0
 return {x,z,i,b,point,rank:rank+((i*7187)%97)/97,search:norm(['익산시',...r.slice(0,9)].join(' ')),y:b>=0?roofs[b]:altitude(x,z)}
})
let activeTown='',category='',term='',visible=[],groups=[],places=[],picked=null,origin='',drawCount=0,showShops=false,showLand=true,lock=false
const query=$('query'),categoryEl=$('category'),list=$('list'),detail=$('detail'),drawer=$('drawer')
categoryEl.innerHTML='<option value="">모든 업종</option>'+Object.keys(COLORS).map(c=>'<option>'+c+'</option>').join('')
const landmarks=D.labels.filter(p=>!['공터','근린 공원','운동장'].includes(p[0])).map(([name,x,z,t])=>({x,z,t,name,y:altitude(x,z)}))
const registry=D.buildings.flatMap((b,i)=>!retiredParts.has(i)&&(b[1]||b[14])?[{x:b[2],z:b[3],b:i,y:roofs[i],t:'registry',name:b[1]||b[14],key:norm(b[1].replace(/제(?=\d+동)/g,'')+' '+b[14]+' '+b[15])}]:[])
const roadNames=[]
for(let [name,x,z] of ST.stops)if(name)landmarks.push({name:name+' 정류장',x,z,y:altitude(x,z)+3,t:'bus'})
for(let [type,name,a] of D.roads.map(([k,n,a],i)=>[k,n,CLEAR.roads[i]||a])){
 if(!name||!['secondary','tertiary'].includes(type))continue
 let length=0
 for(let j=2;j<a.length;j+=2){
  let x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,r=hypot(dx,dz)
  length+=r
  if(length<68)continue
  let s=max(1,ceil(r/410))
  for(let k=0;k<s;k++){
   let u=x+dx*(k+.5)/s,v=z+dz*(k+.5)/s
   if(!roadNames.some(p=>p.name===name&&hypot(p.x-u,p.z-v)<270))roadNames.push({name,x:u,z:v,y:altitude(u,v),t:'road'})
  }
  length=0
 }
}
function filter(){
 term=query.value.trim();category=categoryEl.value||''
 let q=term.toLowerCase().replace(/^전북(?:특별자치도)?\s*/,'').split(/\s+/).map(norm).filter(Boolean),joined=q.join('')
 const ok=s=>q.every(t=>s.includes(t))||s.includes(joined)
 visible=shops.filter(({i,search})=>(!activeTown||activeTown===S[i][2]||activeTown==='모현동'&&S[i][2].startsWith('모현동')||activeTown==='인화동'&&S[i][2].startsWith('인화동'))&&(!category||S[i][3]===category)&&ok(search))
 function score(p){let n=norm(nameOf(S[p.i]));return (joined&&n.startsWith(joined)?300:0)+p.rank}
 visible.sort((a,b)=>score(b)-score(a))
 let map=new Map(),addressCounts=new Map()
 for(let p of visible){
  if(!map.has(p.point))map.set(p.point,{...p,n:0})
  let key=keyOf(S[p.i]);addressCounts.set(key,(addressCounts.get(key)||0)+1)
 }
 for(let p of map.values())p.n=addressCounts.get(keyOf(S[p.i]))
 groups=[...map.values()].sort((a,b)=>(b.rank+min(24,b.n))-(a.rank+min(24,a.n)))
 places=joined&&!category?[...landmarks.filter(p=>!activeTown&&ok(norm(p.name))),...registry.filter(p=>(!activeTown||D.buildings[p.b][14].startsWith(activeTown))&&ok(p.key)).sort((a,b)=>Number(b.key.startsWith(joined))-Number(a.key.startsWith(joined)))].slice(0,40):[]
 $('total').textContent='거리 산책'
 document.querySelectorAll('[data-town]').forEach(el=>el.classList.toggle('active',el.dataset.town===activeTown||(!activeTown&&el.dataset.town==='전체'&&overview)))
 dirty=true
}
function row(i,mode=false){
 let r=S[i],extra=mode?[r[4],titleOf(r)].filter(Boolean).join(' · '):[r[4],r[2],r[5]||r[6]].filter(Boolean).join(' · ')
 return '<button class="entry '+(mode&&picked?.i===i?'selected':'')+'" data-i="'+i+'"><i style="background:'+COLORS[r[3]]+'"></i><span class="grow"><b>'+esc(nameOf(r))+'</b><small>'+esc(extra)+'</small></span><strong>›</strong></button>'
}
function openPanel(title,mode){
 $('caption').textContent=title;drawer.hidden=false
 $('back').hidden=!mode;categoryEl.hidden=mode;list.hidden=mode;detail.hidden=!mode
 document.body.classList.add('open');$('all').textContent='닫기'
 dirty=true
}
function nextRows(){
 $('more')?.remove()
 let n=drawCount
 drawCount=min(n+70,visible.length)
 let a=visible.slice(n,drawCount).map(r=>row(r.i)).join('')
 if(drawCount<visible.length)a+='<button id="more" data-more="1">다음 '+min(70,visible.length-drawCount)+'건 보기 · '+fmt(visible.length-drawCount)+'건 남음</button>'
 list.insertAdjacentHTML('beforeend',a)
}
function showResults(){
 closeMenu()
 if(eye||touring)exitMode()
 picked=null;filter()
 if((term||category)&&!showShops){showShops=true;setSwitch('shopToggle',true)}
 openPanel((activeTown||'상가')+' '+fmt(visible.length)+'건'+(places.length?' · 장소 '+places.length+'곳':''),false)
 drawCount=0;list.scrollTop=0
 list.innerHTML=places.map((p,j)=>'<button class="entry" data-place="'+j+'"><b>'+esc(p.name)+'</b><small>'+esc(p.b!=null?D.buildings[p.b][14]:'장소')+'</small></button>').join('')+
 (!places.length&&!visible.length?'<div class="pad"><p>검색 결과가 없습니다. 동이나 업종 필터를 해제하거나 상호 일부만 입력해 보세요.</p><div class="links"><button data-reset="yes">전체 상가 보기</button></div></div>':'')
 nextRows()
}
function closePanel(){
 drawer.hidden=true;document.body.classList.remove('open');$('all').textContent='목록';picked=null;dirty=true;query.blur()
}
function sourceInfo(i){
 if(i<0)return '<p class="warning">건물 외곽과 일치하지 않아 간판을 배치하지 않았습니다.</p>'
 let b=D.buildings[i]
 let detail=i===681?'선화로 287-8':b[0]==='apartments'?apartmentNote(b):[6142,6158,3553,6575,dtShop].includes(i)?'로드뷰 참고 · 외벽과 간판의 치수는 추정입니다.':b[1].includes('교회')?'교회 외관과 십자가 위치는 추정입니다.':''
 let byHeight=b[6]===6||b[6]===8,byLevel=b[6]===6||b[6]===7
 return '<div class="facts"><b>'+esc(b[1]||b[15]||'건물 정보')+'</b><p>'+esc([b[14],b[15]].filter(Boolean).join(' · '))+'<br>'+(byHeight?'등록 높이 ':'추정 높이 ')+b[4]+' m · '+(byLevel?'등록 지상 ':'추정 ')+b[5]+'층'+(b[16]?'<br>사용승인 '+esc(b[16]):'')+'<br>'+(byHeight||byLevel?'국토교통부 GIS건물통합정보':i===2466||[2311,2312,2313,2443,2460,2461].includes(i)?'건물 외곽 · 공개 사진 참고':i===dtShop?'로드뷰 · 상가 주소와 항공사진으로 외곽 추정':b[6]===12?'3D-GloBFP와 지역 등록 높이로 추정':b[6]===9?(i>=35701?'지도 자료 참고 · 높이 추정':'단지 배치 참고 · 형태와 높이 추정'):b[6]===10?'Overture · OpenStreetMap 윤곽 · 높이 추정':b[6]===11?'Overture · 동아시아 건물 윤곽 · 높이 추정':'용도·면적 및 상가 층 정보로 추정')+(detail?'<br>'+detail:'')+'</p></div>'

}
function naverView(lat,lon,satellite=false){
 const x=6378137*Number(lon)*Math.PI/180
 const y=6378137*Math.log(Math.tan(Math.PI/4+Number(lat)*Math.PI/360))
 return 'https://map.naver.com/p?c='+x.toFixed(2)+','+y.toFixed(2)+',18.00,0,0,'+(satellite?'2':'0')+',dh'
}
function inspect(p,focus=true){
 if(eye||touring)exitMode()
 stopRotate();picked=p;overview=false
 let {x,z,i,b=-1}=p, [lat,lon]=wgs(x,z),r=S[i],a=[],title,subtitle=''
 if(r){
  title=nameOf(r);a=[...indexAddress.get(keyOf(r))].sort((i,j)=>(parseInt(S[i][8])||0)-(parseInt(S[j][8])||0))
  a.splice(a.indexOf(i),1);a.unshift(i)
  subtitle=[r[3],r[4]].join(' · ')+'<br>익산시 '+esc(r[5]||r[6])+' ('+esc(r[2])+')<br>'+esc(titleOf(r))
 }else if(b>=0){
  title=D.buildings[b][1]||'건물 정보';a=buildingShops[b]
 }else title=p.name||'선택한 지점'
 openPanel(r?'상가 상세':b>=0?'건물 상세':'위치 정보',true)
 let moreHere=r?pointIndex.get(shops[i].point).filter(j=>keyOf(S[j])!==keyOf(r)):[]
 let address=naverView(lat,lon,true),url=naverView(lat,lon,false)
 detail.innerHTML='<h2 id="detailTitle">'+esc(title)+'</h2><p>'+subtitle+'</p>'+
 '<div class="links"><a rel="noopener noreferrer" target="_blank" href="'+address+'">네이버 위성지도 ↗</a><a rel="noopener noreferrer" target="_blank" href="'+url+'">네이버 일반지도 ↗</a></div><div class="links"><a rel="noopener noreferrer" target="_blank" href="https://map.kakao.com/link/roadview/'+(b===681?'35.945007,126.962133':lat+','+lon)+'">카카오 로드뷰 ↗</a></div>'+
 '<p style="margin:10px 0 3px"><span class="small">'+lat+', '+lon+'</span><br>모형 표고 약 '+altitude(x,z).toFixed(1)+' m</p>'+
 (r||b>=0?sourceInfo(b):'')+
  (a.length?'<h3>'+(r?'같은 주소의 전체 상가':'건물에 좌표가 포함된 상가')+' '+a.length+'건</h3>'+a.map(j=>row(j,true)).join(''):b>=0?'<p>이 외곽선에 포함된 상가 좌표가 없습니다.</p>':'')+
  (moreHere.length?'<h3>같은 좌표에 등록된 다른 주소</h3>'+moreHere.map(j=>row(j)).join(''):'')
 detail.scrollTop=0
 let k=focus?clamp(max(cam.k,calcScale(345)),.65,9):cam.k
 fly({x,z,k,a:cam.a,e:cam.e})
}
drawer.addEventListener('click',e=>{
 let el=e.target.closest('button');if(!el)return
 let d=el.dataset
 if(d.i!==undefined)inspect(shops[+d.i])
 if(d.place!==undefined)inspect(places[+d.place])
 if(d.more)nextRows()
 if(d.reset){activeTown='';categoryEl.value=query.value='';showResults()}
})
$('panelClose').onclick=closePanel;$('back').onclick=showResults
$('total').onclick=()=>enterMode('walk')
$('all').onclick=()=>drawer.hidden?showResults():closePanel()
query.onfocus=()=>{if(query.value||!drawer.hidden)showResults()}
query.oninput=showResults
query.onkeydown=e=>{if(e.key==='Enter'&&!e.isComposing){showResults();if(visible.length||places.length){query.blur();inspect(visible[0]||places[0])}}}
categoryEl.onchange=showResults
