// Survey footprints, with exterior details interpreted from public photographs.
// No photographic textures or screen-space captions.
const healthIds=new Set([2311,2312,2313,2316,2433,2434,2443,2460,2461,2485])
const jadeGlass=['1a706e','3caba4','38a095','378985','298684','63bcb0','41aaa0','267774'].map(paint)
const iceGlass=['496774','729098','51747e','91a6ab','374e5c','7f969a','64808a','506372'].map(paint)
const copperWall=paint('ca967e'),sandBrick=paint('d4ac91'),jade=paint('208a80'),deepJade=paint('175756'),lilacStone=paint('85848a'),marine=paint('184c87'),tile=paint('d6cfc3'),chalk=paint('f6f5ea')
function healthArt(g,key,fill,text){
 g.clearRect(0,0,1,1)
 function oval(x,y,w,h,col){
  g.beginPath();g.ellipse(x,y,w,h,0,0,TAU);g.fillStyle=col;g.fill()
 }
 if(key==='wk'){
  oval(.074,.49,.055,.353,'#0f628c');oval(.074,.49,.041,.273,'#e9f8ef')
  oval(.074,.49,.031,.201,'#399882');oval(.074,.49,.022,.147,'#fff')
  text('원광대학교병원',.565,.48,.832,.81,'#154373')
 }else if(key==='iksan'){
  oval(.104,.47,.078,.334,'#299473')
  fill(.046,.41,.116,.13,'#fff');fill(.089,.219,.03,.52,'#fff')
  text('익산병원',.585,.42,.75,.69,'#143469')
  text('IKSAN HOSPITAL',.59,.837,.715,.152,'#24537a')
 }else if(key==='health'){
  oval(.06,.495,.041,.35,'#18a3ae')
  fill(.036,.44,.048,.11,'#fff');fill(.053,.28,.014,.43,'#fff')
  text('익산시보건소',.336,.49,.445,.667,'#fcffff')
  text('IKSAN CITY PUBLIC HEALTH CENTER',.773,.535,.418,.236,'#ffdb61')
 }else if(key==='er'){
  fill(0,0,1,1,'#363e49');text('지역',.16,.49,.241,.74,'#6ab8ff');text('응급의료센터',.627,.49,.678,.74,'#ff6251')
 }else if(key==='door'){
  fill(0,0,1,1,'#37535c');text('주 출 입 구',.5,.47,.91,.7,'#fff')
 }else{
  text(key,.5,.48,.965,.75,key==='한방병원'?'#2e6395':key==='익산병원'?'#5588ec':'#232f3f')
 }
}
function coveredWalk(i){
 const b=D.buildings[i],base=roofs[i]-b[4],y=base+5.4
 for(const a of linkPiers){
  const ring=v=>Array.from({length:4},(_,k)=>[a[k*2],v,a[k*2+1]])
  join(ring(base-1.5),ring(y+.12),ivoryMetal)
 }
 let p=b[8],a=Array.from({length:b[13]},(_,k)=>[p[k*2],y,p[k*2+1]])
 let top=a.map(([x,,z])=>[x,y+3.2,z])
 join(a,top,glaze)
 for(let k=0;k<b[9].length;k+=3){
  let idx=b[9].slice(k,k+3)
  tri(...idx.map(n=>top[n]),silverPaint);tri(...idx.map(n=>a[n]),inkStone)
 }
 a.forEach((p,j)=>{
  let e=sectionOf(a,j)
  for(let v of [0,2.8])normalStrip(e,0,y+v,e.l,.42,.14,porcelain)
  for(let u=.5;u<e.l;u+=1.8)segmentPanel(e,u-e.l/2,y,.085,3.1,silverPaint)
 })
}
function healthModel(i,face,y,h,floors){
 const base=y-h,wk=i>=2400,unit=i===2443,entry=i===2460,cityHall=i===2316,main=i===2313
 const roofMetal=wk?ivoryMetal:silverPaint,clad=wk?porcelain:cityHall?tile:copperWall
 const edge=j=>sectionOf(face,j)
 // Heights are measured at the sill. Positive depth points out of the wall.
 for(let j=0;j<face.length;j++){
  const e=edge(j),w=e.l
  if(w<.18)continue
  const sheet=(u,v,L,H,m,d=.08)=>segmentPanel(e,u,base+v,L,H,m,d)
  const rail=(u,v,L,H,m,d=.21,o=0,cap=m)=>normalStrip(e,u,base+v,L,H,d,m,o,cap)
  const sign=(u,v,L,H,word,d=.48)=>board(e,u,base+v,L,H,d,{index:i,venue:'med/'+word})
  const tileAt=(k,t)=>((j*7+k*3+t*11+i)%8+8)%8
  function pane(u,v,L,H,m,d,on){
   const pt=(r,t)=>{
    let x=u+(r-.5)*L
    return [e.x+e.dx*x+e.dz*d,base+v+H*t,e.z+e.dz*x-e.dx*d,m+r*.5,1+t*.135]
   }
   glow=on?-801:-800
   quad(pt(0,0),pt(0,1),pt(1,1),pt(1,0),m,1,1)
   glow=0
  }
  function curtain(u,b,L,H,rows,series,step=1.63,o=.15,frame=steel){
   const cols=max(1,round(L/step)),W=L/cols,F=H/rows
   sheet(u,b,L,H,series[3],o)
   for(let k=0;k<cols;k++){
    const x=u-L*.5+W*(k+.5)
    for(let t=0;t<rows;t++){
     let v=b+t*F
     pane(x,v,W-.011,F-.01,series[tileAt(k,t)],o+.022,(i+j*3+k+5*t)%6===1)
     sheet(x,v+.075,W-.028,F*.18,series[(tileAt(k,t)+1)%8],o+.043)
    }
    sheet(x-W/2,b,.069,H,frame,o+.065)
   }
   for(let t=0;t<=rows;t++){
    const v=b+F*t
    sheet(u,v-.024,L,.078,frame,o+.075)
    if(t<rows)sheet(u,v+F*.702,L,.050,frame,o+.068)
   }
  }
  function windows(v,H,spacing,portion,series,trim=pearl){
   if(w<2.45)return
   const n=max(1,round(w/spacing)),W=w/n,L=W*portion
   for(let k=0;k<n;k++){
    let u=W*(k+.5)-w/2
    sheet(u,v-.1,L+.19,H+.19,trim,.166)
    sheet(u,v,L,H,inkStone,.18)
    pane(u,v+.05,L-.095,H-.135,series[tileAt(k,round(v*2))],.196,(k*17+j+round(v))%5===0)
    sheet(u,v+.045,.063,H-.085,trim,.219)
    sheet(u,v+H*.265,L,.051,trim,.221)
    sheet(u,v-.095,L+.21,.10,silverPaint,.24)
   }
  }
  function porch(u,L,depth,M,word,top=4.18){
   // Build down to the surface at the outer edge, including on sloping parcels.
   const ground=(a,r)=>altitude(e.x+a*e.dx+r*e.dz,e.z+a*e.dz-r*e.dx)-base
   let level=ground(u,depth)+.11
   curtain(u,level,L-.5,top-level-.07,1,azureGlass,1.28,.58,silverPaint)
   for(let t of [-1,1]){
    let a=u+t*(L*.5-.39)
    const foot=ground(a,depth-.43)
    rail(a,foot-.52,.45,top-foot+.52,ivoryMetal,.45,depth-.66)
    rail(a,foot-.35,.69,.82,inkStone,.69,depth-.78)
    rail(a,top-.54,.53,.55,steel,depth-.33,.11)
    rail(u+t*1.22,level,.1,top-level,silverPaint,.11,.73)
    rail(u+t*.17,level+1.15,.065,.61,porcelain,.1,.75)
   }
   rail(u,top-.14,L,.22,steel,depth+.09)
   rail(u,top,L+.2,.64,M,depth+.21,0,pearl)
   rail(u,top+.64,L+.32,.11,ivoryMetal,depth+.27)
   rail(u,top-.075,L*.72,.79,inkStone,.12,depth+.25)
   sign(u,top-.015,L*.69,.71,word,depth+.4)
   rail(u,level-1.42,L-.43,1.46,slate,depth+.24,0,ivoryMetal)
   for(let k=-3;k<=3;k++)rail(u+k*.46,level+.043,.31,.018,ochre,depth-.88,.78)
   for(let t of [-1,1])for(let k=0;k<2;k++){
    let a=u+t*(L*.5-1.24-k*1.08)
    rail(a,level,.136,.82,steel,.149,depth-.31)
    rail(a,level+.63,.151,.118,ochre,.162,depth-.32)
   }
  }
  sheet(0,-2.85,w,h+2.85,clad,.02)
  rail(0,h-.25,w,.61,roofMetal,.31,-.19,pearl)
  rail(0,h+.31,w,.085,pearl,.43,-.26)
  sheet(0,-.73,w,1.18,inkStone,.105)
  if(entry){
   // The curved outpatient frontage is kept as individual surveyed chords.
   const front=j>=4&&j<=12
   curtain(0,.25,w,h-.48,5,jadeGlass,1.43,.13,deepJade)
   for(const v of [4.26,8.16,15.8])rail(0,v,w,.15,jade,.26)
   if(front){
    sheet(0,10.42,w,1.64,deepJade,.244)
    if(j!==8)for(let u=-w/2+.74;u<w/2-.37;u+=1.52)sheet(u,10.53,1.37,1.44,glaze,.25)
    if(j===8){
     rail(0,-1.7,12.4,10.8,deepJade,.39)
     curtain(0,.32,11.85,8.72,2,iceGlass,1.46,.428,silverPaint)
     for(let r of [-1,1])rail(r*6.18,-.56,.73,10.95,ivoryMetal,1.06)
     porch(0,11.58,5.34,ivoryMetal,'door',4.51)
     rail(0,8.98,18.8,1.88,pearl,1.1)
     sign(0,9.08,14.7,1.64,'원광대학교병원',1.14)
    }else if(j===10||j===6){
     rail(0,5.2,5.8,1.42,pearl,.3)
     sign(0,5.28,5.44,1.22,'외래1관',.34)
    }
   }
   continue
  }
  if(wk){
   const F=(h-.55)/floors
   for(let t=0;t<floors;t++){
    let v=t*F
    if(w>2.4){
     if(unit){
      sheet(0,v+.93,w,1.92,frostTrim,.09)
      windows(v+1.09,1.53,3.24,.769,iceGlass,ivoryMetal)
     }else{
      curtain(0,v+.98,w-.53,1.72,1,i===2433?jadeGlass:iceGlass,1.84,.15,silverPaint)
     }
     rail(0,v+.65,w,.23,pearl,.35)
    }
   }
   if(unit&&w>16){
    for(let r of [-1,1]){
     rail(r*(w*.5-1.98),-.61,1.81,h+1.1,almond,.54)
     rail(r*(w*.5-1.23),-.61,.34,h+1.05,chalk,.66)
    }
    if(j===9||j===3){
     rail(0,h-1.3,30,4.5,pearl,1.72,-1.3)
     sign(0,h-.95,27,3.76,'wk',.51)
    }
   }
   if(i===2461&&j===0){rail(0,h-3.39,17,3.57,chalk,.54);sign(0,h-3.2,15.3,2.94,'wk',.61)}
   if((i===2433&&j===4)||(i===2434&&j===1)){
    rail(0,h-2.56,22,2.88,pearl,.51)
    sign(0,h-2.35,20,2.45,i===2433?'외래3관':'한방병원',.6)
    porch(0,9,3.18,glaze,'door',3.24)
   }
   continue
  }
  if(cityHall){
   const front=j===16||j===14
   for(let u=-w*.5+1.17;u<w*.5;u+=1.17)sheet(u,.45,.027,h-.88,sill,.061)
   for(let v=.9;v<h-.4;v+=.89)sheet(0,v,w,.033,sill,.062)
   for(let t=0;t<4;t++){
    const v=t*3.81+.94
    windows(v,1.98,4.05,.712,azureGlass,steel)
    if(w>5)rail(0,v-.19,w,.119,aluminium,.29)
   }
   if(front){
    const n=round(w/4.05)
    for(let k=0;k<=n;k++)rail((k/n-.5)*w,.17,.27,15.31,pearl,.36)
    if(j===16){
     rail(1.1,h-1.76,23.5,2.22,inkStone,.44)
     sign(1.1,h-1.66,22.83,1.94,'health',.51)
     rail(7,11.66,10.2,3.69,lilacStone,.235)
     curtain(7,12.34,8.92,2.05,1,azureGlass,2.2,.262,steel)
     porch(5.4,11.8,5.59,lilacStone,'door',4.03)
     for(let t=0;t<3;t++)rail(5.4,-.22+t*.105,11.57-t*.25,.153,sill,.49,6.58-t*.43)
    }else{
     for(let k=-2;k<=2;k++)rail(k*4.33,-.5,.16,3.63,porcelain,.16,3.01)
     rail(0,3.05,20.64,.17,silverPaint,3.42)
     rail(0,3.22,20.65,.2,skyblue,3.45)
    }
   }
   continue
  }
  // Iksan Hospital: salmon-coloured masonry, alternating punch windows,
  // mirrored upper wards, emergency frontage and a two-sided rooftop sign.
  const front=main&&[11,10,8,6].includes(j)
  const F=h/floors
  if(w>2.38){
   for(let t=0;t<floors;t++){
    if(t<2||t>=floors-2)curtain(0,F*t+.12,w-.08,F-.14,1,iceGlass,1.47,.146,steel)
    else{
     sheet(0,F*t,w,.067,sandBrick,.09)
     windows(t*F+1.19,1.38,3.73,.553,jadeGlass,ivoryMetal)
    }
    if(t===2||t===floors-2)rail(0,F*t-.097,w,.19,ivoryMetal,.28)
   }
   if(front){
    if(j===6||j===11){
     curtain(0,.33,w,10.55,3,iceGlass,1.36,.253,steel)
     rail(0,10.85,w,.26,silverPaint,.38)
     if(j===6){
      rail(-1.1,6.27,12.23,4.63,inkStone,.49)
      sign(-1.1,6.48,10.37,4.07,'익산병원',.54)
      porch(-1.1,12.82,4.23,slate,'door')
     }else porch(1.12,11.42,3.54,silverPaint,'er',3.95)
    }else if(j===8){
     rail(0,0,w,15.58,sandBrick,.25)
     curtain(0,.28,w-.4,14.81,4,iceGlass,1.36,.27,inkStone)
     rail(0,4.27,w,.34,steel,.64)
     for(let t of [-1,1])rail(t*(w*.5-.3),-.44,.5,h+.78,lilacStone,.54)
    }
   }
  }
 }
 healthRoof(i,y)
}
function healthRoof(i,y){
 const b=D.buildings[i],a=i===2316?.678:b[12],c=cos(a),s=sin(a)
 const at=(u,v)=>[b[2]+u*c-v*s,b[3]+u*s+v*c]
 function block(u,v,z,w,d,h,m,cap=m){
  let [x,Z]=at(u,v);box(x,y+z,Z,w,h,d,m,a,w,d,cap)
 }
 function room(u,v,w,d,h,m){
  block(u,v,0,w+.41,d+.38,.23,inkStone)
  block(u,v,.23,w,d,h,m)
  block(u,v,h+.23,w+.31,d+.31,.18,ivoryMetal,chalk)
  for(let t of [-1,1])for(let k=0;k<6;k++)block(u,v+t*(d/2+.06),.83+k*.139,w*.55,.11,.083,steel)
 }
 if(i===2313){
  room(5,-.72,11.72,7.55,4.56,silverPaint)
  for(let k=0;k<4;k++){
   let t=a+PI/2*k,W=k%2?7.55:11.72,d=(k%2?11.72:7.55)/2
   let [x,z]=at(5,-.72),e={x,z,dx:-cos(t),dz:-sin(t),a:t+PI,l:W}
   normalStrip(e,0,y+.4,W-.16,4.28,.13,porcelain,d)
   board(e,0,y+.57,W-.7,3.91,d+.168,{index:i,venue:'med/iksan'})
  }
 }else if(i===2443){
  room(-24,-.76,13,6,3.5,pearl);room(26,2.8,8.9,7,3.36,pearl)
 }else if(i===2316)room(-15,.72,7.5,6.25,2.1,tile)
 else if(i===2460){room(-26,-1,11,7,2.52,pearl);room(25,-1,10,8,2.54,pearl)}
 else if(i!==2485)room(0,0,7.1,5.2,2.15,pearl)
 if(i===2485)return
 let pos=i===2313?-17:i===2316?5:i===2443?8:i===2460?-7:5
 for(let j=0;j<(i===2313||i===2316||i>=2433?4:2);j++){
  let u=pos+j*1.78,v=i===2443?2.2:0,[X,Z]=at(u,v)
  block(u,v,.02,1.45,1.63,.13,steel)
  block(u,v,.15,1.37,1.46,.97,ivoryMetal)
  disk(X,y+1.14,Z,.54,.54,inkStone,12)
  disk(X,y+1.155,Z,.39,.39,fans,12)
  for(let t=-2;t<=2;t++)block(u+t*.16,v,1.174,.033,.81,.028,porcelain)
 }
}
