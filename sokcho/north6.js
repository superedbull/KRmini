// Surface detail from the paired views in north6.md, scaled in metres.
const north6Street=(()=>{
 const {start,a,bays,bridge,central}=ST.north6
 const bounds={x:80,z:-2930,u:620,v:-1410}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  const pale='#f6f2e5',gold='#edb63c'
  const double=line=>{
   stroke(line,0,.62,roadAsphalt)
   for(const k of [-.19,.19])stroke(line,k,.15,gold)
  }
  // The red surface is confined to the southbound bus stop. Keep the
  // general lanes, the crossing by the bridge and the side street clear.
  const path=D.roads[central][2]
  double(path.slice(0,8))
  g.save();g.translate(...start);g.rotate(a)
  g.fillStyle='#97534f';g.fillRect(11,-7.23,29,3.33)
  g.fillStyle=pale
  for(let i=-7;i<=7;i++)g.fillRect(4,i-.24,3.9,.48)
  g.fillRect(9.25,-7.21,.38,7.01);g.fillRect(2.5,.2,.38,7.01)
  // Bays are perpendicular to the carriageway, leaving a driving aisle.
  g.fillStyle='#898e8e';g.fillRect(7.9,-28.2,45.8,16.4)
  g.restore()
  for(const [x,z,b] of bays){
   g.save();g.translate(x,z);g.rotate(b);g.fillStyle=pale
   g.fillRect(-2.43,-1.31,4.86,.1);g.fillRect(-2.43,1.21,4.86,.1)
   g.fillRect(-2.43,-1.31,.12,2.62);g.restore()
  }
  const rail=[495.22,-2862.43,467.31,-2918.92]
  for(const k of [-.46,.46])stroke(rail,k,.15,gold)
  // Seen from Misiryeong-ro at the stadium. The two guide strips
  // curve into the market and stadium approaches before the stop line.
  stroke([98.7,-1454,105,-1457,111,-1460,117,-1464,124,-1469],0,.59,'#eda6bc')
  stroke([100,-1451.6,106,-1455,111.7,-1457.4,117.8,-1458,123.6,-1455.5],0,.59,'#85be90')
  double([135.7,-1481.78,166.1,-1509.0])
  for(const k of [-.38,.38])stroke([339,-1761.5,347.04,-1776.98,364.36,-1804.75],k,.128,gold)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const steel=swatch('39474a'),light=swatch('e9e7d9'),amber=swatch('f9b724'),orange=swatch('e2702c')
  // Black/yellow barrier on the bridge side of the T-junction.
  const b=Math.atan2(-122.57,-60.55),c=Math.cos(b),s=Math.sin(b)
  for(let i=0;i<=35;i++){
   const d=10+1.8*i,x=bridge[0]+d*c,z=bridge[1]+d*s,y=altitude(x,z)
   box(x,y-.04,z,.11,.85,.11,steel)
   box(x,y+.48,z,.12,.18,.12,amber)
   if(i===35)continue
   const u=x+1.8*c,v=z+1.8*s
   for(const h of [.29,.68])stroke3([x,y+h,z],[u,altitude(u,v)+h,v],.063,steel)
  }
  // Orange flexible posts on the uphill approach beside the stadium.
  for(let d=16;d<43;d+=2.8){
   const x=112.08+d*.8405,z=-1466.17-d*.5423-(d>26?(d-26)*.154:0),y=altitude(x,z)
   box(x,y-.03,z,.12,.79,.12,orange)
   box(x,y+.52,z,.13,.12,.13,light)
  }
 }
 function shell(i){
  if(i!==1311&&i!==1559&&i!==3616&&i!==3666)return false
  const b=D.buildings[i],y=roofs[i],h=b[4],base=y-h
  const top=Array.from({length:b[13]},(_,j)=>[b[8][2*j],y,b[8][2*j+1]])
  const iron=swatch('33373b'),pearl=swatch('e4e1da'),bronze=swatch('9c8273')
  if(i===1311){
   // Open bus shelter, 6.2 x 1.9 m. Preserve the registry footprint.
   const e=sectionOf(top,1),x=b[2],z=b[3],t=altitude(x,z)
   box(x,t+2.66,z,6.2,.2,1.89,iron,e.a)
   for(const [u,,v] of top)box(u,altitude(u,v)-.1,v,.12,2.89,.12,iron,e.a)
   const back=sectionOf(top,3)
   surface(back,0,t+.74,5.88,1.81,swatch('667b7f'))
   box(x,t+.42,z,3.2,.12,.42,bronze,e.a)
   board(e,0,t+2.37,2.13,.43,.12,{index:i,siteText:'버스정류장',ink:'#f6f3da'})
   return true
  }
  const chicken=i===1559,church=i===3616
  const wall=chicken?iron:church?swatch('b1a396'):pearl
  join(top.map(([x,,z])=>[x,altitude(x,z)-.5,z]),top,wall)
  for(let j=0;j<b[9].length;j+=3)tri(top[b[9][j]],top[b[9][j+1]],top[b[9][j+2]],swatch('afb6b6'))
  for(let j=0;j<top.length;j++){
   const e=sectionOf(top,j),[pane,bar,,windows]=facadeKit(i,e,base),w=e.l
   if(church&&w>=1.03&&w<2.2){
    // Blue glazing wrapping around the outward curved bays.
    for(let k=0;k<4;k++){
     pane(0,.43+4*k,w-.04,2.86,swatch('53839c'),.045)
     bar(0,3.33+4*k,w,.25,bronze,.11)
    }
    continue
   }
   if(w<3.35)continue
   if(chicken){
    for(let u=-w/2+.35;u<w/2;u+=.64)pane(u,0,.065,h,swatch('4d5052'),.044)
    windows(0,.1,w-.55,2.94,Math.round(w/1.32),1,2)
    for(let k=0;k<2;k++)windows(0,5.1+3.74*k,w-.89,1.94,Math.ceil(w/2.26),1,2)
    if(j===1||j===2){
     bar(0,3.1,w,.98,iron,.15)
     board(e,-w*.32,base+3.16,1.85,.81,.2,{index:i,venue:'shop',siteText:'bhc',ink:'#ffbc21'})
     board(e,w*.13,base+3.23,w*.47,.51,.2,{index:i,venue:'shop',siteText:'CHICKEN · BEER',ink:'#fff6e5'})
    }
   }else if(church){
    for(let k=0;k<4;k++)windows(0,.63+k*4,w-.65,k===1?2.5:1.85,Math.ceil(w/1.72),1,1)
    if(j===34){
     bar(0,3.13,w,1.17,wall,.18)
     board(e,0,base+3.3,6.67,.81,.21,{index:i,siteText:'순복음제일교회',ink:'#765932'})
    }
   }else{
    const n=Math.max(1,Math.round(w/3.6)),grid=w/n
    bar(0,2.57,w,.42,bronze,.28)
    for(let k=0;k<n;k++){
     const u=(k-(n-1)/2)*grid
     pane(u,3,grid-.23,h-3,iron,.05)
     for(let f=1;f<11;f++){
      const v=f*h/11
      windows(u,v+.44,grid-.5,2.01,2,1,2)
      bar(u,v+.12,grid-.16,.23,pearl,.26)
      bar(u,v+1.05,grid-.29,.07,iron,.35)
     }
    }
   }
  }
  return true
 }
 return {bounds,draw,build,shell}
})()
