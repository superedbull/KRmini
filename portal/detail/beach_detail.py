"""Sokcho Eye precinct. Pure source transformation for the Sokcho map."""
def transform(engine):
    start=engine.index('function ferrisWheel(x,z,a){')
    end=engine.index('// A region may add its own models', start)
    block=r'''// Sokcho Eye. Sight coordinates and registry outline are retained.
// Truss, cabin shells, canopy and curtain wall are visual approximations.
// Reference views https://dynamic-media-cdn.tripadvisor.com/media/photo-o/2e/8d/68/86/caption.jpg
// and https://static.hanatour.com/product/2023/05/26/0152xd3zei/large.jpg
const eyeBlock=D.buildings[15876]
const eyeRegistered=eyeBlock?.[1]==='속초아이'&&eyeBlock[13]===4&&eyeBlock[14]==='조양동 1450-143'
if(eyeRegistered)replacedByModel.add(15876)
const eyeM={
 enamel:swatch('f3f4ec'),zinc:swatch('acbbc1'),rim:swatch('dde7e8'),joint:swatch('66777f'),
 glass:swatch('213943'),pane:swatch('467080'),reflection:swatch('93bac9'),dark:swatch('202e32'),
 deck:swatch('bdafa0'),seat:swatch('97684b'),concrete:swatch('bdbbb3'),tile:swatch('dbd5cb'),
 pod:'cc4749 e68440 ebc754 67af85 3d9ec0 3864a0 715985 b54b73'.split(' ').map(swatch)
}
// Radial normals point outward on both cable planes.
function spoke(a,b,r,m,n=5){
 const dx=b[0]-a[0],dy=b[1]-a[1],dz=b[2]-a[2],len=hypot(dx,dz),d=hypot(len,dy)
 if(d<.0001)return
 const u=len?dz/len:1,v=len?-dx/len:0
 const ends=[a,b].map(([x,y,z])=>Array.from({length:n},(_,i)=>{
  let c=cos(i*TAU/n)*r,h=-sin(i*TAU/n)*r
  return [x+u*c+v*dy*h/d,y+len*h/d,z+v*c-u*dy*h/d]
 }))
 join(ends[0],ends[1],m,1.16)
 hull(ends[0],m);hull(ends[1].reverse(),m)
}
function ferrisWheel(x,z,a){
 const m=eyeM,g=altitude(x,z),Y=g+34.1,c=cos(a),s=sin(a),step=TAU/36
 const prevGlow=glow
 glow=0
 const pt=(u,v,w)=>[x+u*c-w*s,Y+v,z+u*s+w*c]
 const polar=(r,t,w)=>pt(r*cos(t),r*sin(t),w)
 function block(u,y,w,W,H,D,M,T=M){
  const [X,,Z]=pt(u,0,w)
  box(X,g+y,Z,W,H,D,M,a,W,D,T)
 }
 // Level boarding deck with a recessed ground floor, flight of steps and guardrails.
 block(0,-1.3,0,25.8,3.31,11.6,m.glass)
 block(0,1.93,0,26.6,.32,12.2,m.rim,m.deck)
 for(const side of [-1,1]){
  for(let j=-6;j<=6;j++)block(j*2,-.45,side*5.83,.13,2.49,.12,m.zinc)
  for(const v of [2.68,3.27])block(0,v,side*5.97,26.45,.073,.076,m.rim)
  for(let j=-7;j<=7;j++)block(j*1.86,2.24,side*5.97,.069,1.06,.068,m.rim)
  for(const u of [-1,1]){
   const foot=pt(u*12.4,-33.1,side*6.9),ground=altitude(foot[0],foot[2])
   box(foot[0],ground-.42,foot[2],2.41,foot[1]-ground+.42,2.08,m.concrete,a,2.22,1.93,m.zinc)
   spoke(foot,pt(0,0,side*2.37),.71,m.enamel,8)
   spoke(foot,pt(u*12.05,-32.12,side*6.77),.68,m.zinc,8)
   spoke(pt(0,-32.05,side*5.26),pt(u*4.4,-11.74,side*3.98),.135,m.rim)
   spoke(pt(0,-32.05,side*5.26),pt(u*9.15,-24.45,side*5.72),.105,m.rim)
  }
  spoke(pt(0,-32.05,side*5.26),pt(0,0,side*2.37),.28,m.enamel,6)
  for(const t of [.29,.54,.78]){
   const y=-33.1*t,w=side*(2.37+4.53*t)
   spoke(pt(-12.4*t,y,w),pt(12.4*t,y,w),.134,m.rim)
  }
 }
 for(let j=0;j<17;j++)block(-13.46-.3*j,-1.4,0,.32,3.5-j*.157,4.25,m.concrete,m.tile)
 for(const side of [-1,1])spoke(pt(-13.27,-30.91,side*2),pt(-18.34,-33.58,side*2),.053,m.zinc)
 // Triangulated rim with paired cable planes and full-depth ties.
 for(let j=0;j<36;j++){
  const t=j*step,b=t+step,k=t+step*.5
  for(const side of [-1,1]){
   const w=side*.99,outer=polar(28.27,t,w),inner=polar(25.84,k,w)
   glow=.12
   spoke(outer,polar(28.27,b,w),.243,m.enamel,6)
   spoke(inner,polar(25.84,k+step,w),.185,m.enamel,6)
   glow=0
   spoke(outer,inner,.113,m.rim,4)
   spoke(inner,polar(28.27,b,w),.115,m.enamel,4)
   spoke(polar(1.06,k+side*.21,side*1.71),inner,.073,m.enamel,4)
   spoke(outer,polar(30.17,t,side*1.46),.115,m.enamel,4)
  }
  spoke(polar(28.27,t,-.99),polar(28.27,t,.99),.106,m.rim,4)
  spoke(polar(25.84,k,-.99),polar(25.84,k,.99),.076,m.zinc,3)
  spoke(polar(28.27,t,-.99),polar(28.27,b,.99),.068,m.zinc,3)
  // Upright rounded observation pods. Narrow tinted highlights over a dark belt.
  const shell=m.pod[floor(((j+31)%36)*8/36)], [X,H,Z]=polar(30.17,t,0)
  const loop=(v,r)=>ring(X,H+v,Z,r,r*1.017,10,a)
  const bottom=loop(-1.14,.79),skirt=loop(-.57,1.25),waist=loop(.14,1.35),sky=loop(.64,1.218),trim=loop(.77,1.137),top=loop(1.219,.71)
  join(bottom,skirt,shell);join(skirt,waist,m.glass);join(waist,sky,m.pane)
  join(sky,trim,m.reflection);join(trim,top,shell)
  hull(top,shell)
  for(let i=2;i<bottom.length;i++)tri(bottom[0],bottom[i-1],bottom[i],m.joint,1,1)
  for(const h of [-1,1]){
   const at=(u,v,w)=>[X+u*c-w*s,H+v,Z+u*s+w*c]
   spoke(at(0,0,h*1.22),at(0,0,h*1.51),.24,shell,5)
   for(const u of [-.73,.73])spoke(at(u,-.64,h*.98),at(u,.8,h*.934),.067,shell,3)
  }
 }
 spoke(pt(0,0,-2.91),pt(0,0,2.91),1.36,m.rim,12)
 for(const side of [-1,1]){
  spoke(pt(0,0,side*1.47),pt(0,0,side*1.97),1.83,m.enamel,16)
  spoke(pt(0,0,side*2.78),pt(0,0,side*3.11),1.22,m.joint,12)
  glow=.39
  spoke(pt(0,0,side*3.02),pt(0,0,side*3.21),.93,m.enamel,12)
  glow=0
 }
 if(eyeRegistered)eyePavilion(eyeBlock,m)
 eyePromenade(m)
 glow=prevGlow
}
function eyePavilion(b,m){
 // Corner points, total height and storey count are taken from the site dataset.
 const y=altitude(b[2],b[3]),h=b[4],ground=Array.from({length:b[13]},(_,i)=>[b[8][i*2],y,b[8][2*i+1]])
 const at=v=>ground.map(([x,,z])=>[x,y+v,z])
 join(ground.map(([x,,z])=>[x,altitude(x,z)-.45,z]),at(.49),m.joint)
 join(at(.49),at(h),m.glass)
 hull(at(h),m.zinc)
 for(let j=0;j<4;j++){
  const e=sectionOf(ground,j),bays=j%2?3:18,dx=e.l/bays
  for(let k=0;k<bays;k++){
   const u=(k+.5)*dx-e.l*.5
   const shade=hashUnit(k*83+j+160)
   for(let f=0;f<b[5];f++){
    const pitch=h/b[5],base=y+f*pitch
    const mid=f>1?(shade>.54?m.pane:m.glass):(shade>.78?m.glass:m.dark)
    segmentPanel(e,u,base+.54,dx-.128,pitch-.61,mid,.051)
    segmentPanel(e,u,base+pitch-1.11,dx-.128,.995,f>2?m.pane:m.glass,.064)
    segmentPanel(e,u,base+pitch-.082,dx-.08,.077,m.joint,.073)
    segmentPanel(e,u,base+.49,.052,pitch-.5,m.joint,.083)
   }
   if(k===0||k===bays-1)continue
   if(j===0&&k%4===1){
    glow=.22
    segmentPanel(e,u,y+3.05,dx-.24,.73,m.pod[k%8],.087)
    glow=0
   }
  }
  const tall=j%2===0
  for(let k=0;k<=bays;k++){
   const u=dx*k-e.l*.5
   normalStrip(e,u,y+.22,.247,h-.02,tall?.48:.23,m.rim,-.025)
   if(tall){
    normalStrip(e,u,y+h-.19,.28,2.98,.49,m.enamel,-.025)
    const X=e.x+e.dx*u,Z=e.z+e.dz*u
    spoke([X+e.dz*.24,y+h+2.65,Z-e.dx*.24],[X-e.dz*1.92,y+h+.05,Z+e.dx*1.92],.11,m.rim,4)
   }
  }
  normalStrip(e,0,y+h-.15,e.l+.13,.27,.51,m.enamel)
  if(tall){
   normalStrip(e,0,y+h+2.5,e.l+.2,.31,.47,m.enamel)
   normalStrip(e,0,y+4.13,e.l+.43,.33,1.03,m.rim,0,m.enamel)
  }
 }
 for(let j=-3;j<=3;j++){
  const X=b[2]+j*5.6*cos(b[12]),Z=b[3]+j*5.6*sin(b[12])
  box(X,y+h,Z,1.88,.79,1.32,m.joint,b[12],1.88,1.32,m.rim)
  disk(X,y+h+.807,Z,.49,.49,m.joint,8)
 }
}
function eyePromenade(m){
 // Low, saddle-shaped tensile shade on the beach side of Cheonghohaean-gil.
 // The canopy and terrace only approximate the positions in the photographs.
 const x=1587.8,z=417.2,base=altitude(x,z)
 const lip=t=>[x+11.46*cos(t),base+4.18-2.38*cos(4*t),z+10.04*sin(t)]
 const apex=[x,base+7.4,z]
 for(let j=0;j<48;j++){
  const a=TAU*j/48,b=TAU*(j+1)/48,p=lip(a),q=lip(b)
  const mid=t=>[x+6.55*cos(t),base+6.28-.77*cos(4*t),z+5.73*sin(t)]
  const u=mid(a),v=mid(b)
  quad(p,q,v,u,m.enamel);tri(u,v,apex,m.enamel)
  spoke(p,q,.046,m.rim,3)
  if(j%12===0){
   const X=x+12.22*cos(a),Z=z+10.58*sin(a)
   spoke([X,altitude(X,Z)-.19,Z],p,.152,m.zinc)
   spoke(p,u,.082,m.rim)
   spoke(u,apex,.072,m.rim)
  }
 }
 // Short paved viewing strip following the transition from the plaza to sand.
 const edge=(t,u)=>{
  const X=1588.59+t*.157+u,Z=436.02+t-u*.157
  return [X,altitude(X,Z),Z]
 }
 const A=Math.atan2(-.157,1)
 for(let j=0;j<52;j++){
  const p=edge(j+.5,0)
  box(p[0],p[1]-.19,p[2],4.16,.36,1.01,j%5?m.deck:m.concrete,A)
 }
 for(const j of [6,21,35,47]){
  const [X,,Z]=edge(j,-1.38),y=edge(j,0)[1]+.17
  for(let k=0;k<4;k++)box(X+.119*k,y+.401,Z-.019*k,.104,.077,2.19,m.seat,A)
  for(const side of [-1,1])box(X+.17+side*.129,y-.06,Z+side*.818,.387,.471,.078,m.joint,A)
  for(let k=0;k<3;k++)box(X-.052,y+.54+k*.13,Z,.076,.107,2.19,m.seat,A)
  for(const side of [-1,1])box(X-.085+side*.129,y+.4,Z+side*.818,.067,.5,.067,m.joint,A)
 }
}
'''
    return engine[:start]+block+engine[end:]
