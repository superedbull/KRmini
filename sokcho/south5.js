// Images, location references and limits in south5.md.
// Offsets are positive to the right of an eastbound driver.
const south5Street=(()=>{
 const {cheongdae,oncheon}=ST.south5,road=id=>D.roads[id][2]
 const main=road(cheongdae),[x,z,u,v]=road(oncheon)
 const ang=Math.atan2(main[3]-main[1],main[2]-main[0])
 const ca=cos(ang),sa=sin(ang),a=Math.atan2(v-z,u-x)
 const at=(d,l)=>[main[0]+d*ca-l*sa,main[1]+d*sa+l*ca]
 const on=(d,l)=>[u+d*cos(a)-l*sin(a),v+d*sin(a)+l*cos(a)]
 const gold='#f7bd2e',whiteLine='#fffde9',brick='#b87662'
 if(sourceWidths)ST.points=ST.points.filter(p=>p[5]!=='south5')
 function pose(route,s,t,raw,p,j){
  // Blend both segment normals and offsets across vertices. The left-turn
  // pocket at Soya is kept clear of straight traffic in each direction.
  const offset=q=>{
   if(sourceWidths)return laneOffset(q,t)
   const lane=t.lane%2
   if(route.id===7&&q.n===6&&q.w===24.8)return t.sign*(3.15+3.62*lane)
   if(route.id===77&&q.n===5)return t.sign*(4.4+4.4*lane)
   return laneOffset(q,t)
  }
  const angle=q=>Math.atan2(q.dz,q.dx)
  const prev=route.a[j-1],next=route.a[j+1]
  const d=s-p.s,L=min(14,p.l/2)
  const q=d<L?prev:d>p.l-L?next:null
  const b=q ? .5*smooth(1-min(d,p.l-d)/L):0
  const dir=q?mix(angle(p),angle(q),b):angle(p)
  const shift=q?mix(offset(p),offset(q),b):offset(p)
  return [p.x+p.dx*d-sin(dir)*shift,p.z+p.dz*d+cos(dir)*shift,dir,false]
 }
 function draw(g,stroke,density){
  if(sourceWidths)return
  g.save();g.lineCap='butt';g.lineJoin='round'
  const strip=(p,l,r,h,w,c,dash)=>stroke([...p(l,h),...p(r,h)],0,w,c,dash)
  // Cover the previous white crossovers across the two fork noses.
  stroke(main,0,24.8,roadAsphalt)
  strip(at,-8,2,0,24.8,roadAsphalt)
  for(const side of [-1,1]){
   const runs=side<0?[[70,250],[263,302]]:[[70,272]]
   for(const [lo,hi] of runs){
    strip(at,lo,hi,side*14.02,3.12,brick)
    strip(at,lo,hi,side*12.49,.29,'#d6d3c7')
    if(density>.55)strip(at,lo,hi,side*12.11,.17,gold)
   }
   strip(at,0,302,side*1.26,.22,'#cbc9b7')
  }
  strip(at,-5,303,0,2.37,'#738449')
  if(density>.55){
   for(const side of [-1,1]){
    strip(at,-4,302,side*1.52,.16,gold)
    for(const offset of [4.98,8.59])strip(at,0,302,side*offset,.16,whiteLine,[3,5])
    // Tapered exclusion zone between the through lanes and slip lane.
    const edge=(s,k)=>at(s,side*(9.42+(1-s/48)*k))
    stroke([...edge(0,0),...edge(48,0),...edge(0,4.05)],0,.2,whiteLine)
    for(let t=1;t<44;t+=3.35)stroke([...edge(t,0),...edge(t+2,4.05)],0,.39,whiteLine)
   }
   stroke([...at(272,12.08),...at(299,14.6)],0,.19,whiteLine)
   for(let t=275;t<299;t+=3)stroke([...at(t,12.0),...at(t+1.4,12+(t-272)*.094)],0,.34,whiteLine)
   // Side-road crossing at the north curb, outside through traffic.
   for(let d=254;d<261;d+=1.04)strip(at,d,d+.5,-14.37,3.37,whiteLine)
  }
  // Do not cover the generic four-arm junction. Only the western arm
  // gains a left pocket. Its incoming lanes are left/straight/shared.
  for(const side of [-1,1]){
   strip(on,-54,-13,12.23*side,2.34,brick)
   strip(on,14,85,10.97*side,2.31,brick)
  }
  if(density>.55){
   strip(on,-67,-15.75,0,22,roadAsphalt)
   for(const side of [-1,1]){
    const path=[...on(-67,.17*side),...on(-48,-2.2+.17*side),...on(-15.75,-2.2+.17*side)]
    stroke(path,0,.15,gold)
    strip(on,-67,-15.75,10.74*side,.19,gold)
   }
   for(const h of [-6.6,2.2,6.6]){
    const start=h<0?-5.5:h>5?5.5:0
    stroke([...on(-67,start),...on(-48,h),...on(-29,h)],0,.145,whiteLine,[3,4])
    strip(on,-29,-15.75,h,.15,whiteLine)
   }
   strip(on,-16.46,-15.90,4.4,12.9,whiteLine)
   for(const h of [0,4.4,8.8]){
    const line=(q,w)=>stroke(q.flatMap(([s,d])=>on(s,h+d)),0,w,whiteLine)
    line([[-26,0],[-22.24,0]],.34)
    if(h!==0)line([[-23.43,-.61],[-21.74,0],[-23.43,.61]],.34)
    if(h!==4.4){
     const k=h===0?-1:1
     line([[-24.81,0],[-23.3,k],[-22.44,k]],.29)
     line([[-22.52,k*.52],[-21.96,k],[-22.87,k*1.31]],.29)
    }
   }
   for(const side of [-1,1])strip(on,15,66,side*.19,.14,gold)
  }
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const leaf=swatch('738746 64833b 81743c 829675'),blue=swatch('324e73'),post=swatch('e86935')
  for(let d=0;d<303;d+=2.9){
   const [X,Z]=at(d,0),y=altitude(X,Z)
   box(X,y-.18,Z,2.98,.66,1.83,leaf,ang,2.87,1.61)
   if(round(d/2.9)%4===1){
    box(X,y+.32,Z,.13,.85,.13,wood,ang)
    box(X,y+.89,Z,1.91,.55,1.29,leaf,ang,2.16,1.57)
   }
  }
  for(const side of [-1,1]){
   for(let d=3;d<=25;d+=4){
    const [X,Z]=at(d,side*10.46),y=altitude(X,Z)
    box(X,y-.06,Z,.12,.94,.12,post)
    box(X,y+.56,Z,.127,.14,.127,white)
   }
   for(let d=74;d<286;d+=32){
    if(d>245&&d<270)continue
    const [X,Z]=at(d,side*13.44),y=altitude(X,Z)
    box(X,y-.16,Z,.24,2.31,.24,blue)
    box(X,y+2.11,Z,.148,5.24,.148,steel)
    const [U,V]=at(d,side*11.56)
    stroke3([X,y+7.17,Z],[U,y+7.48,V],.084,steel)
    box(U,y+7.32,V,.24,.18,.81,warm,ang)
   }
  }
  for(let d=20;d<51;d+=3.25){
   const [X,Z]=on(d,0),y=altitude(X,Z)
   box(X,y-.08,Z,.12,.87,.12,post)
   box(X,y+.56,Z,.13,.11,.13,white)
  }
  // Riverside banner frames, with no unverified advertisements.
  for(const d of [-24,-31,-38]){
   const [X,Z]=on(d,13.58),y=altitude(X,Z)
   for(const s of [-3,3]){
    const [p,q]=on(d+s,13.58)
    box(p,y-.17,q,.12,3.93,.12,steel,a)
   }
   box(X,y+3.43,Z,6.18,.31,.11,blue,a)
   for(let k=0;k<5;k++)box(X,y+.49+k*.59,Z,5.91,.51,.074,[cream,steel,white,blue,cream][k],a)
  }
  // Dreamville Motel, observed stone bands and recessed vertical glazing.
  // Keep the registered outline, height and existing shop panel.
  const b=D.buildings[10864],top=roofs[10864]
  const face=Array.from({length:b[13]},(_,j)=>[b[8][2*j],top,b[8][2*j+1]])
  const stoneBand=swatch('b8aea0')
  for(const j of [5,9]){
   const e=sectionOf(face,j)
   for(let k=1;k<=b[5];k++)normalStrip(e,0,top-.34-(k-1)*b[4]/b[5],e.l,.31,.21,stoneBand,.065)
  }
  const e=sectionOf(face,7)
  normalStrip(e,0,top-b[4]+.51,e.l,b[4]-.76,.124,storeGlass,.064)
 }
 return {draw,build,pose,bounds:{x:-930,z:180,u:395,v:1220}}
})()
