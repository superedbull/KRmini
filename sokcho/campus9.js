// The three sites are far apart. Only paint each patch on intersecting tiles.
const campus9Street=(()=>{
 const m=ST.campus9
 for(const p of TREES)if(p[0]===-599.1&&p[1]===-2038.8)p[0]=-593.8
 const pale=swatch('edece1'),trim=swatch('bec0bb'),ink=swatch('252d39'),blue=swatch('527080'),
   membrane=swatch('619170'),shrubs=swatch('557347'),sand=swatch('b69987')
 function plot(bounds,start,end,patch){
  function ground(g){
   if(sourceWidths)return
   g.save();g.fillStyle='#878986'
   for(const r of patch)g.fillRect(...r)
   g.restore()
  }
  function draw(g,stroke,density){
   if(sourceWidths||density<=.55)return
   g.save()
   for(let i=start;i<end;i++){
    const [x,z,a]=m.bays[i]
    g.save();g.translate(x,z);g.rotate(a)
    g.fillStyle=i===m.division-1?'#487e9e':'#787e80';g.fillRect(-2.46,-1.28,4.92,2.56)
    g.fillStyle='#f2f1e8'
    g.fillRect(-2.48,-1.28,4.96,.11);g.fillRect(-2.48,1.17,4.96,.11)
    g.fillRect(-2.48,-1.27,.1,2.54);g.restore()
   }
   if(start===0){
    g.fillStyle='#edba51'
    for(let i=632;i<666;i+=4)g.fillRect(i,-1332.14,2.1,.13)
    g.fillStyle='#e7e6d6'
    for(let z=-1334.4;z<-1329.6;z+=.8)g.fillRect(665,z,2.34,.39)
   }
   g.restore()
  }
  return {bounds,ground,draw}
 }
 const hall=plot({x:616,z:-1367,u:681,v:-1275},0,m.division,[[625,-1347.1,38,17],[628.5,-1332,31.2,46]])
 const resort=plot({x:-712,z:-2104,u:-586,v:-2014},m.division,m.bays.length,[[-642,-2083,46,57]])
 function shell(i){
  if(i!==4237&&i!==4239&&i!==4332)return false
  const b=D.buildings[i],h=b[4],y=roofs[i],base=y-h,rim=Array.from({length:b[13]},(_,j)=>[b[8][j*2],y,b[8][j*2+1]])
  join(rim.map(([x,,z])=>[x,min(base-.4,altitude(x,z)-.4),z]),rim,pale)
  for(let j=0;j<b[9].length;j+=3)tri(...b[9].slice(j,j+3).map(k=>rim[k]),i===4332?trim:membrane)
  for(let j=0;j<rim.length;j++){
   const e=sectionOf(rim,j),w=e.l
   if(w<1)continue
   const face=(u,r,l,t,c,d=.05)=>surface(e,u,base+r,l,t,c,d)
   const block=(u,r,l,t,c,d)=>box(e.x+u*e.dx+d*.5*e.dz,base+r,e.z+u*e.dz-d*.5*e.dx,l,t,d,c,e.a)
   block(0,h-.19,w,.38,trim,.19)
   if(i===4332){
    if(j===0)for(let u=-2;u<=2;u++){
     face(u*3.5,.04,3.22,3.37,ink)
     block(u*3.5+1.65,-.2,.19,3.68,pale,.35)
    }
    for(let k=0;k<4;k++)face(0,3.56+k*.22,w,.04,trim,.09)
    continue
   }
   if(i===4239){
    if(j!==3)for(let k=-1;k<=1;k++){
     face(k*2.24,.97,2.1,1.82,blue);face(k*2.24,.97,.08,1.82,pale,.09)
    }
    block(0,3.27,w,.28,pale,.64)
    continue
   }
   if(w<2.7)continue
   // Seven unequal vertical bays around the stepped council entrance.
   const front=j===0,spans=front?[.174,.163,.104,.146,.097,.159,.157]:null
   const n=front?7:Math.max(1,Math.round(w/3.7))
   let left=-w/2+.17
   for(let k=0;k<n;k++){
    const width=(w-.34)*(front?spans[k]:1/n),u=left+width*.5
    for(let floor=0;floor<4;floor++){
     const r=floor*3.86+.76
     if(!floor&&front&&k>1&&k<5)continue
     face(u,r,width-.3,2.29,ink)
     for(let t=0;t<3;t++)face(u+(t-1)*(width-.48)/3,r+.18,(width-.48)/3-.07,1.94,blue,.09)
     face(u,r+1.49,width-.31,.09,ink,.13)
     if(floor<3)face(u,r+2.43,width-.3,.72,trim,.09)
    }
    if(front)block(left,-.25,.35,h+.33,pale,.52)
    left+=width
   }
   if(!front)continue
   face(0,.61,8.5,3.11,ink)
   for(let k=-2;k<=2;k++)face(1.52*k,.66,1.43,2.91,blue,.13)
   for(let k=0;k<6;k++)block(0,-1,6,1.68-.113*k,trim,1.07+k*.38)
   for(let u of [-3.94,3.94]){
    block(u,-.8,1.62,1.92,trim,3)
    block(u,1.12,1.37,.55,shrubs,2.87)
   }
   block(0,4.07,11.86,1.04,pale,3.44)
   board(e,0,base+4.16,7.95,.86,3.48,{index:i,siteText:'속초시의회',ink:'#253237',bg:'#e3e1d6'})
  }
  return true
 }
 function build(){
  if(sourceWidths)return
  for(let j=0;j<m.bays.length;j++){
   const [x,z,a]=m.bays[j],X=x-1.9*cos(a),Z=z-1.9*sin(a)
   box(X,altitude(X,Z)+.03,Z,.15,.105,1.55,ink,a)
  }
  for(const [x,z,n,dx,dz] of [[630,-1351,11,2.91,.08],[-635.4,-2071,13,0,3.15],[-609,-2024.6,9,-3.1,0]]){
   for(let k=0;k<n;k++){
    const u=x+k*dx,v=z+k*dz,y=altitude(u,v)
    box(u,y-.2,v,1.47,.55,1.34,trim,0)
    spire(u,y+.29,v,.86,.9+(k%3)*.17,shrubs,9)
   }
  }
  // White parapet and recessed translucent ceiling panels on the canopy.
  const cy=altitude(-647.81,-2055.72)+3.7
  for(let k=-2;k<=2;k++)for(let j=-1;j<=1;j++)box(-647.85+k*1.34,cy-.56,-2055.72+1.64*j,1.24,.09,1.52,pale,0)
  for(const z of [-2060.8,-2050.7])box(-647.8,cy-.18,z,8.36,.2,.25,sand,0)
  const roof=altitude(-666.75,-2056.22)+70.02
  disk(-666.75,roof+.03,-2056.22,6.83,6.83,membrane,28)
  box(-666.75,roof+.04,-2056.22,6.7,1.06,5,trim,0)
  for(const u of [-1,1])box(-666.75+u*2.8,roof+1.11,-2056.22,.72,.23,4.6,pale,0)
 }
 return {hall,resort,shell,build}
})()
