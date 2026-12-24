// Geometry comes from the building layer. Surface interpretation is separated
// from inferred site plans in campuses.js. Do not install signs on unrelated lots.
const schoolWings=new Map(),campusViews=[]
const campusIds=new Map(D.buildings.map((b,i)=>[b[2]+','+b[3],i]))
for(let [name,source,outline,keys,field,paths,garden] of campusPlans){
 const ids=keys.map(k=>campusIds.get(k.join(','))??originalCentres.get(k.join(','))).filter(k=>k!=null&&!retiredParts.has(k))
 if(!ids.length)continue
 const site={name,source,outline,field,paths,ids}
 if(garden)TREES.push(...garden)
 campusViews.push(site)
 for(let i of ids)schoolWings.set(i,site)
}
function schoolGround(g,near,line,density){
 for(const {field,paths,outline,source} of campusViews){
  if(!near(extents(outline)))continue
  if(source==='youngman')ymGround(g,near,line,density)
  if(source==='sky-layout'){
   line(outline,0,'#9fac81',true)
   g.save()
   let u=0,v=0,n=outline.length/2
   for(let j=0;j<outline.length;j+=2){u+=outline[j]/n;v+=outline[j+1]/n}
   g.translate(u,v);g.scale(.928,.928);g.translate(-u,-v)
   line(outline,0,'#c3bfad',true)
   g.restore()
  }
  for(const way of paths){
   line(way,4.22,'#dfd9c8');line(way,3.54,'#8f9491')
   if(density>1.3)line(way,.067,'#ddd5bc')
  }
  if(!field)continue
  const [x,z,w,h,a,type]=field,turf=type==='turf',track=type==='track'
  g.save();g.translate(x,z);g.rotate(a)
  const rect=(u,v,W,H,color)=>{g.fillStyle=color;g.fillRect(u-W/2,v-H/2,W,H)}
  rect(0,0,w+2.2,h+2.2,track?'#5c84ab':turf?'#708b66':'#cab495')
  rect(0,0,w,h,turf?'#52805e':track?'#9e9c65':'#d9bc93')
  if(turf)for(let k=0;k<10;k+=2)rect((k-4.5)*w/10,0,w/10,h,'#5a8966')
  g.lineWidth=clamp(.87/density,.117,.33);g.strokeStyle=turf?'#f5f1da':'#fff9e1aa'
  const W=w*.915,H=h*.889
  if(w>34){
   g.strokeRect(-W/2,-H/2,W,H);g.beginPath();g.moveTo(0,-H/2);g.lineTo(0,H/2);g.stroke()
   g.beginPath();g.arc(0,0,H*.151,0,TAU);g.stroke()
   for(let sign of [-1,1]){
    g.strokeRect(W*.5*sign,-H*.249,-sign*W*.155,H*.498)
    g.strokeRect(W*.5*sign,-H*.127,-sign*W*.067,H*.254)
    rect(W*.39*sign,0,.37,.37,'#f3f1dd')
   }
  }
  g.restore()
 }
}
function schoolObjects(){
 for(let {field,paths,source} of campusViews){
  if(!field)continue
  const [x,z,w,h,a,type]=field
  if(w<35)continue
  const c=cos(a),s=sin(a)
  function post(u,v,y0,W,H,D,m){
   let X=x+c*u-s*v,Z=z+s*u+c*v
   box(X,altitude(X,Z)+y0,Z,W,H,D,m,a)
  }
  const span=min(6.8,h*.21)
  for(let dir of [-1,1]){
   let u=dir*w*.4575
   for(let end of [-1,1])post(u,end*span/2,-.09,.128,2.33,.128,porcelain)
   post(u,0,2.17,.14,.14,span+.12,white)
   post(u+dir,0,.05,.12,.12,span,porcelain)
   if(source==='sky-layout'){
    for(let k=-7;k<=7;k++)post(u+dir*.9,k*span/14,.07,.031,1.83,.031,frostTrim)
    for(let j=1;j<=6;j++)post(u+dir*.9,0,.3*j,.03,.03,span,frostTrim)
   }
  }
 }
}
function schoolWing(i,face,y,h,f){
 const {name,ids,field,source}=schoolWings.get(i),main=i===ids[0],b=D.buildings[i]
 const edges=face.map((_,j)=>sectionOf(face,j)).sort((a,b)=>b.l-a.l)
 const grade=name.includes('초등')?0:name.includes('중학')?1:2
 const gym=/체육관|강당|예인관/.test(b[1]),floorH=h/f,B=y-h
 const stone=swatch(['e9dfcb','e4ded0','d5d1c4'][grade]),brick=swatch(['bd7350','965743','855049'][grade])
 const schoolRoof=swatch(gym?'497c9d':name==='익산지원중학교'?'9b5548':grade===0?'809d8d':'9da4a0')
 if(name==='이리동남초등학교'&&main){
  const a=-.092
  for(let j of [-1,1])sunBank(b[2]+cos(a)*j*15.8,y+.13,b[3]+sin(a)*j*15.8,28.7,5.45,a,18)
 }
 if(name==='이리동중학교'&&gym)sunBank(b[2],y+.15,b[3],46,5.36,b[12],25)
 const mesh=b[9],p=b[8]
 const at=j=>[p[2*j],y+.095,p[2*j+1]]
 for(let k=0;k<mesh.length;k+=3)tri(at(mesh[k]),at(mesh[k+1]),at(mesh[k+2]),schoolRoof)
 let target=edges[0]
 if(field)target=edges.slice().sort((a,b)=>score(b)-score(a))[0]
 function score(e){let dx=field[0]-e.x,dz=field[1]-e.z;return e.l*(1+.53*(dx*e.dz-dz*e.dx)/max(1,hypot(dx,dz)))}
 for(const e of edges){
  if(e.l<4)continue
  const w=e.l
  segmentPanel(e,0,B-.31,w,h+.32,stone,.067)
  normalStrip(e,0,y-.21,w,.58,.24,creamAsh,-.19)
  const modules=clamp(round(w/5.93),1,22),sw=w/modules
  if(w<7||w<edges[0].l*.18)continue
  for(let k=0;k<(gym?1:min(6,f));k++){
   const level=gym?h:floorH,lo=B+(gym?.58:.255)*level+k*level
   const wh=level*(gym?.224:.55)
   segmentPanel(e,0,lo-.23,w,.23,brick,.095)
   for(let j=0;j<modules;j++){
    const u=(j+.5)*sw-w/2
    segmentPanel(e,u,lo,sw*.878,wh,azureGlass[(j+k)%3+3],.105)
    for(let r=1;r<4;r++)segmentPanel(e,u+(r/4-.5)*sw*.878,lo,.072,wh,aluminium,.132)
    segmentPanel(e,u,lo+wh*.74,sw*.88,.06,frostTrim,.139)
   }
  }
  for(let j=0;j<=modules;j+=2)normalStrip(e,(j/modules-.5)*(w-.42),B+.22,.385,h-.19,.154,brick,.032)
 }
 const e=target,w=min(e.l*.78,14.3)
 if(main&&e.l>24){
  const length=min(7.6,e.l*.28)
  normalStrip(e,0,y-1.21,length,2.89,3.72,stone,-3.68)
  normalStrip(e,0,y+1.68,length+.43,.21,4.22,brick,-3.92)
  for(let j of [-1,1])normalStrip(e,length*.58*j,B,.71,h+.63,.32,brick,-.1)
  if(source==='sky-layout'){
   for(let j of [-1,1])normalStrip(e,j*min(e.l*.30,12),B+.01,3.43,.46,.76,veil,.03)
  }
 }
 if(main&&w>3){
  normalStrip(e,0,y-1.12,w+.4,1.78,.26,porcelain,.09)
  board(e,0,y-.99,w,1.52,.374,{index:i,siteText:name,ink:'#1a4345'})
  const span=min(6,e.l*.67)
  segmentPanel(e,0,B,span,2.75,azureGlass[1],.27)
  for(let j=-2;j<=2;j++)segmentPanel(e,span*j/4,B,.086,2.75,aluminium,.295)
  normalStrip(e,0,B+2.74,span+.42,.3,source==='sky-layout'?1.54:.42,brick,.07,stone)
 }
}
