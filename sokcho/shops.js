// Building indices in district.json. Entrances follow the linked frontage edges.
// Photographs constrain the public faces only. The dimensions of the cladding,
// terraces, sign supports and hidden elevations are estimates, in metres.
const shopIds=[15548,15569]
function shopModels(){
 for(const i of shopIds){
  const b=D.buildings[i],h=b[4],y=roofs[i],base=y-h,a=b[8],triangles=b[9]
  const top=Array.from({length:a.length/2},(_,j)=>[a[2*j],y,a[2*j+1]])
  const face=top.slice(0,b[13]),cap=roofColors[F.roofs[i]]??grey
  const edge=j=>sectionOf(face,j)
  const sign=(e,u,v,w,H,siteText,ink,d)=>board(e,u,base+v,w,H,d,{index:i,siteText,ink,venue:'shop'})
  if(i===15548){
   // 청초호반로 72 · 만석닭강정 본점. Rounded southwest glass corner and west canopy.
   // https://tong.visitkorea.or.kr/cms/resource/41/2786641_image2_1.jpg
   // https://uhflat.co.kr/badamaul/?bmode=view&idx=76975535
   const wall=swatch('e5e3df'),tile=swatch('bfc2c5'),lead=swatch('343d4a'),azure=swatch('235580')
   join(face.map(([x,,z])=>[x,min(base-.2,altitude(x,z)-.4),z]),face,wall)
   for(let j=0;j<triangles.length;j+=3)tri(top[triangles[j]],top[triangles[j+1]],top[triangles[j+2]],cap)
   for(let j=0;j<face.length;j++){
    const e=edge(j),[p,,,c]=facadeKit(i,e,base),w=e.l
    p(0,h-.34,w,.34,lead)
    if(j>=9&&j<=23){
     p(0,3.58,w+.02,h-4.12,j<14?azure:swatch('3476a7'),.025)
     for(const v of [3.54,7.38,11.4,15.8])p(0,v,w+.03,.106,lead,.055)
     if(j%4===2)p(0,3.58,.074,h-4.12,lead,.062)
     continue
    }
    if(j===7||j===6||j===1||j===27){
     const south=j===7
     p(0,3.48,w-.15,h-4,south?lead:tile)
     for(const v of [4.7,8.54,12.42])c(0,v,w*.68,1.91,max(2,round(w/2.7)),1,0)
     if(south){
      p(-1.12,.04,.32,h-.35,wall,.19)
      sign(e,1.29,1.89,4.08,.88,'만석닭강정','#332832',.25)
     }
    }
   }
   const e=edge(25),[p,b,,c]=facadeKit(i,e,base)
   for(let u=-5;u<=5;u+=1.25)p(u,3.3,.036,h-3.45,tile,.025)
   for(let v=3.42;v<h;v+=1.25)p(0,v,e.l,.034,tile,.026)
   // Dark diagonal spandrel, formed with the same outward winding as surface().
   const pt=(u,v,d=.061)=>[e.x+u*e.dx+d*e.dz,base+v,e.z+u*e.dz-d*e.dx]
   quad(pt(1.25,3.42),pt(-1.9,13.95),pt(-4,13.95),pt(-.85,3.42),lead,1,-1)
   p(0,11.74,12.25,2.65,lead)
   p(5.25,3.43,1.86,h-3.77,azure)
   for(const v of [4.2,7.85,11.9])c(5.24,v,1.64,2.43,1,1)
   for(const u of [-3.62,-.47,2.56])c(u,11.92,1.87,2.25,2,1)
   c(-1.55,7.48,2.04,2.14,2,1)
   c(2.89,7.48,1.29,2.14,1,1)
   c(0,.08,12.14,3.26,10,1,2)
   b(0,3.25,12.5,.21,azure,1.17,0,swatch('5995b6'))
   for(let u=-6;u<=6;u+=1.2)b(u,3.19,.059,.31,tile,1.21)
   b(2.58,4.66,1.49,2.1,wineRed,.17)
   // Small relief emblem on the red plaque.
   const rim=(k,r)=>pt(2.58+r*cos(k*TAU/16),5.68+r*sin(k*TAU/16),.205)
   for(let k=0;k<16;k++)quad(rim(k,.42),rim(k+1,.42),rim(k+1,.30),rim(k,.30),white,1,-1)
   for(const u of [-.27,0,.27])p(2.58+u,6.09,.113,u?.26:.45,white,.21)
   for(const u of [-.14,.14])p(2.58+u,4.88,.12,.43,white,.21)
   p(2.58,5.58,.2,.2,white,.21)
   sign(e,-3.43,5.14,4.78,1.08,'만석닭강정','#392527',.22)
   sign(e,-4.67,4.18,1.91,.78,'본 점','#b38630',.22)
   for(const u of [1.23,5.68])b(u,h-.04,.22,2,lead,.24,-.55)
   b(3.46,h+1.14,5.34,1.43,wall,.46,-.6)
   sign(e,3.46,h+1.28,5.1,1.14,'만석닭강정','#642836',-.09)
  }else{
   // 동해대로 4114 · 스타벅스 속초DT. Projecting deck and stone fascia on two sides.
   // https://triple.guide/restaurants/da914a04-9917-4a87-acff-b0cf1a602524
   const ash=swatch('685d52'),stone=swatch('887a6c'),rail=swatch('35312b'),timber=swatch('aa7c53')
   const north=edge(1),west=edge(0)
   const inner=face.map(([x,y,z],j)=>{
    const w=j<2?1.58:.13,n=j===1||j===2?1.62:.13
    return [x-west.dz*w-north.dz*n,y,z+west.dx*w+north.dx*n]
   })
   join(inner.map(([x,,z])=>[x,base-.55,z]),inner,ash)
   const layer=v=>face.map(([x,,z])=>[x,base+v,z])
   for(const [v,H,m] of [[3.31,1.04,timber],[h-1.42,1.42,cap]]){
    const lower=layer(v),upper=layer(v+H)
    join(lower,upper,ash)
    quad(...upper,m)
    quad(...lower,timber,1,1)
   }
   for(let j=0;j<4;j++){
    const outer=edge(j),e=sectionOf(inner,j),w=e.l
    const [p,b,t]=facadeKit(i,outer,base),[,column,,c]=facadeKit(i,e,base)
    const span=w*(j<2?.8:.53),u=j===0?(w-span)/2:j===1?(span-w)/2:0
    c(u,.08,span,3.19,round(span/1.42),1,2)
    c(u,4.37,span,h-5.82,round(span/1.42),1,1)
    for(const v of [.22,4.38])column(u,v,.135,2.89,rail,.15)
    for(const v of [3.52,3.86,4.16,h-1.11,h-.74,h-.36])p(0,v,outer.l,.033,stone,.025)
    if(j>1)continue
    b((j===0?-1:1)*(outer.l/2-.72),-.22,1.32,h-1.18,stone,.65,-.68)
    const length=outer.l-1.42,center=j===0?.71:-.71
    for(let k=0;k<=9;k++)p(center,4.44+k*.103,length,.04,rail,.02)
    for(let k=0;k<=10;k++)b(center+(k/10-.5)*length,4.32,.069,1.11,rail,.084,-.05)
    b(center,5.38,length,.074,rail,.13,-.09)
    if(j===0){
     t(8.64,h-1.37,1.31,1.31,'siren',.086)
     sign(outer,1.94,h-1.25,11.3,1.01,'STARBUCKS COFFEE','#fffdf7',.094)
    }else{
     sign(outer,.86,3.42,8.48,.85,'STARBUCKS COFFEE','#75dfad',.105)
     t(-4.89,3.49,2.25,.69,'drive',.123)
    }
   }
  }
 }
}
