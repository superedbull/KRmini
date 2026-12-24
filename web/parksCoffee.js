function coffeeWest(i,face,y,h){
 const dt=i===19247,moh=i===mohCafe,B=y-h,front=moh||dt?2:3
 const cladding=swatch('bcb4a7'),cedar=swatch('896955'),masonry=swatch('996655')
 if(!dt&&!moh)landmarkShell(i,face,y,h,frostTrim,roofB)
 if(moh){
  // Open parking passage under the first half of the upper floor.
  const [,,x,z]=D.buildings[i],a=.322
  box(x,B+3.87,z,24.5,4.23,13.5,cladding,a,24.5,13.5,coolSlate)
  box(x-6*cos(a),B-.55,z-6*sin(a),12.32,4.51,13.48,masonry,a)
  for(let u of [2,11.5])for(let d of [-5.6,5.6])box(x+u*cos(a)-d*sin(a),B-.75,z+u*sin(a)+d*cos(a),.54,4.7,.54,grey,a)
 }
 if(dt){
  const [,,x,z]=D.buildings[i],a=.432
  function pt(u,v,dh){return [x+u*cos(a)-v*sin(a),B+dh,z+u*sin(a)+v*cos(a)]}
  function part(u,v,dh,w,d,H,m){box(...pt(u,v,dh),w,H,d,m,a)}
  part(0,0,-.51,15.2,19.4,7.84,inkStone)
  for(let s of [-1,1]){
   let e=landmarkWall(...[pt(0,s*9.72,0)[0],pt(0,s*9.72,0)[2]],s>0?a+PI:a,15.2)
   const [p,b,t,c]=facadeKit(i,e,B)
   c(0,.08,14.83,7.12,10,3,2)
   b(0,3.9,15.2,.48,inkStone,.34)
   b(-6.37,0,1.93,7.37,cedar,.29)
   t(1,3.23,7.9,1.01,'star',.49)
  }
  // Barrel roof with metal seams, glazed arch and recessed drive-up window.
  let prev
  for(let n=0;n<=24;n++){
   const v=cos(PI*n/24)*5.26,h=7.29+sin(PI*n/24)*5.26
   let A=pt(-7.63,v,h),C=pt(7.63,v,h)
   if(n){
    quad(prev[0],prev[1],C,A,n%5===0?cedar:swatch('766458'))
    for(let side of [-1,1]){
     let j=side===1?1:0
     tri(pt(side*7.63,0,7.27),prev[j],j?C:A,ktxGlass)
     stroke3(prev[j],j?C:A,.079,steel)
    }
   }
   prev=[A,C]
  }
  for(let s of [-1,1]){
   let e=landmarkWall(pt(s*7.65,0,0)[0],pt(s*7.65,0,0)[2],a+s*PI/2,19.4)
   const [p,b,t,c]=facadeKit(i,e,B)
   c(0,.16,10.46,7.25,5,3,2)
   for(let k=-2;k<=2;k++)p(k*2.1,7.29,.092,sqrt(5.26**2-(k*2.1)**2),black,.103)
   b(0,3.48,10.66,.49,inkStone,.31)
   t(0,8.35,2.25,2.25,'siren',.263)
   b(0,3.39,6.3,.15,steel,1.56)
  }
  for(let u of [-4.8,.35,5.14])part(u,0,12.48,.1,.88,.09,grey)
  part(0,7.49,7.33,12.74,3.71,.26,silverPaint)
  return
 }
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  if(moh){
   b(0,h-.14,w,.25,pearl,.28)
   c(w*.06,4.67,w*.7,2.47,ceil(w/2.67),1,2)
   if(j!==front)continue
   b(2.53,4.36,14.81,3.09,cedar,.21)
   c(2.57,4.54,14.1,2.59,9,2,2,.249)
   b(4.69,3.39,15,.98,cladding,.77)
   c(-8.29,.12,7.51,3.54,5,2,2)
   c(-2.12,.12,2.62,3.54,2,1,2)
   t(5.42,3.52,7.64,.816,'star',.82)
   t(-8.19,5.36,1.79,1.79,'siren',.35)
  }else{
   c(0,.14,w-.24,4,ceil(w/1.58),2,2)
   b(0,3.39,w,1.12,swatch('373834'),.37)
   for(let n=1;n<5;n++){
    c(0,n*3.18+1.68,w-.74,2.38,ceil(w/1.54),2,0)
    b(0,n*3.18+4.05,w,.36,creamAsh,.26)
   }
   if(j===front){
    // Road-facing elevation. Long silver bands, a vertical window strip and a row of smaller top-floor windows.
    b(0,4.55,w,12.87,swatch('b9bec6'),.34)
    for(let n=0;n<3;n++)c(-.34,4.89+n*3.11,w-2.57,n===0?2.18:1.59,7,1,0,.38)
    for(let n=-2;n<=2;n++)c(n*2.84-.41,14.67,1.36,1.51,2,1,1,.39)
    c(w/2-.94,4.61,.89,11.56,1,7,2,.44)
    t(.094*w,3.42,w*.62,.98,'star',.45)
    t(-w*.351,3.33,1.16,1.16,'siren',.5)
   }
  }
 }
 if(moh)for(let k=0;k<4;k++)box(-3910+4*k,y,1496.4+k*1.34,1.5,1.15,.92,sill,.322)
}
function civicBuilding(i,face,y,h){
 if(i===cinemaId)return cinemaHall(i,face,y,h)
 if(i===raumId)return raumTower(i,face,y,h)
 if([29439,29440,29445].includes(i))return campusStore(i,face,y,h)
 if(i===12357)return stationHall(i,face,y,h)
 if(i===19438)return emartIksan(i,face,y,h)
 if(i>=27084&&i<=27091)return policeHall(i,face,y,h)
 coffeeWest(i,face,y,h)
}
function civicPaths(){
 // Approximate centre of the concentric paved square in the aerial view.
 function oval(x,z,w,h,a){
  let p=[]
  for(let i=0;i<68;i++){
   const theta=i*TAU/68,u=w*cos(theta),v=h*sin(theta)
   p.push(x+u*cos(a)-v*sin(a),z+v*cos(a)+u*sin(a))
  }
  return p
 }
 const track=[]
 for(let end of [1,-1])for(let j=0;j<=24;j++){
  const a=(j/24+(end<0?1:0))*PI,u=19.4*cos(a),v=end*53+19.4*sin(a)
  track.push(-905+u+.105*v,-210+v-.105*u)
 }
 const pond=[-94,1245,-85,1230,-69,1231,-61,1240,-60,1255,-63,1270,-50,1278,-39,1274,-32,1283,-34,1292,-48,1300,-54,1313,-53,1334,-61,1351,-73,1356,-85,1346,-86,1328,-83,1309,-91,1285,-87,1266]
 const paths=[[track,4.9,'#68afa1'],[pond,3.36,'#d9c9a7']]
 if(western)paths.push([oval(-1822,3590,10,10,0),2.32,'#d9c3a9'])
 for(let [a] of paths)F.parks.push(['산책로',a])
 return paths
}
const accentWalks=civicPaths()
function landmarkGround(g,near,line,density){
 if(near({x:-985,z:-358,u:-694,v:-60})){
  g.save();g.translate(-780,-278);g.rotate(-.132)
  g.fillStyle='#387457';g.fillRect(-55,-36,110,72)
  for(let k=0;k<8;k++){g.fillStyle='#407c5e';g.fillRect(-52+k*13,-33,6.5,66)}
  g.lineWidth=max(.16,.75/density);g.strokeStyle='#eeeeda'
  g.strokeRect(-51,-33,102,66);g.strokeRect(-51,-20,16.5,40);g.strokeRect(34.5,-20,16.5,40)
  g.strokeRect(-51,-9,5.5,18);g.strokeRect(45.5,-9,5.5,18)
  g.beginPath();g.arc(0,0,9.15,0,TAU);g.stroke()
  g.beginPath();g.moveTo(0,-33);g.lineTo(0,33);g.stroke();g.restore()
  line(accentWalks[0][0],0,'#9ab181',true)
  line([-860,-308,-851,-226,-760,-239,-743,-191,-774,-150,-822,-112,-857,-95],4.4,'#d9cdb9')
 }
 if(near({x:-130,z:1171,u:140,v:1560})){
  line(accentWalks[1][0],0,'#53929a',true)
  line([-78,1252,-74,1328],4.24,'#b79a75')
  line([-76,1290,-63,1289],4.1,'#b79a75')
  line([-109,1358,-35,1352,1,1356,13,1527,73,1520],6.8,'#dbcab6')
  g.save();g.translate(-46,1462);g.rotate(-.06)
  for(let v of [-41,1,42]){
   g.fillStyle=v<0?'#ad7662':'#d9b078';g.fillRect(-31,v-18,62,36)
   for(let m=0;m<4;m++){
    let u=(m-1.5)*15.45
    g.fillStyle=v<0?'#668d77':'#d0a572';g.fillRect(u-7.53,v-15.5,15.06,31)
    g.strokeStyle='#f9f1d9';g.lineWidth=.154;g.strokeRect(u-5.49,v-11.88,10.98,23.76)
    g.strokeRect(u-4.11,v-6.4,8.22,12.8);g.strokeRect(u-4.11,v-6.4,4.11,12.8)
   }
  }
  g.restore()
 }
 if(western){
  if(near({x:-3640,z:2270,u:-3430,v:2570})){
   g.save();g.translate(-3570.5,2416.3);g.rotate(railAxis)
   g.fillStyle='#cdc7b9';g.fillRect(24,-57,54,101)
   g.strokeStyle='#b4afa4';g.lineWidth=.18
   for(let u=25;u<77;u+=3.5)g.strokeRect(u,-56,3.48,99)
   for(let v=-56;v<41;v+=3.5)g.strokeRect(25,v,52,3.48)
   g.fillStyle='#898d8c';g.fillRect(23,-94,48,38);g.fillRect(28,45,41,55)
   g.fillStyle='#dfd9c4';g.beginPath();g.ellipse(51,-36,13.7,22,.28,0,TAU);g.fill()
   g.fillStyle='#80955b';g.beginPath();g.ellipse(51,-36,11.45,18.8,.28,0,TAU);g.fill()
   g.fillStyle='#a4ad79'
   for(let u=36;u<63;u+=4)g.fillRect(u,17,1.81,14)
   g.restore()
  }
  if(near({x:-3262,z:700,u:-3199,v:752})){
   line([-3257,733,-3241,704,-3210,703,-3201,714,-3248,750],0,'#777f81',true)
   line([-3231,703,-3234,722,-3247,734,-3245,740],4.76,'#656e74')
   for(let j=0;j<8;j++)line([-3237+j*1.4,703.1,-3239+j*1.4,705.8],.62,'#eeede7')
  }
  if(near({x:-4190,z:915,u:-4088,v:1041})){
   line([-4189,912,-4109,942,-4108,1019,-4210,989],0,'#969995',true)
   line([-4109.8,1017,-4104,992,-4109,972,-4134,963,-4144,959,-4141,949,-4147,947],6.21,'#868d8c')
  }
  if(near({x:-2513,z:3610,u:-2438,v:3695})){
   line([-2499,3629,-2466,3645,-2478,3672,-2513,3656],0,'#727979',true)
   line([-2494,3624,-2505,3649,-2488,3661,-2465,3681,-2456,3666,-2454,3655,-2468,3637],4.9,'#747a78')
   for(let n=0;n<7;n++)line([-2488+n*1.61,3632+n*.78,-2489+n*1.61,3635+n*.78],.82,'#efe9db')
  }
  if(near({x:-1840,z:3570,u:-1800,v:3608})){
   for(let n=0;n<6;n++){
    g.beginPath();g.arc(-1822,3590,11-n*1.86,0,TAU);g.fillStyle=n%2?'#c3a786':'#e1d2b7';g.fill()
   }
  }
 }
 for(let [a,w,c] of accentWalks)if(near(extents(a))){
  const path=a.concat(a.slice(0,2));line(path,w+.44,'#94856e');line(path,w,c)
  if(w>4)line(path,.12,'#e0e8d6')
 }
 railGround(near,line,density)
}
function parkFurniture(){
 for(let side of [-1,1]){
  let x=-780+side*50.56,z=-278-side*6.7
  for(let v of [-3.67,3.67])box(x+.132*v,altitude(x,z),z+v,.13,2.54,.13,white)
  box(x,altitude(x,z)+2.41,z,.15,.13,7.49,white,-.132)
 }
 for(let v of [-41,1,42])for(let m=0;m<4;m++){
  let u=(m-1.5)*15.45,x=-46+u+.06*v,z=1462+v-.06*u,y=altitude(x,z)
  for(let t of [-6,6])box(x+t,y-.15,z-t*.06,.103,1.28,.103,steel)
  for(let j=0;j<5;j++)box(x,y+.2+j*.19,z,12.1,.052,.058,j===4?white:coolSlate,-.06)
 }
 for(let [a] of accentWalks)for(let n=0;n<a.length;n+=22){
  let x=a[n],z=a[n+1],angle=Math.atan2(a[(n+3)%a.length]-z,a[(n+2)%a.length]-x)
  x-=sin(angle)*3.94;z+=cos(angle)*3.94
  const y=altitude(x,z)
  box(x,y+.5,z,2.01,.12,.58,wood,angle)
  box(x-.29*sin(angle),y+.61,z+.29*cos(angle),2.01,.44,.09,walnut,angle)
  for(let s of [-.79,.79])box(x+s*cos(angle),y-.1,z+s*sin(angle),.15,.61,.5,inkStone,angle)
 }
 for(let k=0;k<12;k++){
  const x=-78+.31*k,z=1253+6.64*k
  box(x,altitude(x,z),z,4.41,.37,6.67,walnut,-.05)
  for(let side of [-1,1])box(x+side*2,altitude(x,z),z,.08,1.23,6.67,wood,-.05)
 }
 if(!western)return
 // Low entrance columns of block 209 and the marked crossing at Dongcheon-ro.
 const e=landmarkWall(-1774,3648,PI-.83,12),y=altitude(e.x,e.z)
 for(let k=-4;k<=4;k++)normalStrip(e,k*1.19,y+.08,.55,.033,4.11,white,-2.05)
 const gate=landmarkWall(-1766,3641,PI-.83,11),Y=altitude(gate.x,gate.z)
 normalStrip(gate,0,Y-.29,7.64,1.88,1.28,coolSlate)
 letter(31213,gate,0,Y+.18,6.01,1.11,'그린팰리스',null,'#ffe9bc',1.33)
}
function civicParking(){
 const slots=[]
 function row(x,z,a,N,seed){parkingRow(slots,x,z,a,N,Array.from({length:N},(_,n)=>n).filter(n=>hashUnit(seed+n)>.38))}
 if(!western)return
 for(let j=0;j<4;j++){
  let x=-4177-j*3.7,z=934+j*13
  row(x,z,.32,10,211+j*10);row(x+34,z+11.3,.32,7,68+j*11)
 }
 row(-2498,3635,2.001,7,192);row(-2486,3641,2.001,7,513)
 row(-3915,1507,.32,10,618)
 row(-3238.9,742.9,-.669,11,1076)
 // Keep the swept envelopes of the two operational main lines clear.
 for(const [u,v,n] of [[30,-60,13],[30,-71,12],[30,-76.2,12],[30,-82.2,12],[36,54,15],[47,54,15],[58,54,14]]){
  row(...stationXY(u,v),railAxis+(v>0?PI/2:0),n,u*173+round(v))
 }
 const spans=railRuns.flatMap(r=>r.seg)
 const clear=([x,z])=>x< -4270||x> -3210||!spans.some(p=>{
  const t=clamp((x-p.x)*p.dx+(z-p.z)*p.dz,0,p.l)
  return hypot(x-p.x-t*p.dx,z-p.z-t*p.dz)<3.5
 })
 F.parking=F.parking.filter(clear);F.bays=F.bays.filter(clear)
 for(let j=TREES.length-1;j>=0;j--){
  const [x,z]=TREES[j]
  if(!clear(TREES[j])||abs((x+780)*.991-(z+278)*.132)<55&&abs((x+780)*.132+(z+278)*.991)<36||
    abs(x+46)<32&&z>1400&&z<1523)TREES.splice(j,1)
 }
}
