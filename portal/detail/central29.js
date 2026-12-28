// Station to central Iksan, dated photographs and exceptions in audit/central29.md.
// Keep the store data intact. Only display lettering visible on these fronts.
function centralTenant29(meta,face,j){
 const i=meta.index,id=meta.idStore
 if(i===12627&&j===1&&id===6761||i===12644&&j===1&&id===5687||
    i===12684&&j===0&&(id===6897||id===8069))return true
 const row=centralPlate29.get(id)
 if(!row||i!==row[0]||j!==row[1])return false
 const [,,edge,offset,y,width,h,siteText,ink,depth]=row
 const e=sectionOf(face,edge)
 board(e,e.l*offset,roofs[i]-D.buildings[i][4]+y,e.l*width,h,depth,
  {...meta,central29:true,siteText,ink})
 return true
}
const centralPlate29=new Map([
 [7371,[12641,1,1,.093,3.058,.684,.548,'태 백 칼 국 수','#1c4282',.24]],
 [5589,[12644,1,1,-.061,2.952,.431,.742,'이리소바','#242329',.24]],
 [6172,[12684,0,1,0,2.624,.928,.461,'아담 연탄구이','#34302b',.159]],
 [5754,[12687,3,3,.112,3.135,.493,.798,'마포갈비','#ed393b',.26]],
 [7089,[12879,8,0,.059,3.513,.623,.475,'A TWOSOME PLACE','#f7efeb',.254]]
])
// 12-23. Only the shop window in the photograph is assigned. Narrow clearance
// to the carriageway here requires shallow relief and no pavement props.
iksanShop27(12627,'중앙동1가 45-3',[1],({W,wall,label})=>{
 const x=-W*.225,w=5.02
 wall(x,-.221,w+.26,4.622,'e3dacb',.023)
 for(let i=0;i<5;i++)wall(x,-.153+i*1.093,w+.26,.021,'9a8c77',.029)
 for(let i=-2;i<=2;i++)wall(x+i*1.092,-.156,.018,4.55,'b4ac9c',.031)
 wall(x,-.17,w,2.733,'2d4549',.034)
 for(const u of [-.48,-.24,.249,.478])wall(x+u*w,-.156,.046,2.681,'a8a6a1',.044)
 for(const u of [-.365,.36]){
  wall(x+u*w,.2,w*.21,.551,'b7a886',.049)
  wall(x+u*w,1.211,w*.21,.568,'ccbfa5',.049)
 }
 wall(x,2.547,w,.104,'464640',.051)
 wall(x,2.653,w,.125,'aca696',.053)
 wall(x-1.404,1.998,.866,.378,'f9efcf',.052)
 label('MIJI',x-1.404,2.037,.61,.267,'#352e28',null,.069)
 for(let u of [-.22,.127,.341])wall(x+w*u,1.135,.508,.567,'cccfb9',.055)
 wall(x,.764,w*.955,.08,'855d3e',.058)
 for(let k=-3;k<=3;k++)wall(x+k*.572,.096,.037,.687,'242729',.06)
})
// 15-1. Tiled piers, barred window, blue awning, bench and condenser.
iksanShop27(12641,'중앙동1가 52-3',[1],({W,wall,bar,circle,ground})=>{
 wall(0,-.122,W,4.489,'baa386')
 for(let k=-15;k<=15;k++)wall(k*W/32,.01,.016,2.562,'846e55',.083)
 for(let k=1;k<=17;k++)wall(0,k*.143,W,.013,'8e795f',.085)
 wall(.314*W,.089,.293*W,2.621,'202e36',.101)
 for(let u of [.458,.309,.174])bar(u*W,.084,.057,2.562,'b7babb',.051,.107)
 circle(.378*W,1.294,.316,'dee1df',.169)
 circle(.378*W,1.294,.262,'303a3c',.173)
 wall(-.125*W,1.31,.438*W,1.173,'25343a',.117)
 for(let n=-7;n<=7;n++)bar((-.125+n*.029)*W,1.276,.039,1.216,'a49f95',.06,.142)
 for(let y of [1.259,1.873,2.387])bar(-.125*W,y,.459*W,.061,'a49f95',.06,.156)
 for(let k=-12;k<=12;k++)bar((-.136+k*.024)*W,2.351,.024*W,.195,k%2?'21549c':'336eae',.502,.061)
 bar(.309*W,2.461,.306*W,.091,'b7bfbc',.452,.056)
 bar(0,2.579,W,.304,'965336',.185,.063)
 wall(0,2.903,W,.964,'d9d6cf',.161)
 for(let y of [2.896,3.839,4.287])bar(0,y,W,.063,'90847a',.153,.052)
 const seat=ground(-.083*W)
 for(let u of [-.262,.089])bar(u*W,ground(u*W),.096,.431,'403835',.313,.112)
 bar(-.083*W,seat+.422,.415*W,.109,'735448',.408,.081)
 const y=ground(-.399*W)
 bar(-.399*W,y,1.166,.834,'ddd9d0',.446,.093)
 circle(-.38*W,y+.403,.327,'909596',.554)
 for(let n=-3;n<=3;n++)wall(-.38*W,y+.413+n*.066,.494,.029,'babeba',.564)
})
// Adjacent 15-3. Pale ribbed fascia above a bronze-coloured screen.
iksanShop27(12644,'중앙동1가 52-16',[1],({W,wall,bar,circle})=>{
 const trim='aba799'
 wall(0,-.09,W,4.031,'e6e1db')
 for(let i=0;i<7;i++)wall(0,3.726+i*.037,W,.009,'9d9992',.086)
 wall(0,.028,W*.974,2.635,'344044',.091)
 wall(-.135*W,.931,W*.659,1.671,'8d6744',.104)
 for(let n=-12;n<=12;n++)wall(-.135*W+n*.242,.943,.021,1.619,'62432d',.112)
 for(let n=0;n<=13;n++)wall(-.135*W,1.011+n*.118,W*.659,.014,'684a33',.116)
 for(let u of [.469,.337,.181,-.455])bar(u*W,.032,.141,2.579,trim,.077,.097)
 bar(-.137*W,.829,.622*W,.076,trim,.095,.102)
 for(let n=-2;n<=2;n++){
  let x=-.116*W+n*.803
  wall(x,1.138,.741,.393,'eee6d9',.148)
  circle(x,1.329,.157,n%2?'88522d':'b79256',.158)
 }
 wall(0,2.623,W,1.161,'282730',.143)
 wall(0,2.663,W*.992,1.086,'f5f0ee',.151)
 circle(W*.249,3.251,.403,'222124',.174)
 circle(W*.249,3.251,.364,'f3efeb',.181)
 for(let k=0;k<3;k++)wall(W*.249,3.253+k*.062,.584,.036,'302c2b',.195)
 for(let k=-2;k<=2;k++)wall(W*.249+k*.091,3.031,.039,.228,'302c2b',.195)
})
// A chamfered corner at 22-112. The opening is on the chamfer. The opposite
// ends face an alley and R1534 respectively. Keep shallow panels by the kerb.
iksanShop27(12684,'중앙동1가 86',[0,1,2],({W,j,wall,bar,label,circle,ground})=>{
 const sign='efe6ca',metal='817f72',glass='354751',red='b14733'
 wall(0,-.371,W,4.239,'d6cdb9',.029)
 wall(0,2.45,W,.932,sign,.097)
 wall(0,2.427,W,.043,red,.106)
 if(j===1){
  wall(0,-.12,W*.916,2.527,glass,.066)
  wall(.199*W,.179,W*.317,1.954,'7e9b9b',.071)
  for(let x of [-.444,-.171,.033,.378,.451])bar(W*x,-.237,.059,2.591,metal,.038,.065)
  for(let x of [-.314,.297]){
   wall(x*W,1.099,.496,.895,'dcd9c5',.129)
   for(let k=0;k<5;k++)wall(x*W,1.166+k*.16,.417,.055,k%2?red:'34302d',.134)
  }
  bar(0,2.277,W,.096,'53554c',.088,.044)
  for(let x of [-.34,.34])wall(x*W,3.516,.772,.84,'835348',.042)
  return
 }
 if(j===0){
  // Menu and exhaust hood along the narrowest of the three frontages.
  wall(W*.338,-.223,W*.306,2.599,glass,.061)
  wall(W*.327,.129,W*.286,1.298,'d1ae61',.076)
  for(let k=0;k<4;k++)for(let n=0;n<2;n++){
   const x=(.226+.068*k)*W,y=.217+n*.566
   wall(x,y,.606,.431,'efdcad',.091)
   circle(x,y+.219,.159,(n+k)%2?'925632':'a37957',.097)
  }
  label('연탄구이',W*.333,1.625,W*.242,.531,'#b9463d',null,.113)
  wall(.016*W,-.261,W*.293,2.611,'3b3634',.048)
  for(let k=0;k<4;k++)bar(.023*W,1.308+k*.188,W*(.256-k*.039),.189,'706e61',.169-k*.028,.065)
  bar(.018*W,1.237,W*.262,.163,'a6a397',.169,.068)
  for(let k=-1;k<=1;k++){
   const x=.136+k*.648,y=ground(x)
   bar(x,y,.551,.671,'424342',.178,.057)
   bar(x,y+.024,.553,.083,'8f3f32',.182,.058)
   for(let m=-1;m<=1;m++)wall(x+.154*m,y+.109,.021,.51,metal,.243)
  }
  wall(-.132*W,-.277,.219,2.693,'bab8af',.088)
  return
 }
 wall(0,.036,W,2.368,'b16232',.059)
 wall(.018*W,.527,W*.45,1.691,'263735',.104)
 for(let x of [-.217,.004,.234])bar(x*W,.53,.067,1.696,'665c4c',.077,.109)
 wall(.014*W,1.366,W*.436,.081,'746552',.137)
 wall(-.264*W,1.822,.412,.206,'1b476e',.113)
 wall(.323*W,.229,.781,1.88,'dccfba',.102)
 for(let k=0;k<3;k++)wall(.323*W,.357+k*.572,.692,.398,k%2?'953f28':'c86836',.121)
 for(let k=0;k<4;k++)bar((.167-.121*k)*W,2.357,.065,.086,'fdecbd',.252,.071)
 bar(0,2.357,W,.073,'4d4138',.483,.053)
 label('아담 연탄구이',-.014*W,2.632,.725*W,.521,'#36322c',null,.157)
})
// 22-114. Red lettering mounted on black, red battens, dark timber siding.
iksanShop27(12687,'중앙동1가 86-4',[3],({W,wall,bar,label})=>{
 const red='992830',wood='613a2c',yellow='e4c551'
 wall(0,-.244,W,4.616,wood)
 for(let k=-12;k<=12;k++)wall(W*k/26,-.233,.019,2.829,'432a23',.086)
 wall(.106*W,-.132,.705*W,2.757,'263639',.108)
 for(let x of [-.236,-.074,.137,.452])bar(W*x,-.131,.103,2.833,'302923',.087,.131)
 for(let x of [.463,-.027])for(let n=-1;n<=1;n++)bar(W*x+n*.087,-.131,.073,2.78,red,.139,.112)
 wall(.216*W,.567,.401*W,.514,yellow,.142)
 wall(.216*W,1.057,.401*W,.154,red,.148)
 wall(-.155*W,.218,.131*W,.796,yellow,.142)
 wall(-.357*W,1.246,.247*W,.859,'deb5a3',.117)
 wall(-.357*W,1.152,.247*W,.149,yellow,.126)
 bar(0,2.644,W,.278,red,.159,.077)
 wall(0,2.917,W,1.427,'23252a',.154)
 wall(-.362*W,3.082,W*.209,1.069,yellow,.173)
 for(let k=0;k<4;k++)for(let n=0;n<3;n++)wall((-.424+n*.064)*W,3.171+.237*k,.304,.112,k%2?'b94434':'292b27',.181)
 wall(.357*W,2.635,W*.204,.342,'efe8d9',.249)
 label('연탄초벌구이',.357*W,2.667,W*.192,.256,'#8d3032',null,.267)
})
// 28-1. Sidewalk facing the bank, with the next unit at 30 on its left.
iksanShop27(12879,'중앙동3가 26-1',[0],({W,wall,bar,circle})=>{
 const frame='33383d',edge='24292e'
 wall(0,-.446,W,4.887,frame)
 wall(.002*W,4.432,.986*W,3.216,'547386',.087)
 for(let x of [-.446,-.34,-.236,-.125,.09,.21,.321,.429])wall(x*W,4.431,.101,3.246,edge,.127)
 wall(.011*W,4.433,.26*W,3.28,'514d46',.14)
 for(let k=0;k<12;k++)wall(.011*W,4.489+k*.267,.256*W,.034,edge,.146)
 wall(0,3.216,W,1.131,'39393b',.139)
 bar(0,4.297,W,.097,'ac3747',.194,.069)
 wall(.224*W,-.232,.321*W,3.361,'29393f',.151)
 wall(-.192*W,-.307,.351*W,3.396,'445559',.151)
 for(let x of [-.368,-.22,-.026,.063,.223,.378])bar(x*W,-.34,.18,3.48,edge,.12,.159)
 for(let x of [-.429,.016,.442]){
  for(let k=0;k<2;k++){
   const y=k===0?-.309:2.324
   wall(x*W,y,.078*W,k ? .783 : 2.541,edge,.151)
   wall(x*W,y+.06,.066*W,k ? .65 : 2.416,frame,.162)
  }
 }
 for(let k=0;k<4;k++)bar(-.191*W,2.821+k*.084,.344*W,.089,'a55650',.516-k*.137,.119)
 bar(.223*W,2.759,.35*W,.116,edge,.728,.142)
 for(let k=-3;k<=3;k++)circle(.223*W+k*.776,2.766,.053,'f5db9e',.883)
 for(let x of [-.29,-.093,.124,.29]){
  wall(x*W,.361,1.027,1.516,'e7e1d4',.198)
  wall(x*W,1.066,.913,.728,'984339',.205)
  for(let k=-1;k<=1;k++)circle(x*W+k*.277,.775,.121,'86513a',.216)
 }
})
// 29. The 2021 view documents the street-facing office, including the stone
// base and the gold-edged fascia. Do not assign store records or a new use.
iksanShop27(12851,'중앙동3가 7-1',[1],({W,wall,bar,label,circle})=>{
 const stone='b6b3ae',glass='38525d',gold='d79432',frame='514944'
 wall(0,-.374,W,7.794,stone)
 for(let k=-8;k<=8;k++)wall(W*k/17,-.358,.032,7.683,'87817a',.086)
 for(let k=0;k<9;k++)wall(0,k*.817,W,.029,'8c857d',.09)
 for(let x of [-.271,.293]){
  wall(x*W,1.016,W*.307,2.723,frame,.117)
  wall(x*W,1.074,W*.296,2.59,gold,.127)
  wall(x*W,1.111,W*.292,2.508,glass,.139)
  for(let k=-2;k<=2;k++)bar(x*W+k*1.282,1.097,.077,2.546,frame,.041,.152)
 }
 wall(.012*W,.207,W*.199,3.375,frame,.149)
 wall(.012*W,.247,W*.156,2.667,'2f3736',.162)
 for(let x of [-.061,.013,.086])bar(x*W,.189,.091,2.732,'887c71',.133,.192)
 for(let k=0;k<3;k++)bar(.011*W,-.171+.139*k,W*.197,.142,'a6a098',.957-k*.274,.147)
 bar(.011*W,2.979,W*.212,.567,'9b9189',.723,.116)
 wall(0,3.631,W*.876,1.328,gold,.146)
 wall(0,3.681,W*.872,1.223,frame,.156)
 label('KB국민은행',.037*W,3.875,5.342,.773,'#ede8de',null,.228)
 circle(.168*W,4.268,.401,gold,.199)
 wall(-.271*W,3.952,3.219,.312,'c1b5a4',.172)
 wall(-.467*W,1.974,.427,.335,'626460',.144)
 label('29',-.467*W,2.027,.276,.228,'#f7f6ee',null,.178)
 wall(0,4.986,W*.861,2.592,'7a909d',.114)
 for(let k=-6;k<=6;k++)wall(k*W/15,4.987,.067,2.594,'8d8d89',.153)
})
