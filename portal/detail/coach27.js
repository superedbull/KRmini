// Local (u,d) follows the rear wall, then points out onto the apron.
function coachYard27(e){
 const at=(u,d,y)=>terminalAt26(e,u,d,y)
 const ground=(u,d)=>terminalGround26(e,u,d)
 const paint=(u,v,d,f,y,c)=>quad(at(u,d,y),at(v,d,y),at(v,f,y),at(u,f,y),swatch(c))
 const fleet=[]
 for(const parking of [false,true]){
  const start=parking?43:5.1,end=start+13.6
  const left=parking?-20:-24,right=parking?12:19.2,step=parking?4:4.8
  let y=-Infinity
  for(let u=left;u<=right+.01;u+=.4)
   for(let d=start;d<=end+.01;d+=.4)y=max(y,ground(u,d))
  y+=.16
  paint(left,right,start,end,y,'666e73')
  // Blend both ends back into the sampled DEM. Side faces close the fill.
  for(const u of [left,right]){
   const a=u===left?start:end,b=u===left?end:start
   quad(at(u,a,y),at(u,b,y),at(u,b,y-12),at(u,a,y-12),swatch('a7a296'))
  }
  for(const d of [start,end]){
   const f=d===start?start-(parking?4:2):end+(parking?3:19)
   for(let u=left;u<right-.01;u+=.8){
    const v=u+.8,h=ground(u,f)+.09,k=ground(v,f)+.09
    const strip=[at(u,d,y),at(v,d,y),at(v,f,k),at(u,f,h)]
    if(f<d)strip.reverse()
    quad(...strip,swatch('72797b'))
    for(const [w,H] of [[u,h],[v,k]])if(abs(w-left)<.01||abs(w-right)<.01){
     const side=[at(w,d,y),at(w,f,H),at(w,f,H-12),at(w,d,y-12)]
     if((w<0)===(f<d))side.reverse()
     quad(...side,swatch('a7a296'))
    }
   }
  }
  for(let u=left;u<=right+.01;u+=step)paint(u-.048,u+.048,start+.1,end-.1,y+.022,'e9e6ce')
  const spaces=parking?[0,1,3,4,6]:[0,3,5,8]
  for(const n of spaces){
   const u=left+(n+.5)*step,d=start+6.8
   paint(u-1.47,u+1.47,start+.28,start+.45,y+.024,'faf4cd')
   const bus={u,d,y,parking,n}
   fleet.push(bus)
   expressCoach27(e,bus)
  }
 }
 return fleet
}
function expressCoach27(e,{u,d,y,n,parking}){
 const color=['ac3740','276596','237b77','86364c','294b84'][(n+Number(parking))%5]
 const glass='172e3b',light='edece4',steel='a6afb2'
 const pt=(x,z,h)=>terminalAt26(e,u+x,d+z,y+h)
 const part=(x,z,h,w,l,t,c)=>normalStrip(e,u+x,y+h,w,t,l,swatch(c),d+z-l/2)
 // Taper both the nose and roof, keeping the taller high-deck coach silhouette.
 const shell=(w,l,h)=>rect(...pt(0,0,h),w,l,e.a)
 const rings=[[2.33,11.62,.32],[2.49,11.96,.63],[2.49,11.96,1.56],[2.42,11.78,3.21],[2.23,11.48,3.43],[1.94,11.12,3.51]].map(t=>shell(...t))
 for(let j=1;j<rings.length;j++)join(rings[j-1],rings[j],swatch([color,color,glass,light,light][j-1]))
 quad(...rings.at(-1),swatch(light))
 part(0,.65,3.51,1.68,3.98,.18,'ced2ce')
 for(const z of [.06,1.23])disk(...pt(0,z,3.7),.49,.49,swatch('68777d'),12)
 for(const s of [-1,1]){
  part(s*1.244,0,1.35,.025,11.66,.19,light)
  for(let k=0;k<7;k++)part(s*1.232,k*1.48-4.4,1.55,.05,.054,1.68,'101e26')
  for(let k=-2;k<=2;k++)part(s*1.25,k*1.08,.45,.02,.031,.87,'48515a')
  for(const z of [-3.57,3.48]){
   const rim=(x,r)=>Array.from({length:12},(_,k)=>pt(s*x,z+r*cos(k*TAU/12),.52+r*sin(k*TAU/12)))
   const tire=rim(1.292,.52)
   join(rim(1.02,.52),tire,swatch('141c21'))
   for(const [x,r,c] of [[1.292,.52,'192126'],[1.30,.305,steel],[1.31,.145,'52606b']]){
    const ring=rim(x,r)
    hull(s<0?ring.reverse():ring,swatch(c))
   }
  }
  part(s*.899,-5.982,.79,.48,.045,.16,'fff4cb')
  part(s*1.08,5.975,.76,.17,.06,.68,'db3326')
  part(s*1.31,-5.62,2.96,.33,.105,.084,glass)
  part(s*1.446,-5.62,2.47,.13,.23,.56,color)
 }
 part(0,-5.96,.53,.52,.1,.18,'f6bd40')
 part(0,5.991,1.02,1.65,.03,.46,'303c41')
 for(let k=0;k<4;k++)part(0,6.01,1.04+k*.113,1.65,.028,.035,steel)
 part(-1.244,-4.95,.42,.043,.97,2.68,glass)
}
