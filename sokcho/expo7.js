// Expo 1 Bridge. Use the very same centreline for the deck, traffic, and
// pedestrian lifts. See expo7.md for the extent of the visual estimates.
const expo7Street=(()=>{
 const bounds={x:-480,z:-183,u:-201,v:310},lo=148,hi=237
 const centre=z=>z<=169.59?-295.83-(z-130.23)*1.5/39.36:-297.33-(z-169.59)*4.03/74.11
 const deckLine=[centre(lo),lo,-297.33,169.59,centre(hi),hi]
 function groundParts(b){
  const before=[...b.a.slice(0,2),centre(hi),hi],after=[centre(lo),lo,...b.a.slice(4)]
  return [before,after].map(a=>({...b,...extents(a)}))
 }
 function lift(x,z){
  if(sourceWidths||z<=lo||z>=hi||x< -310||x> -282)return 0
  const offset=x-centre(z)
  if(offset< -4.95||offset>7.8)return 0
  const gain=Math.min(1,(z-lo)/16,(hi-z)/15)
  return gain*Math.max(0,4.16-altitude(x,z))
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  const white='#f8f6ee',yellow='#f1b722'
  stroke([-280,-133,-282,-92,-287,-1,-289,32],-6.15,3.45,'#b07669')
  // East side of the park approach, outside the two driving lanes.
  stroke([-280,-133,-282,-92,-287,-1,-289,32],-4.04,.63,'#859968')
  const crossing=(x,z,a,n)=>{
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle=white
   for(let j=0;j<n;j++)g.fillRect(-1.44,(j-n/2)*.89,2.88,.46)
   g.restore()
  }
  // South bridge exit and side-road entrances. The east side is a
  // much narrower access street without the west approach's centre line.
  g.save();g.translate(...ST.expo7.cross);g.rotate(-.056)
  g.fillStyle=roadAsphalt;g.fillRect(-13,-3.62,16.65,7.24);g.fillRect(-3.62,-9,7.24,20)
  stroke([-13,0,-4.5,0],0,.16,yellow)
  crossing(-6.14,0,0,8);crossing(5.8,0,0,5);crossing(0,6.55,Math.PI/2,8)
  g.fillStyle=white;g.fillRect(-8.65,0,.43,3.43)
  g.restore()
  crossing(-286,-143.1,.05,8)
  for(const z of [-152,-82]){
   const x=z< -100?-281.8:-284.6
   stroke([x,z-2,x-.9,z,x,z+2,x+.9,z,x,z-2],0,.17,white)
  }
  // The hotel has a planted island between the north and south entrances.
  const ring=D.roads[ST.expo7.island][2]
  g.beginPath();g.moveTo(...ring.slice(0,2))
  for(let i=2;i<ring.length;i+=2)g.lineTo(ring[i],ring[i+1])
  g.closePath();g.fillStyle='#a5b879';g.fill()
  g.lineCap='round';stroke(ring,0,4.63,roadAsphalt)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const iron=swatch('beb9ac'),panel=swatch('565d62'),gold=swatch('f5b734')
  const green=swatch('70998a'),paver=swatch('c79d90'),shell=swatch('ebebea'),base=swatch('686971'),pane=swatch('445767')
  function section(z,u,h){
   const x=centre(z)+u
   return [x,altitude(x,z)+lift(x,z)+h,z]
  }
  const stops=[lo,...Array.from({length:43},(_,i)=>150+i*2),hi]
  for(let i=1;i<stops.length;i++){
   const a=stops[i-1],b=stops[i]
   for(const [u,v,y,m] of [[-4.8,-3.6,.16,green],[-3.6,3.6,.055,panel],[3.6,4.8,.16,green],[4.8,7.65,.16,paver],
    [-3.46,-3.29,.078,gold],[-.086,.086,.078,gold],[3.29,3.46,.078,gold]]){
    quad(section(a,u,y),section(a,v,y),section(b,v,y),section(b,u,y),m)
   }
   for(const u of [-4.74,7.56]){
    quad(section(a,u,-.49),section(b,u,-.49),section(b,u,.16),section(a,u,.16),base,1,u<0?1:-1)
    const [x,y]=section(a,u,.16)
    box(x,y,a,.092,1.17,.092,iron)
    const crest=z=>1.48+.32*Math.sin((z-lo)*Math.PI*.15)
    for(const [p,q] of [[.25,.25],[1.24,1.24],[crest(a),crest(b)]]){
     const A=section(a,u,p),B=section(b,u,q),C=section(b,u,q+.099),E=section(a,u,p+.099)
     quad(A,B,C,E,iron,1,1);quad(A,B,C,E,iron,1,-1)
    }
   }
  }
  for(const z of [158,180,202,224])for(const side of [-1,1]){
   const [x,y]=section(z,4.13*side,.16)
   box(x,y,z,.13,6.2,.13,iron);box(x-side*.81,y+6.11,z,1.74,.09,.11,iron)
   box(x-side*1.64,y+6.02,z,.7,.15,.34,base)
  }
  function wall(id,j){
   const b=D.buildings[id],y=roofs[id]-b[4]
   return [sectionOf(Array.from({length:b[13]},(_,i)=>[b[8][2*i],y,b[8][2*i+1]]),j),y]
  }
  // The bridge view shows dark window ribbons and paired light piers.
  for(const id of ST.expo7.ids)for(let j=0;j<4;j++){
   const [e,y]=wall(id,j)
   surface(e,0,y,e.l,38,base,.29)
   for(let f=0;f<12;f++)surface(e,0,y+.72+f*3.12,e.l-.34,1.83,pane,.34)
   const n=Math.round(e.l/4.2)
   for(let i=0;i<=n;i++)surface(e,(i/n-.5)*(e.l-.74),y+6.3,.7,29.7,i%4===1?base:shell,.38)
  }
  const [e,y]=wall(14908,7)
  surface(e,0,y+.03,e.l,14.8,swatch('813f3d'),.29)
  surface(e,1.1,y+1.3,3.26,10.8,swatch('263e57'),.34)
  board(e,0,y+12.3,4.1,1.2,.42,{index:14908,siteText:'긴자',ink:'#f0e5d8'})
 }
 return {bounds,build,groundParts,lift,draw,deckLine}
})()
