// Keep the original three tenant keys even on the mixed-use corner.
function tenantM26(meta,e,j,Y){
 const W=e.l
 if(meta.index===33442&&j===4&&meta.idStore===8627){
  board(e,.025*W,Y+3.305,.277*W,.678,.254,{...meta,siteText:'목천짬뽕',storeM26:true,ink:'#fffaf2'})
  return true
 }
 if(meta.index!==32072||j!==2)return false
 if(meta.idStore===8855){
  board(e,.087*W,Y+2.812,.299*W,.691,.221,{...meta,siteText:'삼동소바',storeM26:true,ink:'#151c26'})
  return true
 }
 if(meta.idStore===8741){
  board(e,.26*W,Y+3.706,.141*W,.366,.212,{...meta,siteText:'linkmom',storeM26:true,ink:'#295990'})
  return true
 }
 return false
}
function frontM26(i,lot,j,make){
 const b=D.buildings[i]
 if(b[14]!==lot||b[13]<=j||shopModel25.has(i))throw Error('익산 점포 대조 '+lot)
 shopModel25.set(i,{walls:new Set([j]),draw(face,b,i,Y){
  const e=sectionOf(face,j)
  const wall=(u,y,w,h,c,z=.066)=>surface(e,u,Y+y,w,h,swatch(c),z)
  const bar=(u,y,w,h,c,d=.064,z=.075)=>normalStrip(e,u,Y+y,w,h,d,swatch(c),z)
  const text=(siteText,u,y,w,h,ink)=>board(e,u,Y+y,w,h,.241,{index:i,siteText,ink,storeM26:true})
  make({W:e.l,H:b[4],wall,bar,text})
 }})
}
// The photo covers the entrance bay and a portion of the adjoining shutters.
frontM26(33442,'목천동 436-35',4,({W,H,wall,bar,text})=>{
 const dark='29343c',metal='cfd2cf',bay=W*.361
 wall(0,0,W,H,'a3afba')
 for(let n=1;n<10;n++)wall(W*(n/10-.5),4,.026,H-4,'55606b',.078)
 for(let n=1;n<=3;n++)wall(0,4+n*.94,W,.029,'55606b',.08)
 for(let u of [-.333,0,.333]){
  wall(u*W,0,W*.322,3.16,'46545a',.093)
  wall(u*W,5.2,W*.146,1.495,dark,.094)
  wall(u*W+.067,5.29,W*.120,1.294,'516370',.103)
  wall(u*W+.067,5.29,.055,1.28,metal,.112)
  for(let k=0;k<6;k++)wall(u*W,2.619+k*.086,W*.322,.081,metal,.117)
 }
 for(let u of [.166,-.166,.475,-.475])bar(u*W,0,.246,3.104,'c1c5c3',.116)
 bar(0,3.10,W,.113,metal,.128)
 bar(0,3.184,bay,1.079,'772e40',.147)
 wall(0,3.19,bay,.27,'542a39',.23)
 text('중화요리전문점',.028*W,3.975,1.68,.212,'#fff6de')
 for(let n=0;n<4;n++){
  const u=W*(.112-.0745*n),w=W*.0745-.037
  wall(u,.107,w,2.221,'31464a',.127)
  wall(u,.14,w,.923,'b62f37',.152)
  wall(u,.14,w,.346,'eaded1',.161)
  bar(u-w/2,.047,.052,2.341,metal,.044,.137)
 }
 for(let sign of [-1,1])bar(sign*.09,.858,.038,.435,metal,.055,.161)
 text('목 천 짬 뽕',0,1.54,W*.227,.385,'#eb654a')
})
// The restaurant's photo shows a tiled fascia, dark lattice and wood door.
frontM26(32072,'송학동 222-43',2,({W,H,wall,bar,text})=>{
 const dark='17252b',wood='99673d'
 wall(0,0,W,H,'ecd8be')
 for(let n=0;n<15;n++)wall(W*(n/15-.5)+.015,2.646,.021,H-2.646,'ccbaa8',.082)
 for(let n=0;n<11;n++){
  let u=W*(n-5)/11
  wall(u,.129,W/11-.042,2.196,n>3?'203e3c':'304d49',.108)
  bar(u-W/22+.028,.09,.054,2.201,dark,.057)
  wall(u,3.67,W/11-.04,.56,n%2?'b7cad4':'d3dee1',.108)
 }
 bar(0,2.22,W,.404,dark,.127)
 for(let n=0;n<71;n++)wall(W*((n+.5)/71-.5),2.271,W/111,.287,'c1c9cc',.212)
 const door=-W*.286
 for(let sign of [-1,1]){
  bar(door+sign*1.186,.051,.159,2.653,wood,.185)
  bar(door+sign*.047,.076,.066,2.136,wood,.148)
  bar(door+sign*.127,.91,.054,.523,'d5c4a0',.07,.197)
 }
 bar(door,2.572,2.52,.18,wood,.192)
 for(let n=0;n<6;n++)bar(door-1.387-n*.088,.109,.06,2.46,wood,.133)
 wall(-.086*W,2.946,.429,.407,'aa2526',.177)
 text('森',-.086*W,2.987,.31,.321,'#fffbef')
})
