// Geometry follows the individual registry rings, including the splayed
// wings on 103, 104 and 106. No new through traffic or public parking.
const estate9Street=(()=>{
 const bounds={x:325,z:1044,u:542,v:1179}
 const site=ST.estate9
 const ends=[[0,16],[0,16],[0,21],[1,22],[0,18],[1,29]]
 const cores=[[23,35],[23,35],[28,41],[15],[25,37],[22]]
 const balconies=[[1,15],[1,15],[1,20],[23,35],[1,17],[30,40]]
 const [wall,foot,sand,cream,iron,rim,roof,glass,blue,steel,pale,brick,ink,tile,leaf]=
  ['eee6da','998375','ceb39e','f9f7ef','414a4c','b9b2a6','876e62 876e62 876e62 e5edf1','567886','73909c','8e9da2','c1c8c9','975442','202931','af9788','82a25e 5b834d ad853e bac5bd'].map(swatch)
 function ground(g){
  if(sourceWidths)return
  function slab(x,z,w,d,c,a=.097){
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle=c;g.fillRect(-w/2,-d/2,w,d);g.restore()
  }
  slab(426,1094.46,157,9.2,'#c4af9b')
  slab(386.8,1111.17,18,35,'#9a9b96')
  slab(439,1126.62,44.5,18.9,'#aba49b')
  slab(489.4,1116.32,11.4,22,'#aaa6a0')
  slab(436,1107.56,34.5,12.3,'#93af72')
  slab(422.3,1121.5,15.9,8.5,'#aa9c91')
  slab(511,1110,16.3,1.62,'#bf9e8c',.42)
  // The mapped play area is visible in plan only. No guessed equipment.
  slab(369.8,1107.2,9,12.2,'#b69b72')
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  stroke([502.4,1102.87,511.9,1104.9,518.9,1107.95],0,.13,'#f0bc48')
  stroke([429,1125.75,423.91,1122.36,414.12,1121.46],0,6.82,'#978f8a')
  stroke([426,1123.91,424,1122.36,414.12,1121.46],0,.12,'#e8b853')
  for(const d of [-1,1])stroke([424,1122.36,414.12,1121.46],d*3.4,.17,'#e5d3b4')
  g.restore()
 }
 function block(e,u,y,w,h,d,c,out){
  box(e.x+e.dx*u+e.dz*out,y,e.z+e.dz*u-e.dx*out,w,h,d,c,e.a)
 }
 function text(e,y,w,h,index,siteText,out=.15,color='#373739'){
  board(e,0,y,w,h,out,{index,siteText,ink:color})
 }
 function build(){
  if(sourceWidths)return
  const trees=[[419,1106],[426,1107],[432,1107],[442,1109],[451,1110],
   [422,1114],[422,1128],[461.5,1108],[462.4,1122],[467,1093.1],
   [489,1097.4],[497,1097.7],[503,1098.6],[383,1085.2],[372,1084.2]]
  for(const [x,z] of trees){
   const y=altitude(x,z)
   box(x,y-.16,z,.18,2.31,.18,foot)
   crown(x,y+2.47,z,2.3+.43*Math.cos(z),leaf,x)
  }
  for(const side of [-1,1]){
   for(let j=0;j<4;j++){
    const x=415.54+2.19*j,z=1121.46+(x-414.17)*.096+side*3.59,y=altitude(x,z)
    box(x,y-.15,z,2.2,.55,.31,foot,.097)
    box(x,y+.38,z,2.2,.12,.4,rim,.097)
   }
  }
  for(let j=0;j<4;j++){
   const x=510.23+1.45*j,z=1104.61+.61*j,y=altitude(x,z)
   box(x,y-.03,z,.105,.65,.105,brick)
   box(x,y+.47,z,.108,.08,.108,cream)
  }
 }
 // Roof ridge traced along the front wall of each wing, leaving the
 // rear stair projections outside the pitched portion.
 function pitched(top,j,k){
  const p=top[j],q=top[k],e=sectionOf([p,q],0),y=p[1]+.08
  const point=(u,d,h)=>[e.x+u*e.dx-d*e.dz,y+h,e.z+u*e.dz+d*e.dx]
  const l=e.l*.5
  for(const d of [0,10.5]){
   const a=point(-l,d,0),b=point(l,d,0),c=point(l,5.25,1.38),f=point(-l,5.25,1.38)
   quad(a,b,c,f,roof)
   for(const side of [-1,1]){
    const u=side*l,m=point(u,d,0),n=point(u,5.25,0),v=point(u,5.25,1.38)
    tri(m,n,v,wall,1,side*(d?1:-1))
   }
  }
  block(e,0,y+1.34,e.l,.12,.24,rim,-5.25)
 }
 function garage(e,i){
  const y=altitude(e.x,e.z),a=y+2.85
  // Recess both openings into the shell. Terrain remains continuous.
  for(const s of [-1,1]){
   const u=s*1.96
   surface(e,u,y-.64,3.63,3.52,ink,-1.39)
   for(const k of [-1,1])block(e,u+k*1.85,y-.56,.16,3.48,1.53,foot,-.63)
   block(e,u,a-.19,3.69,.23,1.68,cream,-.62)
   surface(e,u,a+.16,1.92,.46,iron,.088)
   board(e,u,a+.18,1.83,.42,.12,{index:i,siteText:s>0?'출구':'입구',ink:'#ffffff',bg:s>0?'#a13e36':'#2e5c84'})
  }
  block(e,0,y-.58,.4,3.52,1.6,foot,-.64)
 }
 function shell(i){
  if(sourceWidths||!site.ids.includes(i))return false
  const b=D.buildings[i],y=roofs[i],base=y-b[4],n=b[13],pitch=b[4]/b[5],id=site.towers.indexOf(i)
  const top=Array.from({length:n},(_,j)=>[b[8][j*2],y,b[8][j*2+1]])
  const low=top.map(([x,,z])=>[x,altitude(x,z)-.53,z])
  for(let k=0;k<b[9].length;k+=3)tri(...b[9].slice(k,k+3).map(j=>top[j]),id<0?swatch('6d8a80'):roof)
  if(id<0){
   join(low,top,wall)
   if(i===14372){
    // Small footprint north of the entrance, transparent upper band.
    for(let j=0;j<n;j++){
     const e=sectionOf(top,j)
     surface(e,0,base+.94,e.l-.27,1.52,glass)
     surface(e,0,base+.94,.09,1.52,cream,.08)
     block(e,0,y-.56,e.l+.31,.46,.39,iron,0)
    }
   }else{
    const e=sectionOf(top,0)
    for(let k=0;k<6;k++)surface(e,(k-2.5)*3.03,base+4.83,2.74,2.35,glass)
    block(e,0,y-.53,e.l+.28,.43,.37,iron,0)
    if(F.shops[i]?.length)businessFronts(top,b,i)
   }
   return true
  }
  const [left,right]=balconies[id]
  for(let j=0;j<n;j++){
   const k=(j+1)%n,e=sectionOf(top,j),w=e.l,portal=id===3&&j===31
   if(portal){
    const h=altitude(e.x,e.z)+2.83
    quad([top[j][0],h,top[j][2]],top[j],top[k],[top[k][0],h,top[k][2]],wall,1,1)
    garage(e,i)
   }else quad(low[j],top[j],top[k],low[k],wall,1,1)
   if(w<.26)continue
   const start=portal?altitude(e.x,e.z)+2.83:Math.min(low[j][1],low[k][1])
   const line=base+pitch*3
   surface(e,0,start,w,line-start,foot,.024)
   surface(e,0,line,w,5*pitch,sand,.024)
   surface(e,0,line+5*pitch,w,.33,pale,.032)
   if(w<2.5)continue
   if(ends[id].includes(j)){
    surface(e,0,line,w*.43,y-line,cream,.04)
    surface(e,0,line,w,pitch*.87,steel,.055)
    text(e,line+.24,3.3,1.55,i,String(101+id),.083,'#ffffff')
    text(e,base+pitch*8.15,3.53,1.73,i,String(101+id))
    text(e,base+pitch*9.17,4.3,1.04,i,'로제비앙')
    continue
   }
   const core=cores[id].includes(j),front=j>=left&&j<=right
   if(core){
    surface(e,0,base,w,b[4],cream,.042)
    surface(e,0,base+.39,w*.54,b[4]-.74,glass,.073)
    for(let k=1;k<b[5];k++)surface(e,0,base+k*pitch,w*.54,.54,wall,.091)
    block(e,0,y-1.25,w-.14,2.37,3.02,cream,-1.45)
    block(e,0,y+1.11,w+.1,.16,3.24,steel,-1.45)
    const g=altitude(e.x,e.z)
    block(e,0,g-.27,3.37,2.91,.87,wall,.38)
    surface(e,0,g,2.72,2.46,iron,.85)
    block(e,0,g+2.52,3.81,.46,1.46,wall,.69)
    surface(e,0,g+2.6,2.45,.34,brick,1.45)
    text(e,g+2.6,2.44,.34,i,String(101+id),1.47,'#faf6ee')
    continue
   }
   const count=Math.max(1,Math.round(w/(front?4.1:3.7))),span=w/count
   for(let row=portal?2:0;row<b[5];row++){
    const bottom=base+row*pitch+.44
    for(let col=0;col<count;col++){
     const u=span*(col+.5-count*.5),width=span*(front?.89:.57)
     surface(e,u,bottom,width,pitch*.7,(row+col+j)%4===0?blue:glass,.062)
     surface(e,u,bottom,.068,pitch*.7,cream,.09)
     if(front){
      surface(e,u,bottom+.68,width,.082,cream,.112)
      surface(e,u,bottom-.055,width+.11,.098,rim,.108)
      if((j+row+col)%5===0)surface(e,u+.25*width,bottom,.79,.55,pale,.126)
     }
    }
   }
  }
  if(id===2){pitched(top,1,10);pitched(top,12,21)}
  else if(id===3)pitched(top,23,36)
  else if(id===5)pitched(top,30,41)
  else pitched(top,1,right+1)
  return true
 }
 return {bounds,build,ground,draw,shell}
})()
