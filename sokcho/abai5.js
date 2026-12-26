// Abai village, after bridgeRoads() has restored the image under the deck.
// Keep the inferred beach boundary independent of the scale of the base tile.
const abai5Street=(()=>{
 const ab=ST.abai5,bounds={x:674,z:-1335,u:1118,v:-585}
 const sandEdge=[875,-1167,892,-1146,895,-1107,891,-1060,881,-1016,
  876,-982,878,-927,882,-889,888,-856,900,-838,912,-826,929,-824,950,-827,
  950,-818,868,-790,833,-849,854,-1103,856,-1149]
 const green=[858,-1155,833,-1104,813,-1057,797,-976,793,-920,802,-899,
  831,-902,837,-972,840,-1000,855,-1143]
 const harbour=[970,-1306,1097,-1294,1097,-1168,893,-1181,855,-1149,845,-1154]
 const lot=[800,-890,829,-898,835,-861,859,-789,802,-764,785,-803]
 function ground(g){
  function area(p,color){
   g.beginPath()
   for(let j=0;j<p.length;j+=2)g.lineTo(p[j],p[j+1])
   g.closePath();g.fillStyle=color;g.fill()
  }
  g.save()
  area(ab.land,'#d0cfbd');area(sandEdge,'#e5d4ab')
  area(green,'#9ab883');area(harbour,'#bcbcb1');area(lot,'#adafa7')
  area([717,-976,742,-1006,731,-931,724,-856,734,-799,709,-807,698,-867,705,-944],'#999e99')
  g.restore()
 }
 function draw(g,stroke,density){
  const street=id=>D.roads[id][2]
  g.save();g.lineCap='round'
  stroke([813,-889,814,-945,822,-1003,826,-1077,853,-1122],0,3.75,'#e5dbc4')
  stroke([810,-1009,829,-1001,843,-982],0,3,'#e5dbc4')
  stroke([808,-1005,817,-1033,849,-1059],0,2.2,'#e5dbc4')
  // Light unmarked paving in the shopping alleys.
  for(const [id,width] of [[2182,2.9],[2184,3.8],[2192,3.4]])
   stroke(street(id),0,width,'#93908b')
  if(density>.55){
   g.lineCap='butt'
   // Road edges, centre separation and a pedestrian approach on the sea side.
   stroke(street(2301),4.8,2.1,'#c3b6a0')
   stroke(street(2301),0,.18,'#e7b348')
   stroke(street(ab.portLink),0,.16,'#dbb34b')
   const bars=(x,z,angle,n,span,step,len,col)=>{
    const c=cos(angle),s=sin(angle)
    for(let i=0;i<n;i++){
     const q=(i-(n-1)/2)*step
     stroke([x+c*q-s*span*.5,z+s*q+c*span*.5,x+c*q+s*span*.5,z+s*q-c*span*.5],0,len,col)
    }
   }
   bars(751,-1012,.46,8,2.95,.73,.34,'#fffdf1')
   // The Seorak Bridge's southern bank terminates below the red arch.
   bars(805,-620,1.21,8,3.15,.7,.35,'#fffdf7')
   for(let i=0;i<2;i++){
    bars(821,-625+i*.46,1.19,7,2.8,1.02,.48,i?'#edc345':'#f7f6e6')
   }
   for(let j=0;j<3;j++)bars(805+11*j,-855-3*j,1.27,12,5,2.52,.11,'#eeedda')
  }
  g.restore()
 }
 // Both ramps meet grade at their northern ends and merge with the
 // corresponding outside lane at the southern end. Paths use this same rise.
 function lift(x,z){
  const t=clamp((z+936.86)/161.86,0,1)
  return max(0,deckLevel(z)-altitude(x,z))*t
 }
 function build(){
  for(const id of [2454,ab.west]){
   const a=D.roads[id][2]
   let prev=null
   function station(x,z,angle){
    const h=lift(x,z),y=altitude(x,z)+h+.065
    const p=(d,r=0)=>[x-sin(angle)*d,y+r,z+cos(angle)*d]
    if(prev){
     const {point:q}=prev
     quad(q(-2.55),q(2.55),p(2.55),p(-2.55),deckGrey)
     quad(q(-2.55,-.74),q(2.55,-.74),p(2.55,-.74),p(-2.55,-.74),slate)
     for(const side of [-1,1]){
      const d=side*2.55
      quad(q(d,-.74),p(d,-.74),p(d),q(d),bridgeBlue)
      const line=side*1.72
      quad(q(line-.075,.025),p(line-.075,.025),p(line+.075,.025),q(line+.075,.025),yellow)
      if(side===1||z< -802&&prev.z< -802){
       stroke3(q(d,.92),p(d,.92),.082,lightWhite)
       stroke3(q(d,.43),p(d,.43),.055,lightWhite)
       stroke3(p(d),p(d,.95),.074,steel)
      }
     }
    }
    prev={point:p,z}
   }
   for(let j=2;j<a.length;j+=2){
    const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z
    const angle=Math.atan2(dz,dx),n=Math.ceil(hypot(dx,dz)/4)
    for(let k=0;k<n;k++)station(x+dx*k/n,z+dz*k/n,angle)
    if(j===a.length-2)station(a[j],a[j+1],angle)
   }
   for(let j=0;j<a.length;j+=2){
    const x=a[j],z=a[j+1],v=lift(x,z)
    if(v>2&&z< -797)box(x,altitude(x,z)-.25,z,1.1,v-.3,1.1,stone)
   }
  }
  // Red lockers facing the ground road along the fishing quay.
  const a=-1.12,c=cos(a),s=sin(a)
  for(let k=0;k<6;k++){
   const x=757.4+c*k*8.75,z=-1043+s*k*8.75,y=altitude(x,z)
   const point=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
   const block=(u,v,h,w,d,b,m)=>{const [X,Z]=point(u,v);box(X,y+h,Z,w,b,d,m,a)}
   block(0,0,-.6,7.7,4.35,3.45,redPillar)
   block(0,0,2.72,8,4.63,.57,steel)
   block(-.4,2.2,0,1.13,.09,2.33,white)
   for(const u of [-2.45,2.31]){
    block(u,2.2,1.52,1.13,.1,.63,white)
    block(u,2.27,1.58,1.01,.05,.5,glass)
   }
  }
  // Flexible orange separation along the beach road, with gaps at access points.
  for(let z=-1119;z< -921;z+=7){
   const x=838.74+(-858.54-z)*24.67/286.76
   box(x,altitude(x,z),z,.095,.69,.095,red)
  }
 }
 return {bounds,ground,draw,build,lift}
})()
