// 설악금강대교로 58. Naver, August 2025, 2fXYAiQTvLH52C3xKzEqLQ.
// The register lists three floors and places 하롱베이 on 3F. Reproduce
// the two visible storefront bands without changing those records.
const bridgeShopIds=[17378]
function drawBridgeFront(){
 const i=bridgeShopIds[0],b=D.buildings[i],h=b[4],y=roofs[i],base=y-h
 const a=b[8],t=b[9],face=Array.from({length:b[13]},(_,j)=>[a[2*j],y,a[2*j+1]])
 const wall=swatch('494e53'),joint=swatch('34383d'),blackFrame=swatch('1c2329')
 const cladding=swatch('626568'),concrete=swatch('bcbab3'),navy='#183360',redInk='#c2232a'
 const crimson=swatch('d82b2f'),yellowStar=swatch('ffeb42')
 join(face.map(([x,,z])=>[x,min(base-.25,altitude(x,z)-.4),z]),face,wall)
 for(let j=0;j<t.length;j+=3)tri(face[t[j]],face[t[j+1]],face[t[j+2]],roofColors[F.roofs[i]]??grey)
 for(const j of [0,1,2,3]){
  const e=sectionOf(face,j),[p,bar,,glass]=facadeKit(i,e,base)
  for(let u=1.35-e.l/2;u<e.l/2;u+=1.35)p(u,0,.033,h,joint,.026)
  for(let v=.85;v<h;v+=.85)p(0,v,e.l,.033,joint,.027)
  bar(0,h-.18,e.l,.22,cladding,.17,-.05)
  if(j===1)continue
  glass(j===0?-.65:0,.18,e.l*(j===0?.67:.58),3.06,j===3?6:4,1,2)
  glass(j===0?-.65:0,6.33,e.l*.61,j===0?2.59:1.58,4,1,1)
 }
 // North is the long face above the concrete forecourt. East is on the left.
 const e=sectionOf(face,1),[p,bar,,glass]=facadeKit(i,e,base)
 const point=(u,v,d)=>[e.x+u*e.dx+d*e.dz,base+v,e.z+u*e.dz-d*e.dx]
 const sign=(edge,u,v,w,H,siteText,ink,d)=>board(edge,u,base+v,w,H,d,{index:i,siteText,ink,venue:'shop'})
 glass(1.78,.13,12.28,3.72,8,1,2)
 glass(-5.96,.13,2.56,3.34,2,1,1)
 for(const u of [-6.06,-5.86])bar(u,.93,.045,.75,white,.051,.17)
 for(const u of [-7.61,-4.52,7.98])bar(u,-.15,.32,4.22,joint,.27)
 bar(1.78,3.85,12.61,1.48,white,.33)
 sign(e,1.08,3.98,8.73,1.23,'속초대게촌',navy,.386)
 // A small red crab in relief.
 const crab=(u,v)=>point(6.47+u,4.54+v,.39)
 for(let j=0;j<16;j++){
  const rim=j=>crab(.54*cos(TAU*j/16),.345*sin(TAU*j/16))
  tri(crab(0,0),rim(j),rim(j+1),crimson,1,-1)
 }
 for(const s of [-1,1]){
  for(const v of [-.22,-.04,.14]){
   stroke3(crab(s*.29,v),crab(s*.69,v-.05),.042,crimson)
   stroke3(crab(s*.69,v-.05),crab(s*.86,v-.2),.042,crimson)
  }
  stroke3(crab(s*.32,.16),crab(s*.69,.39),.071,crimson)
  for(const u of [.56,.84])stroke3(crab(s*.69,.36),crab(s*u,.56),.067,crimson)
  p(6.47+s*.17,4.63,.075,.093,white,.411)
 }
 bar(-5.96,3.51,2.58,.53,white,.28)
 // The small red entrance lettering is not legible in the reference.
 for(let m=0;m<5;m++)p(-6.62+.33*m,3.68,.21,.155,crimson,.304)
 bar(0,5.41,e.l,.24,joint,.49)
 for(let j=0;j<3;j++)glass(1.05+2.46*j,7.39,2.09,1.28,2,1,2)
 p(-3.75,5.97,6.66,3.81,blackFrame,.104)
 for(let j=0;j<4;j++){
  const u=-6.21+1.64*j
  p(u,6.06,1.54,3.63,swatch(j%2?'376483':'315a78'),.144)
  p(u,8.8,1.54,.07,blackFrame,.162)
 }
 for(const u of [-7.32,-.17])bar(u,5.56,.49,5.12,joint,.84)
 bar(-3.75,10.51,8.09,.57,wall,1.21,0,cladding)
 bar(0,9.03,15.95,1.46,white,.87)
 p(6.53,9.23,1.92,1.04,crimson,.903)
 const star=j=>{
  const angle=PI/2+j*TAU/10,r=j%2?.16:.426
  return point(6.53+r*cos(angle),9.75+r*sin(angle),.93)
 }
 for(let j=0;j<10;j++)tri(point(6.53,9.75,.93),star(j),star(j+1),yellowStar,1,-1)
 sign(e,2.01,9.24,6.56,1.09,'베트남쌀국수',redInk,.934)
 sign(e,-4.25,9.16,5.39,1.25,'하롱베이','#1b1e21',.934)
 const west=sectionOf(face,0),[,post]=facadeKit(i,west,base)
 post(3.69,3.83,1.29,5.96,white,.269)
 for(const [k,glyph] of [...'속초대게촌'].entries())sign(west,3.69,8.51-k*1.08,1.09,1.02,glyph,k<2?redInk:navy,.32)
 // Estimated boundary inside the west kerb. The apron meets road 629 on
 // its south edge. Leave the eastern end clear for vehicle access.
 function pad(x,z,w,d,m,lift){
  const at=(u,v)=>[u,altitude(u,v)+lift,v]
  quad(at(x,z),at(x+w,z),at(x+w,z+d),at(x,z+d),m)
 }
 for(let x=888;x<906;x+=2)for(let z=-35.87;z< -26;z+=2)pad(x,z,2,2,concrete,.042)
 pad(888,-25.87,18,.78,concrete,.042)
 for(let k=0;k<=4;k++)pad(888.5+2.52*k,-32.26,.087,4.64,white,.073)
 pad(888.5,-27.7,10.16,.09,white,.073)
}
