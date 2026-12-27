"""Busong Library surface. Keep the source roads and terrain fit unchanged."""

def transform(engine):
    def before(token, code):
        nonlocal engine
        if engine.count(token)!=1:
            raise ValueError('Check Busong Library hook '+token[:72])
        engine=engine.replace(token,code+token)
    before('const fineRoads=D.roads.map(([k,name,a,n,one],id)=>{',PLAN)
    before(' a=terminalPaint8.get(id)||CLEAR.roads[id]||a',"""
 if(library16?.lines[id]){
  erased.push([a,w])
  a=library16.lines[id]
 }
""")
    before('  if(typeof gunikEntryFilter79===',"""  if(library16?.lines[b.id])return false // the aisles share one asphalt surface
""")
    before(' if(riverArea)busongPaint(g,near,line,density)',""" if(library16&&near(library16.bounds))library16.paint(g,line,density)
""")
    before(' cityTiers.propEnd=ptr',""" if(library16)library16.park()
""")
    return engine


PLAN="""
// Library parking. A0013118, NGII 35604020, and the overhead view.
// The local u axis follows the rows, v points toward the school.
const library16=(()=>{
 const building=D.buildings[11485]
 if(!building||building[1]!=='부송도서관'||retiredParts.has(11485)||
    hashText(JSON.stringify(building.slice(2,15)))!==2895214286)return null
 for(const [id,signature] of [[537,1691974052],[558,1275825796],[559,2398639658],[560,944496693],[561,1411238381]]){
  const r=D.roads[id]
  if(!r||r[5]||CLEAR.roads[id]||CLEAR.widths[id]||alignment8.paths[id]||
     hashText(JSON.stringify(r[2]))!==signature)return null
 }
 const tilt=-.096,c=cos(tilt),s=sin(tilt),cx=677.423,cz=-125.946
 const at=(u,v)=>[cx+c*u-s*v,cz+s*u+c*v]
 const path=(...pts)=>pts.flatMap(p=>at(...p).map(a=>Math.round(a*100)/100))
 const NW=[2.36,-15.2],SW=[2.36,17.15],W=[2.36,1.25],NE=[38.1,-15.2],E=[38.1,1.25],SE=[38.1,17.15]
 const lines={
  559:[731.21,-90.25,...path([52.1,29.3],[49.2,12],[46,6],[42.1,3.6],E,NE,NW,
    [-1.2,-15.3],[-4.7,-16.9],[-7.24,-20.3],[-7.51,-25.5],[-8.3,-30.4],[-8.32,-39.5],[-8.15,-50.8],[-8.6,-55.4],[-9.0,-60.4])],
  560:path(NW,W,SW,SE,E),
  561:path(W,E)
 }
 const bounds={x:602,z:-212,u:758,v:-65}
 const bays=[],parked=[],rows=[],colours=[0,5,1,8,11,6,7,0,13,5,0,2,1,9,6,0,8,1,4,11]
 function row(u,v,width,depth,count,empty,side=false,access=false){
  rows.push({u,v,width,depth,count,side,access})
  for(let j=0;j<count;j++){
   const pitch=(j+.5)*width,a=tilt+(side?PI/2:0)
   const p=side?at(u,v+pitch):at(u+pitch,v)
   bays.push([...p,a])
   if(!access&&!empty.includes(j)){
    const n=parked.length
    parked.push([...p,a+(n%5<2?-PI/2:PI/2),colours[(Math.imul(n+221,2654435761)>>>13)%colours.length]])
   }
  }
 }
 row(-.74,-21.92,2.56,4.88,16,[2,7,12])
 row(7.68,-9.23,2.33,4.84,11,[4])
 row(7.68,-4.28,2.33,4.84,11,[])
 row(7.68,6.74,2.33,4.84,11,[])
 row(7.68,11.69,2.33,4.84,11,[])
 row(-1.34,22.46,2.64,4.90,16,[1,4,7,9,10,14])
 row(44.16,-18.55,2.24,4.96,6,[],true)
 row(-3.8,-.74,3.45,4.94,2,[],true,true)
 // Replace only the generated rows on this lot. Never mutate source records
 // or create overlapping duplicates during a second parking preparation.
 const inside=([x,z])=>{
  const u=(x-cx)*c+(z-cz)*s,v=(z-cz)*c-(x-cx)*s
  return u> -10&&u<47&&v> -24&&v<26
 }
 const trees=[]
 function groveEdge(){
  if(trees.length)return
  const roads=paintedRoads52.filter(r=>r.u>602&&r.x<758&&r.v> -212&&r.z< -65)
  const candidates=[]
  // Forest on the west slope. Small groups leave a gap for the path.
  for(let i=0;i<99;i++){
   const u=-16.2-i%6*6.35+hashUnit(29*i+5)*3.6,v=-75+floor(i/6)*5.92+hashUnit(174*i+7)*4.6
   candidates.push([u,v,2.3+1.61*hashUnit(73*i+70)])
  }
  // Library frontage, either side of the school crossing and east edge.
  for(const u of [-10,0,4.2,10.2,15,21,26,31,35,40.3,43.3])
   candidates.push([u,28.6+2.24*hashUnit(337+u),2.55+hashUnit(123+u)*.85])
  for(const [u,v]of [[-10.2,-19],[-10.6,-13],[-10.6,-8],[-7.1,-6],[49,-8],[49,-3],
      [46,-23],[48,-27],[52,-30],[46,-43],[45,-54],[47,-58],[49,-64],[7,-75],[26,-74]]){
   candidates.push([u,v,2.35+1.18*hashUnit(717+v)])
  }
  for(const [u,v,r]of candidates){
   const [x,z]=at(u,v)
   if(inside([x,z])||hitsLot(x,z,r+.25)||TREES.some(([a,b,h])=>hypot(a-x,b-z)<(h+r)*.74)
     ||trees.some(([a,b,h])=>hypot(a-x,b-z)<(h+r)*.65)||bays.some(([a,b])=>hypot(a-x,b-z)<r+2.45))continue
   if(roads.some(road=>{
    const a=road.a,t=r*.72+road.w*.5
    for(let j=2;j<a.length;j+=2)if(clipSeg(a[j-2],a[j-1],a[j],a[j+1],x-t,x+t,z-t,z+t))return true
    return false
   }))continue
   trees.push([x,z,r])
  }
  TREES.push(...trees)
 }
 function park(){
  groveEdge()
  F.bays=F.bays.filter(p=>!inside(p)).concat(bays)
  F.parking=F.parking.filter(p=>!inside(p)).concat(parked)
 }
  const court=[-8.28,-32,-7.56,-22.8,-4.8,-18,-1.04,-16,-1.04,-24.35,40.6,-24.35,41.35,-18.75,
   46.78,-18.75,46.78,-4.96,41.35,-4.96,41.35,-1.4,42.5,1.25,47.05,3.02,51.2,8.7,
   56,31.4,54,38.55,46.8,38.55,47.66,29.3,44.6,12,43.2,11.26,41.72,11.63,
   41.32,25.25,-1.54,25.02,-1.7,20.1,-6.3,20.1,-6.3,-1.05,-1.06,-1.05,-1.06,-12.54,
   -4.94,-14.45,-8.3,-17.4,-9.54,-20,-9.54,-28]
 function paint(g,line,density){
  const base='#a5a8a6',edge='#d6d2c3',mark='#f8f6e9'
  g.save()
  g.translate(cx,cz);g.rotate(tilt)
  // Single unstriped aisle surface, with the planted margins left intact.
  // The western run ends beside the library. No inferred rear connection.
  const west=[-2.5,-15.88,-5,-17,-7.24,-20.3,-7.51,-25.5,-8.3,-30.4,-8.32,-39.5,-8.15,-50.8,-8.6,-55.4,-9,-60.4]
  // Match the planted verge around the paved forecourt. No rectangular asphalt halo.
  line([-16,-23,-5,-23,-3,22,42,23,45,28,38,32,-15,31],0,'#899d61',true)
  line([40.4,-25,48,-25,48,-.7,41.5,-.7],0,'#91a66a',true)
  line([42.5,8.7,48,11,46.4,29,41,29],0,'#97a768',true)
  // Pale entry plaza between the first row and the building.
  g.fillStyle='#cdbea9';g.fillRect(-4.1,-33.5,45.7,9.31)
  if(density>1.05){
   g.fillStyle='#b6a38a'
   for(let j=0;j<=16;j++)g.fillRect(-3.95+j*2.81,-32.5,.10,8.17)
   for(let j=0;j<5;j++)g.fillRect(-4.0,-24.48-j*1.74,45.5,.09)
  }
  // The pale path west of the reserved spaces is a footpath, not a drive.
  line([-5.8,.48,-11.42,.45,-11.52,14.09],1.62,'#c6c6bd')
  line(west,3.67,edge);line(west,3.53,base)
  line(court.concat(court.slice(0,2)),.54,edge);line(court,0,base,true)
  if(density>1.1){
   g.save();g.clip()
   for(let i=1;i<=165;i++){
    const x=hashUnit(i*347)*64-7,z=hashUnit(i*113)*58-25
    g.fillStyle=i%2?'#fffbe911':'#24323909'
    g.fillRect(x,z,.17+hashUnit(i*277)*.45,.20)
   }
   g.restore()
  }
  // Red clay block bays and a separate grey drive. See the view from the south aisle.
  for(const {u,v,width,depth,count,side,access}of rows){
   if(access)continue
   const x=side?u-depth*.5:u,z=side?v:v-depth*.5
   const w=side?depth:width*count,h=side?width*count:depth
   g.fillStyle='#ad7765';g.fillRect(x,z,w,h)
   if(density>2.2){
    g.fillStyle='#6c443c33'
    for(let a=.35;a<h;a+=.35)g.fillRect(x,z+a,w,.055)
    for(let a=.62;a<w;a+=.62)g.fillRect(x+a,z,.055,h)
   }
  }
  for(const u of [6.92,34.24])for(const v of [-11.32,4.71]){
   const strip=[u,v+.66,u,v+8.48]
   line(strip,1.38,edge);line(strip,.98,'#758363')
  }
  g.fillStyle='#508575';g.fillRect(-6.27,-.74,4.94,6.9)
  if(density>.48){
   g.strokeStyle=mark;g.lineWidth=clamp(.42/density,.095,.21);g.beginPath()
   for(const {u,v,width,depth,count,side}of rows){
    if(side)g.rect(u-depth/2,v,depth,width*count)
    else g.rect(u,v-depth/2,width*count,depth)
    for(let j=1;j<count;j++){
     if(side){g.moveTo(u-depth/2,v+j*width);g.lineTo(u+depth/2,v+j*width)}
     else{g.moveTo(u+j*width,v-depth/2);g.lineTo(u+j*width,v+depth/2)}
    }
   }
   g.stroke()
   if(density>1.65)for(let j=0;j<2;j++){
    const v=.985+j*3.45
    g.beginPath();g.arc(-4.1,v+.2,.60,-.42,4.15);g.stroke()
    line([-4.1,v-.54,-3.99,v+.02,-3.31,v+.02,-3.10,v+.48],.14,mark)
    g.fillStyle=mark;g.beginPath();g.arc(-4.16,v-.92,.165,0,TAU);g.fill()
   }
   // Zebra stripes across the east driveway and the school-side street.
   g.fillStyle=mark
   for(let j=0;j<8;j++)g.fillRect(48.2+j*.985,30.8,.48,2.78)
   g.fillStyle='#ccc8be';g.fillRect(-8.16,30.06,3.56,8.32)
   g.fillStyle=mark
   for(let j=0;j<6;j++)g.fillRect(-8.16,38.64+j*.94,3.56,.45)
  }
  g.restore()
  if(density>.48){
   // Snap the southwest crossing to the existing R537 lane at z = -75.1.
   g.save()
   g.translate(655.03,-75.1);g.rotate(Math.atan2(-10.74,69.43))
   g.fillStyle=mark
   for(let j=0;j<7;j++)g.fillRect(-3.31+j*1.02,-1.94,.5,3.88)
   g.restore()
  }
 }
 return {lines,at,court,bounds,trees,rows,bays,parked,inside,park,paint}
})()
"""
