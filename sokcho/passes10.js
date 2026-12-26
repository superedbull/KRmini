// Six through lanes on the Cheongdae-ro embankment. The lower passage
// follows the original oblique crossing without a common junction vertex.
const passes10Street=(()=>{
 const lo=547,hi=671
 const centre=x=>x<594.76?1201.07+(x-594.76)*15.57/166.4:1201.07+(x-594.76)*15.86/149.63

 function groundParts(b){
  return [[...b.a.slice(0,4),lo,centre(lo)],[hi,centre(hi),...b.a.slice(6)]].map(a=>({...b,...extents(a)}))
 }
 function lift(x,z){
  if(sourceWidths||x<=lo||x>=hi||Math.abs(z-centre(x))>15)return 0
  return 5.15*smooth(Math.min(1,(x-lo)/55,(hi-x)/42))
 }
 // Retain the approach level through the portal. A walk started over the
 // crossing defaults to the upper road, unless it came up the local street.
 function walk(x,z,walker){
  if(!walker||sourceWidths)return 0
  const dz=z-centre(x),gap=Math.abs(x-(608.04+(1226.55-z)*14.71/45.45))
  if(gap>5.1||Math.abs(dz)>25)walker.inPassage=false
  else if(Math.abs(dz)>14.1)walker.inPassage=true
  return walker.inPassage||Math.abs(dz)>14.1?0:lift(x,z)
 }
 function build(){
  if(sourceWidths)return
  const asphalt=swatch('565d62'),kerb=swatch('cac6ba'),wall=swatch('aca99d'),stone=swatch('85857e')
  const white=swatch('f2f0e6'),yellow=swatch('ebb52f'),iron=swatch('5a646a'),glass=swatch('35606b')
  const pt=(x,u,h)=>{const z=centre(x)+u;return [x,altitude(x,z)+lift(x,z)+h,z]}
  const edge=(u)=>608.04+(1226.55-centre(616)-u)*14.71/45.45
  const cuts=[lo,hi,...Array.from({length:61},(_,i)=>lo+2*(i+1)),594.76].sort((a,b)=>a-b)
  const strips=[[-12.46,12.46,.05,asphalt],[-.11,.11,.083,yellow]]
  for(const side of [-1,1]){
   for(let j=1;j<3;j++)strips.push([j*4.13*side-.09,j*4.13*side+.09,.085,white,true])
   strips.push([side*12.05-.09,side*12.05+.09,.08,white])
  }
  for(let j=1;j<cuts.length;j++){
   const a=cuts[j-1],b=cuts[j]
   for(const [u,v,y,m,dash] of strips){
    if(dash&&(a-lo)%8>=4)continue
    quad(pt(a,u,y),pt(a,v,y),pt(b,v,y),pt(b,u,y),m)
   }
   for(const s of [-1,1]){
    const u=s*12.4,v=s*14.15
    quad(pt(a,Math.min(u,v),.2),pt(a,Math.max(u,v),.2),pt(b,Math.max(u,v),.2),pt(b,Math.min(u,v),.2),kerb)
    const open=Math.abs((a+b)/2-edge(v))<5.65
    const base=x=>open?pt(x,v,-.65):[x,altitude(x,centre(x)+v)-.5,centre(x)+v]
    const face=(A,B,C,E,m)=>quad(A,B,C,E,m,1,s)
    face(base(a),base(b),pt(b,v,.21),pt(a,v,.21),open?stone:wall)
    if(!open&&j%3===0)face(base(a),base(a+.11),pt(a+.11,v,.17),pt(a,v,.17),stone)
    for(const y of [.46,1.09])face(pt(a,v,y),pt(b,v,y),pt(b,v,y+.11),pt(a,v,y+.11),iron)
    const [x,h,z]=pt(a,v,.18)
    box(x,h,z,.09,1.05,.09,iron)
   }
  }
  // Sloping reveals on both sides of the opening. No pillar on the lower road.
  for(let k=0;k<14;k++){
   const a=-14+2*k,b=a+2
   const top=(u,side)=>pt(edge(u)+side*4.9,u,-.65)
   quad(top(a,-1),top(a,1),top(b,1),top(b,-1),stone,1,1)
   for(const s of [-1,1]){
    const foot=u=>{const [x,,z]=top(u,s);return [x,altitude(x,z)-.42,z]}
    quad(foot(a),foot(b),top(b,s),top(a,s),wall,1,s)
   }
  }
  // Grey panel cladding and high windows along the fenced west wall.
  const shop=D.buildings[15581],base=roofs[15581]-shop[4]
  const e=sectionOf(Array.from({length:shop[13]},(_,i)=>[shop[8][2*i],base,shop[8][2*i+1]]),0)
  surface(e,0,base+.08,e.l-.11,6.89,swatch('525e6c'),.1)
  for(let k=-12;k<=12;k+=4)surface(e,k,base+5.46,2.04,.91,glass,.14)
  for(let k=1;k<12;k++)surface(e,0,base+k*.56,e.l-.14,.04,iron,.15)
  for(let k=0;k<10;k++){
   const z=1150+k*3.2,x=628.07-k*.32,y=altitude(x,z)
   box(x,y,z,.08,1.26,.08,swatch('529381'))
   if(k<9)box(x-.16,y+1.13,z+1.6,3.28,.05,.065,swatch('529381'),1.67)
  }
  // Lake-facing shutter bays on the canoe facility. Leave the angled returns clear.
  const boat=D.buildings[20693],floor=roofs[20693]-boat[4]
  const ring=Array.from({length:boat[13]},(_,i)=>[boat[8][2*i],floor,boat[8][2*i+1]])
  for(let j=7;j<=13;j++){
   const bay=sectionOf(ring,j)
   surface(bay,0,floor+.09,bay.l,boat[4]-.1,swatch('edeae1'),.15)
   if(bay.l<3.4||j===8)continue
   const w=Math.min(3.95,bay.l-.35)
   surface(bay,0,floor+.13,w,3.55,swatch('78533e'),.18)
   for(let i=1;i<14;i++)surface(bay,0,floor+.14+i*.25,w,.034,swatch('9b725a'),.2)
   surface(bay,0,floor+4.1,w,.5,glass,.18)
  }
  // Shelters either side of the Sangdomun crossing.
  for(const [x,z,s] of [[-2841,3266.5,1],[-2840,3252.55,-1]]){
   const y=altitude(x,z),a=-.072
   box(x,y,z,5.45,.18,1.94,kerb,a)
   box(x,y+2.6,z,5.4,.19,1.91,iron,a)
   box(x,y+.2,z+s*.72,5.11,2.35,.06,glass,a)
   for(let j=-2;j<=2;j++)box(x+j*1.26,y,z+s*.69-j*.09,.075,2.66,.1,iron,a)
   box(x,y+.57,z,3.6,.11,.45,wall,a)
  }
 }
 const zones=[
  [-2859,3261,-.073,10.8],[-443,3447.5,.094,8.6],[83,-2976.24,.108,9.4],
  [125,-2970.8,.128,9.4],[-1160,875.3,-.22,6.5],[-2248,867.48,-.245,8.2],[2007,2205.5,-.68,10]
 ]
 function paint(g,near,stroke,density){
  if(sourceWidths)return
  if(near({x:20,z:-2998,u:157,v:-2954})){
   g.save();g.lineCap='butt'
   stroke([33.72,-2980.69,77.32,-2976.86,89.01,-2975.6,146.63,-2967.94],4.18,1.26,'#458f87')
   stroke([33.72,-2980.69,77.32,-2976.86,89.01,-2975.6,146.63,-2967.94],3.48,.15,'#ffffff')
   g.restore()
  }
  if(density<=.55)return
  for(const [x,z,a,w] of zones){
   if(!near({x:x-10,z:z-10,u:x+10,v:z+10}))continue
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#fffdf1'
   for(let u=-w*.5+.34;u<w*.5-.38;u+=.85)g.fillRect(-1.7,u,3.4,.45)
   g.fillRect(-3.7,.12,.34,w*.5-.42);g.fillRect(3.38,-w*.5+.3,.34,w*.5-.42)
   g.restore()
  }
 }
 return {groundParts,deckLine:[lo,centre(lo),594.76,1201.07,hi,centre(hi)],walk,lift,build,paint}
})()
