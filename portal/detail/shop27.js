// Iksan-daero 57, 58-3, 79 and 56. The closed express terminal has no bus service.
function tenant27(meta,e,j,Y){
 if(meta.index===13903&&j===0&&meta.idStore===4907){
  board(e,e.l*.239,Y+2.316,e.l*.283,.849,.295,
    {...meta,streetShop27:true,siteText:'MOTEL 秀',ink:'#f6e1da'})
  return true
 }
 if(meta.index===13933&&j===1&&meta.idStore===7026){
  board(e,e.l*.469,Y+5.152,.787,3.596,.244,
    {...meta,streetShop27:true,ediya27:true,siteText:'EDIYA COFFEE',ink:'#ffffff',bg:'#183d7d'})
  return true
 }
 if(meta.index===13658&&j===5&&meta.idStore===6901){
  board(e,e.l*.092,Y+12.973,e.l*.557,1.184,.285,
    {...meta,streetShop27:true,siteText:'777 타이어',ink:'#fff4dc'})
  return true
 }
 return false
}
function iksanShop27(id,lot,edges,draw){
 const b=D.buildings[id]
 if(b[14]!==lot||edges.some(j=>b[13]<=j)||shopModel25.has(id))throw Error('익산대로 건물 '+lot)
 shopModel25.set(id,{walls:new Set(edges),draw(face,b,i,Y){
  for(let j of edges){
   const e=sectionOf(face,j)
   const wall=(u,y,w,h,c,d=.074)=>surface(e,u,Y+y,w,h,swatch(c),d)
   const bar=(u,y,w,h,c,d=.096,z=.085)=>normalStrip(e,u,Y+y,w,h,d,swatch(c),z)
   const label=(siteText,u,y,w,h,ink='#f6f8fa',bg,d=.285)=>board(e,u,Y+y,w,h,d,{siteText,index:i,ink,bg,streetShop27:true})
   const point=(u,y,d)=>[e.x+e.dx*u+e.dz*d,Y+y,e.z+e.dz*u-e.dx*d]
   const ground=(u,d=.18)=>{const [x,_,z]=point(u,0,d);return altitude(x,z)-Y}
   function circle(u,y,r,color,d){
    const p=point(u,y,d)
    const rim=k=>point(u+r*cos(k*TAU/16),y+r*sin(k*TAU/16),d)
    for(let k=0;k<16;k++)tri(p,rim(k),rim(k+1),swatch(color),1,-1)
   }
   draw({j,W:e.l,H:b[4],wall,bar,label,ground,circle})
  }
 }})
}
iksanShop27(13933,'평화동 236-2',[1,2],({j,W,H,wall,bar,label,ground,circle})=>{
 const blue='204c86',dark='172737',metal='8aa6b5',bays=j===1?4:2,step=W/bays
 wall(0,-.3,W,H+.3,blue)
 bar(0,8.983,W,.098,'193554',.134)
 wall(0,9.081,W,H-9.081,'373f49',.11)
 for(let i=1;i<Math.floor(W/.41);i++)wall(-W/2+i*.41,9.081,.038,H-9.081,'242b35',.13)
 if(j===1)for(const u of [-.363,-.204]){
  wall(u*W,9.364,.821,.976,'adb2b5',.142)
  wall(u*W,9.443,.711,.816,'8faeb9',.16)
  wall(u*W,9.449,.038,.807,'e0e4df',.177)
 }
 for(let n=0;n<bays;n++){
  const u=W*.5-step*(n+.5),w=step-(j===1?.683:.241)
  const g=ground(u)
  for(let k=0;k<2;k++){
   const y=k?5.016:g+.121,top=k?8.188:4.125
   wall(u,y,w,top-y,dark,.107)
   const count=j===1?6:3
   for(let r=0;r<count;r++){
    const c=u+w*((r+.5)/count-.5)
    wall(c,y+.052,w/count-.076,top-y-.129,k?'688491':n===1?'2b464d':'34545a',.125)
    wall(c,top-.606,w/count-.076,.502,k?'92aab3':'64818b',.145)
    wall(c,top-.703,w/count-.076,.073,dark,.152)
   }
   bar(u,y-.042,w+.022,.078,dark,.09,.101)
  }
  if(j===1&&n===1){
   for(const side of [-1,1]){
    bar(u+side*.866,g+.129,.071,2.573,dark,.102,.102)
    bar(u+side*.081,g+.911,.042,.604,metal,.074,.177)
   }
   bar(u,g+2.628,1.764,.071,dark,.099,.111)
  }
  if(j===1&&n<3){
   const center=u-step/2
   circle(center,4.579,.411,'143662',.186)
   circle(center,4.579,.376,'ecefe9',.196)
   circle(center,4.579,.295,'2d5180',.207)
   circle(center,4.579,.127,'eff3f6',.217)
   for(const y of [2.66,6.585])bar(center,y,.211,.095,'dbe2dc',.221,.133)
  }
 }
 if(j===2){
  bar(0,3.883,W*.96,.159,'172c47',.472)
  label('EDIYA COFFEE',0,4.258,W*.846,.563)
 }
})
iksanShop27(13658,'평화동 127-5',[5],({W,H,wall,bar,label,ground,circle})=>{
 const blue='29619b',dark='1f292e',metal='a6b4bb'
 wall(0,-.63,W,H+.63,blue)
 for(let k=1;k<41;k++)wall(0,6.49+k*.211,W,.026,'1c4470',.091)
 for(let k of [-.251,.185])wall(k*W,11.86,.087,H-11.87,'4977a8',.111)
 label('평화점',-.281*W,13.127,.156*W,.647,'#f5eedb')
 bar(0,8.364,W,.159,metal,.297)
 wall(0,8.517,W,3.337,'293851',.125)
 wall(-.247*W,8.517,W*.486,3.337,'c33834',.143)
 wall(0,8.491,W,.762,'ead793',.178)
 label('2 + 2',.234*W,9.474,W*.334,2.101,'#ffda75')
 label('3 + 1',-.243*W,9.474,W*.327,2.101,'#ffedaa')
 label('엔진오일 교환·하체정비 전문',0,8.553,W*.927,.609,'#82331d')
 for(let n=0;n<14;n++)bar(W*((n+.5)/14-.5),8.265,.174,.104,'faf4d8',.081,.271)
 // Waiting room and two open repair bays, with mezzanine and tyre shelving.
 const office=.368*W
 wall(office,.01,W*.243,4.398,dark,.134)
 wall(office,.082,W*.233,.897,'243d57',.155)
 for(let n=-1;n<=1;n++)wall(office+n*W*.078,1.037,W*.074,2.949,'52707b',.163)
 bar(office,4.425,W*.246,.3,blue,.362)
 bar(office+.039*W,.082,.084,3.924,metal,.108,.145)
 bar(office-.043*W,.079,.083,3.924,metal,.108,.145)
 wall(office,5.125,W*.222,2.762,'e6c862',.173)
 wall(office,5.125,W*.222,1.44,'b04132',.184)

 for(const c of [.058,-.305]){
  const u=W*c,w=W*.352
  wall(u,-.51,w,6.912,dark,.129)
  wall(u,.281,w*.886,3.988,'202c37',.146)
  wall(u,4.283,w,.195,metal,.152)
  for(let n=0;n<10;n++){
   wall(u+w*((n+.5)/10-.5),4.467,.031,.812,metal,.162)
   wall(u+w*((n+.5)/10-.5),5.918,.236,.065,'e2e9df',.168)
  }
  wall(u,5.236,w,.044,metal,.17)
  bar(u,6.33,w,.176,'b2bfbe',.086,.121)
  for(let n of [-1,1]){
   const pos=u+n*w*.231
   wall(pos,6.885,w*.362,.76,'993248',.144)
   if(c>0)label(n===1?'타이어/휠':'얼라인먼트',pos,7.02,w*.305,.412)
   bar(pos,ground(pos),.224,.151,'b0342c',.328,.162)
  }
 }
 for(let k=0;k<3;k++){
  const u=-W*.398,y=.881+k*1.053
  bar(u,y-.523,W*.173,.086,metal,.104,.143)
  for(let t=-1;t<=1;t++){
   circle(u+t*1.067,y,.484,'10171c',.176)
   circle(u+t*1.067,y,.259,'4d5c61',.194)
   circle(u+t*1.067,y,.162,'17232b',.216)
  }
 }
})
iksanShop27(13935,'평화동 237-14',[4],({W,H,wall,bar,label,ground})=>{
 // This photographed face points towards road 1901. Edge 5 faces a side road.
 const dark='28373c',tan='9c8e78',mint='87c2b2'
 wall(0,-.873,W,H+.873,dark)
 for(const sign of [-1,1]){
  const u=sign*.317*W,w=W*.348
  for(let n=0;n<4;n++){
   const y=5.177+n*2.664
   wall(u,y,w,2.587,n%2?'568a97':mint,.112)
   wall(u,y+1.478,w,.049,dark,.14)
   for(let k=-2;k<=2;k++)wall(u+k*w/5,y,.054,2.62,dark,.15)
  }
  wall(u,1.113,w,3.911,'344e58',.115)
  for(let k=-2;k<=2;k++)bar(u+w*k*.2,.463,.072,4.579,'a6b8ba',.081,.098)
 }
 wall(.02*W,9.81,W*.241,6.151,tan,.117)
 for(let k=0;k<5;k++)wall(.02*W,10.684+k*1.144,W*.241,.052,'807666',.145)
 wall(.02*W,6.796,W*.242,2.985,'476976',.144)
 bar(0,5.875,.307*W,.915,dark,.131)

 bar(W*.174,H-.362,W*.652,.32,'23323c',.414)
 for(let k of [.18,.47])bar(W*k,ground(W*k),.733,7.424-ground(W*k),'998f80',.333)
 for(let n=0;n<3;n++)wall(W*.32,3.947+n*.157,W*.261,.153,['267955','faf5de','de6734'][n],.208)
 wall(-.251*W,4.786,W*.22,1.13,'d68535',.212)
 bar(-.252*W,4.604,W*.232,.16,'24654a',.324)
 label('NEW YORK BURGER',-.251*W,5.004,W*.219,.508,'#174d37')
 label('PC방',.368*W,7.472,.128*W,.812,'#f2b23d')
})
iksanShop27(13903,'평화동 231-5',[0],({W,H,wall,bar,label,ground})=>{
 const dark='232839',red='a02035',trim='8186c5',steel='b5b7be',center=-.059*W
 wall(0,-2.68,W,H+2.68,dark)
 wall(.436*W,3.819,W*.095,H-4.126,'385c85',.103)
 for(let k=0;k<9;k++)wall(.436*W,4.132+k*2.198,W*.095,.061,dark,.118)
 for(const sign of [-1,1]){
  const c=center+sign*.301*W
  wall(c,4.094,.277*W,H-4.422,'898895',.126)
  for(let k=0;k<95;k++)wall(c,4.214+k*.193,.274*W,.047,'555765',.153)
  wall(c,4.116,W*.049,H-4.441,red,.161)
  wall(c,4.116,W*.035,H-4.448,dark,.167)
  for(let n=0;n<7;n++)bar(c,4.92+n*2.536,.28*W,.115,trim,.071,.137)
 }
 wall(center,4.108,.312*W,H-4.485,red,.145)
 for(let k=0;k<7;k++)wall(center,5.327+k*2.493,W*.307,.072,'502435',.161)
 for(let sign of [-1,1])bar(center+sign*W*.157,4.102,.086,H-4.418,steel,.062,.121)
 wall(center,H-1.329,W*.304,.921,dark,.179)
 label('★ ★ ★ ★ ★',center,H-1.222,W*.312,.681)
 const face=D.buildings[13903][8],edge=sectionOf([[face[0],0,face[1]],[face[2],0,face[3]]],0)
 board(edge,center,roofs[13903]-8.121,1.416,5.697,.253,
  {index:13903,siteText:'MOTEL',motel27:true,streetShop27:true,ink:'#f6e4ce',bg:'#a02035'})
 label('秀',center,11.355,2.259,2.252)
 label('S u',center,9.522,1.964,1.026)
 bar(0,3.873,W,.182,'a4a9b5',.364)
 wall(0,3.124,W,.621,'771728',.135)
 wall(0,1.914,W,1.176,'171921',.147)
 label('P',-.274*W,2.299,.747,.714,'#efe7b6')
 bar(0,1.794,W,.105,trim,.123)
 for(let c of [-.389,.007,.36]){
  const y=ground(c*W)
  wall(c*W,y-.454,W*.278,2.155-y,'363749',.126)
  bar(c*W-W*.14,y-.44,.163,2.121-y,'821b2b',.121,.117)
 }
})
