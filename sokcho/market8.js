// Market garage. The bus court opens to the west. Passenger access is on
// Subok-ro. The lower floor remains open underneath the steel structure.
const market8Street=(()=>{
 const bounds={x:175,z:-1204,u:353,v:-1014}
 const {origin:[X,Z],a}=ST.market8,c=cos(a),s=sin(a)
 const pos=(u,v)=>[X+u*c-v*s,Z+u*s+v*c]
 const slab=[[-50,-81,-3,-22],[-50,-22,-3,46],[-62,13,-50,46]]
 function ground(g){
  if(sourceWidths)return
  for(const [l,n,r,b] of slab){
   g.beginPath()
   g.moveTo(...pos(l,n));g.lineTo(...pos(r,n));g.lineTo(...pos(r,b));g.lineTo(...pos(l,b))
   g.closePath();g.fillStyle='#61676b';g.fill()
  }
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.translate(X,Z);g.rotate(a);g.lineCap='butt';g.setLineDash([])
  g.fillStyle=roadAsphalt;g.fillRect(-4,-5.1,34,10.2)
  g.fillStyle='#e9b633';g.fillRect(-2,1.7,31,.15)
  g.fillStyle='#fffdf0'
  for(let j=0;j<11;j++)g.fillRect(25,-4.8+j*.9,3.35,.49)
  g.fillRect(23.7,1.86,.37,3.07)
  for(let j=5;j<25;j+=4)g.fillRect(j,-1.7,2,.14)
  for(const v of [-3.4,0,3.4]){
   g.save();g.translate(16,v);if(v<=0)g.rotate(Math.PI)
   g.fillRect(-2,-.115,3.4,.23)
   g.beginPath();g.moveTo(.7,-.65);g.lineTo(2.1,0);g.lineTo(.7,.65);g.closePath();g.fill()
   g.restore()
  }
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const metal=swatch('d6dce0'),deck=swatch('858e9a'),pane=swatch('537c91'),panel=swatch('344966'),ivory=swatch('fffdf8')
  const base=(u,v)=>altitude(...pos(u,v))
  function put(u,v,y,w,h,d,m,angle=0){
   const [x,z]=pos(u,v);box(x,y,z,w,h,d,m,a+angle)
  }
  const plane=(u,v,y,w,d,m)=>{const [x,z]=pos(u,v);quad(...rect(x,y,z,w,d,a),m)}
  const Y=10.42
  for(const [l,n,r,b] of slab)put((l+r)/2,(n+b)/2,Y-.35,r-l,.35,b-n,deck)
  for(const u of [-60,-49,-41.5,-30,-17,-3.6])for(let v=-80;v<46;v+=9){
   if((u===-60&&v<10)||Math.abs(v)<6||u===-30&&Math.abs(v)<12)continue
   const y=base(u,v)-.25;put(u,v,y,.36,Y-y,.36,metal)
  }
  // White horizontal guard slats around the parking deck.
  for(const [u,v,w,d] of [[-26.5,-81,47,.18],[-32.5,46,59,.18],[-3,-17.5,.18,127],
   [-50,-36,.18,90],[-62,29.5,.18,33]])for(const h of [.1,.43,.77,1.1])put(u,v,Y+h,w,.18,d,metal)
  // North parking rows with striped blue-grey photovoltaic canopies.
  for(const [j,u] of [-45,-33,-26,-14,-7].entries()){
   const v=-52.5
   for(let k=0;k<17;k++){
    const t=v+(k-8)*2.63
    plane(u,t-1.31,Y+.025,5,.115,ivory)
    if((k*3+j*7)%11<6){
     const m=cars[(k+j*7)%cars.length]
     put(u,t,Y+.14,4.38,.71,1.81,m);put(u-.12,t,Y+.85,2.87,.47,1.69,pane)
     put(u-.12,t,Y+1.32,2.16,.1,1.63,m)
    }
   }
   plane(u,v+8.5*2.63,Y+.025,5,.115,ivory)
   plane(u+2.5,v,Y+.025,.1,44.8,ivory)
   if(j===0||j===4){
    for(let k=-2;k<=2;k++)put(u+2.24,v+k*9,Y,.18,3.25,.18,steel)
    for(let k=-9;k<=9;k++){
     put(u,v+k*2.36,Y+3,5.4,.11,2.28,panel)
     for(const w of [-1.35,0,1.35])plane(u+w,v+k*2.36,Y+3.12,.065,2.28,grey)
    }
   }
  }
  // The back court has long bus spaces, not a cross street to the front.
  for(let k=0;k<=7;k++){
   const v=18.5+k*3.7
   plane(-53,v,Y+.025,13,.14,white)
   if(k===2||k===5){
    put(-53,v+1.85,Y+.25,11.5,1.29,2.54,ivory)
    put(-53,v+1.85,Y+1.54,11.46,1.06,2.5,panel)
    put(-53,v+1.85,Y+2.6,11.43,.23,2.49,ivory)
    put(-53,v+1.85,Y+1.1,11.52,.26,2.56,k===2?aqua:blue)
    for(let i=-4;i<=4;i++)put(-53+i*1.19,v+1.85,Y+1.51,.07,1.08,2.52,metal)
   }
  }
  const ramp=(u,v,y)=>{const [x,z]=pos(u,v);return [x,y,z]}
  const mouth=[[-60.15,3],[-63.2,13]]
  // The west road climbs to the upper court. Taper both edges to the kerb.
  for(let i=0;i<2;i++){
   const t=i*.5,q=t+.5
   const edge=(t,j)=>{
    const [u,v]=mouth[j],y=base(u,v)+.06
    return ramp(u+(-50-u)*t,v,y+(Y-y)*t)
   }
   quad(edge(t,0),edge(t,1),edge(q,1),edge(q,0),deck)
  }
  // South parking lines and the narrow turning lane beside the canopy.
  for(const u of [-40.5,-26,-17.8,-6.5]){
   for(let i=0;i<=11;i++){
    const v=12+i*2.73
    plane(u,v,Y+.024,4.96,.11,ivory)
    if(i<11&&u>-20&&(i*3+Math.floor(u))%4!==0){
     const m=cars[(i*3+Math.round(-u))%cars.length]
     put(u,v+1.37,Y+.14,4.32,.72,1.82,m)
     put(u,v+1.37,Y+.86,2.8,.54,1.66,pane)
     put(u,v+1.37,Y+1.4,2.1,.06,1.59,m)
    }
   }
   plane(u+2.48,27,Y+.024,.12,30,white)
  }
  for(let k=0;k<8;k++){
   const a=-PI*.5+k*PI/16,b=a+PI/16
   const pt=(t,r)=>ramp(-14+cos(t)*r,32-sin(t)*r,Y+3.7)
   quad(pt(a,5),pt(a,10),pt(b,10),pt(b,5),ivory)
   put(-14+cos(a)*9.76,32-sin(a)*9.76,Y,.14,3.7,.14,metal)
  }
  put(-6.5,24.5,Y+3.57,5,.14,15,ivory)
  put(-46,-67,Y+3.47,6,.15,26,ivory)
  for(let k=0;k<5;k++)put(-48,-79+k*6,Y,.11,3.48,.11,metal)
  for(const v of [-60,-43,-25,-10,20,32]){
   const u=v>0?-12:-20
   plane(u,v,Y+.04,.14,3.8,ivory)
   for(const side of [-1,1]){
    const [x,z]=pos(u+side*.34,v-1.54)
    quad(...rect(x,Y+.04,z,.16,1.2,a-side*.65),ivory)
   }
  }
  for(const u of [-41,-26]){
   for(let v=1;v<=42;v+=8)put(u,v,Y,.16,3.15,.16,steel)
   for(let j=0;j<=18;j++)put(u,1+j*2.27,Y+3.15,4.96,.13,2.19,panel)
  }
  // Entry canopy, glazed stair tower and pay station.
  put(-2,9,5.94,5.4,8.1,4.5,pane)
  for(let i=0;i<=5;i++)put(.78,6.75+.9*i,5.94,.09,8.15,.08,metal)
  for(let i=0;i<6;i++)put(.79,9,6.2+i*1.55,.1,.09,4.5,metal)
  put(-2,9,14,6.4,.2,5.15,metal)
  for(const v of [-5.6,5.6])put(2.15,v,5.95,.22,4.12,.22,metal)
  put(.06,0,10,5.6,.42,12.1,ivory);put(2.82,0,9.55,.38,1.49,12.1,steel)
  for(const v of [1.73,-1.72]){
   put(.25,v,6,2.33,.23,.58,grey);put(1,v,6.23,.49,1.08,.47,gold)
  }
  for(let u=4;u<15;u+=1.45)put(u,1.7,base(u,1.7),.095,.74,.095,red)
  for(const v of [-6.4,6.28])for(let u=4;u<=25;u+=2.6){
   const y=base(u,v)
   put(u,v,y-.07,.085,1.14,.085,steel);put(u,v,y+1.03,2.64,.06,.06,steel)
  }
  function sign(u,v,angle,y,w,h,txt){
   const [x,z]=pos(u,v)
   const e={x,z,dx:cos(a+angle),dz:sin(a+angle)}
   board(e,0,y,w,h,.09,{index:6455,siteText:txt,ink:'#ffffff'})
  }
  sign(3.02,0,PI/2,9.61,11.9,1.3,'P  속초관광수산시장')
  put(-21,46,9.41,14.5,1.45,.46,steel)
  sign(-21,46.23,PI,9.48,14.3,1.3,'속초관광수산시장 주차장')
  for(const v of [3,13])put(-50,v,Y,.52,1.22,.52,gold)
  put(-50,8,Y+1.1,.11,.12,9.94,white)
  // Follow the west side of the bend, leaving the hill behind the wall.
  const p=D.roads[2156][2]
  const y0=altitude(243,-1183)
  for(let k=0;k<11;k++){
   const x=242.95-k*.34,y=y0+k*.16
   box(x,y-.34,-1182.3,.365,.46,1.69,grey)
   box(x,y+1,-1181.52,.39,.12,.1,wood)
   if(k%2===0)box(x,y,-1181.52,.095,1.08,.095,wood)
  }
  for(let j=4;j<p.length;j+=2){
   const dx=p[j]-p[j-2],dz=p[j+1]-p[j-1],l=hypot(dx,dz),n=Math.ceil(l/2.8)
   for(let k=0;k<n;k++){
    const t=(k+.5)/n,x=p[j-2]+dx*t-dz*3.92/l,z=p[j-1]+dz*t+dx*3.92/l
    const y=altitude(x,z),m=Math.atan2(dz,dx),h=j===8?1.57+t*1.8:1.6
    box(x,y-.25,z,l/n+.09,h+.25,.56,grey,m)
    box(x,y+h,z,l/n+.09,.12,.64,stone,m)
    if(j===8)box(x+dz*3.94/l,altitude(x+dz*3.94/l,z-dx*3.94/l),z-dx*3.94/l,.1,.73,.1,red)
   }
  }
 }
 return {bounds,build,ground,draw}
})()
