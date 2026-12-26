// Keep the two windows independent when baking the pavement bands.
const south8Street=(()=>{
 const bounds={x:325,z:987,u:695,v:1174}
 function pad(g,pts,color){
  if(sourceWidths)return
  g.save();g.fillStyle=color;g.beginPath();g.moveTo(...pts[0])
  for(const p of pts.slice(1))g.lineTo(...p)
  g.closePath();g.fill();g.restore()
 }
 function ground(g){
  pad(g,[[351,1048],[499,1063],[500,1075],[352,1062]],'#898c89')
  pad(g,[[569,1042],[624,1036],[623,1057],[571,1051]],'#919290')
  pad(g,[[600,1131],[615,1143],[613,1151],[585,1150],[585,1140]],'#bdb6a5')
 }
 function stripe(g,x,z,a,count,hump=false){
  g.save();g.translate(x,z);g.rotate(a)
  if(hump){g.fillStyle='#ebb640';g.fillRect(-1.31,-count*.42,2.62,count*.84)}
  g.fillStyle='#fdf9ee'
  for(let j=0;j<count;j++){
   const d=(j-count*.5)*.84
   if(!hump)g.fillRect(-1.52,d,3.04,.44)
   else for(let k=0;k<6;k++)g.fillRect(-1.31+k*.43,d+k*.072,.45,.38)
  }
  g.restore()
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  stroke([355,1044.09,455,1054.96],-4.75,1.56,'#c6b4a2')
  stroke([474,1056.9,490,1057.64,505,1055.51,535.6,1044.87,545.32,1042.48,560,1039.8],-4.73,1.55,'#c6b4a2')
  stripe(g,354,1044,.106,9)
  stripe(g,465.38,1048.64,1.66,8)
  stripe(g,553,1041.2,-.17,9,true)
  stripe(g,587,1036.4,-.11,8,true)
  stripe(g,639.15,1031.22,-.12,8,true)
  stripe(g,669,1018.5,-.44,8)
  stripe(g,515.18,1131.49,-1.06,8,true)
  g.restore()
 }
 const ssari={
  bounds:{x:-2334,z:811,u:-2130,v:1120},
  ground(g){
   pad(g,[[-2252,877],[-2237,873],[-2232,886],[-2248,890]],'#c5bca8')
   pad(g,[[-2243,909],[-2232,916],[-2227,946],[-2232,946]],'#d5cdb7')
   pad(g,[[-2216,977],[-2195,981],[-2194,990],[-2180,990],[-2180,1008],[-2199,1008]],'#988f84')
  },
  draw(g,stroke,density){
   if(sourceWidths||density<=.55)return
   g.save();g.lineCap='butt'
   const line=D.roads[406][2]
   stroke(line.slice(-6),0,.48,roadAsphalt)
   stripe(g,-2245.4,866.86,-.246,12)
   stripe(g,-2224.25,971.28,1.03,7,true)
   g.restore()
  }
 }
 function build(){
  if(sourceWidths)return
  const silver=swatch('a2aaa8'),concrete=swatch('a39d95'),rust=swatch('864c40')
  const blue=swatch('275d89'),bright=swatch('ff7041'),cream=swatch('f4f2e6')
  function rail(x,z,u,v,wall){
   const l=Math.hypot(u-x,v-z),n=Math.ceil(l/3.25),a=Math.atan2(v-z,u-x)
   for(let j=0;j<n;j++){
    const t=(j+.5)/n,X=x+(u-x)*t,Z=z+(v-z)*t,h=altitude(X,Z)
    if(wall)box(X,h-.49,Z,l/n+.05,1.56,.36,concrete,a)
    const y=h+(wall?1.06:0),m=wall?rust:silver
    box(X,y-.2,Z,.14,1.12,.14,m)
    for(const k of [.48,.91])box(X,y+k,Z,l/n+.05,.09,.105,m,a)
   }
  }
  rail(358,1049.27,487,1062.43,true)
  rail(-2230.9,957.12,-2223.8,974.31,false)
  rail(-2223.8,974.31,-2204.34,1012.42,false)
  rail(-2204.34,1012.42,-2195,1038.44,false)
  for(const s of [-1,1])rail(-2203.85+s*2.36,1070.6+s*1.53,-2213.27+s*2.36,1085.01+s*1.53,false)
  // Flexible centre-line posts in the two approaches.
  for(const [x,z,dx,dz,n] of [[358,1044.44,2.94,.312,7],[593.1,1035.74,2.91,-.32,8],[646,1030.13,2.61,-1.12,7]]){
   for(let j=0;j<n;j++){
    const X=x+j*dx,Z=z+j*dz,y=altitude(X,Z)
    box(X,y-.06,Z,.13,.84,.13,bright)
    box(X,y+.59,Z,.135,.09,.135,cream)
   }
  }
  // North-facing metal fascia above the linked retail storefront.
  const id=15582,b=D.buildings[id],y=roofs[id]-b[4]
  const e=sectionOf(Array.from({length:b[13]},(_,j)=>[b[8][2*j],y,b[8][2*j+1]]),1)
  surface(e,0,y+4.55,e.l,3.61,blue,.18)
  surface(e,0,y+4.43,e.l,.25,rust,.22)
  surface(e,0,y+5.57,14.4,1.58,cream,.23)
  board(e,0,y+5.64,13.92,1.44,.29,{index:id,siteText:'FRESH & DELI',ink:'#224a68'})
 }
 return {bounds,ground,draw,build,ssari}
})()
