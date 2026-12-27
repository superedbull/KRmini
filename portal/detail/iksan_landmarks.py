"""Static additions for the existing Iksan Station and Madong Church models.

Station references (inspection only, no external images shipped):
  https://www.welfarehello.com/community/hometownNews/e436f8c0-6c13-46a5-91e2-d782384d157c
  https://www.welfarehello.com/community/hometownNews/45a08e21-1a45-4e92-9488-6755d69f9bee
  https://image.fnnews.com/resource/media/image/2025/12/11/202512111142077583_e.jpg
Church: existing local survey (madong.js), GIS lot 186-18, rose board artwork
and original elevations. https://map.prok.or.kr/church/101144 identifies the
address. No new measured heights or revised parcel / lane geometry are implied.
All joinery dimensions, plant details and lighting are illustrative.
"""

def transform(engine):
    def patch(old,new):
        nonlocal engine
        if engine.count(old)!=1:
            raise ValueError('Iksan landmark anchor changed: '+old[:48])
        engine=engine.replace(old,new)
    patch('function madong(i,b){',PANE+'function madong(i,b){')
    patch('   glow=k===0&&v<3?.67:.21+.32*hashUnit(floor(v*17)+k+59*l)', '''   if(arched){
    // Pack local UVs in the same two attributes as the apartment glass.
    const tile=[mdPane,mdGlass,mdHaze,mdGlass,mdHaze][(l+2*k)%5]
    landmarkPane97(e,x,bot+.037+k*H/rows,w/cols-.057,H/rows-.07,tile,out+.023,k===1||k===4)
    continue
   }
   glow=k===0&&v<3?.67:.21+.32*hashUnit(floor(v*17)+k+59*l)''')
    patch('  if(arched)for(let j=0;j<16;j++){',ARCH+'  if(arched)for(let j=0;j<16;j++){')
    patch(' // South front, masonry transoms, rose and dark raised lettering.',CHURCH+' // South front, masonry transoms, rose and dark raised lettering.')
    start=engine.index(' // Deep navy elevated eastern entrance')
    end=engine.index(' // Roof plant and the arrival square on the east.',start)
    patch(engine[start:end],STATION)
    patch(' part(15,0,B+20.1-H,8,8,.35,dark)',PLANT)
    patch("   g.fillStyle='#a4ad79'\n   for(let u=36;u<63;u+=4)g.fillRect(u,17,1.81,14)",PAVING)
    return engine

PANE="""
function landmarkPane97(e,u,y,w,h,m,d,lit=false){
 const p=(s,t)=>{
  const x=u+w*(s-.5)
  return [e.x+x*e.dx+d*e.dz,y+h*t,e.z+x*e.dz-d*e.dx,m+.5*s,1+.135*t]
 }
 const old=glow
 glow=lit?-801:-800
 quad(p(0,0),p(0,1),p(1,1),p(1,0),m,1,1)
 glow=old
}
"""

ARCH="""
  if(arched){
   // Splayed masonry reveal from glass to the raised brick arch.
   const lip=out+.083
   for(let k=0;k<8;k++){
    const arc=(j,d,R)=>at(R*cos(j*PI/8),H+R*sin(j*PI/8),out+d)
    quad(arc(k,.013,r-.047),arc(k+1,.013,r-.047),arc(k+1,.066,r),arc(k,.066,r),brickShade)
   }
   for(const s of [-1,1]){
    rail(e,u+s*(r+.034),v,.086,H,.09,brickShade,out+.002)
    rail(e,u+s*(r+.034),v+H-.066,.207,.113,.129,stoneLintel,out+.01)
   }
   rail(e,u,v+h-.044,.186,.21,.102,stoneLintel,lip-.047)
   if(h>6)rail(e,u,v,.042,H,.067,mdFrame,out+.026)
  }
"""

CHURCH="""
 // The original south-wall 3.97 m rose artwork remains at d=.338. Its
 // recessed glass and three raised rings are present even before art upload.
 {
  const at=(a,r,d)=>{
   const x=-2.74+r*cos(a)
   return [front.x+x*front.dx+front.dz*d,base+13.855+r*sin(a),front.z+x*front.dz-front.dx*d]
  }
  const colors=[mdHaze,mdPane,mdGlass,mdHaze]
  for(let j=0;j<32;j++){
   const a=j*TAU/32,b=(j+1)*TAU/32
   tri(at(a,0,.275),at(b,1.99,.275),at(a,1.99,.275),colors[(j>>2)%4])
   for(const [r1,r2,d1,d2,m] of [[2.104,2.104,.02,.365,brickShade],
       [2.104,1.955,.365,.431,j%4===0?stoneLintel:brickLight],
       [1.955,1.861,.431,.348,mdFrame],[.954,.874,.382,.378,mdGold]]){
    quad(at(a,r1,d1),at(b,r1,d1),at(b,r2,d2),at(a,r2,d2),m)
   }
   if(j%4===2)quad(at(a-.021,.945,.357),at(a+.021,.945,.357),at(a+.011,1.89,.357),at(a-.011,1.89,.357),mdFrame)
  }
 }
 // Copper roof folds, gutters, standing seams and tower hip flashings.
 block(8.84,19.48,-11.26,.312,.211,23.4,ridge)
 for(const s of [-1,1]){
  const x=8.84+s*9.21
  block(x,17.18,-11.26,.248,.18,23.49,inkStone)
  block(x+s*.084,17.35,-11.26,.108,.064,23.49,copper)
  for(const v of [-22.88,.32]){
   const g=(u,h)=>point(u,h,v)
   quad(g(x,17.2),g(8.84,19.47),g(8.84,19.64),g(x,17.38),ridge)
  }
 }
 for(let j=0;j<4;j++){
  const corner=corners[j]
  const edge=corners[(j+1)%4]
  const tip=point(15.46,26.84,-.49)
  const fold=(w,f)=>tip.map((t,k)=>mix(mix(corner[k],edge[k],w),t,f)+(k===1?.037:0))
  for(let k=1;k<5;k++){
   const r=k*.2
   quad(fold(r-.008,0),fold(r+.008,0),fold(r+.008,.92),fold(r-.008,.92),copper)
  }
 }
 // Join the landing and the door without stepping into the service lane.
 for(const u of [7.02,8.16,9.3,10.44,11.58])block(u,.82,.524,.042,.41,.072,mdChrome)
 for(const u of [1.62,5.34]){
  for(const v of [.54,2.39])block(u,1.085,v,.055,.31,.055,mdChrome)
  block(u,1.37,1.465,.073,.069,1.923,mdChrome)
 }
"""

STATION="""
 // East elevation. Dimensions follow the existing cadastral hall and
 // stationXY frame. The dark blue screen has 14 columns, three glazing
 // bands, pale sloping piers and an independent suspended entrance canopy.
 const [x,z]=stationXY(36,.1),e=landmarkWall(x,z,railAxis+PI/2,37)
 const [p,b,t,c]=facadeKit(i,e,B)
 const navy=swatch('15365e'),cyan=swatch('469ab9'),steelBlue=swatch('365066')
 const azure=[swatch('244c76'),swatch('1c426c'),swatch('285480'),swatch('325e85')]
 const node=(s,y,d)=>[x+e.dx*s+e.dz*d,B+y,z+e.dz*s-e.dx*d]
 function tube(s0,h0,d0,s1,h1,d1,r,m,n=6){
  const [a,y,b]=node(s0,h0,d0),[u,v,w]=node(s1,h1,d1)
  join(ring(a,y,b,r,r,n),ring(u,v,w,r,r,n),m)
 }
 const floorY=altitude(...stationXY(37.2,.1))-B
 b(0,9,36,10.67,dark,14,-14.05)
 b(0,19.63,36.3,.31,cyan,14.36,-14.14)
 b(0,8.9,36.31,.23,silver,14.31,-14.09)
 const step=36/14
 const belts=[9.13,12.21,16.78,19.62]
 for(let k=0;k<14;k++)for(let j=0;j<3;j++){
  const s=(k-6.5)*step,v=belts[j],t=belts[j+1]-v
  const glass=j===0?navy:azure[(k*7+j+floor(k/4))%4]
  landmarkPane97(e,s,B+v,step-.036,t-.022,glass,.015)
  if(j===1){
   // Recessed shadow line and aluminium frames beneath the blue panels.
   p(s,12.27,step-.08,.169,steelBlue,.044)
   if(k%4===1)p(s,15.72,.74,.058,mdChrome,.053)
  }
 }
 for(let k=-7;k<=7;k++)b(k*step,9.05,.064,10.62,silverPaint,.119,.019)
 for(let v of belts)b(0,v-.038,36.17,.075,silverPaint,.119,.042)
 for(let side of [-1,1]){
  const [xx,zz]=stationXY(31.1,.1+side*18.06)
  const wall=landmarkWall(xx,zz,railAxis+(side===1?PI:0),10)
  for(let j=0;j<4;j++)for(let k=0;k<3;k++)
   landmarkPane97(wall,(j-1.5)*2.46,B+belts[k],2.417,belts[k+1]-belts[k]-.063,k===0?navy:azure[(j+2)%4],.05)
 }
 letter(i,e,0,B+15.48,11.86,3.77,'익 산 역',null,'#ffffff',.253)
 letter(i,e,0,B+12.57,12.74,1.46,'Iksan Station  益山驛',null,'#f6fbff',.258)
 // Recessed entry at local u=30.6. Keep clear of the original curved
 // curtain wall, whose most easterly face lies just under u=30.5.
 b(0,-1.2,31,10.1,steel,5.6,-11.05)
 c(0,.17,30.94,8.49,17,3,2,-5.32)
 for(let side of [-1,1]){
  const [xx,zz]=stationXY(38.53,.1+side*16.55)
  const g=altitude(xx,zz)-B
  tube(16.55*side,g-.4,2.53,14.58*side,8.94,-.89,.421,porcelain,10)
  tube(16.55*side,g-.37,2.53,16.45*side,g+.21,2.36,.47,steelBlue,10)
  tube(14.62*side,-1,-4.1,14.62*side,8.92,-4.1,.273,porcelain,8)
 }
 // Soffit and a cantilevered blue canopy with individual ties and fascia.
 quad(node(-18,8.883,-6),node(18,8.883,-6),node(18,8.883,.14),node(-18,8.883,.14),sill,.78,-1)
 for(let k=-2;k<=2;k++)b(k*6.8,8.699,.089,.18,aluminium,6.23,-6)
 b(0,4.73,31.16,.166,steelBlue,7.27,-5.42)
 for(let j=-6;j<=6;j++){
  b(j*2.365,4.63,.106,.34,steel,7.27,-5.42)
  b(j*2.365,4.969,.115,.065,silverPaint,7.23,-5.42)
 }
 b(0,4.78,31.23,.153,cyan,.15,1.81)
 b(0,4.94,31.42,.11,navy,.18,1.81)
 b(0,6.82,30.3,.193,silver,.165,-.43)
 for(let j=-3;j<=3;j++){
  tube(j*4.73,4.98,1.8,j*4.06,6.9,-.335,.078,porcelain)
  glow=.69;b(j*4.73,4.581,1.72,.056,ivoryMetal,.122,.92);glow=0
 }
 // Central stairs and adjacent escalator within the entrance recess.
 const rise=(3.77-floorY)/22,run=6.54/22
 for(let k=0;k<22;k++){
  const front=1.32-k*run,top=floorY+rise*(k+1)
  b(.21,floorY-.42,7.06,top-floorY+.42,sill,run+.012,front-run)
  p(.21,top-.057,7.06,.053,coolSlate,front+.011)
  b(-5.64,floorY-.42,4,top-floorY+.42,inkStone,run+.012,front-run)
  p(-5.64,top-.035,4,.027,silverPaint,front+.012)
 }
 for(const s of [-7.67,-5.65,-3.57,3.83]){
  for(let k=0;k<=4;k++)b(s,floorY+(3.77-floorY)*k/4,.069,1.01,silver,.071,1.24-6.39*k/4)
  tube(s,floorY+.99,1.34,s,4.78,-5.23,.069,steelBlue)
 }
"""

PLANT="""
 part(15,0,B+20.1-H,8,8,.35,dark)
 // Curbs, intake grilles and louvres sit on the existing rooftop housings.
 for(let side of [-1,1]){
  for(let sign of [-1,1])part(15+sign*2.016,side*38,B+19.49-H,.129,15.26,.204,silver)
  for(let j=0;j<5;j++){
   const v=side*(33.18+j*2.35)
   for(let k of [-1,1]){
    const [x,z]=stationXY(15+k*.953,v)
    disk(x,B+19.578,z,.803,.798,inkStone,10)
    for(let n=-1;n<=1;n++)part(15+k*.953,v+.39*n,B+19.592-H,1.32,.064,.034,silverPaint)
   }
  }
 }
 // West pedestrian bridge glazing follows the existing transverse frames.
 for(let side of [-1,1]){
  const [x,z]=stationXY(-150.75,side*3.43)
  const w=landmarkWall(x,z,railAxis+(side===1?PI:0),112)
  for(let k=0;k<36;k++){
   const x=(-52.7+k*3.1)*side
   landmarkPane97(w,x,H+1.01,2.93,1.74,azure[k%4],.028)
   segmentPanel(w,x,H+1.41,2.93,.057,silver,.066)
  }
  normalStrip(w,0,H+2.79,113,.138,.16,porcelain,.017)
 }
"""

PAVING="""
   g.fillStyle='#a4ad79'
   for(let u=36;u<63;u+=4)g.fillRect(u,17,1.81,14)
   // Arrival square. Clipped to its original tiled area, avoiding the tracks.
   g.fillStyle='#b5b5b3';g.fillRect(30,-16.9,9.3,34)
   g.fillStyle='#999e9e';g.fillRect(30,-16.9,6.1,34)
   g.fillStyle='#d3a958'
   for(const v of [-4.4,4.14])g.fillRect(37.43,v,10.58,.266)
   g.fillRect(47.86,-16,.28,33.2)
   for(let j=0;j<9;j++)g.fillRect(37.51,-3.28+j*.835,.436,.789)
"""
