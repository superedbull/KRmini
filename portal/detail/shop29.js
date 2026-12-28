// Store keys stay in the source register. Only change their depiction.
// A second, physically connected edge can carry the photographed sign.
const observed29=new Map([
 [8369,[11702,1,'익산원광지역자활센터',-.012,3.311,.226,.522,'#21405a']],
 [5762,[11715,2,'이진탁 피부과 의원',-.048,3.634,.792,.547,'#f0f2f6']],
 [6209,[12369,0,'스타열쇠',.031,2.582,.05,.566,'#a2383b']],
 [5367,[12369,0,'영스타',.029,3.588,.038,.65,'#b93b49']],
 [6965,[24503,0,'777    타이어',.092,15.993,.67,1.062,'#fcf9ed']],
 [6231,[24175,11,'Miss 코다리   Mr 황태',0,3.148,.886,1.036,'#302820']]
])
function tenant29(meta,face,j){
 const row=observed29.get(meta.idStore)
 // Keep unverified co-tenants in the directory without inventing a shopfront.
 const ref=meta.index===11715&&meta.idStore===6447?[0,-.296,1.372,.207,.258]:
           meta.index===24175&&meta.idStore===5521?[11,-.411,1.038,.14,.254]:null
 if(!ref&&(!row||row[0]!==meta.index))return false
 const i=meta.index
 const [edge,siteText,u,y,w,h,ink,bg]=ref?[ref[0],meta.txt,...ref.slice(1),'#dce6e7','#475758']:row.slice(1)
 const e=sectionOf(face,edge)
 board(e,u*e.l,roofs[i]-D.buildings[i][4]+y,e.l*w,h,.317,
  {...meta,streetShop27:true,observed29:!ref,directory29:!!ref,siteText,ink,bg})
 return true
}
// No. 180. Horizontal curtain wall rails, cream stone portal,
// a set-back vehicle opening and entrance on the left.
frontage28(11702,'창인동1가 21-1',[1],({W,H,wall,bar,ground,glass,doors,circle,step})=>{
 const base='dbd3c5',y=ground(0)
 wall(0,-.5,W,H+.5,base)
 glass(W*.136,W*.586,y,3.031,9,'837f74','546667')
 doors(.115*W,y+.062,2.28,'a0a8a5')
 step(.115*W,2.84)
 wall(-.295*W,y,.284*W,3.02-y,'302e29',.11)
 for(let k=0;k<5;k++)wall(-.295*W,2.226+.141*k,.284*W,.036,'4f4b40',.132)
 for(const f of [-.454,-.146,.149,.451])bar(f*W,y,.616,3.109-y,'e8e2d6',.203,.158)
 bar(0,2.975,W,1.225,'e1d9cd',.166,.119)
 bar(0,3.165,W*.296,.827,'f4f6f7',.106,.23)
 circle(W*.119,3.577,.244,'197eb4',.295)
 circle(W*.119,3.577,.138,'e9e9e3',.301)
 const w=W*.894
 wall(0,4.21,w,H-4.21,'283f4b',.119)
 for(let r=0;r<9;r++){
  const h=(H-4.45)/9,v=4.45+h*r
  for(let k=0;k<20;k++){
   if(r===0&&k>=8&&k<12)continue
   wall(w*((k+.5)/20-.5),v,w/20-.045,h-.052,['32474b','405659','4c6368','546d77','72959e','72949f','849fa6','8faeba','a1bcc2'][r],.142)
  }
  bar(0,v-.042,w,.068,'5c686c',.142,.171)
 }
 bar(0,H-.14,w,.138,'d6d6ca',.138,.182)
})
// No. 182. The footprint itself has a 3.6 m projecting entrance (edge 2).
frontage28(11715,'창인동1가 30-11',[0,2,4],({j,W,H,wall,bar,ground,glass,doors,step,circle})=>{
 const y=ground(0)
 if(j!==2){
  wall(0,y-.31,W,H-y+.31,'e0d9c8')
  wall(0,y-.31,W,1.38-y,'9b594a',.087)
  for(let k=0;k<10;k++)wall(0,.097*k+.024,W,.013,'cec1b6',.094)
  glass(j===0?.17*W:-.216*W,W*.396,1.24,2.65,2,'d4cdc0','496161')
  bar(0,3.893,W,.201,'403531',.162)
  bar(0,4.104,W,.09,'302d30',.217)
  return
 }
 wall(0,y-.23,W,H-y+.23,'785242')
 for(let k=0;k<36;k++)wall(0,k*.16,W,.017,'563732',.091)
 glass(0,.773*W,y,3.288,4,'b8b2a5','38464d')
 doors(0,y+.081,.474*W,'b8b5ad')
 step(0,.72*W)
 bar(0,3.589,W*.932,.518,'373437',.133,.163)
 circle(.402*W,3.878,.178,'d381a3',.287)
 circle(.082*W,1.37,.19,'a24a74',.215)
 for(let k=0;k<4;k++)wall(0,.68+k*.056,W*.761,.021,'8da1a5',.158)
})
// No. 201. Only the recessed stair access and neighbouring key shop.
// Preserve the unphotographed frontage along the rest of the 61 m block.
frontage28(12369,'창인동2가 1-112',[0],({W,wall,bar,label,circle,ground,glass,doors,step})=>{
 const y=ground(0)
 wall(0,y-.21,7.97,4.845-y,'adb4b8')
 glass(1.738,3.41,y,2.423,4,'797a70','789ca2')
 glass(-1.667,2.784,y,3.144,3,'333734','313432')
 doors(-1.606,y+.08,1.842,'434640')
 step(-1.606,2.805)
 bar(.037,y,.267,3.211-y,'b7b1a1',.182,.132)
 bar(1.86,2.469,3.378,.779,'e8dcbd',.131,.185)
 bar(0,3.286,6.953,1.288,'a73747',.137,.145)
 wall(0,3.425,6.67,1.01,'f3f3ee',.225)
 for(let k=0;k<23;k++)for(const h of [3.358,4.507])wall(-3.304+.3*k,h-.032,.057,.064,'edddbd',.23)
 circle(.214,3.933,.414,'ae3b40',.238)
 circle(.214,3.933,.266,'eee4d1',.246)
 label('롤러장',-1.555,3.558,2.459,.69,'#265451')
})
// No. 240. Mohyeon workshop, distinct from no. 79 by the terminal.
frontage28(24503,'남중동 472-2',[0],({W,H,wall,bar,ground,glass,circle,label})=>{
 wall(0,-.41,W,H+.41,'2d5887')
 for(let k=0;k<47;k++)wall(0,5.333+k*.22,W,.023,'244a74',.093)
 for(let k=0;k<3;k++){
  const u=W*(1-k)/3,y=ground(u),w=W/3-.634
  wall(u,y-.179,w,5.112-y,'1c2429',.108)
  wall(u,y-.074,w-.27,4.516-y,k?'283033':'20272b',.122)
  for(let j=0;j<4;j++)wall(u,3.419+j*.268,w-.28,.038,'424b4c',.143)
  bar(u,4.88,W/3,.364,'171e25',.201,.19)
  for(let j=-1;j<=1;j++){
   wall(u+j*2.338,4.949,1.612,.239,'9c3137',.304)
   wall(u+j*2.338,4.986,.611,.054,'e3d7c3',.315)
  }
  wall(u,4.223,1.732,.071,'d3d6bf',.173)
 }
 for(let k=0;k<=3;k++){
  const u=(W-.641)*(.5-k/3),y=ground(u)
  bar(u,y-.192,.596,4.983-y,'b2b6b4',.204,.137)
  for(let j=0;j<9;j++)wall(u,.408*j,.547,.022,'717779',.245)
 }
 for(let k=0;k<3;k++)glass((.014-.175*k)*W,1.546,8.187,9.918,2,'c9c8b8','506370')
 bar(0,H-1.794,W,1.794,'243650',.187,.163)
 for(let k=-6;k<=6;k++)bar(k*1.64,H-.224,.142,.126,'dbd9c9',.264,.227)
 circle(.224*W,16.522,.56,'ac2630',.282)
 circle(.224*W,16.522,.412,'d84a48',.286)
 label('모현점',-.374*W,16.098,W*.143,.692)
})
// No. 306. Front sign over three windows, gabled main entrance in the
// projecting middle bay. Building geometry and registry remain unchanged.
frontage28(24175,'남중동 387-2',[11,9,7],({j,W,H,wall,bar,glass,doors,circle,step,ground})=>{
 const y=ground(0)
 wall(0,y-.292,W,H-y+.292,'98614d')
 for(let k=0;k<36;k++)wall(0,.178*k,W,.017,'c48768',.091)
 if(j===11){
  for(let k=-1;k<=1;k++){
   const u=k*W*.331
   glass(u,.271*W,.681,2.616,3,'776e60','3f5453')
   bar(u,2.566,.279*W,.153,'25453f',.407,.128)
   bar(u,.545,.275*W,.137,'bdaf95',.167)
  }
  bar(0,2.907,W,1.595,'c69060',.147,.172)
  bar(0,4.5,W,.169,'743c34',.382,.095)
  for(let k=0;k<5;k++)wall(0,3.035+k*.314,W,.013,'ac754f',.258)
  circle(-.01*W,3.708,.652,'ead5be',.284)
  circle(-.01*W,3.708,.446,'e5c4aa',.3)
 }else{
  if(j===9){
   glass(0,W-.214,y,3.419,4,'372f2b','26393c')
   doors(0,y+.218,1.924,'59493a')
   step(0,2.41)
  }else{
   glass(0,W*.656,.661,2.627,3,'897766','35474a')
   circle(0,4.543,.63,'e0d0b4',.201)
  }
  bar(0,2.827,.92*W,.279,'2f514b',.431,.151)
  for(let k=0;k<29;k++){
   const h=(j===9?4.994:6.71)-Math.abs(k-14)*(j===9?.104:.168)
   wall(W*(k-14)/29,h-.193,W/29+.003,H-h+.193,'58433d',.106)
   wall(W*(k-14)/29,h-.192,W/29+.003,.276,'a5573b',.15)
  }
 }
})
