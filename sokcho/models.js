// Simple landmark models. Sizes without a registered height are estimates.
healthIds.clear();estatePlans.clear();estatePatterns.length=0;colorPlans.length=0 // Iksan-only styles
const lightWhite=paint('f8f7f1'),lightRed=paint('cf3b2c'),granite=paint('a9a596 a9a596 a39c8c dfe5e8'),darkRock=paint('6f7069 6f7069 6c6a62 c9d2d6')
const tileRoof=paint('3f4a50 3f4a50 3f4a50 dfe7ea'),redPillar=paint('9c3f2e'),greenBeam=paint('3f7a68'),bridgeRed=paint('d0402f'),bridgeBlue=paint('2f6fb0'),deckGrey=paint('8b9294')
const nearestBuilding=(x,z,r)=>{let best=-1;D.buildings.forEach((b,i)=>{const d=hypot(b[2]-x,b[3]-z);if(d<r){r=d;best=i}});return best}
const sight=name=>SIGHTS.find(s=>s.name===name)
const expoTower=D.buildings.findIndex(b=>b[1].includes('EXPO상징탑')),hakmu=nearestBuilding(sight('학무정').x,sight('학무정').z,4)
const replacedByModel=new Set([expoTower,hakmu].filter(i=>i>=0))

// Keep trees out of the viewpoints.
for(const [x,z,r] of [[sight('청대산').x,sight('청대산').z,34],...SCENES.map(([,,lon,lat])=>[...loc(lon,lat),14])])for(let i=TREES.length-1;i>=0;i--)if(hypot(TREES[i][0]-x,TREES[i][1]-z)<r)TREES.splice(i,1)

// Seorak and Geumgang bridges. The deck height is an estimate; the axis is the V-World centreline.
const bridgeRoute=routes.filter(r=>r.name==='설악금강대교로'&&!r.one).sort((a,b)=>b.len-a.len)[0]
const deckTop=13.5
function deckLevel(z){return deckTop*smooth(clamp((z+1420)/190,0,1))*smooth(clamp((-330-z)/190,0,1))}
function deckLift(path,x,z){return path===bridgeRoute?max(0,deckLevel(z)-altitude(x,z)):0}
ST.points=ST.points.filter(([k,x,z])=>nearestAlong(bridgeRoute,x,z)[1]>bridgeRoute.w*.5+3||deckLevel(z)<1)
function bridges(){
 const step=9
 let prev=null
 for(let s=0;s<=bridgeRoute.len;s+=step){
  const [x,z,a]=along(bridgeRoute,s),y=deckLevel(z)
  if(y-altitude(x,z)<.5){prev=null;continue}
  const w=bridgeRoute.w*.5+.7,side=(u,h)=>[x-sin(a)*u,y+h,z+cos(a)*u]
  const now={road:[side(-w,.06),side(w,.06)],low:[side(-w,-1.5),side(w,-1.5)],rail:[side(-w,1.05),side(w,1.05)],mid:side(0,.09)}
  if(prev){
   quad(prev.road[0],prev.road[1],now.road[1],now.road[0],deckGrey)
   quad(prev.low[0],prev.low[1],now.low[1],now.low[0],slate,.7)
   for(const j of [0,1]){
    quad(prev.low[j],prev.road[j],now.road[j],now.low[j],stone)
    quad(prev.road[j],prev.rail[j],now.rail[j],now.road[j],lightWhite,.95)
   }
   stroke3(prev.mid,now.mid,.12,yellow,4)
  }
  prev=now
  if(round(s/step)%4===0&&y>4)for(const u of [-w*.6,w*.6])box(x-sin(a)*u,min(altitude(x,z),0)-3,z+cos(a)*u,1.7,y+1.6-min(altitude(x,z),0),1.7,stone,a)
 }
 // One steel arch over each navigation span.
 for(const [mid,half,rise,colour] of [[-618,62,21,bridgeRed],[-1064,72,23,bridgeBlue]]){
  const [s]=nearestAlong(bridgeRoute,776,mid)
  for(const q of [-1,1]){
   let last=null
   for(let j=0;j<=18;j++){
    const t=j/9-1,[x,z,a]=along(bridgeRoute,s+t*half),u=q*(bridgeRoute.w*.5+.3),y=deckLevel(z)
    const p=[x-sin(a)*u,y+rise*(1-t*t),z+cos(a)*u]
    if(last)stroke3(last,p,.62,colour,5)
    if(j%2===0&&j&&j<18)stroke3([p[0],y,p[2]],p,.11,lightWhite,3)
    last=p
   }
  }
 }
}
function boulder(x,y,z,w,h,d,m,s){
 const rows=[[-.25,.86],[.2,1],[.62,.83],[.9,.45]].map(([t,r],k)=>ring(x,y+h*t,z,w*r,d*r,9,s+k*.21).map((p,j)=>{const v=.84+.3*hashUnit(floor(s*977)+j*13+k*5);return [x+(p[0]-x)*v,p[1],z+(p[2]-z)*v]}))
 for(let k=1;k<rows.length;k++)join(rows[k-1],rows[k],m,.9+.05*k)
 const top=rows.at(-1),peak=[x,y+h,z]
 for(let j=0;j<9;j++)tri(top[j],top[(j+1)%9],peak,m)
}
function pavilion(x,z,r,n,base=0){
 const y=altitude(x,z)+base
 join(ring(x,min(altitude(x,z),0)-1,z,r*1.12,r*1.12,n),ring(x,y+.55,z,r*1.12,r*1.12,n),granite);disk(x,y+.55,z,r*1.12,r*1.12,granite,n)
 for(const [a,,b] of ring(x,0,z,r*.86,r*.86,n))box(a,y+.5,b,.32,3.1,.32,redPillar)
 join(ring(x,y+3.3,z,r*.93,r*.93,n),ring(x,y+3.75,z,r*.98,r*.98,n),greenBeam)
 const eaves=ring(x,y+3.7,z,r*1.42,r*1.42,n),up=ring(x,y+5.1,z,r*.62,r*.62,n),peak=[x,y+6.5,z]
 join(eaves,up,tileRoof);for(let j=0;j<n;j++)tri(up[j],up[(j+1)%n],peak,tileRoof)
 box(x,y+6.3,z,.42,.75,.42,granite)
}
function lighthouse(x,z,h,m,base=altitude(x,z)){
 join(ring(x,min(base,0)-2,z,h*.26,h*.26,12),ring(x,base+.7,z,h*.26,h*.26,12),stone);disk(x,base+.7,z,h*.26,h*.26,stone,12)
 join(ring(x,base+.6,z,h*.135,h*.135,12),ring(x,base+h*.76,z,h*.09,h*.09,12),m)
 join(ring(x,base+h*.76,z,h*.15,h*.15,12),ring(x,base+h*.8,z,h*.15,h*.15,12),m);disk(x,base+h*.8,z,h*.15,h*.15,m,12)
 glow=.7;join(ring(x,base+h*.8,z,h*.08,h*.08,8),ring(x,base+h*.92,z,h*.08,h*.08,8),glass);glow=0
 spire(x,base+h*.92,z,h*.11,h*.1,m,8)
}
function ferrisWheel(x,z,a){
 const g=altitude(x,z),R=29,Y=g+36,c=cos(a),s=sin(a),pt=(u,v,w)=>[x+u*c-w*s,Y+v,z+u*s+w*c]
 for(const w of [-1.5,1.5]){
  for(let j=0;j<36;j++){
   const p=j*TAU/36,q=(j+1)*TAU/36
   stroke3(pt(R*cos(p),R*sin(p),w),pt(R*cos(q),R*sin(q),w),.26,lightWhite,4)
   if(j%2===0)stroke3(pt(0,0,w*1.4),pt(R*cos(p),R*sin(p),w),.08,lightWhite,3)
  }
  for(const u of [-15,15])stroke3(pt(u,-35.5,w*4.4),pt(0,0,w*1.6),.62,lightWhite,6)
 }
 stroke3(pt(0,0,-3),pt(0,0,3),1.3,silverPaint,10)
 for(let j=0;j<36;j++){
  const p=(j+.5)*TAU/36,[X,H,Z]=pt((R+1.5)*cos(p),(R+1.5)*sin(p),0)
  box(X,H-1.2,Z,2,2.3,2,j%3?glass:skyblue,a,1.7,1.7,lightWhite)
 }
}
function landmarkModels(){
 bridges()
 const L=sight('속초등대전망대'),[lx,lz]=loc(128.600269,38.213621)
 lighthouse(lx,lz,19,lightWhite)
 for(const [lon,lat,h,m] of [[128.6133889,38.1981389,12,lightWhite],[128.6031944,38.2035,11,lightRed],[128.6089722,38.1934167,10,lightWhite],[128.6005833,38.202,10,lightWhite],[128.5923889,38.2234444,9,lightRed],[128.5907222,38.22475,9,lightWhite]]){
  const [x,z]=loc(lon,lat);lighthouse(x,z,h,m,max(altitude(x,z),1.6))
 }
 const eye1=sight('속초아이');ferrisWheel(eye1.x,eye1.z,2.652)
 if(expoTower>=0){
  const b=D.buildings[expoTower],x=b[2],z=b[3],g=altitude(x,z),h=b[4]
  join(ring(x,g-1,z,8.5,8.5,16),ring(x,g+5,z,8.5,8.5,16),glass);disk(x,g+5,z,8.8,8.8,lightWhite,16)
  join(ring(x,g+4,z,3.6,3.6,14),ring(x,g+h*.74,z,2.7,2.7,14),lightWhite)
  for(let j=0;j<8;j++){const t=j*TAU/8,u=(j+3)*TAU/8;stroke3([x+7.6*cos(t),g+5,z+7.6*sin(t)],[x+3.1*cos(u),g+h*.72,z+3.1*sin(u)],.3,silverPaint,4)}
  join(ring(x,g+h*.72,z,3,3,18),ring(x,g+h*.78,z,8.2,8.2,18),lightWhite)
  join(ring(x,g+h*.78,z,8.2,8.2,18),ring(x,g+h*.86,z,8.6,8.6,18),glass)
  join(ring(x,g+h*.86,z,8.6,8.6,18),ring(x,g+h*.9,z,5.2,5.2,18),lightWhite);disk(x,g+h*.9,z,5.2,5.2,lightWhite,18)
  spire(x,g+h*.9,z,1,h*.1,silverPaint,6)
 }
 const p=sight('영금정 해돋이정자')
 for(let j=0;j<13;j++){const t=j*2.4,r=5+j*1.55;boulder(p.x+r*cos(t),-.4,p.z+r*sin(t),2.5+hashUnit(j)*2.4,1.6+hashUnit(j+40)*2,2.2+hashUnit(j+90)*2,darkRock,j*.37)}
 pavilion(p.x,p.z,4.6,8,max(0,3.4-altitude(p.x,p.z)))
 const h=sight('학무정');pavilion(h.x,h.z,3.4,6)
 const c=sight('청대산');pavilion(c.x+9,c.z+4,3,6)
 const t=sight('범바위')
 for(const [u,v,w,H,d] of [[0,0,9,11.5,7.5],[-9,5,7,8,6],[8,-5,7.5,9,6],[2,12,6,6.5,5.5],[-4,-13,5.5,6,5],[11,8,4.5,4.4,4]])boulder(t.x+u,altitude(t.x+u,t.z+v)-1,t.z+v,w,H,d,granite,w*.31)
 // Rocky rim of Jodo.
 const o=sight('조도');for(let j=0;j<26;j++){const q=j*TAU/26,x=o.x+92*cos(q),z=o.z+58*sin(q);if(altitude(x,z)>.2)boulder(x,altitude(x,z)-1.2,z,5+3*hashUnit(j),3.5+2*hashUnit(j+9),4+2*hashUnit(j+5),darkRock,j*.29)}
 // Rope ferry at mid-channel.
 const [gx,gz]=loc(128.59264,38.20297);box(gx,.25,gz,9,.6,3.6,wood,-.25);for(const u of [-3.4,3.4])for(const v of [-1.5,1.5])box(gx+u,.8,gz+v,.1,2.3,.1,steel);box(gx,3,gz,8,.14,3.6,busTeal,-.25)
}
