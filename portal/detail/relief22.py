"""Iksan 22. Display-only relief, after the 1:5,000 fits and before mesh baking."""
FIELD = r"""
const requested22=new URLSearchParams(location.search).get('relief')
const reliefFactor22=requested22==='2'?2:requested22==='1.5'?1.5:1
function displace22(Y,X,Z){
 if(reliefFactor22===1)return
 const n=X.length
 // Rigid displacement at the low school annexe and the two Inhwa rail openings.
 // The position changes with the lot, while local clearance stays at its 1x value.
 const datum=6.77
 const shift=(x,z)=>Y[Z.findIndex(v=>v>=z)*n+X.findIndex(v=>v>=x)]-datum
 const school=shift(-1534.37,1354.08),rail=shift(-3215,4120)
 const fade=(d,span)=>smooth(clamp(d/span,0,1))
 for(let j=0;j<Z.length;j++)for(let i=0;i<n;i++){
  const x=X[i],z=Z[j],k=j*n+i
  let dh=Y[k]-datum
  if(z>1250&&z<1460&&x> -1690&&x< -1380){
   dh=mix(school,dh,fade(max(abs(x+1534)-64,abs(z-1354)-34),66))
  }else if(z>3840&&z<4430&&x> -3560&&x< -2860){
   dh=mix(rail,dh,fade(max(abs(x+3215)-150,abs(z-4120)-115),154))
  }else if(z>3380&&z<4100&&x> -2010&&x< -410){
   // Fixed-level water, the narrow Dongcheon terrace and its crossings.
   // Measure distance to finite segments, including the two end caps.
   let gap=Infinity
   if(x< -1270&&z>3480&&waterfront){
    for(let q=2;q<waterfront.length;q+=2){
     const dx=x-waterfront[q-2],dz=z-waterfront[q-1],u=waterfront[q]-waterfront[q-2],v=waterfront[q+1]-waterfront[q-1]
     const t=clamp((dx*u+dz*v)/(u*u+v*v),0,1)
     gap=min(gap,(dx-u*t)**2+(dz-v*t)**2)
    }
   }
   const river=sqrt(gap)-49
   const canal=max(-1418-x,x+540,abs(z-3633+(x+1399)*.106)-21)
   const marsh=max(-1084-x,x+717,3590-z,z-3956)
   dh*=fade(min(river,canal,marsh),78)
  }
  Y[k]+=(reliefFactor22-1)*dh
 }
}
// Symmetric gradients over two distances keep neighbouring triangles in
// agreement. Opposite slopes give an independent ambient occlusion term.
// The light follows the sun, never the camera. No additional texture pass.
function reliefPoint22(i,j,n,m,X,Z,Y,mat,light=false,u=0,v=0,w=0,t=0){
 const k=j*n+i,y=Y[k]
 let a=0,b=0,lightness=.91
 if(i>=4&&j>=4&&i<n-4&&j<m-4){
  const l=Y[k-2],r=Y[k+2],d=Y[k-2*n],h=Y[k+2*n]
  const L=Y[k-4],R=Y[k+4],D=Y[k-4*n],H=Y[k+4*n]
  a=.68*(l-r)/(X[i+2]-X[i-2])+.32*(L-R)/(X[i+4]-X[i-4])
  b=.68*(d-h)/(Z[j+2]-Z[j-2])+.32*(D-H)/(Z[j+4]-Z[j-4])
  lightness*=1-clamp(.012*(l+r+d+h-4*y)+.008*(L+R+D+H-4*y),-.035,.088)
 }
 const f=1/sqrt(1+a*a+b*b)
 if(light){
  const facing=(u*a+w*b)*f
  return (.654+.421*max(0,facing+v*f))*(1+t*clamp(1.16*facing,-.16,.118))
 }
 return [X[i],y,Z[j],mat,lightness,a*f,f,b*f]
}
"""
UI = r"""
function bindTerrain22(){
 const panel=$('relief22'),toggle=$('reliefBtn22'),list=$('reliefList22')
 if(!panel?.querySelectorAll||!toggle||!list)return
 const key='mini-iksan:relief22'
 const options=[...panel.querySelectorAll('[data-factor]')]
 const expand=open=>{
  toggle.setAttribute('aria-expanded',String(open));list.hidden=!open
 }
 $('reliefValue22').textContent=reliefFactor22+'×'
 toggle.title=reliefFactor22===1?'실제 높이로 보기':'지형 높이 '+reliefFactor22+'배 강조'
 panel.classList.toggle('enhanced',reliefFactor22>1)
 toggle.onclick=()=>expand(list.hidden)
 document.addEventListener('pointerdown',e=>{if(!panel.contains(e.target))expand(false)})
 panel.addEventListener('focusout',e=>{if(e.relatedTarget&&!panel.contains(e.relatedTarget))expand(false)})
 document.addEventListener('keydown',e=>{
  if(e.key==='Escape'&&!list.hidden){e.stopPropagation();expand(false);toggle.focus()}
 },true)
 for(const item of panel.querySelectorAll('[data-relief-view]'))item.onclick=()=>{
  expand(false)
  const name=item.dataset.reliefView
  if(location.hash==='#'+name)openingView()
  else location.hash=name
 }
 // Geometry, contact surfaces and static shadows are baked together. Rebuild
 // once for each change. Restore this tab's viewpoint and clock exactly once.
 for(const option of options){
  const value=Number(option.dataset.factor)
  option.setAttribute('aria-pressed',String(value===reliefFactor22))
  option.onclick=()=>{
   expand(false)
   if(value===reliefFactor22){toggle.focus();return}
   const next=new URL(location.href)
   if(value===1)next.searchParams.delete('relief')
   else next.searchParams.set('relief',value)
   const state={href:next.href,at:Date.now(),cam,overview,activeTown,season,minutes,showLand,showShops,priorLand,rate,motion,
    study:document.body.classList.contains('detail-study')}
   try{sessionStorage.setItem(key,JSON.stringify(state))}catch{}
   $('reliefValue22').textContent=value+'×'
   toggle.disabled=true
   flash('지형 '+value+'배 적용 중')
   location.replace(next.href)
  }
 }
 panel.hidden=false
 try{
  const saved=JSON.parse(sessionStorage.getItem(key)||'null')
  sessionStorage.removeItem(key)
  if(saved&&saved.href===location.href&&Date.now()-saved.at<120000&&
    [saved.cam?.x,saved.cam?.z,saved.cam?.a,saved.cam?.e,saved.cam?.k,saved.minutes,saved.season].every(Number.isFinite)){
   if(eye||touring)exitMode()
   stopRotate();move=null
   cam=saved.cam;overview=saved.overview;activeTown=saved.activeTown
   document.body.classList.toggle('detail-study',!!saved.study)
   priorLand=saved.priorLand
   window.cityUI.select(overview?'전체':activeTown)
   if(season!==saved.season)$('season-'+saved.season)?.click()
   sunPos=saved.minutes;timeSet(sunPos)
   showLand=saved.showLand;showShops=saved.showShops
   setSwitch('landToggle',showLand);setSwitch('shopToggle',showShops)
   rate=saved.rate;motion=saved.motion;syncMotion()
   filter();limit();prepareCamera();dirty=true
  }
 }catch{}
}
"""

def once(text, anchor, change):
 if text.count(anchor) != 1:
  raise ValueError('Iksan relief anchor changed: '+anchor[:75])
 return text.replace(anchor, change)

def transform(engine):
 anchor='function makeRelief(source){'
 engine=once(engine,anchor,FIELD+anchor)
 anchor=' for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){\n  const tile=i+cols*j\n  let L=Infinity,H=-Infinity'
 engine=once(engine,anchor,' displace22(Y,X,Z)\n'+anchor)
 anchor=' const Z=relief.Z.subarray(top,bottom+1),Y=source.slice()'
 engine=once(engine,anchor,anchor+"""
 if(reliefFactor22!==1)for(let k=0;k<Y.length;k++)Y[k]+=(reliefFactor22-1)*(Y[k]-6.77)""")
 engine=once(engine,'const pt=k=>[X[k%n],Y[k],Z[floor(k/n)]]','const pt=k=>reliefPoint22(k%n,floor(k/n),n,m,X,Z,Y,whiteMap)')
 engine=once(engine,'const pt=(i,j)=>[X[i],Y[j*n+i],Z[j]]','const pt=(i,j)=>reliefPoint22(i,j,n,m,X,Z,Y,tone)')
 anchor=' return {height,draw,range,X,Z,n,m,low,high,pads,roads,provided,bankSamples,topographicSites:'
 engine=once(engine,anchor,""" // Compact software triangles share a face normal. Look up the three
 // vertex responses only for ground triangles that passed screen culling.
 function sun22(x,z,u,v,w,t){
  return reliefPoint22(round(ax.at(x)),round(az.at(z)),n,m,X,Z,Y,0,true,u,v,w,t)
 }
"""+anchor.replace('{height,','{sun22,height,'))
 anchor=' const material=m+storeyPitch/32,shade=v*tint'
 engine=once(engine,anchor,anchor+"""
 if(gl&&glow===-1000&&a.length===8&&b.length===8&&c.length===8){
  putVertex(a[0],a[1],a[2],a[5],a[6],a[7],material,a[4])
  putVertex(b[0],b[1],b[2],b[5],b[6],b[7],material,b[4])
  putVertex(c[0],c[1],c[2],c[5],c[6],c[7],material,c[4])
  return
 }""")
 # Directional relief, daytime only. Do not alter the road texture, facade
 # materials, emissive markings, light depth projection or shadow offsets.
 anchor=' float N=max(dot(norm,uSunDay.xyz),0.);'
 head=' vec3 base=texelFetch(palette,ivec2(int(data.x),0),0).rgb*data.y;\n float day=uSunDay.w;\n'
 engine=once(engine,head+anchor,head+"""
 if(data.z== -1000.)base*=1.+day*clamp(1.16*dot(norm.xz,uSunDay.xz),-.16,.118);
"""+anchor)
 anchor='    let grade=data[p+8]>-990&&data[p+7]>.01&&(data[p+7]!==data[p+shadeB]||data[p+7]!==data[p+shadeC])'
 engine=once(engine,anchor,anchor+"""
    const hill=data[p+8]===-1000
    let rampB=0,rampC=0
    if(hill){
     shade=data[p+7]*relief.sun22(data[p],data[p+2],u,v,w,t)
     rampB=data[p+shadeB]*relief.sun22(data[p+9],data[p+11],u,v,w,t)/shade-1
     rampC=data[p+shadeC]*relief.sun22(data[p+third],data[p+third+2],u,v,w,t)/shade-1
     grade=true
    }""")
 anchor='let k=grade?1+(u1*(data[p+shadeB]-data[p+7])+u2*(data[p+shadeC]-data[p+7]))/data[p+7]:1'
 engine=once(engine,anchor,anchor.replace('k=grade?', 'k=hill?1+u1*rampB+u2*rampC:grade?'))
 engine=once(engine,'function openingView(){\n const key=location.hash.slice(1)',UI+"""function openingView(){
 const key=location.hash.slice(1)
 if(key==='dongsan-bank'){
  focusScene([key,'동산동 그린팰리스 옹벽',-1887,3663,-2.33,.59,54,76,2.1,638],true);return
 }
 if(key==='seodong-rise'){
  focusScene([key,'동산동 서동로10길',-1918,3394,1.96,.405,147,191,3.3,895],true);return
 }""")
 return once(engine,'  openingView();render()', '  openingView();bindTerrain22();render()')

CSS = """
<style>
#relief22{position:fixed;left:var(--edge);top:calc(var(--top) + var(--unit) * 2 + 17px);z-index:5;color:var(--dark)}
body:is(.exploring,.open,.is-searching,.is-visiting,.is-roads) #relief22{display:none}
#reliefBtn22{height:calc(var(--unit) - 6px);display:flex;align-items:center;gap:6px;justify-content:center;border-radius:50px;padding:0 14px;box-shadow:var(--shade);background:var(--milk);font-size:14px}
#reliefBtn22 svg:first-child{width:19px;height:19px}
#reliefBtn22 svg:last-child{width:11px;height:11px}
#reliefBtn22[aria-expanded=true] svg:last-child{transform:rotate(180deg)}
#reliefValue22{font:700 14px/1 Arial,sans-serif;color:var(--plum)}
#relief22.enhanced #reliefBtn22,#reliefBtn22[aria-expanded=true],#reliefList22 button[aria-pressed=true]{background:var(--plum);color:white}
#relief22.enhanced #reliefValue22,#reliefBtn22[aria-expanded=true] #reliefValue22{color:inherit}
#reliefList22{width:min(286px,calc(100vw - 2 * var(--edge)));padding:14px;margin-top:7px;background:var(--milk);border-radius:19px;box-shadow:0 8px 30px #2e242e2b;max-height:calc(100dvh - var(--top) - 3 * var(--unit) - 33px);overflow:auto}
#reliefList22 div{display:grid;grid-template-columns:repeat(3,1fr);gap:4px;background:#edeae8;padding:4px;border-radius:26px}
#reliefList22 p{margin:11px 3px;color:#434946;font-size:1rem;line-height:1.5;word-break:keep-all}
#reliefList22 button{border-radius:22px;min-height:42px;font-size:14px;font-weight:700}
#reliefList22>button{display:flex;align-items:center;justify-content:space-between;width:100%;padding:0 12px;color:var(--plum);background:#f1e9ec;font-size:14px}
#reliefList22>button+button{margin-top:5px}
#reliefList22>button svg{width:17px}
@media(max-width:750px){#reliefBtn22{padding:0 11px;gap:5px;font-size:14px}}
@media(hover:hover){#reliefBtn22:hover,#reliefList22 button:hover{box-shadow:inset 0 0 0 2px #b4899a}}
</style>
"""

PANEL = """
<div id="relief22" hidden>
 <button id="reliefBtn22" aria-expanded="false" aria-controls="reliefList22"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="m2 19 8-14 4 7 3-5 6 12ZM7.2 10l2.4 1.6L12 9m2 3 2 3.5"/></svg>지형 <span id="reliefValue22">1×</span><svg viewBox="0 0 12 12" aria-hidden="true"><path d="m2 4 4 4 4-4"/></svg></button>
 <section id="reliefList22" aria-label="지형 높이 설정" hidden>
  <div role="group" aria-label="지형 배율">
   <button data-factor="1" aria-label="1배 실제 높이">1×</button>
   <button data-factor="1.5" aria-label="1.5배 강조">1.5×</button>
   <button data-factor="2" aria-label="2배 강조">2×</button>
  </div>
  <p>1배는 실제 높이 비율입니다. 배율을 바꾸면 건물 높이는 유지하고 지형을 다시 불러옵니다.</p>
  <button id="reliefRoad22" data-relief-view="seodong-rise">동산동 서동로10길 보기<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="8" r="2.5"/><path d="M17 8c0 4-4 8-7 10-3-2-7-6-7-10a7 7 0 1 1 14 0Z"/></svg></button>
  <button id="reliefBank22" data-relief-view="dongsan-bank">그린팰리스 옹벽 보기<svg aria-hidden="true" viewBox="0 0 20 20"><circle cx="10" cy="8" r="2.5"/><path d="M17 8c0 4-4 8-7 10-3-2-7-6-7-10a7 7 0 1 1 14 0Z"/></svg></button>
 </section>
</div>
"""

def markup(src):
 src=once(src,'</head>',CSS+'</head>')
 src=once(src,'<div id="status">',PANEL+'<div id="status">')
 return once(src,'<div id="mapSources" hidden>','''<div id="mapSources" hidden>
<h3>지형과 도로 경사</h3>
<p>국토지리정보원 수치지도 등고선과 표고점을 바탕으로 만든 모형입니다. 기본은 1배입니다. 1.5배와 2배는 높이 차를 강조하는 표시 모드입니다. 수면과 제방, 일부 건물과 철도 주변은 구조물이 어긋나지 않도록 강조를 줄였습니다. 옹벽 높이는 주변 지면에서 추정했습니다.</p>''')
