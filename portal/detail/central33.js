// The education office's registry link follows Gobong-ro. Its public
// entrance faces the circular garden to the south, on a different edge.
frontage28(21045,'마동 291',[4,6,8],({j,W,H,bar,wall,circle,label,ground,doors})=>{
 const trim='f2f0e8',frame='172d49'
 wall(0,-.84,W,H+.84,'e1dfd7')
 wall(0,-.84,W,1.14,'b7b4aa',.081)
 for(let y=.31;y<13.82;y+=1.46)wall(0,y,W,.028,'c2c1bd',.089)
 bar(0,H-1.741,W,.092,'a6a5a0',.204,.073)
 bar(0,H-1.65,W,1.47,trim,.229,.075)
 bar(0,H-.18,W,.18,'b3b2ad',.334,.078)
 if(j!==6){
  // The two rounded glass-block returns are represented within the
  // cadastral faces, with stepped depth to catch the light at the edges.
  const n=15
  for(let k=0;k<n;k++){
   const u=(k+.5)/n-.5,d=.11+.311*(1-4*u*u)
   wall(u*W*.735,.94,W*.735/n,11.93,'ccd1cd',d)
   wall(u*W*.735,1.02,W*.735/n-.047,11.76,'859698',d+.013)
  }
  for(let k=1;k<33;k++)wall(0,.94+k*.361,W*.735,.042,'cbd1d0',.445)
  bar(0,.738,W*.785,.234,trim,.41,.091)
  return
 }
 for(const s of [-1,1]){
  for(let k=0;k<3;k++){
   const u=(7.024+5.245*k)*s,r=1.783
   circle(u,10.761,r+.176,'c8c7c1',.107)
   circle(u,10.761,r,frame,.114)
   circle(u,10.761,r-.115,'427194',.12)
   wall(u,1.384,r*2,9.384,frame,.124)
   for(let p=-1.5;p<=1.5;p++){
    const x=u+p*.847
    wall(x,1.47,.792,9.313,p<0?'244b73':'2e567e',.133)
    wall(x,5.638,.792,3.073,'416b90',.138)
    wall(x,9.872,.792,.839,'57809d',.138)
   }
   for(let p=-1;p<=1;p++)wall(u+p*.846,10.64,.062,p?1.533:1.782,frame,.155)
   for(const y of [2.061,4.248,5.61,8.711,9.861,10.661,11.38])
    wall(u,y,y>11?3.19:3.499,.073,frame,.155)
   bar(u,1.262,3.842,.123,trim,.215,.09)
  }
  bar(4.551*s,-.67,.846,14.201,trim,.336,.074)
 }
 wall(0,-.31,8.45,13.822,frame,.119)
 for(let k=-3;k<=3;k++)wall(k*1.178,.157,1.112,13.2,k%2?'25486b':'345f81',.141)
 for(let y=2.51;y<13.351;y+=1.91)wall(0,y,8.307,.084,frame,.17)
 doors(0,.135,2.11,frame)
 for(let k=0;k<4;k++)bar(0,-.641+k*.191,9.63,.203,k%2?'b5b3aa':'c6c3ba',4.231-k*.502,.054)
 for(const s of [-1,1]){
  const y=ground(5.879*s,3.317)-.094
  bar(5.879*s,y,.576,3.59-y,trim,.637,3.084)
  bar(5.879*s,y,.728,.271,'b2afa8',.758,3.023)
 }
 bar(0,3.55,13.64,.529,'353b48',4.048,.041)
 bar(0,3.71,13.68,.441,'45607c',4.102,.043)
 label('전북특별자치도익산교육지원청',-.424,H-1.442,15.512,1.032,'#203b65',null,.375)
})
// Keep a single searchable panel for the hardware shop. Its photographed
// lettering is on the chamfer, not on the registry's short straight face.
function centralCorner33(meta,face,j){
 if(meta.index!==21073||meta.idStore!==5646||j!==7)return false
 const e=sectionOf(face,6)
 board(e,.097*e.l,roofs[21073]-D.buildings[21073][4]+2.718,e.l*.5,.624,.198,
  {...meta,central33:true,siteText:'역전철물',ink:'#dfc9a8'})
 return true
}
frontage28(21073,'마동 305-5',[6,7],({j,W,H,bar,wall,glass,ground})=>{
 wall(0,-.48,W,H+.48,'57575a')
 for(let k=0;k<7;k++)wall(0,3.516+k*.654,W,.025,'49494b',.087)
 for(let k=1;k<5;k++)wall(W*(k/5-.5),3.515,.026,4.78,'48494b',.087)
 bar(0,H-.102,W,.1,'39393a',.157)
 if(j===6){
  const w=W*.641
  wall(0,4.584,w,1.589,'d6d5ce',.105)
  for(const k of [-1,0,1]){
   wall(k*w/3,4.664,w/3-.092,1.421,'36434a',.111)
   wall(k*w/3,5.831,w/3-.092,.053,'bfbfb8',.119)
  }
  bar(0,4.492,w+.2,.096,'b3b0a9',.188)
 }
 glass(0,W-.36,ground(0)-.088,2.512,5,'302f2f','394449')
 bar(0,2.442,W,1.105,'565352',.085,.073)
 bar(0,2.327,W,.12,'302e2c',.478)
})
// Distinctive corner, two storeys. Only board colours and glazing were
// legible. Do not infer lettering from neighbouring addresses.
frontage28(21145,'마동 330-11',[2,3],({j,W,H,wall,bar,glass,ground})=>{
 wall(0,-.24,W,H+.24,'d2c5b1')
 const edge=j===2?-1:1,u=-edge*1.114,w=W-2.323
 glass(edge*(W*.5-1.11),2.07,.06,7.899,3,'674e46','454c56')
 for(let y=.52;y<7.59;y+=.961)wall(edge*(W*.5-1.11),y,2.075,.06,'6b584b',.161)
 glass(u,w,4.477,5.997,j===2?11:5,'56493e','747c81')
 for(let n=0;n<2;n++){
  const y=n?6.251:2.542
  bar(u,y,w,n?1.486:1.473,'e8e5dd',.107,.099)
  bar(u,y-.1,w,.102,'594d44',.289,.095)
 }
 glass(u,w,ground(u)-.141,2.471,j===2?11:6,'4d4846','383f42')
 wall(u,.085,w,.751,'31599a',.163)
 for(const s of [-1,0,1])bar(u+w*s*.318,-.09,.202,2.68,'bcb09f',.199,.086)
 bar(0,H-.137,W,.132,'c5b8a8',.14,.097)
})
// Separate east-of-gate building on the same plant parcel. The paired
// high windows, low concrete base and green fence continue past the entry.
frontage28(20566,'마동 126-7',[0],g=>centralWorks32(g,5))
