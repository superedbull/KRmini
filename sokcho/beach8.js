// Sokcho beach parking approaches and the two street-facing elevations.
// All static objects use the existing terrain, façade and vehicle batches.
const beach8Street=(()=>{
 const {first,second,a,b,bays,special,links}=ST.beach8
 const bounds={x:1385,z:350,u:1595,v:615}
 const local=([x,z],angle)=>(u,v)=>[x+u*Math.cos(angle)-v*Math.sin(angle),z+u*Math.sin(angle)+v*Math.cos(angle)]
 const p=local(first,a),q=local(second,b),blueBays=new Set(special)
 const apron='#83888a',edge='#c4c0b7',white='#f8f6eb'
 function polygon(g,colour,pts){
  g.fillStyle=colour;g.beginPath();g.moveTo(...pts[0])
  for(let j=1;j<pts.length;j++)g.lineTo(...pts[j])
  g.closePath();g.fill()
 }
 function ground(g){
  g.save()
  polygon(g,edge,[p(-46,-104),p(-34,-112),p(-5,-115),p(44,-23),p(39,-18),p(14,-18),p(13,-7),p(-6,-7),p(-6,-23),p(-47,-84)])
  polygon(g,apron,[p(-43,-101),p(-35,-109),p(-4,-112),p(41,-23),p(9,-21),p(-4,-24),p(-44,-85)])
  // Diagonal bank across the access lane. Stop before the plaza.
  polygon(g,apron,[[1473,415],[1503,400],[1537,442],[1511,465]])
  polygon(g,edge,[q(6,4.5),q(27,-39.2),q(127,-39.2),q(130,-32),q(111,-10),q(92,0),q(60,5),q(22,5)])
  polygon(g,apron,[q(8,3),q(29,-37.5),q(124,-38.2),q(127,-32),q(108,-12),q(90,-1),q(59,4.5),q(24,4)])
  g.restore()
 }
 function draw(g,stroke,density){
  if(sourceWidths)return
  g.save();g.lineCap='round';g.lineJoin='round'
  // Bring the forecourt paving up to the curb, leaving the public road
  // and its centre marks continuous across each mouth.
  for(const id of links){
   const r=D.roads[id],path=r[2].slice()
   function inset(j,k,d){
    const u=path[k]-path[j],v=path[k+1]-path[j+1],f=d/Math.hypot(u,v)
    path[j]+=u*f;path[j+1]+=v*f
   }
   if(id===ST.beach8.arch||id===ST.beach8.entry)inset(0,2,9.2)
   if(id===ST.beach8.front||id===ST.beach8.west)inset(path.length-2,path.length-4,5.7)
   if(id===ST.beach8.run)inset(path.length-2,path.length-4,8.8)
   stroke(path,0,r[5]+.32,apron)
  }
  g.lineCap='butt'
  if(density<=.55){g.restore();return}
  // Leave the junctions open across the pavement even in the coarse atlas.
  for(const [from,to] of [[p(-17,-6.8),p(-4.1,-6.8)],[p(4.1,-6.8),p(40,-6.8)],
   [q(33,-38.95),q(117,-38.95)]]){
   stroke([...from,...to],0,1.32,'#c09e89')
   stroke([...from,...to],.57,.16,'#e1d3b2')
  }
  for(let i=0;i<bays.length;i++){
   const [x,z,t]=bays[i],accessible=blueBays.has(i),w=accessible?1.77:1.302
   g.save();g.translate(x,z);g.rotate(t)
   if(accessible){
    g.fillStyle='#528db6';g.fillRect(-2.42,-w,4.84,2*w)
    g.fillStyle=white
    g.font='bold 1.55px sans-serif';g.textAlign='center';g.fillText('♿',0,.57)
    for(let j=-2;j<2;j++)stroke([j,-1.71,j+.45,-1.08],0,.08,white)
   }
   g.fillStyle=white
   g.fillRect(-2.45,-w,4.9,.104);g.fillRect(-2.45,w-.104,4.9,.104)
   g.fillRect(-2.45,-w,.1,w*2)
   g.restore()
  }
  // Raised stripes at the north entrance and a pedestrian crossing to the plaza.
  function crossing(x,z,t,n,len,hump){
   g.save();g.translate(x,z);g.rotate(t)
   if(hump){g.fillStyle='#e8b451';g.fillRect(-n*.48,-len/2,n*.96,len)}
   g.fillStyle=white
   for(let j=0;j<n;j++)g.fillRect((j-(n-1)/2)*.96-.22,-len/2,.44,len)
   g.restore()
  }
  crossing(...p(0,-7.1),a,8,1.57,true)
  crossing(...p(31,.02),a+Math.PI/2,11,2.66,false)
  crossing(...q(34,-44.33),b+Math.PI/2,11,3.15,false)
  function arrow([x,z],t){
   g.save();g.translate(x,z);g.rotate(t)
   stroke([-1.7,0,1.37,0],0,.24,white)
   polygon(g,white,[[1.83,0],[.57,-.61],[.57,.61]])
   g.restore()
  }
  for(let j=0;j<3;j++)arrow(p(-19+j*8.7,-84+j*16),a+(j%2?0:Math.PI))
  for(const u of [42,77])arrow(q(u,-3.8),b)
  arrow(q(65,-19.6),b+Math.PI);arrow(q(80,-35.45),b)
  arrow(q(122,-35.45),b);arrow(p(12,-25),a)
  stroke([1414.9,402.66,1421,399.5,1438.8,389.6],-2.61,.12,'#efb744')
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const red=swatch('8b443b'),blue=swatch('315c98'),glass=swatch('4a7199'),pale=swatch('e5e7df')
  const steel=swatch('8b9392'),ink=swatch('283a48'),orange=swatch('e47037')
  function block([x,z],angle,h,w,height,d,col){
   box(x,altitude(x,z)+h,z,w,height,d,col,angle)
  }
  // The first entrance has a red arch with blue roof panels. The two
  // arched end frames land on posts outside the vehicle lane.
  const [x,z]=p(0,-13.5),base=altitude(x,z)
  function roof(u,v){
   const [X,Z]=p(u,v)
   return [X,base+3.07+1.45*(1-u*u/17.64),Z]
  }
  for(const v of [-17.1,-9.9]){
   for(const u of [-4.2,4.2]){
    const [X,Z]=p(u,v),y=altitude(X,Z)
    box(X,y-.14,Z,.16,base+3.24-y,.16,red,a)
   }
   for(let k=-6;k<6;k++)stroke3(roof(k*.7,v),roof((k+1)*.7,v),.092,red,5)
  }
  for(let k=-6;k<6;k++){
   const u=k*.7
   quad(roof(u,-17.1),roof(u+.7,-17.1),roof(u+.7,-9.9),roof(u,-9.9),glass)
   if(k%2===0)stroke3(roof(u,-17.1),roof(u,-9.9),.053,red)
  }
  // Raised barrier, optics, and lane separation at the first gate.
  block(p(-.18,-13),a,0,.32,1.18,.41,blue)
  block(p(-.18,-13),a,1.12,.086,2.41,.09,pale)
  block(p(-.18,-11.3),a,0,.22,1.14,.22,steel)
  block(p(-.18,-11.3),a,1.1,.26,.22,.35,ink)
  function kiosk(pt,t,w,d){
   block(pt,t,-.1,w,2.42,d,blue)
   block(pt,t,.91,w+.03,1.13,d+.03,glass)
   block(pt,t,2.32,w+.42,.18,d+.42,pale)
   const f=local(pt,t)
   for(const side of [-1,1])for(const u of [-.46,0,.46])block(f(u*w,side*d*.5),t,.88,.06,1.25,.1,pale)
  }
  kiosk(p(-7.6,-13.1),a,3.3,4.7)
  kiosk([1435.5,396.6],-.49,2.35,1.68)
  // The second gate has a narrow centre island with a blue cantilever
  // roof. Leave the inbound arm and its pivot to the parking controller.
  block(q(15,0),b,-.1,7.3,.26,.89,pale)
  for(const u of [12.8,17.2]){
   block(q(u,-.14),b,.1,.17,2.92,.18,steel)
   block(q(u,-1.78),b,2.87,.13,.15,3.68,pale)
  }
  block(q(15,-1.78),b,3,5.03,.15,3.68,blue)
  block(q(14,-.22),b,.14,.48,1.35,.4,blue)
  block(q(14,-1.83),b,1.03,.092,.096,3.22,pale)
  for(let k=0;k<4;k++)block(q(14,-.71-k*.72),b,1.02,.098,.12,.32,red)
  block(q(16.56,-.11),b,.14,.63,1.68,.48,steel)
  block(q(16.56,-.11),b,1.14,.66,.46,.5,ink)
  // Delineators flank the exit rather than spanning the hotel driveway.
  for(const side of [-1,1]){
   for(const u of [117.4,120.3,123.2]){
    const pt=q(u,-35.45+side*2.58)
    block(pt,b,-.04,.15,.82,.15,orange)
    block(pt,b,.45,.16,.115,.16,pale)
   }
  }
  for(let i=0;i<7;i++){
   const pt=p(4.1,-9.1-1.9*i)
   block(pt,a,-.05,.11,.84,.11,ink)
   block(pt,a,.54,.12,.09,.12,pale)
  }
 }
 function shell(i){
  if(i!==15888&&i!==13573)return false
  const r=D.buildings[i],y=roofs[i],h=r[4],base=y-h
  const top=Array.from({length:r[13]},(_,j)=>[r[8][2*j],y,r[8][2*j+1]])
  const pale=swatch('e4e3dd'),slate=swatch('44505a'),orange=swatch('da5933')
  join(top.map(([x,,z])=>[x,altitude(x,z)-.36,z]),top,pale)
  for(let j=0;j<r[9].length;j+=3)tri(...r[9].slice(j,j+3).map(k=>top[k]),i===13573?swatch('3b6492'):slate)
  for(let j=0;j<top.length;j++){
   const e=sectionOf(top,j),[pane,bar,,windows]=facadeKit(i,e,base)
   if(i===13573){
    bar(0,h-.38,e.l+.3,.38,swatch('355787'),.38)
    if(j%2===0)for(let u=-5;u<=5;u+=2.5)pane(u,2.72,1.69,.73,slate,.05)
    if(j===2){
     pane(-4,.1,2,2.37,slate,.05);pane(4,.1,2,2.37,slate,.05)
     board(e,0,base+2.09,4.1,.8,.14,{index:i,siteText:'화장실',ink:'#f8fbff',bg:'#2f5787'})
    }
    continue
   }
   if(j!==5&&j!==6)continue
   windows(0,.12,e.l-.14,h-.62,Math.ceil(e.l/1.64),4,2)
   bar(0,4.45,e.l,.83,pale,.29)
   if(j===6){
    bar(-7.56,.04,.72,9.04,orange,.44)
    bar(-4.16,8.34,7.52,.74,orange,.43)
    bar(-5.1,3.85,5.4,.18,slate,1.29)
    board(e,-4.12,base+8.38,6.82,.64,.48,{index:i,siteText:'속초항아리물회',ink:'#fff5db'})
   }
  }
  if(i===15888&&F.shops[i]?.length)businessFronts(top,r,i)
  return true
 }
 return {bounds,ground,draw,build,shell}
})()
