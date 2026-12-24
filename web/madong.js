// Local axes of the south-west masonry corner, measured on the GIS outline.
// u points towards the bell tower, v points out to Seonhwa-ro.
const mdA=-.365,mdC=cos(mdA),mdS=sin(mdA)
function md(u,v){return [-2158.18+u*mdC-v*mdS,1880.94+u*mdS+v*mdC]}
const brickRed=paint('a25f44'),brickLight=paint('bd7857'),brickShade=paint('824834'),stoneLintel=paint('d3b693'),copper=paint('523e3c'),ridge=paint('483d3a'),mdGlass=paint('294751'),mdHaze=paint('41646f'),mdPane=paint('647c7d'),mdFrame=paint('273435'),mdCanopy=paint('4c84bd'),mdGold=paint('f7d78b'),mdChrome=paint('c0beba'),mdCross=paint('3a3433')
const mdBays=[]
function mdGroundData(){
 // Open forecourt and two opposite rows on the west side. Only the shape and direction are surveyed.
 for(let row=0;row<2;row++)for(let k=0;k<8;k++){
  let u=row?-18.43:-7.62,v=-23.8+2.61*k
  let [x,z]=md(u,v)
  mdBays.push([x,z,mdA+PI*.5])
  if(![2,6,9,12,15].includes(k+8*row))F.parking.push([x,z,mdA+PI*((row+k%2)%2),[0,1,13,3,5,9,2,4][(k+row*3)%8]])
 }
 for(let j=0;j<4;j++){
  let [x,z]=md(-8.4+j*2.65,4.39)
  mdBays.push([x,z,mdA])
  if(j!==2)F.parking.push([x,z,mdA+PI*.5,j===1?6:1])
 }
 F.bays.push(...mdBays)
 // The forecourt and the two banks of cars behind the three apartment wings.
 for(const [j,bay] of countyBays.entries()){
  const [x,z,a]=bay
  F.bays.push(bay)
  if(j%6!==2)F.parking.push([x,z,a+(j%2?1:-1)*PI*.5,[0,1,13,5,3,1,8,2,7][j%9]])
 }
 // Keep original tree indices stable for the clearance corrections.
 TREES.push(...[[-2143.1,1830.2,1.27],[-2129.3,1857.1,1.25],[-2130.4,1849.6,1.16],[-2124.4,1850.8,1.48],[-2141.1,1834.9,1.52],[-2138.5,1840.7,1.65],[-2106.6,1864.5,1.92],[-2136.9,1845.7,1.22],[-2133.9,1849.9,1.43],[-2110.5,1841.1,1.35],[-2111.0,1855.9,1.66],[-2128.7,1865.6,1.32],[-2120.0,1816.2,1.83],[-2124.2,1819.4,1.89],[-2160.2,1829.9,1.7],[-2138.6,1816.3,1.43],[-2140.9,1820.0,1.46],[-2168.6,1790.6,1.26],[-2165.8,1816.4,1.18],[-2125.2,1815.8,1.22],[-2119.7,1812.4,1.73],[-2155.7,1807.7,1.29],[-2168.8,1810.4,1.24],[-2129.1,1816.7,1.59],[-2172.6,1759.6,1.23],[-2179.1,1764.6,1.95],[-2154.4,1757.0,1.82],[-2178.5,1771.0,1.61],[-2159.8,1766.5,1.6],[-2169.8,1757.4,1.28]])
 for(let j=0;j<6;j++){let [x,z]=md(-22.6,-22.44+2.38*j);TREES.push([x,z,1.21])}
 for(let j=0;j<7;j++){let [x,z]=md(-19.6+j*2.64,-27.42);TREES.push([x,z,1.46])}
 for(let [u,v] of [[19,-4.4],[19,-7.55],[19,-10.9],[19,-14.33],[19,-17.55],[19,-20.86],[-23.3,-17.78],[-22.2,-1.4],[18.9,2.44]]){
  let [x,z]=md(u,v);TREES.push([x,z,1.32])
 }
}
function churchPaving(g,x,z,size){
 if(hypot(x+2154,z-1868)>size+75)return
 g.save();g.translate(-2158.18,1880.94);g.rotate(mdA)
 function f(x,y,w,h,c){g.fillStyle=c;g.fillRect(x,y,w,h)}
 f(28.25,-48.44,17.6,49.33,'#92ad72')
 f(33.1,-45.1,2.09,39.65,'#d6c193')
 f(-22.94,-29.03,22.77,3.84,'#8aa565')
 f(-21.73,-26.2,20.6,34.45,'#858988')
 f(-21,1.54,44.7,7.24,'#8d9190')
 f(-16.87,7,7.1,17,'#858988')
 f(-20.6,-26,19.1,.23,'#dfcfac')
 f(-22.26,-26.1,.58,34.12,'#d3c9af')
 f(-3.51,-26.22,4.52,27.82,'#ccc0ab')
 f(0,0,22.17,7.79,'#d6cec3')
 f(17.8,-25.5,3.23,30.8,'#bcc09a')
 f(20.67,-25.5,1.44,34,'#ddd3c2')
 for(let i=0;i<5;i++)f(-16+i*1.26,10,.56,2.55,'#faf8ec')
 for(let j=-21;j<2;j+=6)f(-13.29,j,.117,3.21,'#f5e9b4')
 g.restore()
}
function madongArt(g,key,fill,text){
 if(key==='rose'){
  g.clearRect(0,0,1,1)
  const circle=(x,y,r,c,edge,w)=>{g.beginPath();g.arc(x,y,r,0,TAU);g.fillStyle=c;g.fill();if(edge){g.strokeStyle=edge;g.lineWidth=w;g.stroke()}}
  circle(.5,.5,.499,'#242829','#b99b76',.018)
  circle(.5,.5,.46,'#3a5766','#817863',.012)
  for(let i=0;i<8;i++){
   g.save();g.translate(.5,.5);g.rotate(i*PI/4)
   g.beginPath();g.moveTo(0,0);g.lineTo(-.17,-.414);g.quadraticCurveTo(0,-.495,.17,-.414);g.closePath()
   g.fillStyle=['#688595','#735b63','#577e89','#62717c','#577982','#785a5d','#546d7e','#696470'][i];g.fill()
   g.lineWidth=.013;g.strokeStyle='#1f2c35';g.stroke()
   circle(0,-.336,.065,'#354654','#c9ae7c',.009)
   g.fillStyle='#e6d6a8';g.beginPath()
   for(let l=0;l<10;l++){let a=TAU*l/10,r=l%2?.026:.054;g.lineTo(r*sin(a),-.336-r*cos(a))}g.fill()
   g.restore()
  }
  circle(.5,.5,.226,'#b8b89a','#1f333e',.026)
  circle(.5,.5,.184,'#a0b7b7','#785f40',.009)
  for(let l=0;l<16;l++){let a=TAU*l/16;circle(.5+.149*cos(a),.5+.149*sin(a),.012,'#f5ddad')}
  fill(.484,.381,.032,.232,'#fbf2cc');fill(.425,.453,.15,.027,'#fff2cb')
  return
 }
 if(key==='inscription'||key==='vertical'){
  g.clearRect(0,0,1,1)
  const h=key==='vertical'
  if(!h)for(let i=0;i<4;i++)fill(.012+i*.253,.113,.218,.77,'#ad9680')
  for(let i=0;i<4;i++){
   let x=h?.5:.116+i*.255,y=h?.214+i*.214:.5
   text('마동교회'[i],x+.012,y+.012,h?.94:.22,h?.213:.608,'#291f1b')
   text('마동교회'[i],x,y,h?.90:.22,h?.177:.608,h?'#ffe1a2':'#242323')
  }
  if(!h){fill(.00,.29,.04,.36,'#6f6155')}
  if(h){fill(.16,.006,.68,.085,'#35557d');fill(.454,.012,.087,.069,'#fcf0dc');fill(.32,.031,.36,.01,'#fcf0dc')}
  return
 }
 if(key==='entry'){fill(0,0,1,1,'#ddd4bf');for(let n=0;n<17;n++){fill(.03+n*.056,.24,.006,.5,'#695745');fill(.037+n*.056,.38,.015,.065,'#695745');fill(.049+n*.056,.31,.005,.37,'#695745')}}
}
function madong(i,b){
 let base=roofs[i]-b[4],top=17.3
 let point=(u,h,v)=>{let [x,z]=md(u,v);return [x,base+h,z]}
 function block(u,h,v,w,H,d,m,brick=false){
  const [x,z]=md(u,v);if(brick)glow=-669
  box(x,base+h,z,w,H,d,m,mdA);glow=0
 }
 function wall(u,v,angle,width){
  let [x,z]=md(u,v),a=angle+mdA
  return {x,z,dx:cos(a),dz:sin(a),a,l:width}
 }
 const front=wall(6.5,.12,PI,13),west=wall(-.10,-11.2,-PI/2,22.4),east=wall(17.96,-11.3,PI/2,26),tower=wall(15.46,2.12,PI,4.95)
 function rail(e,u,v,w,h,d,m,out=.02){normalStrip(e,u,base+v,w,h,d,m,out)}
 function window(e,u,v,w,h,cols,rows,arched=false,out=.23){
  let bot=base+v,r=arched?w/2:0,H=h-r
  function at(s,t,d){return [e.x+(s+u)*e.dx+d*e.dz,bot+t,e.z+(s+u)*e.dz-d*e.dx]}
  rail(e,u,v-.114,w+.24,.14,.235,stoneLintel,out-.073)
  segmentPanel(e,u,bot,w,H,mdFrame,out)
  for(let l=0;l<cols;l++)for(let k=0;k<rows;k++){
   let x=u+w*((l+.5)/cols-.5)
   glow=k===0&&v<3?.67:.21+.32*hashUnit(floor(v*17)+k+59*l)
   segmentPanel(e,x,bot+.037+k*H/rows,w/cols-.057,H/rows-.07,[mdPane,mdGlass,mdHaze,mdGlass,mdHaze][(l+2*k)%5],out+.023);glow=0
  }
  for(let a of [-1,1])rail(e,u+a*(w/2+.018),v,.088,H,.095,brickShade,out-.012)
  if(arched)for(let j=0;j<16;j++){
   let p=(k,R,d)=>at(R*cos(PI*k/16),H+R*sin(PI*k/16),out+d)
   tri(at(0,H,out+.01),p(j,r,.01),p(j+1,r,.01),mdGlass)
   quad(p(j,r,.06),p(j+1,r,.06),p(j+1,r+.116,.06),p(j,r+.116,.06),j%2?brickLight:stoneLintel)
  }
 }
 const lower=[],upper=[]
 for(let j=0;j<b[13];j++){
  let x=b[8][2*j],z=b[8][2*j+1];lower.push([x,base-1.6,z]);upper.push([x,base+top,z])
 }
 glow=-669;join(lower,upper,brickRed);glow=0
 for(let j=0;j<b[9].length;j+=3)tri(upper[b[9][j]],upper[b[9][j+1]],upper[b[9][j+2]],copper)
 block(8.84,top-.23,-11.24,18.48,.28,23.54,copper)
 for(let side of [-1,1]){
  let u=8.84+side*9.21
  quad(point(u,top,-22.87),point(8.84,19.55,-22.87),point(8.84,19.55,.34),point(u,top,.34),side<0?ridge:copper)
  for(let t=0;t<32;t++){
   let v=.23-t*.724
   quad(point(u,top+.06,v),point(8.84,19.61,v),point(8.84,19.61,v+.049),point(u,top+.06,v+.049),inkStone)
  }
 }
 glow=-669;for(let v of [.17,-22.51])tri(point(0,17.19,v),point(8.84,19.55,v),point(17.77,17.19,v),brickRed);glow=0
 // Tall arch bays on both side elevations.
 for(let [e,n] of [[west,6],[east,7]]){
  for(let j=0;j<n;j++){
   let u=e===east?-10.26+j*2.72:-5.51+j*2.83
   window(e,u,6.01,.91,9.66,1,6,true,.29)
   window(e,u,3.01,2.48,1.95,3,2,false,.275)
   rail(e,u+1.31,.25,.173,16.68,.135,brickShade,.19)
   if(e===east&&j%2===1){
    rail(e,u,3.83,1.39,.095,.86,inkStone,.31)
    rail(e,u,3.99,1.16,.84,.65,ivoryMetal,.42)
    for(let k=0;k<9;k++)segmentPanel(e,u-.127,base+4.1+.069*k,.63,.041,mdFrame,1.09)
   }
  }
  rail(e,0,16.89,e.l,.33,.44,copper,.11)
 }
 block(15.45,-1,-.58,4.97,23.72,5.36,brickRed,true)
 for(let a of [-1,1]){
  block(15.45+a*2.14,-.55,2.16,.73,22.98,.57,brickLight,true)
  block(15.45+a*2.14,22.42,2.13,.93,.19,.88,copper)
 }
 for(let e of [tower,wall(17.98,-.5,PI/2,5.1),wall(12.94,-.48,-PI/2,5.1)]){
  for(let k=0;k<4;k++)for(let s of [-1,1])window(e,s*.58,2.23+4.67*k,1.02,2.76,1,2,true,.113)
  for(let j=-3;j<=3;j++)rail(e,j*.371,19.7,.115,1.08,.082,brickShade,.104)
  rail(e,0,20.88,5.27,.21,.31,copper)
 }
 block(15.46,21.11,-.49,4.66,1.72,4.67,brickShade,true)
 for(let k=0;k<8;k++)block(15.46,21.2+.19*k,1.876,2.25,.12,.21,ridge)
 let corners=rect(...point(15.46,22.84,-.49),5.42,5.42,mdA)
 for(let k=0;k<4;k++)tri(corners[k],corners[(k+1)%4],point(15.46,26.84,-.49),k%2?inkStone:ridge)
 for(let u of [13.19,17.72])for(let v of [-2.77,1.79]){
  block(u,21.39,v,.84,1.94,.83,brickLight,true)
  box(...point(u,23.31,v),1.05,.89,1.05,ridge,mdA,.061,.062)
  towerCross(...point(u,24.17,v),.145,.614,.394,.046,.038,mdCross,inkStone,0)
 }
 // Keep the upright clear of the roof ridge. Its bearing and measurements are visual estimates.
 block(15.46,26.53,-.49,.33,.44,.33,ridge)
 block(15.46,26.96,-.49,.248,.28,.248,inkStone)
 towerCross(...point(15.46,27.22,-.49),.145,3.58,2.42,.207,.137,mdCross,inkStone,1.12)
 // South front, masonry transoms, rose and dark raised lettering.
 rail(front,0,6.69,13.17,.238,.41,stoneLintel)
 for(let j=0;j<9;j++)rail(front,2.91-j*.675,16.34,.24,1.16,.15,brickLight,.186)
 window(front,-1.8,17.54,6.97,.63,8,1,false,.26)
 window(front,2.31,3.73,3.33,2.69,4,3)
 window(front,-2.97,3.73,6.47,2.69,7,3)
 for(let j=0;j<6;j++)window(front,-.69-j*.816,8.33,.54,2.55,1,3,false,.252)
 rail(front,-2.74,7.97,5.37,.18,.28,brickShade)
 for(let s of [-1,1])rail(front,-2.74+s*2.49,11.46,.127,4.63,.19,brickLight)
 rail(front,-2.74,16,5.14,.14,.26,brickLight)
 board(front,-2.74,base+11.87,3.97,3.97,.338,{index:i,venue:'rose'})
 board(front,-2.74,base+7.05,4.73,.779,.312,{index:i,venue:'inscription'})
 board(west,-8.91,base+12.44,1.33,4.38,.339,{index:i,venue:'vertical'})
 window(west,-7.32,13.77,.88,1.36,1,1)
 rail(front,-2.61,2.39,7.39,.78,.54,creamAsh)
 board(front,-2.61,base+2.43,7.28,.69,.589,{index:i,venue:'entry'})
 window(front,-2.64,.08,6.79,2.26,6,2,false,.336)
 for(let k=0;k<5;k++)block(9.12,.055*k-.24,1.01,7.23,.08,1.87-k*.265,grey)
 for(let q of [1.1,4.8,7.3,10.1,12.2]){
  glow=1.08;block(q,6.655,.334,.192,.078,.154,warm);glow=0
 }
 // West stair gallery and sloping blue canopy.
 block(.57,6.14,-1.93,4.08,4.06,4.4,brickRed,true)
 window(front,5.51,7.07,3.17,2.86,3,3,false,.365)
 block(-1.37,2.82,-4.21,2.66,3.93,8.8,brickRed,true)
 const hall=wall(-2.71,-4.23,-PI/2,8.81)
 window(hall,.11,3.52,8.65,2.86,8,3,false,.092)
 for(let j=0;j<13;j++){
  let q=k=>[-1.36+1.51*cos(PI*k/13),6.74+.91*sin(PI*k/13)]
  let [u,h]=q(j),[U,H]=q(j+1)
  quad(point(u,h,-8.71),point(U,H,-8.71),point(U,H,.132),point(u,h,.132),j%3?mdCanopy:skyblue)
 }
 for(let j=0;j<9;j++)block(-1.32,6.69,-8.52+j*1.02,2.95,.1,.08,inkStone)
 block(-1.08,-.47,-3.41,3.15,3.39,10.29,mdFrame)
 window(wall(-2.68,-3.38,-PI/2,10.25),0,.27,9.93,2.28,9,2,false,.066)
 window(wall(-1.07,1.79,PI,3.27),0,.2,3.19,2.42,3,2,false,.05)
 for(let n=0;n<4;n++){
  block(3.6,0,1.33+.36*n,3.38,.58-.135*n,.4,ivoryMetal)
 }
 for(let u of [1.62,5.34]){
  block(u,-.14,1.45,.4,1.14,2.58,creamAsh)
  block(u,1.02,1.45,.46,.08,2.64,pearl)
 }
 for(let j=0;j<6;j++){
  block(-.32,3.04,-8.28+j*1.65,3.02,.08,.097,mdChrome)
 }
 for(let k=0;k<4;k++){
  block(14.21+k*1.24,0,4.13,.88,.4,.91,stone)
  block(14.21+k*1.24,.4,4.13,.89,.27,.86,leaves[4])
 }
 for(let k=0;k<12;k++){
  let [x,z]=md(-20.66,k*2.57-23.43)
  box(x,altitude(x,z)+.014,z,.2,.137,1.52,ivoryMetal,mdA)
 }
 for(let v of [2.9,5.77])for(let u of [2.11,18.33]){
  let [x,z]=md(u,v),y=altitude(x,z)
  box(x,y,z,.095,2.71,.095,mdFrame)
  glow=.94;box(x,y+2.68,z,.27,.257,.268,cream,mdA);glow=0
 }
 for(let v of [-8.03,-12.68,-17.37])window(west,10.94+v,.054,2.31,2.1,2,1,false,.22)
}
