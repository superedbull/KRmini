// Model-scale details from the paired views in lake6.md.
const lake6Street=(()=>{
 const {bays,gate,hotel}=ST.lake6
 const bounds=extents([-90,-769,307,-572])
 const main=D.roads[1062][2]
 function position(x){
  let i=2
  while(i+2<main.length&&main[i]<x)i+=2
  const m=(main[i+1]-main[i-1])/(main[i]-main[i-2])
  return [x,main[i-1]+m*(x-main[i-2]),Math.atan(m)]
 }
 function ground(g){
  if(sourceWidths)return
  g.save()
  g.fillStyle='#969994';g.fillRect(-9,-616,28,28)
  g.beginPath();g.moveTo(-56,-626);g.lineTo(-1,-637);g.lineTo(1,-627);g.lineTo(-54,-616);g.closePath()
  g.fillStyle='#a2a29b';g.fill()
  g.restore()
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  const white='#fffbed',gold='#efbe44'
  for(const [x,z,a] of bays){
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle=white
   for(const side of [-1,1])g.fillRect(-2.32,side*1.352,4.64,.1)
   g.restore()
  }
  // Continue the footways except where they would close a junction.
  for(const [lo,hi] of [[-57,5],[16,151],[162,211],[230,282]]){
   const line=[]
   for(let x=lo;x<hi;x+=5)line.push(...position(x).slice(0,2))
   line.push(...position(hi).slice(0,2))
   for(const sign of [-1,1]){
    stroke(line,4.63*sign,1.86,'#cbc9c0')
    stroke(line,3.33*sign,.14,gold)
    stroke(line,.18*sign,.14,gold)
   }
   stroke(line,0,.2,roadAsphalt)
  }
  for(const [x,z] of [gate,hotel]){
   stroke([x-4,z+.95,x+4,z-1],0,7.1,roadAsphalt)
  }
  const zebra=(x,z,a)=>{
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle=white
   for(let j=-3;j<=3;j++)g.fillRect(-1.65,j*.93-.22,3.3,.44)
   g.fillRect(-3.4,.16,.35,3.15);g.fillRect(3,-3.31,.35,3.15);g.restore()
  }
  for(const x of [2,164,229])zebra(...position(x))
  zebra(155.1,-669,-1.78)
  g.save()
  const [x,z,a]=position(128)
  g.translate(x,z);g.rotate(a)
  for(let i=0;i<8;i++){
   g.fillStyle=i%2?gold:white
   g.fillRect(-1.5,-3.2+.8*i,3,.8)
  }
  g.restore()
  const [u,v,b]=position(172)
  g.translate(u,v);g.rotate(b+Math.PI/2)
  g.font='bold 1.8px sans-serif';g.fillStyle=white;g.textAlign='center';g.fillText('30',1.72,.9)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const white=swatch('f8f5ea'),orange=swatch('e57934'),blue=swatch('32659d'),grey=swatch('697982')
  function post(x,z){
   const y=altitude(x,z)
   box(x,y,z,.13,.84,.13,orange)
   box(x,y+.54,z,.14,.13,.14,white)
  }
  for(const [lo,hi] of [[28,61],[85,118],[239,280]])for(let x=lo;x<hi;x+=3.2)post(...position(x))
  for(let i=0;i<7;i++)post(152.8-i*.55,-680-2.6*i)
  for(let x=178;x<202;x+=2.55){
   const [u,v,a]=position(x)
   post(u-3.06*Math.sin(a),v+3.06*Math.cos(a))
  }
  // Parking dispenser and narrow canopy on the splitter island.
  const x=11.52,z=-618.5,y=altitude(x,z)
  box(x,y,z,.88,.18,6.4,white,-.12)
  for(const k of [-1,1]){
   const u=x+.23*k,v=z+1.9*k
   box(u,y+.16,v,.52,1.48,.61,blue,-.12)
   box(u,y+1.64,v,.47,.35,.53,grey,-.12)
   box(u,y+.18,v-.58,.12,2.42,.14,grey,-.12)
  }
  box(x,y+2.6,z,1.64,.16,5.9,grey,-.12)
  // Use the existing building faces. These are signs on the walls.
  for(const [id,j,label,ink,w,h] of [[7138,2,'원조춘천닭갈비','#542820',10,1.26],
    [7597,1,'P₂','#224e93',4,3.2],[7601,3,'GOURMET PALACE','#876326',12,1.04]]){
   const b=D.buildings[id],e=sectionOf(Array.from({length:b[13]},(_,k)=>[b[8][2*k],0,b[8][2*k+1]]),j)
   const base=roofs[id]-b[4]
   board(e,id===7601?11:0,base+(id===7597?7.65:id===7601?4.7:2.65),w,h,.42,{index:id,siteText:label,ink})
  }
 }
 return {bounds,ground,draw,build}
})()
