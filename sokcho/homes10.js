// Compare the two private driveways in homes10.md. Keep the shells in
// the static building pass so they share the existing spatial index.
const homes10Street=(()=>{
 const s=ST.homes10
 const bounds={x:854,z:150,u:1399,v:1238}
 const [white,stone,graphite,bronze,brown,mint,aqua,glass,iron,deck,leaf,steel,ivory,amber,red,slate]=
  ['f3f2ed','b9afa4','4e494b','996353','897768','abc5bb','536f70','496574','26353d',
   'c7c5ba c7c5ba c7c5ba e9eef1','6c9945 426831 af7641 94a9b0','a9b3b3','e8e3d7','e3a339','ce5c45','64707b'].map(swatch)
 const axis=(x,z,a)=>({x,z,a,dx:Math.cos(a),dz:Math.sin(a)})
 const pt=(e,u,d)=>[e.x+u*e.dx+d*e.dz,e.z+u*e.dz-d*e.dx]
 function block(e,u,d,y,w,h,l,col,top=col){
  const [x,z]=pt(e,u,d)
  box(x,y,z,w,h,l,col,e.a,w,l,top)
 }
 function ground(g){
  if(sourceWidths)return
  for(const [x,z,a,w,d] of s.ramps){
   g.save();g.translate(x,z);g.rotate(a)
   g.fillStyle='#3f4547';g.fillRect(-w/2,-.36,w,d+.36);g.restore()
  }
  for(const [x,z,w,d,a,t] of s.pads){
   g.save();g.translate(x,z);g.rotate(a)
   g.fillStyle=t==='play'?'#879fa9':t==='court'?'#80a970':'#c6beb6'
   g.fillRect(-w/2,-d/2,w,d)
   if(t==='play'){
    g.fillStyle='#d0a16f'
    g.beginPath();g.arc(-w*.15,0,Math.min(w,d)*.29,0,2*Math.PI);g.fill()
   }
   g.restore()
  }
 }
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  function line(e,a,b,c,d,w,color){stroke([...pt(e,a,b),...pt(e,c,d)],0,w,color)}
  for(const [j,[x,z,a]] of s.ramps.entries()){
   const e=axis(x,z,a),len=[5.5,6.5,12][j]
   line(e,0,.4,0,len,.13,'#e2b438')
   if(j===2)for(const side of [-1,1])line(e,side*3.12,.45,side*3.12,9,.12,'#e2b438')
  }
  const e=axis(...s.gates[0])
  for(let j=-4;j<=4;j++)line(e,j*.95,2,j*.95,4.2,.4,'#f8f6e7')
  for(const side of [-1,1])for(let j=0;j<5;j++)
   line(e,side*6.4,-3.4-j*.78,side*8.65,-3.4-j*.78,.32,'#f8f6e7')
  g.restore()
 }
 function gate(x,z,a,w,ip){
  const e=axis(x,z,a),h=altitude(x,z)+5.63
  for(const side of [-1,1]){
   const u=side*w/2,y=altitude(...pt(e,u,0))-.42
   if(ip){
    block(e,u,0,y,.96,h-y-1.62,1.45,ivory)
    // Quarter-circle haunches meet the straight lintel.
    for(let k=0;k<11;k++){
     const b=k*Math.PI/22,c=(k+1)*Math.PI/22
     const x0=side*(w/2-1.8+1.8*Math.cos(b)),x1=side*(w/2-1.8+1.8*Math.cos(c))
     const y0=h-1.8+1.8*Math.sin(b),y1=h-1.8+1.8*Math.sin(c)
     const face=d=>[[x0,y0,b],[x1,y1,c],[x1,y1,c],[x0,y0,b]].map(([u,y,t],i)=>{
      const n=i<2?-.44:.44,[x,z]=pt(e,u+side*n*Math.cos(t),d)
      return [x,y+n*Math.sin(t),z]
     })
     const f=face(.725),v=face(-.725)
     quad(...f,ivory,1,-side);quad(...v,ivory,1,side)
     quad(f[0],v[0],v[1],f[1],stone,1,side)
     quad(f[2],v[2],v[3],f[3],ivory,1,side)
    }
   }else{
    block(e,u,0,y,1.1,h-y,2.7,stone)
    for(let k=1;k<=5;k++)block(e,u,0,y+k*.85,1.11,.039,2.71,brown)
   }
  }
  block(e,0,0,h-(ip?.445:.82),ip?w-3.55:w+1.2,ip?.89:1.42,ip?1.45:2.72,ip?ivory:stone)
  if(!ip)for(const side of [-1,1])block(e,0,1.365*side,h-.37,w-.74,.12,.07,graphite)
 }
 function ramp(x,z,a,w,d,j){
  const e=axis(x,z,a),base=altitude(x,z)-.3,h=base+3.62,c=j===0?graphite:steel
  for(const side of [-1,1]){
   block(e,side*(w/2-.31),-d/2,base,.62,4,d,c)
   block(e,side*w*.2,-d+.16,base,w*.41,3.7,.24,iron)
  }
  // Striped canopy on the west entry. South and north parking
  // portals are recessed in the podium and have different lintels.
  if(j===0){
   for(let k=0;k<9;k++){
    block(e,0,-.64-1.19*k,h,w,.13,1.18,slate)
    block(e,0,-.15-1.19*k,h-.18,w,.32,.13,graphite)
    for(const side of [-1,1])block(e,side*(w/2-.61),-.2-1.19*k,base,.14,3.78,.13,graphite)
   }
   block(e,0,0,h-.29,w,.75,.53,graphite)
  }else{
   block(e,0,-d/2,h-.36,w,.99,d,j===1?ivory:iron)
   block(e,0,-d/2,h+.63,w+.37,.33,d+.22,steel)
   for(const side of [-1,1]){
    block(e,side*(w*.5+1.68),-d/2,base,3.4,5.18,d,stone)
    block(e,side*(w*.5+1.68),-d/2,h+1.26,3.6,.18,d+.25,j===1?ivory:aqua)
   }
   const index=j===1?s.ip[1]:s.ip[4]
   for(const [u,title] of [[.24,'OUT'],[0,'P'],[-.24,'IN']])
    board(e,u*w,h-.15,1.67,.53,.1,{index,siteText:title,ink:j===1?'#22333c':'#fcfbf7'})
  }
  const v=j===2?16.7:j===1?4.2:6.2,y=altitude(...pt(e,0,v))
  block(e,0,v,y-.2,.87,.38,3.2,stone)
  for(const sign of [-1,1]){
   block(e,0,v+sign*.91,y+.12,.49,1.24,.42,j===0?amber:iron)
   block(e,sign*1.49,v+sign*.91,y+1.04,2.97,.1,.1,ivory)
   for(let k=0;k<3;k++)block(e,sign*(.6+k*.9),v+sign*.91,y+1.03,.31,.12,.12,red)
  }
 }
 function build(){
  if(sourceWidths)return
  s.gates.forEach((t,j)=>gate(...t,j===1))
  s.ramps.forEach((t,j)=>ramp(...t,j))
  for(const [x,z,w,d,a,type] of s.fixtures){
   const e=axis(x,z,a),y=altitude(x,z)
   if(type==='pavilion'){
    block(e,0,0,y-.34,4.8,.58,4.8,stone)
    block(e,0,0,y+.24,4,.32,4,brown)
    for(const side of [-1,1]){
     for(const end of [-1,1])block(e,side*1.72,end*1.72,y+.51,.23,2.24,.23,bronze)
     for(const h of [.98,1.32])block(e,side*1.72,0,y+h,.15,.09,3.45,brown)
    }
    for(let k=0;k<9;k++){
     const length=5-.5*k
     block(e,0,0,y+2.65+k*.119,length,.13,length,iron,slate)
    }
    continue
   }
   if(type==='stairs'){
    for(let k=0;k<16;k++)block(e,0,d/2-.22-k*d/16,y-.18,w,.38+.206*k,d/16+.013,stone)
    for(const side of [-1,1])for(let k=0;k<16;k++)
     block(e,side*(w/2-.06),d/2-.22-k*d/16,y+.206*k,.094,1.18,.12,iron)
    continue
   }
   const booth=type==='booth',h=booth?3.03:3.93
   block(e,0,0,y-.43,w,h+.43,d,booth?aqua:glass)
   block(e,0,0,y+h,w+.48,.48,d+.53,ivory,deck)
   block(e,0,0,y-.4,w+.1,.82,d+.1,stone)
   const count=Math.round(w/(booth?1.4:3))
   for(let j=0;j<=count;j++)block(e,(j/count-.5)*w,0,y,.17,h,d+.19,booth?iron:ivory)
   if(!booth)block(e,0,0,y+h-.65,w+.28,.69,d+.3,graphite)
  }
  // The roadside screen uses open frames to preserve sight lines.
  for(let k=0;k<45;k++){
   const x=881.5+3.19*k,z=1214.2+(x-881.5)*.079,y=altitude(x,z)
   box(x,y-.29,z,.14,4.21,.14,steel)
   if(k<44)for(const h of [.34,1.5,2.68,3.85])box(x+1.6,y+h,z+.127,3.23,.09,.09,steel,.079)
  }
  for(const [x,z] of s.trees){
   const y=altitude(x,z)
   box(x,y-.3,z,.16,2.3,.16,brown)
   crown(x,y+2.43,z,1.85+.48*Math.sin(x),leaf,x)
  }
 }
 function shell(i){
  if(sourceWidths||!s.ip.includes(i)&&!s.kcc.includes(i))return false
  const ip=s.ip.includes(i),num=(ip?s.ip:s.kcc).indexOf(i)+101
  const b=D.buildings[i],y=roofs[i],h=b[4],n=b[5],pitch=h/n,base=y-h
  const face=Array.from({length:4},(_,j)=>[b[8][2*j],y,b[8][2*j+1]])
  join(face.map(([x,,z])=>[x,altitude(x,z)-.64,z]),face,white)
  quad(...face,deck)
  for(let j=0;j<4;j++){
   const e=sectionOf(face,j),w=e.l,foot=base+(ip?2:3)*pitch
   const mark=ip?bronze:brown
   block(e,0,-.075,y-.16,w,.69,.27,ivory)
   surface(e,0,base-1,w,foot-base+1,ip?stone:graphite,.04)
   if(j%2){
    surface(e,0,foot,w*.41,y-foot,ip?mint:stone,.07)
    surface(e,w*.33,foot,w*.16,y-foot,mark,.085)
    surface(e,-w*.34,foot,w*.069,y-foot,slate,.085)
    board(e,0,y-13.5,4,1.81,.14,{index:i,siteText:String(num),ink:'#253641'})
    continue
   }
   const bays=ip?11:9,span=w/bays,front=j===2
   // Continuous frames, close fenestration and a stepped top storey.
   for(let k=0;k<bays;k++){
    const u=(k+.5-bays/2)*span,accent=ip?k>=bays-2:k===2||k===6
    if(accent||ip&&k%3===0)surface(e,u,foot,span,y-foot,accent?mark:mint,.06)
    const width=span*(front?(accent?.65:.81):.56)
    surface(e,u,base+.29,width,h-1.25,k%3===1?slate:glass,.094)
    surface(e,u,base+.29,.077,h-1.25,steel,.118)
    if(k%3===1)block(e,u-span*.5,0,base,.19,h,.41,white)
   }
   for(let k=1;k<n;k++){
    const bottom=base+k*pitch-.78
    surface(e,0,bottom,w,.89,k<(ip?2:3)?(ip?stone:graphite):ip?mint:ivory,.152)
    if(front)surface(e,0,bottom+.89,w,.092,steel,.167)
   }
   if(!ip)block(e,0,.19,foot-.22,w,.37,.48,graphite)
   for(const side of [-1,1]){
    const u=side*(ip?.24:.2)*w
    surface(e,u,base+.1,2.46,2.48,iron,.2)
    block(e,u,.58,base+2.56,3.4,.31,1.5,ivory)
   }
  }
  const e=axis(b[2],b[3],b[12])
  for(const side of [-1,1]){
   const u=side*b[10]*.238
   block(e,u,0,y,5.84,2.31,4.64,ivory)
   block(e,u,0,y+2.31,6.1,.22,4.9,white)
   block(e,u,0,y+2.53,3.1,.27,1.9,steel)
  }
  return true
 }
 return {bounds,build,ground,draw,shell}
})()
