// Measurements are local metres. The south elevations were compared against
// the street panoramas of May 2024. Roof furniture and hidden walls are inferred.
// Cache one decoded texture. Invalidate only the relevant atlas slot on late load.
let martPoster=null
function loadMartArt(){
 if(!MART_ART||typeof Image==='undefined'||martPoster)return
 const image=new Image()
 image.onload=()=>installMartArt(image)
 image.src=MART_ART
}
function installMartArt(image){
 martPoster=image
 // A stationary camera reuses stillMesh, including its texture slot indices.
 // Repaint that tile now instead of waiting for a camera movement.
 for(let j=0;j<44;j++){
  const tile=artSlots[j],p=tile&&panels[tile.id]
  if(p?.venue!=='brand/martPoster')continue
  drawBoard(p,tile.canvas);tile.dirty=true
 }
 stillFrame='';dirty=true
}
function paintMartArt(g,p){
 g.save()
 g.fillStyle='#fff';g.fillRect(0,0,1,1)
 const ratio=(martPoster.naturalWidth/martPoster.naturalHeight)/(p.w/p.h)
 const w=min(1,ratio),h=min(1,1/ratio)
 g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
 g.drawImage(martPoster,(1-w)*.5,1-h,w,h)
 g.restore()
}
function brandedArt(g,key,fill,txt){
 g.clearRect(0,0,1,1)
 const red='#c71928',ink='#29312f'
 function disk(x,y,r,h,c){g.beginPath();g.ellipse(x,y,r,h,0,0,TAU);g.fillStyle=c;g.fill()}
 function loop(x,y,w,h,col){
  g.save();g.translate(x,y);g.scale(w,h)
  disk(0,0,.49,.49,col)
  g.beginPath();g.moveTo(-.22,.225);g.bezierCurveTo(.03,.04,.16,-.3,.024,-.318)
  g.bezierCurveTo(-.148,-.33,-.155,.34,.065,.273);g.lineTo(.207,.186)
  g.lineWidth=.053;g.lineCap='round';g.strokeStyle='white';g.stroke();g.restore()
 }
 if(key==='martPoster'){
  fill(0,0,1,1,'#f6f3e9')
  loop(.5,.348,.288,.336,red)
  txt('롯데마트',.5,.639,.7,.165,red)
  txt('익산점',.5,.825,.391,.098,ink)
 }
 if(key==='cinema'){loop(.055,.5,.098,.86,'#b31c32');txt('LOTTE CINEMA',.555,.515,.871,.64,'#a4162d')}
 if(key==='lotteSide'){loop(.102,.5,.172,.663,red);txt('롯데마트',.595,.517,.74,.546,red)}
 if(key==='lotteCap'){loop(.5,.255,.322,.322,'#d93221');txt('LOTTE',.5,.56,.72,.187,red);txt('Mart',.5,.771,.68,.245,red)}
 if(key==='himart'){loop(.057,.5,.1,.771,'#e26430');txt('LOTTE HiMART',.56,.54,.87,.715,'#d05634')}
 if(key==='lotEntry'){fill(0,0,1,1,'#554f48');txt('매장입구   ENTRANCE  ≪',.5,.51,.946,.58,'white')}
 if(key==='homeSign'||key==='homeDoor'){
  let c=key==='homeDoor'?'#fff':red
  txt('Home',.297,.46,.575,.74,c);txt('plus',.765,.51,.365,.60,c)
  fill(.048,.8,.88,.053,c)
 }
 if(key==='time'){
  disk(.5,.5,.497,.497,'#383f41');disk(.5,.5,.404,.404,'#e8e7d9')
  g.save();g.translate(.5,.5)
  for(let k=0;k<60;k++){fill(-.008,-.398,k%5?.009:.022,k%5?.028:.074,ink);g.rotate(TAU/60)}
  g.beginPath();g.moveTo(-.182,-.129);g.lineTo(0,0);g.lineTo(.255,-.177);g.lineWidth=.037;g.strokeStyle=ink;g.stroke();disk(0,0,.04,.04,ink);g.restore()
 }
 if(key==='homeAd'){
  fill(0,0,1,1,'#f5d7d8');fill(.042,.035,.916,.93,'#fff1e9')
  txt('Homeplus',.49,.168,.84,.129,red)
  for(let [x,y,c] of [[.62,.49,'#f09244'],[.37,.56,'#c72e2a'],[.68,.66,'#a4bb56']]){
   disk(x,y,.18,.15,c);disk(x+.07,y-.14,.079,.026,'#3a814d');disk(x-.07,y-.058,.035,.027,'#fff6dc')
  }
  fill(0,.843,1,.157,red);txt('홈플러스  익산점',.5,.917,.91,.083,'white')
 }
 if(key==='on'){txt('ON MART',.5,.55,.94,.79,'#ffc03e')}
 if(key==='onside'){
  g.lineWidth=.018;g.strokeStyle='#fff';g.beginPath();g.roundRect(.02,.1,.19,.8,.075);g.stroke()
  disk(.115,.32,.069,.15,'white');txt('온마트',.58,.51,.69,.66,'white')
 }
 if(key==='star'){txt('STARBUCKS',.5,.525,.94,.695,'white')}
 if(key==='drive'){fill(0,0,1,1,'#1e2424');txt('DRIVE THRU  〉',.5,.53,.92,.61,'white')}
 if(key==='siren'){
  disk(.5,.5,.49,.49,'#037651')
  g.save();g.fillStyle='white';g.strokeStyle='white'
  const patch=p=>{g.beginPath();for(let [x,y] of p)g.lineTo(x,y);g.closePath();g.fill()}
  patch([[.316,.206],[.423,.269],[.5,.129],[.574,.269],[.693,.206],[.648,.347],[.355,.347]])
  disk(.5,.445,.117,.142,'white')
  for(let s of [1,-1]){
   g.save();g.translate(.5,0);g.scale(s,1);g.lineWidth=.034
   for(let k=0;k<3;k++){
    let x=.116+k*.058
    g.beginPath();g.moveTo(x,.324);g.bezierCurveTo(x+.126,.482,x-.066,.53,x+.11,.765-k*.055);g.stroke()
   }
   for(let k=0;k<3;k++){g.beginPath();g.moveTo(.31,.49+k*.078);g.lineTo(.434-k*.019,.432+k*.096);g.stroke()}
   disk(.05,.425,.023,.013,'#037651');g.restore()
  }
  patch([[.432,.615],[.568,.615],[.67,.844],[.5,.778],[.33,.844]])
  g.restore()
 }
 if(key.startsWith('campus/'))txt(key.slice(7),.5,.52,.968,.735,'#253945')
}
// Helpers intentionally use the surveyed wall tangent, even for chamfered corners.
function facadeKit(i,e,base){
 const pane=(u,v,w,h,c,d=.07)=>segmentPanel(e,u,base+v,w,h,c,d)
 const bar=(u,v,w,h,c,d=.25,o=0,top=c)=>normalStrip(e,u,base+v,w,h,d,c,o,top)
 const type=(u,v,w,h,key,d=.43)=>board(e,u,base+v,w,h,d,{index:i,venue:'brand/'+key})
 function curtain(u,v,w,h,n,m,tone=0,d=.105){
  const colors=[['648084','587780','748d90','607c81'],['416a6f','396266','497277','426468'],['28383e','354243','384848','2e4147']][tone]
  const rail=tone===0?swatch('435658'):swatch('203439')
  for(let k=0;k<n;k++)pane(u+w*((k+.5)/n-.5),v,w/n,h,swatch(colors[k%4]),d)
  for(let k=0;k<=n;k++)pane(u+w*(k/n-.5),v,.082,h,rail,d+.031)
  for(let k=0;k<=m;k++){
   pane(u,v+h*k/m-.045,w,.093,rail,d+.038)
   if(k<m)pane(u,v+h*(k+.81)/m,w,.037,silverPaint,d+.044)
  }
 }
 return [pane,bar,type,curtain]
}
function storeShell(i,points,base,h,wall,cap){
 const low=points.map(([x,z])=>[x,base-2,z]),high=low.map(([x,,z])=>[x,base+h,z])
 join(low,high,wall)
 for(let k=1;k+1<high.length;k++)tri(high[0],high[k],high[k+1],cap)
 return high
}
function mallModel(i,face,y,h){
 const lotte=i===6158,B=y-h,clad=swatch('dacdb9'),shell=swatch('e4e4de'),blueEdge=swatch('154372')
 const offset=(e,u,d)=>[e.x+u*e.dx+e.dz*d,e.z+u*e.dz-e.dx*d]
 const E=sectionOf(face,lotte?5:0)
 function driveRoof(e,v,l,u,d,w){
  const [x,z]=offset(e,u,-d)
  box(x,B+v,z,l,.25,w,inkStone,e.a,l,w,swatch('a3a39c'))
  for(let k=-1;k<=1;k+=2)normalStrip(e,u,B+v+.23,l,.67,.19,frostTrim,-d+k*(w-.2)/2)
  for(let k=0;k<5;k++)normalStrip(e,u,B+v+.25,l-.4,.025,.085,silverPaint,-d+(k-2)*w*.15)
 }
 if(lotte){
  // West showroom is lower. Split the footprint at the joint instead of
  // covering a full-height block with a second box.
  const P=face.map(([x,,z])=>[x,z]),cut=offset(E,8.3,0),rear=offset(E,8.3,-30.45)
  const lower=storeShell(i,[P[0],P[1],rear,cut],B,20.1,clad,swatch('94a199'))
  const main=storeShell(i,[cut,rear,P[5]],B,h,clad,stone)
  // Back part is a convex quadrilateral and the right part shares its north seam.
  storeShell(i,[rear,P[2],P[3],P[4]],B,h,clad,stone)
  storeShell(i,[rear,P[4],P[5]],B,h,clad,stone)
  const side=sectionOf(lower,0),front=sectionOf(lower,3)
  for(let e of [side,front,E,sectionOf(face,2),sectionOf(face,4),sectionOf(face,3)]){
   const [p,b,t,c]=facadeKit(i,e,B),w=e.l
   if(e===E)continue
   b(0,(e===side||e===front?20.1:h)-.05,w,.37,aluminium,.23,-.16)
   if(e===front||e===side){
    c(0,.08,w-.16,3.87,round(w/2),2,2)
    b(0,3.77,w,.78,swatch('756a60'),.6)
    for(let j=-w/2+.65;j<w/2;j+=5.35)b(j,-.26,.59,4.06,wineRed,.22)
    if(e===side){for(let l=0;l<3;l++)p(0,7.7+l*3.88,w-.45,.21,coolSlate);continue}
    c(-w*.246,4.74,w*.49,12.87,7,6)
    for(let k=0;k<4;k++)b(-w*.247,5.21+k*4.12,w*.5,.21,charred,.51)
    b(w*.247,6.41,w*.435,10.93,inkStone,.232)
    p(w*.247,6.64,w*.422,10.52,swatch('eee8df'),.254)
    t(w*.247,6.64,w*.422,10.52,'martPoster',.303)
    t(w*.202,17.97,w*.552,1.8,'himart')
   }else{
    c(0,.12,w-.48,3.62,round(w/2),2,2);b(0,3.71,w,.55,swatch('867c73'),.33)
    if(e.l>60&&e.dx<-.01&&e.dz<-.85){
     for(let k=0;k<4;k++)p(w*.06,6.41+k*3.89,w*.68,.47,inkStone)
     t(w*.055,22.4,15.7,4.5,'lotteSide')
    }else for(let k=0;k<4;k++)p(0,7.08+k*4.95,w*.76,1.15,glaze)
   }
  }
  const [p,b,t,c]=facadeKit(i,E,B)
  c(-14.27,.08,44.64,3.89,21,2,2)
  b(-14.36,3.75,44.88,.6,swatch('645953'),.53)
  c(-21.1,4.55,23.4,12.55,12,6)
  c(-21.1,18.49,23.4,9.64,12,5)
  b(-21.1,17.15,23.51,1.26,clad,.25)
  b(-14.45,h-.13,44.63,.49,aluminium,.28,-.22)
  t(-2.41,3.79,11.11,.92,'lotEntry',.57)
  // Tall, narrow red corner with independent Korean and English faces.
  let u=5.36,H=h+4.36,T=H-7.37
  b(u,-.51,6.22,H+.51,wineRed,15.8,-14.93)
  b(u,T,6.245,H-T+.03,porcelain,15.83,-14.95)
  t(u,T+.35,5.27,6.38,'lotteCap',.924)
  let [X,Z]=offset(E,u+3.13,-7)
  const W={x:X,z:Z,dx:E.dz,dz:-E.dx,a:E.a-PI/2}
  // Outward west normal at the exposed end.
  W.dx=-E.dz;W.dz=E.dx;W.a=E.a+PI/2
  const [P1,B1,T1]=facadeKit(i,W,B)
  T1(0,T+1.27,14.12,4.84,'lotteSide',.057)
  for(let k=1.7;k<T;k+=1.26){
   p(u,k,6.16,.034,swatch('9c1826'),.889)
   if(k>20.2)P1(0,k,15.56,.036,swatch('9c1826'),.039)
  }
  martSolar(E,y)
 }else{
  const wallH=h-5.4
  let top=face.map(([x,,z])=>[x,B+wallH,z])
  join(top.map(([x,,z])=>[x,B-2,z]),top,shell)
  const a=D.buildings[i][9]
  for(let j=0;j<a.length;j+=3)tri(top[a[j]],top[a[j+1]],top[a[j+2]],swatch('9b9c96'))
  for(let j=0;j<face.length;j++){
   let e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
   b(0,wallH-.14,w,.63,pearl,.37,-.2)
   if(w<3)continue
   for(let y=5.23;y<wallH;y+=1.22)p(0,y,w,.031,swatch('bbbdb8'),.033)
   for(let q=3;q<w;q+=3.4)p(q-w/2,5.04,.029,wallH-5.2,swatch('babeba'),.035)
   c(0,.09,w-.21,4.53,max(2,round(w/2)),2,2)
   b(0,4.25,w,.75,wineRed,j===0?1.43:.34)
   for(let q=-w/2+.64;q<w/2;q+=7.19)b(q,-.32,.78,4.67,wineRed,j===0?.76:.268)
   if(j===0){
    c(1.74,5.14,39.3,22.14,21,10,1)
    for(let q=-3;q<=3;q++)b(1.74+q*5.61,5.12,.34,22.24,pearl,.38)
    t(-30.58,24.54,20.72,4.93,'homeSign')
    for(let u of [-27,4,32])t(u,4.35,3.5,.58,'homeDoor',1.47)
   }else if(j===3||j===4){
    p(0,wallH-3.57,w*.96,1.87,inkStone)
    for(let u=0;u<w;u+=8)b(u-w*.5,wallH-3.57,.82,1.88,pearl)
    t(0,wallH-11,17.5,4.21,'homeSign')
    c(1.8,6,23,9.42,6,3,1)
   }
  }
  const U=E.l*.5-7.58
  const [p,b,t,c]=facadeKit(i,E,B)
  b(U,4.84,15.24,h-4.84,shell,15.3,-14.72)
  b(U,0,15.18,5.02,wineRed,1.84,-1.02)
  p(U,.08,12.75,3.77,autoGlass,.853);t(U,4.08,4.86,.74,'homeDoor',.901)
  const side=sectionOf(face,1)
  for(let [e,u,d] of [[E,U,.64],[side,0,.18]]){
   const [P,Q,T]=facadeKit(i,e,B)
   Q(u,5.01,15.27,h-5.02,shell,.13,d-.15)
   for(let y=5.2;y<h-1.46;y+=1.12)P(u,y,15.15,.034,swatch('bec1bb'),d+.02)
   Q(u,h-2.04,15.62,2.13,blueEdge,.4,d-.14)
   Q(u+(e===E?7.19:-7.14),4.94,1.045,h-5.35,blueEdge,.35,d-.12)
   for(let q=-2;q<=2;q++)P(u+q*2.91,h-1.21,1.67,.32,porcelain,d+.3)
   if(e===E){
    T(u,h-10.45,6.67,6.67,'time',d+.15)
    Q(u,12.61,10.17,12.49,steel,.103,d+.03)
    T(u,12.83,9.76,12.06,'homeAd',d+.157)
    P(u-7.5,5.22,.65,wallH-5.2,glaze,d+.12)
   }else{
    for(let k of [-1,1]){P(u+5.37*k,17,.18,11,silverPaint,d+.15);P(u,22.5+5.42*k,10.9,.18,silverPaint,d+.15)}
   }
  }
  // Roof deck, understated stall lines, and the east-side service block.
  for(let k=-6;k<=6;k++)b(k*3.2,wallH+.014,.08,.03,pearl,5.04,-31)
  for(let k of [-5,-4,-1,2,3,5])b(k*3.2,wallH+.05,1.88,1.33,cars[k+6],4.12,-30.7)
  b(-26,wallH,24,3.03,slate,9,-13,stone)
  for(let j=0;j<7;j++)b(-34+j*2.6,wallH+3.03,1.85,.86,ivoryMetal,2.13,-10,fanBlack)
 }
}

function grocery(i,face,Y,h){
 const south=i===11487,north=i===11504,B=Y-h,scarlet=swatch('a31423'),light=swatch('c42631')
 for(let j=0;j<4;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  p(0,-.44,w,h+.47,j===1?swatch('b6aea0'):scarlet,.045)
  b(0,h-.1,w,.31,swatch('7c101f'),.26,-.12)
  if(j===1){
   for(let u=-11;u<14;u+=8)c(u,1,4.1,2,3,1,2)
   for(let k=0;k<4;k++){b(-9+5*k,.07,3.43,3.01,inkStone,.13);p(-9+5*k,2.85,3.33,.22,steel,.19)}
   if(north)t(0,h-3.5,11,2,'onside')
   continue
  }
  const isEnd=j===0&&south||j===2&&north
  if(j!==3&&!isEnd)continue
  c(0,0,w-.33,4.38,19,2,2)
  b(0,4.11,w,.59,scarlet,.82)
  if(north||south)c(0,5.13,w-.53,1.96,15,1,2)
  for(let k=0;k<7;k++)b((k-3)*w/7,0,.18,4.32,charred,.21)
  for(let y=north||south?7.42:4.93;y<h;y+=.46)p(0,y,w,.026,light,.113)
  if(j===3&&!south&&!north){
   t(0,4.87,25.2,3.06,'on')
   for(let u of [-11.8,11.8]){
    c(u,0,4.7,3.52,4,1,0,.21)
    b(u,3.33,5.28,.56,light,1.25)
    for(let v of [-2.23,2.23])b(u+v,-.17,.27,3.55,light,.83)
    for(let k=-4;k<=4;k++)p(u+k*.507,1.31,.39,.108,wineRed,.28)
   }
   for(let k=-8;k<=8;k++){
    b(k*.82,.32,.57,.78,steel,.94,1.13,silverPaint)
    b(k*.82,1.13,.57,.102,arches,.13,1.91)
   }
  }else{
   t(south?-10:9,h-3.15,11.64,2.72,'onside')
   if(j===3)b(south?8:-8,4.67,14,.14,charred,1.14)
  }
 }
 const e=sectionOf(face,3)
 for(let u=-15;u<=15;u+=1.26)normalStrip(e,u,Y,.053,.086,32.9,silverPaint,-33.23)
 for(let u of [-10.4,6.44,9.6]){
  normalStrip(e,u,Y,2.45,1.26,3.15,aluminium,-25.42,slate)
  disk(e.x+u*e.dx-23.9*e.dz,Y+1.27,e.z+u*e.dz+23.9*e.dx,.88,.89,inkStone,14)
 }
 if(north)board(sectionOf(face,1),0,B+4.19,10.11,1.91,.33,{index:i,venue:'샤브20'})
}
function coffeeShop(i,face,y,h){
 const dt=i===11492,ey=i===11518,B=y-h
 const wood=swatch('765447'),cedar=swatch('8d6651'),brickwork=swatch('976556'),chalk=swatch('e4dfd4')
 for(let j=0;j<face.length;j++){
  let e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  if(w<.11)continue
  const front=dt?j===7:ey?j===1:j===3
  const back=ey&&j===3
  p(0,-.28,w,h+.28,dt?brickwork:wood,.026)
  const L=dt?8.29:h-1.61
  b(0,h-.15,w,.34,chalk,.28,-.21)
  if(w>3.1){
   c(0,.1,w-.15,3.87,round(w/1.8),2,2)
   c(0,4.5,w*.91,L-4.55,round(w/1.61),2,2)
  }
  if(dt){
   b(0,3.45,w,1.03,cedar,.35)
   b(0,7.65,w,1.04,cedar,.32)
   p(0,8.73,w,3.56,inkStone)
   if(w>4){
    c(0,8.79,w*.83,2.79,round(w/1.6),1,2,.16)
    b(0,11.48,w,.82,aluminium,.37)
    for(let k=0;k<=w/.35;k++)p(k*.35-w/2,8.73,.044,.79,charred,.4)
    b(0,9.51,w,.065,charred,.45)
    for(let u of [-1,1]){
     b(u*w*.42,-.24,1.49,7.88,brickwork,.195)
     for(let n=1;n<42;n++)p(u*w*.42,n*.18,1.49,.022,walnut,.22)
    }
   }
   if(front)t(0,3.42,9.37,1.11,'star',.44)
   if(j===5)t(0,5.08,2.01,2.01,'siren',.31)
  }else{
   b(0,3.87,w,.74,ey?chalk:inkStone,.46)
   b(0,L,w,h-L,ey?chalk:wood,.478)
   if(front||back){
    let span=w*(ey?.34:.19)
    for(let k=0;k<round(span/.198);k++)p(-w*.34+k*.198,4.53,.088,L-4.58,cedar,.229)
    for(let k=0;k<12;k++)p(w*.36+k*.184,4.53,.109,L-4.58,cedar,.23)
    b(w*.262,4.55,w*.118,L-4.55,wood,.22)
    if(front){
     if(ey)p(w*.213,L+.32,9.98,1,swatch('595554'),.506)
     t(w*.213,L+.32,9.74,1.07,'star',.55)
     b(-w*.27,3.7,4.5,.173,inkStone,.81)
     for(let s of [-1,1])b(-w*.27+s*.98,0,.11,3.72,ivoryMetal,.24)
    }
   }else if(j===0||j===2){
    b(0,4.59,w*.38,L-4.55,wood,.26)
    t(0,5.26,2.27,2.27,'siren',.313)
   }
  }
 }
 let b=D.buildings[i],x=b[2],z=b[3]
 box(x,y,z,4.32,1.16,3.27,slate,b[12],4.32,3.27,frostTrim)
 for(let k of [-1,1])disk(x+k,y+1.171,z,.68,.68,inkStone,14)
 if(dt){
  const e=sectionOf(face,7)
  let [p,b,t]=facadeKit(i,e,B)
  b(-5.54,-.21,.21,6.64,black,.23,1.63)
  for(let r of [-1,1]){
   let a={x:e.x-5.54*e.dx+1.75*e.dz,z:e.z-5.54*e.dz-1.75*e.dx,dx:e.dz*r,dz:-e.dx*r}
   board(a,0,B+5.2,2.32,2.32,.121,{index:i,venue:'brand/siren'})
   board(a,0,B+4.17,2.75,.85,.122,{index:i,venue:'brand/drive'})
  }
 }
}
