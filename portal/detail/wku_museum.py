"""WKU Museum, building 60. Keep the original west entrance drive and both stairs.

Proportions inferred from the Jeonbuk museum association's oblique photograph
https://jbmuseum.or.kr/bbs/board.php?bo_table=b_01&device=pc&page=3&wr_id=24
and the front elevation https://tong.visitkorea.or.kr/cms/resource/24/3573724_image2_1.jpg .
July 2026 facade and grounds reference, Naver pano oD10k2Dqt9NEKhxrkY421w.
The dimensions and materials are estimates. No source image is embedded.
"""
def transform(engine):
    def before(anchor,code):
        nonlocal engine
        if engine.count(anchor)!=1:
            raise ValueError("WKU Museum anchor "+anchor)
        engine=engine.replace(anchor,code+'\n'+anchor)
    before('const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])',PLAN)
    before('function city(){',MODEL)
    before('  if((i>=21826&&i<=21836||i===21851)&&hiddenHall62.has(i)||hiddenRail78.has(i)||hiddenRear93.has(i)||hiddenCentral94.has(i)){',
           '  if(i===28455&&wku10){museum10(b,y);continue}')
    before('  for(const k of shops||[])if(k[0]<b[13])walls.add(k[0])',
           '  if(i===28455&&wku10)continue')
    before(' const bucket=occupiedLots.get(floor(x/32)*1024+floor(z/32))', ''' if(wku10&&x>-2656&&x< -2643&&z>-496&&z< -472){
  for(const [u,v] of wku10.columns)if((x-u)**2+(z-v)**2<(r+.68)**2)return true
 }''')
    before('function* streetPasses81(g,x,z,size,overview,density){',GROUNDS)
    before(' if(!restoreKoat9)koatGround9(g,near,line,density)',
           ' if(wku10)wkuGround10(g,near,line,false,density)')
    before(' if(!restoreKoat9)koatEntry9(g,near,line,density,true)',
           ' if(wku10)wkuGround10(g,near,line,true,density)')
    before(' cityTiers.propEnd=ptr',' if(wku10)wkuGrove10()')
    return engine

PLAN="""
// The 12-point source joins the projecting roof to the ground footprint.
// The two roof-only vertices 2,3 and their two triangles are kept separately.
const wku10=(()=>{
 if(new URLSearchParams(location.search).get('footprints')==='1')return null
 const b=D.buildings[28455]
 if(!b||[...JSON.stringify(b)].reduce((a,s)=>(a*31+s.codePointAt(0))>>>0,7)!==2727315922||
    F.shops[28455]?.length||retiredParts.has(28455))throw Error('Review WKU Museum B28455')
 const copy=b.slice(),p=b[8]
 copy[8]=p.slice(0,4).concat(p.slice(8))
 copy[9]=[0,9,8,5,7,6,5,4,3,1,0,8,7,5,8,5,3,2,1,8,5,5,2,1]
 copy[13]=10
 D.buildings[28455]=copy
 const a=.32,c=Math.cos(a),s=Math.sin(a)
 const at=(u,v)=>[-2653.98+u*c-v*s,-473.57+u*s+v*c]
 return {raw:b,at,a,columns:[-19.7,-14.3,-8.9,-3.5].map(v=>at(1,v))}
})()
"""

MODEL="""
function museum10(b,y){
 const {a,at,columns,raw}=wku10,r=raw[8]
 const [stone,cream,granite,brick,shadow,glass,mirror,frame,deck,slate]=[
  'cbc9c1','e4e1d6','9a9fa1','79574c','5e433a','334d59','7795a5','536472',
  'c6c7c4 c2c6c5 b7b9b8 dce7e9','858a88'
 ].map(swatch)
 const slab=(u,v,Y,W,H,D,m,cap=m)=>{
  const [x,z]=at(u,v)
  box(x,Y,z,W,H,D,m,a,W,D,cap)
 }
 const front=(u,v,Y,W,H,m)=>{
  const [x,z]=at(u,v)
  segmentPanel({x,z,dx:sin(a),dz:-cos(a)},0,Y,W,H,m,.025)
 }
 const base=23.26,mid=-11.59
 const lid=Array.from({length:b[13]},(_,j)=>[b[8][2*j],base,b[8][2*j+1]])
 join(lid.map(([x,,z])=>[x,altitude(x,z)-.74,z]),lid,stone)
 for(let j=0;j<b[9].length;j+=3)tri(...b[9].slice(j,j+3).map(k=>lid[k]),deck)
 // Front edge 1 is now a recessed wall. Keep the opening between it and the pillars.
 for(let j=0;j<lid.length;j++){
  const e=sectionOf(lid,j)
  segmentPanel(e,0,base-.36,e.l,.33,cream,.045)
  if(j===1){
   segmentPanel(e,0,18.36,17.8,3.32,glass,.052)
   for(let k=-6;k<=6;k++)segmentPanel(e,k*1.34,18.5,1.24,2.48,k%3===0?glass:mirror,.096)
   segmentPanel(e,0,21.69,18.68,.25,granite,.06)
  }else if(j===0||j===2){
   for(let k=-2;k<=2;k++){
    const t=k*2.94
    segmentPanel(e,t,18.91,1.93,2.17,frame,.055)
    segmentPanel(e,t,19.05,1.68,1.54,glass,.076)
    segmentPanel(e,t,19.08,.09,1.5,stone,.095)
   }
  }
 }
 // Set-back brick gallery, east return and broad eaves.
 slab(44.8,mid,base-.1,11.65,8.22,28.6,stone,deck)
 slab(25.3,mid,base-.1,28.9,y-base-.8,44.6,brick)
 slab(24.72,mid,y-1.05,32.9,1.05,52.2,cream,deck)
 for(const sign of [-1,1]){
  slab(24.72,mid+sign*25.93,y,32.9,.29,.29,stone)
  slab(24.72+sign*16.3,mid,y,.29,.29,51.56,stone)
  slab(10.57,mid+sign*16.85,base,.68,6.54,2.78,granite,cream)
  slab(10.48,mid+sign*16.85,base+6.42,.97,.26,3.18,cream)
  slab(10.38,mid+sign*22.1,base,.84,y-base-.86,.88,cream)
  for(let j=0;j<7;j++)for(let f=0;f<2;f++){
   const u=14.01+j*3.76
   slab(u,mid+sign*22.32,base+1.03+f*4.61,1.99,2.52,.13,glass)
   slab(u,mid+sign*22.41,base+.96+f*4.61,2.22,.12,.25,cream)
  }
 }
 front(10.78,mid,base,24.5,y-base-1.22,brick)
 for(const side of [-1,1]){
  const v=mid+side*7.21
  for(const dy of [.38,5.72]){
   front(10.67,v,base+dy,4.59,2.86,cream)
   for(const k of [-1,0,1])front(10.62,v+k*1.42,base+dy+.22,1.31,2.42,glass)
  }
 }
 for(let k=-2;k<=2;k++){
  const v=mid+k*1.61
  front(10.62,v,base,1.63,9.2,frame)
  for(let f=0;f<4;f++)front(10.54,v,base+.1+f*2.22,1.51,2.1,f%2?mirror:glass)
 }
 for(let sign of [-1,1])slab(10.46,mid+sign*4.27,base,.7,9.48,.41,cream)
 slab(24.56,mid,y+.014,12.47,1.36,14.24,frame,mirror)
 // Roof glazing, the white rim and the small service hatch.
 for(let k=-4;k<=4;k++)slab(24.56,mid+k*1.77,y+1.36,12.8,.16,.15,stone,cream)
 for(let k=-3;k<=3;k++)slab(24.56+k*2.07,mid,y+1.36,.14,.18,14.34,stone,cream)
 slab(13.82,mid+3,y+.02,4.9,.31,5.75,granite,swatch('487079'))
 for(const sign of [-1,1]){
  slab(10.2,mid+sign*16.85,base+.1,.37,5.39,2.34,stone)
  for(const dy of [.33,5.28,6.06])slab(9.99,mid+sign*16.85,base+dy,.57,.24,3.1,cream)
  const [x,z]=at(11.02,mid+sign*22.1)
  join(ring(x,base,z,.47,.47,10),ring(x,y-.94,z,.47,.47,10),cream)
 }
 // White fascia along the roof edge. The interrupted frieze is recessed.
 front(8.24,mid,y-.91,52,.11,stone)
 front(8.23,mid,y-.68,52,.08,stone)
 // The projecting roof has its own soffit, not walls down to the pavement.
 const outline=Y=>[1,2,3,4].map(k=>[r[2*k],Y,r[2*k+1]])
 const lo=outline(26.50),hi=outline(27.80)
 join(lo,hi,cream)
 quad(...lo,granite,1,1);quad(...hi,slate)
 for(const t of [26.64,27.51])front(-.04,mid,t,22.6,.09,stone)
 slab(10.25,mid,26.54,3.2,1.2,22.6,stone,slate)
 for(const [x,z] of columns){
  const plinth=altitude(x,z)+.25
  const shaft=(bot,top,r,m)=>{
   const q=ring(x,top,z,r,r,12,a)
   join(ring(x,bot,z,r,r,12,a),q,m);hull(q,m)
  }
  shaft(plinth-.92,plinth,.68,granite)
  shaft(plinth-.03,26.29,.49,cream)
  shaft(26.24,26.53,.67,stone)
 }
 // Clipped evergreen beds follow the local slope on both sides of each stair.
 const shrubs=['61783b 446632 8d723d b4bfad','667e3d 486932 907541 bac6b4',
   '5e7638 436333 8b7238 b6c2b1'].map(swatch)
 const pt=(u,v,d)=>{const [x,z]=at(u,v);return [x,altitude(x,z)+d,z]}
 for(const [v,w] of [[-23.11,2.84],[-11.94,3.46],[-.69,2.99]]){
  for(let k=0;k<11;k++){
   const u=-21.84+k*1.88
   const boxAt=(d,q)=>[pt(u,v-q,d),pt(u+1.88,v-q,d),pt(u+1.88,v+q,d),pt(u,v+q,d)]
   join(boxAt(-.67,w/2+.13),boxAt(.28,w/2),stone)
   const top=boxAt(.89+.05*sin(k*4),w/2-.12)
   join(boxAt(.27,w/2),top,shrubs[k%3]);quad(...top,shrubs[(k+1)%3])
  }
 }
 // Two stone plinths at the foot of the outer stair rails.
 for(const v of [-23.11,-.69]){
  const [x,z]=at(-22.48,v),Y=altitude(x,z)
  slab(-22.48,v,Y-.26,1.65,1.38,1.66,granite,stone)
  slab(-22.48,v,Y+1.12,1.81,.23,1.83,cream)
  join(ring(x,Y+1.35,z,.7,.7,8),ring(x,Y+1.69,z,.48,.48,8),stone)
  const cap=ring(x,Y+2.41,z,.47,.46,8)
  join(ring(x,Y+1.69,z,.62,.62,8),cap,cream);hull(cap,stone)
 }
}
"""

GROUNDS="""
function wkuGround10(g,near,line,finish,density){
 if(!near({x:-2718,z:-576,u:-2530,v:-395}))return
 g.save();g.translate(-2653.98,-473.57);g.rotate(.32);g.lineCap='butt'
 if(!finish){
  // The wooded bank wraps around the east wall. Keep the paths above it.
  g.save()
  line([-24,-61,9,-81,62,-83,94,-58,97,-3,85,43,42,56,-10,42,-25,24],0,'#93a975',true)
  g.clip()
  for(let k=0;k<260;k++){
   const u=hashUnit(k*32)*126-25,v=hashUnit(k*71)*145-83
   g.fillStyle=k%3?'#45693223':'#d5d68831'
   g.beginPath();g.arc(u,v,1.1+hashUnit(k*321)*6.6,0,TAU);g.fill()
  }
  g.restore()
  line([-25,-64,-26,42],9.6,'#c6c6b8')
  line([-19,-12,4,-12],25.9,'#7d9a53')
  line([5,-34,5,6],9.1,'#c5bfb3')
  line([-4,-46,52,-46,54,26,-3,24],5.92,'#cbc9ba')
 }else{
  for(const v of [-17.89,-6.07]){
   g.save();g.translate(-22.6,v);g.rotate(.011)
   // Two flights on each of the mapped stair axes with a central landing.
   g.fillStyle='#c6c4bc';g.fillRect(0,-3.94,24.2,7.88)
   if(density>.61){
    const count=density<1.65?12:24
    for(let j=1;j<count;j++){
     if(j===count/2)continue
     const u=j*22/count
     g.fillStyle='#817f75';g.fillRect(u,-3.8,.18,7.6)
     g.fillStyle='#efeadd';g.fillRect(u+.18,-3.8,.17,7.6)
    }
    for(const side of [-1,1]){
     g.fillStyle='#eeeae0';g.fillRect(0,side*3.74-.12,23,.24)
    }
   }
   g.restore()
  }
  if(density>.53){
   for(let k=0;k<21;k++)
    line([-27.27,k*1.11-23,-24.02,k*1.11-23],.48,'#eeeae2')
  }
 }
 g.restore()
}
function wkuGrove10(){
 const paths=fineRoads.filter(r=>r.u> -2740&&r.x< -2520&&r.v> -599&&r.z< -374)
 const grove=[]
 // Stable distribution, with a full crown setback along every path.
 for(let i=1;i<385;i++){
  const u=hashUnit(i*977)*107-18,v=hashUnit(i*619)*125-78
  if(u<60&&v> -50&&v<31||u<4&&v> -55&&v<37)continue
  const [x,z]=wku10.at(u,v),radius=2.06+hashUnit(i*831)*1.77
  if(hitsLot(x,z,radius+.8)||grove.some(([a,b,r])=>(a-x)**2+(b-z)**2<(.74*(radius+r))**2))continue
  if(paths.some(({a,w})=>{
   for(let j=2;j<a.length;j+=2){
    const dx=a[j]-a[j-2],dz=a[j+1]-a[j-1],X=x-a[j-2],Z=z-a[j-1]
    const k=clamp((X*dx+Z*dz)/(dx*dx+dz*dz||1),0,1)
    if((X-k*dx)**2+(Z-k*dz)**2<(w/2+radius+.35)**2)return true
   }
   return false
  }))continue
  grove.push([x,z,radius])
 }
 TREES.push(...grove)
}
"""
