// Muwang-ro × Hana-ro, local metres (x east, z south).
// Cross-checked 2026-12-24 with NGII LT_L_N3A0020000 via VWorld (24 transects)
// and address-road names. Seven lanes on Muwang near the median turn bay,
// eight basic lanes on Hana plus a local pocket. The width attribute is
// NOT used for vehicle pavement. Use the images for markings and transitions.
// OSM crossing nodes are fixed control points. The photos constrain layouts,
// NOT centimetre dimensions. No third-party imagery is embedded in this file.
const pilotSite={x:-357.65,z:379.10,radius:65,observed:'2024-05',source:'Kakao roadview',
 roads:{north:35311003,south:35311003,east:1408943717,west:1408943717},
 dimensions:'estimated',rawParcel:'어양동 655-1',
 arms:{
  // incoming lanes in curb-to-median order. Tuples are width, arrow, red pavement.
  west:{pano:1179788373,node:[-380.33,379.50],lanes:[[3.1,'R',0],[3.13,'S',1],[3.12,'S',1],[3.01,'L',0]],rail:59,red:54},
  east:{pano:1179788476,node:[-339.39,376.97],lanes:[[3.03,'R',0],[3.14,'S',1],[3.15,'S',1],[3.02,'L',0]],rail:43,red:54},
  north:{pano:1179943234,node:[-360.60,362.58],lanes:[[3.12,'SR',0],[3.08,'S',1],[3.06,'S',1],[3.06,'S',1],[2.96,'L',0]],rail:47,red:58},
  south:{pano:1179943141,node:[-353.87,395.94],lanes:[[3.06,'SR',0],[3.03,'S',1],[3.03,'S',1],[3.03,'S',1],[2.94,'L',0]],rail:62,red:58,legend:['영등','중학교']}
 },
 // Inset from the four OSM turning links. Corner furniture and kerbs are estimates.
 islands:[
  [-377.6,366.89,-373.81,366.77,-375.04,361.59],
  [-345.39,364.62,-338.91,363.72,-345.97,360.08],
  [-340.09,390.49,-336.35,387.82,-341.05,388.56],
  [-370.09,391.98,-380.13,392.39,-368.74,398.64]
 ]}
function pilotArm(r,b){
 if(abs(r.x-pilotSite.x)>.05||abs(r.z-pilotSite.z)>.05)return null
 const k=b.name==='하나로'?(sin(b.a)>0?'south':'north'):(cos(b.a)>0?'east':'west')
 return {...pilotSite.arms[k],k}
}
// Follow the real polyline after the stop line, including every bend and taper.
function approachAt(r,b){
 const spec=b.survey,road=fineRoads.find(q=>q.name===b.name&&q.a.some((x,k)=>!(k%2)&&x===spec.node[0]&&q.a[k+1]===spec.node[1]))
 const a=road.a,j=a.findIndex((x,k)=>!(k%2)&&x===r.x&&a[k+1]===r.z)
 const step=a[j+2]===spec.node[0]&&a[j+3]===spec.node[1]?2:-2
 const edges=[]
 let total=0
 for(let k=j;k+step>=0&&k+step<a.length&&total<101;k+=step){
  let dx=a[k+step]-a[k],dz=a[k+step+1]-a[k+1],l=hypot(dx,dz)
  if(l<.01)continue
  edges.push({x:a[k],z:a[k+1],c:dx/l,s:dz/l,l,d:total})
  total+=l
 }
 return (u,v=0)=>{
  let e=edges.find(q=>q.d+q.l>=u)||edges.at(-1)
  return [e.x+(u-e.d)*e.c-v*e.s,e.z+(u-e.d)*e.s+v*e.c,Math.atan2(e.s,e.c)]
 }
}
const approachEnd=98
function pocketWeight(u){
 const t=clamp((u-59)/(approachEnd-59),0,1)
 return 1-t*t*(3-2*t)
}
// The centre pocket narrows to zero. The through lanes remain at driving width.
function laneField(s,half,incoming,j,u){
 let left=0
 for(let k=0;k<j;k++)left+=s.lanes[k][0]
 const normal=-half*max(0,1-j/(s.lanes.length-1))
 return normal+(left-incoming-normal)*pocketWeight(u)
}
// Bind the driving curve only where its centre and the two surveyed arms agree.
// This is for the through traffic animation, not a prediction of turn movements.
function bindPilotTraffic(r){
 for(const path of routes){
  if(path.walk||path.one||!r.arms.some(b=>b.name===path.name))continue
  const [mid,d]=nearestAlong(path,r.x,r.z)
  if(d>.05||min(mid,path.len-mid)<approachEnd)continue
  const arms=[]
  for(const dir of [-1,1]){
   let [x,z]=along(path,mid+dir*45)
   let arm=r.arms.find(b=>b.name===path.name&&abs(b.w-path.w)<.01&&
    hypot(approachAt(r,b)(45)[0]-x,approachAt(r,b)(45)[1]-z)<.05)
   if(!arm)break
   arms.push({spec:arm.survey,w:arm.survey.lanes.reduce((v,l)=>v+l[0],0)})
  }
  if(arms.length===2)path.pilot={mid,arms}
 }
}
function followPocket(route,s,lateral){
 const delta=s-route.pilot.mid,u=abs(delta)
 if(u>=approachEnd||delta*lateral>=0)return lateral
 const {spec,w}=route.pilot.arms[delta<0?0:1]
 const n=spec.lanes.length-1,half=route.w/2
 const j=n-1-clamp(floor(abs(lateral)*n/half),0,n-1)
 const v=-(laneField(spec,half,w,j,u)+laneField(spec,half,w,j+1,u))*.5
 const t=clamp(u/21,0,1),f=clamp((approachEnd-u)/14,0,1)
 return mix(lateral,lateral<0?-v:v,t*t*(3-2*t)*f*f*(3-2*f))
}
function pilotPaint(g,r,hair){
 const paint='#fffdf2',tar='#60696d',mixRed='#a25754'
 const footprints=[]
 const polygon=(points,color)=>{
  if(!g){footprints.push(points.map(([x,z])=>[x,z]));return}
  g.fillStyle=color;g.beginPath()
  for(let [x,z] of points)g.lineTo(x,z)
  g.closePath();g.fill()
 }
 const mark=(pts,color,w,dash=[])=>{
  g.beginPath();g.lineWidth=w;g.strokeStyle=color;g.setLineDash(dash)
  for(let [x,z] of pts)g.lineTo(x,z)
  g.stroke();g.setLineDash([])
 }
 const stopPoints=[]
 const arms=r.arms.map(b=>{
  const at=approachAt(r,b),s=b.survey,d=hypot(s.node[0]-r.x,s.node[1]-r.z)
  const incoming=s.lanes.reduce((n,t)=>n+t[0],0),half=b.w/2
  const edge=u=>laneField(s,half,incoming,0,u)
  function strip(a,c,v,w,col){
   const points=[]
   for(let k=a;k<c;k+=1.6)points.push(at(k,v(k)))
   points.push(at(c,v(c)),at(c,w(c)))
   for(let k=c-1.6;k>a;k-=1.6)points.push(at(k,w(k)))
   points.push(at(a,w(a)))
   polygon(points,col)
  }
  strip(0,approachEnd,edge,()=>half-.05,tar)
  stopPoints.push(at(d,edge(d)),at(d,half))
  return {at,s,d,b,half,incoming,edge,strip}
 })
 stopPoints.sort((a,b)=>Math.atan2(a[1]-r.z,a[0]-r.x)-Math.atan2(b[1]-r.z,b[0]-r.x))
 polygon(stopPoints,tar)
 if(!g)return footprints
 // Faint lane guides through the box. No duplicate centre stripes in it.
 for(let {at,s,d,b,half,incoming,edge,strip} of arms){
  const start=d+6.04,stop=d+5.61,exitCount=s.lanes.length-1
  for(let k=1;k<exitCount;k++){
   const v=half*k/exitCount
   const out=[]
   for(let u=d+4.61;u<=approachEnd;u+=1.28)out.push(at(u,v))
   mark(out,paint,hair,[3.2,5])
   if(k<3)mark([at(.05,v),at(d-4.52,v)],'#d6dbd7',max(.108,hair*.74),[1.55,2.24])
  }
  const field=j=>u=>laneField(s,half,incoming,j,u)
  for(let j=0;j<s.lanes.length;j++){
   if(s.lanes[j][2])strip(start,start+s.red,field(j),field(j+1),mixRed)
  }
  let t=0
  const path=(u,c,v)=>{let p=[];for(let l=u;l<c;l+=1.13)p.push(at(l,v(l)));p.push(at(c,v(c)));return p}
  for(let j of [-1,1])mark(path(d+4.31,approachEnd,()=>j*.17),'#fac655',max(.139,hair))
  mark(path(42,approachEnd,u=>edge(u)+.2),'#ffce65',hair)
  const v0=-incoming
  // Two zebra banks separated by the blue strip visible on all four arms.
  strip(d-4.28,d+4.28,edge,()=>half,'#656e70')
  strip(d-.59,d+.59,edge,()=>half,'#376e93')
  for(let v=v0+.33;v<half-.55;v+=1.07){
   for(let side of [-1,1]){
    let mid=d+side*2.46
    strip(mid-1.72,mid+1.72,()=>v,()=>v+.52,paint)
   }
  }
  strip(stop,stop+.43,()=>v0+.14,()=>-.18,paint)
  // Outbound speed paint. Scale the glyph in the travel direction.
  function roadText(u,v,txt,dir=1){
   const [x,z,a]=at(u,v)
   g.save();g.translate(x,z);g.rotate(a+dir*PI/2);g.scale(1,2.36)
   g.fillStyle=paint;g.font='bold 1.54px "Arial",sans-serif'
   g.textAlign='center';g.textBaseline='middle';g.fillText(txt,0,0,2.21);g.restore()
  }
  const speedAt={north:39,south:42,west:85,east:38}[s.k]
  for(let j=0;j<exitCount;j++)roadText(speedAt,half*(j+.5)/exitCount,'50')
  if(s.k==='north')for(let j=0;j<s.lanes.length;j++){
   const u=64,v=(field(j)(u)+field(j+1)(u))/2
   mark([at(u-2.3,v),at(u,v-.74),at(u+2.3,v),at(u,v+.74),at(u-2.3,v)],paint,.17)
  }
  for(let j=0;j<s.lanes.length;j++){
   let [w,arrow,red]=s.lanes[j],v=v0+t+w/2
   if(j){
    const lane=field(j),last=j===s.lanes.length-1
    if(s.k==='east'){
     const zig=[]
     for(let h=0;h<=16;h++)zig.push(at(start+h*2.12,lane(start+h*2.12)+(h%2?.30:-.30)))
     mark(zig,paint,hair)
    }else mark(path(start,start+26,lane),paint,hair)
    mark(path(start+(s.k==='east'?33.92:26),last?approachEnd-9:approachEnd,lane),paint,hair,last?[1.1,.86]:[3.07,4.74])
   }
   g.save()
   const [x,z,a]=at(start+7.68,v)
   g.translate(x,z);g.rotate(a);g.fillStyle=paint
   // Direction of travel is towards negative X. Positive Z is driver's left.
   g.fillRect(-.72,-.134,3.31,.268)
   if(arrow.includes('S'))polygon([[-2.65,0],[-.56,-.49],[-.83,0],[-.56,.49]],paint)
   if(arrow!=='S'){
    g.scale(1,arrow==='L'?1:-1)
    polygon([[.93,-.12],[-.27,.65],[-.12,1.01],[-1.68,1.02],[-.98,-.02],[-.75,.38],[.4,-.13]],paint)
   }
   g.restore()
   if(s.legend&&red&&j<3){
    for(let k=0;k<2;k++){
     let [u,l,a]=at(start+24+3.15*k,v)
     g.save();g.translate(u,l);g.rotate(a-PI/2);g.scale(1,1.93)
     g.fillStyle=paint;g.font='900 1.24px "Malgun Gothic",sans-serif';g.textAlign='center';g.textBaseline='middle'
     g.fillText(s.legend[k],0,0,2.56);g.restore()
    }
   }
   t+=w
  }
  if(s.k==='west'){
   const [x,z,a]=at(68,-1.48)
   g.save();g.translate(x,z);g.rotate(a)
   mark([[2.2,-.22],[-.77,-.22],[-1.3,.1],[-1.35,.59],[-.88,.99],[.34,.99]],paint,.218)
   polygon([[1.26,.99],[.11,.55],[.11,1.42]],paint);g.restore()
  }
 }
 for(let a of pilotSite.islands){
  let pts=[a.slice(0,2),a.slice(2,4),a.slice(4)]
  polygon(pts,'#cbbfac');mark([...pts,pts[0]],'#ffdb70',.24)
 }
 // Short secondary crossings on the slip lanes are perpendicular to travel.
 for(let j of [1126,1127,1128,1129]){
  let a=D.roads[j][2],x=a[2],z=a[3],heading=Math.atan2(a[5]-a[1],a[4]-a[0])
  g.save();g.translate(x,z);g.rotate(heading)
  for(let k=-2;k<=2;k++){g.fillStyle=paint;g.fillRect(-1.08,k*.895-.2,2.16,.4)}
  g.fillStyle='#548faa';g.fillRect(1.18,-2.18,.58,4.36);g.restore()
 }
}
// Discard generated trees that were planted on the wider turn pockets or in a crossing.
// Use the exact same four sweeps and intersection as pilotPaint. Never move a building.
function trimPilotTrees(r){
 const surfaces=pilotPaint(null,r)
 function touches(ring,x,z,pad){
  let inside=false
  for(let k=0,l=ring.length-1;k<ring.length;l=k++){
   const [u,v]=ring[l],[a,b]=ring[k],dx=a-u,dz=b-v
   if((v>z)!==(b>z)&&x<u+dx*(z-v)/dz)inside=!inside
   let t=clamp(((x-u)*dx+(z-v)*dz)/(dx*dx+dz*dz||1),0,1)
   if(hypot(x-u-t*dx,z-v-t*dz)<pad)return true
  }
  return inside
 }
 for(let j=TREES.length-1;j>=0;j--){
  const [x,z,size]=TREES[j],d=hypot(x-r.x,z-r.z)
  if(d<104&&(d<29||surfaces.some(p=>touches(p,x,z,max(.68,.48*size)))))TREES.splice(j,1)
 }
}
function pilotFittings(r){
 for(let a of pilotSite.islands){
  const x=(a[0]+a[2]+a[4])/3,z=(a[1]+a[3]+a[5])/3,y=altitude(x,z)
  const ring=[0,2,4].map(k=>[a[k],altitude(a[k],a[k+1])+.155,a[k+1]])
  join(ring.map(([x,y,z])=>[x,y-.25,z]),ring,slate);tri(...ring,stone)
  box(x,y+.14,z,.087,1.73,.087,silverPaint)
  const e={x,z,dx:(x-r.x)/hypot(x-r.x,z-r.z),dz:(z-r.z)/hypot(x-r.x,z-r.z)}
  for(let side of [-1,1])board({...e,dx:e.dx*side,dz:e.dz*side},0,y+1.46,.72,.72,.061,{index:-1,venue:'keepRight'})
 }
 for(let b of r.arms){
  const s=b.survey,at=approachAt(r,b)
  // Letters and sign colours from the south and west panoramas. Heights estimated.
  if(s.k==='south'){
   const [x,z,a]=at(41,-15.88),y=altitude(x,z)
   box(x,y-.22,z,.205,8.16,.205,steel,a)
   const [X,Z]=at(41,-12.45)
   for(let h of [5.67,7.33]){
    const [u,v]=at(40.82,-12.98)
    box(u,y+h,v,.18,.13,5.95,silverPaint,a)
   }
   box(X,y+5.25,Z,.14,2.52,5.07,slate,a)
   board({x:X,z:Z,dx:-sin(a),dz:cos(a)},0,y+5.3,5,2.42,.092,{index:-1,venue:'muwang-guide'})
  }
  if(s.k==='west'){
   const [x,z,a]=at(86,11.15),y=altitude(x,z)
   box(x,y-.14,z,.102,4.08,.102,steel,a)
   board({x,z,dx:sin(a),dz:-cos(a)},0,y+3.29,1.12,1.12,.072,{index:-1,venue:'speed50'})
  }
  if(s.k==='north'||s.k==='south'){
   for(let u=25;u<s.rail;u+=3.11){
    let [x,z,a]=at(u),y=altitude(x,z)
    box(x,y-.04,z,.133,.79,.133,red,a)
    for(let h of [.42,.61])box(x,y+h,z,.139,.07,.139,white,a)
   }
   for(let u=s.rail;u<96;u+=2.3){
    let [x,z,a]=at(u),y=altitude(x,z)
    box(x,y-.04,z,.12,.953,.12,black,a)
    for(let h of [.26,.55,.79])box(x,y+h,z,2.32,.033,.045,steel,a)
    for(let h of [.59,.81])box(x,y+h,z,.131,.075,.131,yellow,a)
   }
  }
 }
}

// Signs were read on the 2024 panorama. Their typography is a reconstruction.
// Store database signs are retained on the other sides.
function pilotFacade(i,face,y,h,f){
 const electronics=i===6342,clinic=i===7188,eld=i===7334
 const B=y-h,panelsAt=electronics?[1,2]:clinic?[1]:eld?[1]:[10]
 for(let j of panelsAt){
  const e=sectionOf(face,j);let w=e.l
  const [p,b,t,c]=facadeKit(i,e,B)
  const cladding=electronics?swatch('505256'):clinic?swatch('e1d7be'):eld?swatch('e0ddd6'):swatch('86a2ac')
  // Keep the last 40 cm of decorative cladding clear of the surveyed street corner.
  p(0,0,eld?w-.8:w,h,cladding,.041)
  if(electronics){
   c(0,.18,w-.41,5.54,round(w/1.36),3,1,.123)
   b(0,5.5,w,.49,ivoryMetal,.203)
   for(let v=6.6;v<h;v+=1.53)p(0,v,w,.053,swatch('68686b'),.107)
   for(let u=1;u<w;u+=2.2)p(u-w/2,6,.042,h-6,swatch('69696d'),.111)
   if(j===1){
    b(0,6.18,w-.41,3.29,porcelain,.31)
    board(e,0,B+6.29,w-.65,3.03,.34,{index:i,venue:'전자랜드 세일'})
    board(e,0,B+13.4,w-.77,2.21,.191,{index:i,venue:'전자랜드 POWER CENTER'})
    b(0,.11,5.38,3.85,glaze,.252);b(0,3.75,5.76,.26,porcelain,.51)
   }
   b(0,h-.28,w,.31,aluminium,.17)
  }else{
   let pitch=h/f
   if(eld)w-=.88
   for(let k=1;k<f;k++){
    const z=k*pitch
    c(0,z+.15,w-.37,pitch-1.16,max(3,round(w/1.65)),1,clinic?1:0,.132)
    p(0,z+pitch-1,w,.96,cladding,.175)
    for(let q=1;q<=4;q++)p(w*(q/5-.5),z,.26,pitch,cladding,.188)
   }
   if(clinic){
    c(-w*.31,pitch,w*.358,h-pitch-1.05,4,9,2,.202)
    for(let [v,s] of [[h-3.91,'정형외과'],[h-7.76,'내과']])board(e,-w*.31,B+v,w*.33,1.59,.27,{index:i,venue:s})
    b(0,.11,w-.27,3.61,glaze,.211)
    board(e,2.74,B+2.59,8.34,1.16,.284,{index:i,venue:'하나로약국'})
   }else if(eld){
    for(let [k,s] of [[2,'BODY STAR GYM'],[1,'명륜진사갈비']]){
     b(0,k*pitch+.09,w*.82,1.58,charred,.221)
     board(e,0,B+k*pitch+.21,w*.75,1.29,.248,{index:i,venue:s})
    }
   }
  }
 }
}
function railPost(x,y,z){
 box(x,y+.155,z,.109,.807,.109,tire)
 for(let h of [.39,.75])box(x,y+h,z,.115,.072,.115,yellow)
}
const railTranslations=[]
function setRail(x,y,z){
 // Software and headless validation use the very same source geometry.
 if(typeof gl==='undefined'||!gl)railPost(x,y,z)
 else railTranslations.push(x,y,z)
}
