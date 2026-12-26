// Dongmyeong harbour. The two quayside ranges are display-only volumes.
const harbor9Street=(()=>{
 const {links,bays,special,ids,entry}=ST.harbor9
 const bounds={x:1320,z:-1950,u:1485,v:-1690}
 const pavement='#898a87',ivory='#f7f5e8'
 function fill(g,col,p){
  g.fillStyle=col;g.beginPath();g.moveTo(...p[0])
  for(let i=1;i<p.length;i++)g.lineTo(...p[i])
  g.closePath();g.fill()
 }
 function ground(g){
  if(sourceWidths)return
  g.save()
  fill(g,pavement,[[1334,-1860.5],[1394,-1860.5],[1395,-1866],[1407,-1866],[1408,-1856],
   [1439,-1831],[1444,-1824],[1437,-1817],[1424,-1824],[1334,-1824]])
  fill(g,'#acaea8',[[1434,-1824],[1442,-1824],[1451,-1769],[1469,-1754],[1475,-1700],
   [1406,-1700],[1406,-1733],[1449,-1733],[1444,-1758]])
  g.restore()
 }
 function draw(g,stroke,density){
  if(sourceWidths)return
  g.save();g.lineCap='round';g.lineJoin='round'
  for(const id of [...links,2426,698]){
   const road=D.roads[id],p=road[2].slice()
   if(id===entry){p[0]=1400.66;p[1]=-1865.4}
   stroke(p,0,(road[5]||4)+.18,pavement)
  }
  if(density>.55){
   for(let i=0;i<bays.length;i++){
    const [x,z,a]=bays[i],disabled=special.includes(i),w=disabled?1.775:1.3
    g.save();g.translate(x,z);g.rotate(a)
    g.fillStyle=disabled?'#ffd15d':ivory
    g.fillRect(-2.45,-w,.12,w*2)
    for(const s of [-w,w-.11])g.fillRect(-2.45,s,4.9,.11)
    if(disabled){g.textAlign='center';g.font='bold 2px sans-serif';g.fillText('♿',0,.72)}
    g.restore()
   }
   for(const [x,z,dir] of [[1398.3,-1858.9,1],[1404.1,-1858.7,-1]]){
    g.fillStyle=ivory;g.fillRect(x-.12,z-1.5,.24,3)
    fill(g,ivory,[[x-.69,z+dir*.88],[x,z+dir*2],[x+.69,z+dir*.88]])
   }
   for(let j=-6;j<=6;j++)g.fillRect(1399+j*.87-.22,-1882.91,.44,2.13)
  }
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const iron=swatch('38444d'),cream=swatch('f8f6e4'),glass=swatch('324f61')
  const green=swatch('267b60'),yellow=swatch('e8b356'),red=swatch('cd4d38')
  // The small booth shares its island with the camera and barrier.
  const x=1401.18,z=-1861.8,h=altitude(x,z)
  function part(u,v,y,w,t,d,col){box(x+u,h+y,z+v,w,t,d,col)}
  part(0,0,-.24,2,.46,8,yellow)
  for(let j=-3;j<=3;j++)for(const side of [-1,1])part(side,j,.025,.04,.19,.5,iron)
  part(0,0,.2,1.75,2.31,3.62,iron)
  part(0,0,1.08,1.82,1.16,3.67,glass)
  for(const v of [-1.8,-.62,.62,1.8])part(0,v,1,1.86,1.4,.045,cream)
  part(0,0,2.41,2,.32,3.81,cream)
  part(0,.3,2.73,.59,.68,.89,cream)
  part(-.31,.3,2.82,.04,.47,.53,iron)
  for(const side of [-1,1]){
   const v=-side*2.98
   part(side*.66,v,.2,.46,1.15,.48,cream)
   part(side*.66,v,1.28,.52,.31,.54,iron)
   // The entrance arm is animated with the demonstration car.
   if(side<0)continue
   part(side*.78,v,1.5,.11,2.7,.11,cream)
   for(let k=0;k<3;k++)part(side*.78,v,1.65+k*.84,.12,.33,.12,red)
  }
  // Keep supports between the road and the first bank of parked cars.
  for(let k=0;k<14;k++){
   const u=1336.4+k*4.45,y=altitude(u,-1860.48)
   box(u,y,-1860.48,.09,1.07,.09,green)
   if(k<13)for(const v of [.31,.92])box(u+2.225,y+v,-1860.48,4.45,.05,.07,green)
  }
  for(const [u,v,a] of bays){
   const p=v-1.86*Math.sin(a)
   box(u,altitude(u,p),p,1.5,.13,.17,iron)
  }
 }
 function shell(i){
  if(i!==3506&&i!==3653&&i!==2743&&i!==3672&&!ids.includes(i))return false
  const b=D.buildings[i],top=roofs[i],h=b[4],y=top-h
  const face=Array.from({length:b[13]},(_,j)=>[b[8][2*j],top,b[8][2*j+1]])
  const wall=swatch('e4e5df'),steel=swatch('bbc0bf'),blue=swatch('375f7c'),ink=swatch('314150')
  const mint=swatch('419898'),glass=swatch('60869a'),panel=swatch('344f69'),silver=swatch('d0d4cf')
  const roof=i===3506?blue:i===2743?swatch('43857a'):steel
  join(face.map(([x,,z])=>[x,altitude(x,z)-.27,z]),face,i===3506?swatch('b9d4d2'):wall)
  for(let j=0;j<b[9].length;j+=3)tri(...b[9].slice(j,j+3).map(k=>face[k]),roof)
  const edge=j=>sectionOf(face,j)
  const kit=j=>facadeKit(i,edge(j),y)
  if(ids.includes(i)){
   const e=edge(0),[pane,bar]=kit(0),n=Math.round(e.l/5.2),w=e.l/n
   for(let k=0;k<n;k++){
    const u=(k+.5-n/2)*w
    pane(u,.18,w-.65,2.23,glass)
    pane(u,.18,.09,2.23,wall,.1)
    pane(u,2.56,1.53,.32,blue,.09)
    bar(u+w*.5-.11,.06,.16,3.52,steel,.18)
   }
   for(const side of [-1,1]){
    const v=b[3]+side*4.88
    quad([e.x-e.l/2,top+.04,v],[e.x+e.l/2,top+.04,v],[e.x+e.l/2,top+.86,b[3]],[e.x-e.l/2,top+.86,b[3]],mint,1,side)
    box(e.x,top-.14,v,e.l+.16,.24,.25,mint)
   }
   box(e.x,top+.77,b[3],e.l+.22,.14,.26,swatch('286b74'))
  }else if(i===3506){
   // Blue upper façade and canopy ribs over the open south gallery.
   for(const j of [0,11]){
    const e=edge(j),[pane,bar,,windows]=kit(j)
    windows(0,.32,e.l-.65,3.43,18,1,1)
    windows(0,4.91,e.l-.7,2.46,19,1,0)
    bar(0,3.86,e.l,.77,wall,j===11?2.3:.41)
    bar(0,7.78,e.l,.41,steel,.62)
    pane(0,8.21,e.l,4.34,blue)
    bar(0,12.46,e.l+.4,.51,wall,.47)
    if(j===11){
     bar(0,7.41,e.l,.15,mint,2.59)
     for(const v of [4.87,5.25,5.63])bar(0,v,e.l,.052,ink,.061,2.18)
     for(let k=-7;k<=7;k++){
      bar(k*3.16,4.57,.083,2.89,ink,.087,2.16)
      bar(k*3.16,7.49,.09,.1,ink,2.64)
     }
    }else{
     pane(0,8.46,e.l-.7,3.85,wall,.13)
     board(e,4.7,y+9.25,24.1,1.63,.21,{index:i,siteText:'속초시수협 동명활어센터',ink:'#274779'})
     for(let j=0;j<3;j++){
      const x=e.x-12+j*2.78
      for(let m=0;m<12;m++){
       const p=t=>[x+Math.cos(t)*.98,y+10.45+Math.sin(t)*.98,e.z-.33]
       stroke3(p(m*Math.PI/6),p((m+1)*Math.PI/6),.081,blue,5)
      }
     }
    }
   }
   const [,,,east]=kit(1)
   east(0,4.86,9.56,2.62,5,1,0)
   // Visible elevated roof plane. Its pitch and module counts are estimates.
   for(let j=0;j<9;j++){
    const x=1412.72+5.16*j
    const slope=(u,v,d=0)=>[x+u,top+2.6-v*.107+d,-1730.85+v]
    for(const v of [1.8,8.95])box(x,top,-1730.85+v,.18,2.6-v*.107,.18,ink)
    stroke3(slope(0,0,-.08),slope(0,10.95,-.08),.1,ink,4)
    for(let k=0;k<3;k++){
     const a=3.65*k,b=a+3.62
     const plane=[slope(-2.56,a),slope(-2.56,b),slope(2.56,b),slope(2.56,a)]
     quad(...plane,panel,1,1)
     quad(...plane,ink,.7,-1)
     stroke3(slope(-2.56,a),slope(2.56,a),.046,steel,4)
    }
    stroke3(slope(0,0,.02),slope(0,10.95,.02),.033,steel,4)
   }
  }else if(i===3653){
   const e=edge(3),[pane,bar]=kit(3)
   pane(0,.08,e.l-.52,3.89,ink)
   pane(2.28,.12,4.47,3.69,swatch('818894'),.11)
   for(let k=0;k<9;k++)pane(2.28,.41+k*.38,4.47,.038,steel,.137)
   bar(0,h-.97,e.l+.2,.95,wall,.4)
   board(e,0,y+h-.86,e.l-.32,.66,.49,{index:i,siteText:'속초시수협 붉은대게 위판장',ink:'#294465'})
   for(let j=0;j<4;j++){
    const e=edge(j),[,bar]=kit(j)
    for(const v of [.25,.61,1.02])bar(0,h+v,e.l,.047,ink,.05)
    const n=Math.ceil(e.l/3)
    for(let k=0;k<n;k++)bar(e.l*(k/n-.5),h,.064,1.05,ink,.071)
   }
  }else if(i===2743){
   // Five stacked glazed balconies in three groups on the harbour side.
   const e=edge(15),[pane,bar]=kit(15)
   for(let f=0;f<5;f++){
    const v=.54+3.05*f
    for(let k=-1;k<=1;k++){
     const u=k*e.l/3
     bar(u,v-.17,8.42,.17,silver,.41)
     for(let j=-2;j<=2;j++){
      pane(u+1.65*j,v,1.53,2.31,(j+f)%3?glass:ink,.39)
      pane(u+1.65*j,v+.93,1.54,.071,wall,.405)
     }
     pane(u+5.51,v+.19,1.45,1.26,glass)
     if((f+k)%2===0)bar(u+4.21,v+.02,.79,.54,steel,.51)
    }
   }
   for(const j of [1,5,9,13]){
    const e=edge(j),[pane]=kit(j)
    for(let f=0;f<5;f++)for(const s of [-1,1])pane(e.l*.23*s,f*3.05+.71,e.l*.31,1.51,glass)
   }
   for(const j of [0,14,15]){
    const e=edge(j),[,bar]=kit(j)
    bar(0,h-.24,e.l,.61,steel,.13)
   }
  }else{
   const e=edge(17),[pane,bar,,windows]=kit(17)
   for(let j=0;j<6;j++)pane(0,j*1.51,e.l,1.51,j%2?steel:swatch('888882'))
   windows(0,.16,e.l-.74,3.02,11,1,1,.105)
   windows(0,5.27,e.l-.74,2.64,11,1,0,.105)
   bar(0,4.41,e.l,.22,steel,.73)
   board(e,0,y+3.32,7.17,.89,.19,{index:i,siteText:'속초시수협',ink:'#2f5fa4'})
   if(F.shops[i]?.length)businessFronts(face,b,i)
  }
  return true
 }
 return {bounds,ground,draw,build,shell}
})()
