// Site-specific views, August 2023. See audit/east37.md for limits on
// lettering, store assignments, and side walls that could not be seen.
function eastSign37(meta,face,j){
 const {index:i,idStore:id}=meta
 if(i===20931&&id===6590&&j===2||i===20898&&id===6731&&j===3)return true
 let u,y,w,h,siteText,ink
 if(i===21373&&id===4333&&j===3){
  u=.26;y=2.274;w=.198;h=.385;siteText='창대환경';ink='#ffe36a'
 }else if(i===20898&&id===4567&&j===3){
  u=-.193;y=2.792;w=.487;h=.601;siteText='익산냉열기';ink='#ffeb9c'
 }else if(i===20897&&id===6175&&j===3){
  j=2;u=0;y=2.839;w=.732;h=.577;siteText='아도종합철물';ink='#e6ede3'
 }else return false
 const e=sectionOf(face,j)
 board(e,e.l*u,roofs[i]-D.buildings[i][4]+y,e.l*w,h,.287,
  {...meta,streetShop27:true,siteText,ink})
 return true
}
function e37light({wall,bar},u,b,w,h,n,frame='b9babc',glass='425765',frost=0){
 wall(u,b,w,h,frame,.114)
 const d=(w-.075)/n
 for(let j=0;j<n;j++){
  const a=u+d*(j+.5-n/2)
  wall.pane(a,b+.077,d-.059,h-.15,j%2===0?glass:'465963',.127)
  wall(a+d*.5-.056,b+.094,.016,h-.183,'8e9ca6',.147)
  if(frost)wall(a,b+.074,d-.059,frost,'9da9aa',.151)
 }
 bar(u,b-.04,w+.041,.08,frame,.094,.102)
}
function e37tiles({W,wall},b,t,base,c){
 wall(0,b,W,t-b,base)
 for(let x=.111;x<W;x+=.135)wall(x-W/2,b,.013,t-b,c,.091)
}
function e37rail({wall,bar},x,y,w,h,n,col){
 for(let k=0;k<=n;k++)wall(x+(k/n-.5)*w,y,.032,h,col,.185)
 for(let m of [0,.87])bar(x,y+h*m,w+.031,.053,col,.057,.184)
}
// 9. Stone parapet and three bays. The translucent blind is confined
// to the left bay, not the entry panes. +u is the observer's left.
frontage28(20909,'마동 236-19',[2],g=>{
 const {W,H,wall,bar,label,doors,step,ground}=g,y=ground(0)
 wall(0,-.54,W,H+.54,'9a9796')
 for(let k=0;k<7;k++)wall(0,.248+k*.55,W,.02,'827f7f',.09)
 bar(0,4.499,W,.212,'64636b',.115,.108)
 for(const k of [-1,0,1]){
  const u=k*W*.319
  e37light(g,u,4.89,W*.135,1.431,2,'d6dad6','43585a')
  e37light(g,u,y+.152,W*.27,2.738-y,k===0?4:2,'7d7e80','293038')
 }
 wall(.319*W,y+.223,W*.246,2.565-y,'463f53',.146)
 for(let a=.39+y;a<2.76;a+=.181)wall(.319*W,a,W*.245,.069,'695f76',.155)
 wall(.319*W,.188,.051,2.603,'98958d',.162)
 doors(0,y+.148,W*.147);step(0,W*.252)
 bar(0,6.618,W,1.449,'939398',.216,.083)
 bar(0,H-.102,W,.101,'484e52',.256,.103)
 label('KM',W*.344,3.692,W*.116,.491,'#75b3e9')
 label('케이엠',W*.216,3.629,W*.121,.341,'#70abeb')
 label('정보시스템',W*.068,3.629,W*.17,.341,'#f3f2f4')
 label('9',-W*.475,1.755,.257,.246,'#e8eaf3','#202c42')
})
frontage28(20910,'마동 236-20',[3],g=>{
 const {W,H,wall,bar,ground,label}=g
 eastCourses36(g,W,-.434,H,'803c36','ac7161',.124)
 for(let a of [-.314,.01,.334]){
  const u=W*a
  e37light(g,u,ground(u)+.147,W*.293,2.038,2,'603e3a','678988')
  wall(u,.226,W*.268,1.041,'535062',.156)
 }
 bar(0,2.245,W,1.236,'353645',.094,.106)
 for(let k of [-1,1])wall(k*W*.423,2.327,W*.134,1.046,'d5a51f',.244)
 // The first syllable is uncertain. Keep only the legible menu and suffix.
 label('식 당',-W*.077,2.563,W*.215,.654)
 label('삼계탕',-W*.269,2.857,W*.115,.251,'#f4c465')
 label('백숙',-W*.27,2.483,W*.095,.252,'#f4c465')
})
frontage28(20906,'마동 236-16',[3],g=>{
 const {W,H,wall,bar,label}=g
 eastCourses36(g,W,-.48,H,'503e37','72594f')
 eastRoll36(g,.336*W,.057,W*.291,2.242,'b4b2ae')
 e37light(g,.021*W,.13,W*.29,2.136,3,'aaa59c','37383b')
 wall(-.361*W,.032,W*.104,2.131,'5b757c',.112)
 bar(.189*W,2.46,W*.589,.914,'e3e1d7',.121,.139)
 label('애니콜',.338*W,2.583,W*.234,.61,'#a53028')
 label('대리운전',.072*W,2.584,W*.266,.617,'#232734')
})
// 11 and 13-3. Keep the hidden lower wall beneath parked vehicles plain.
frontage28(20905,'마동 236-15',[3],g=>{
 const {W,bar}=g
 eastCourses36(g,W,1.681,4.99,'884f39','a56f52')
 e37light(g,-.07*W,2.095,W*.555,1.262,3)
 bar(0,3.686,W,.207,'c9c4b8',.185,.135)
})
frontage28(20899,'마동 236-7',[3],g=>{
 const {W,bar,wall}=g
 wall(0,.591,W,7.44,'c9c6bd')
 bar(0,7.44,W,.424,'e3e1d8',.162,.118)
 for(let k of [-1,0,1]){
  e37light(g,k*W*.213,4.59,W*.159,1.802,2)
  e37light(g,k*W*.281,.612,W*.259,2.391,2,'5b6265')
 }
 bar(0,3.097,W,.095,'a2a09c',.21,.128)
})
frontage28(20898,'마동 236-6',[3],g=>{
 const {W,H,bar,wall}=g
 eastCourses36(g,W,-.491,H,'854939','985d49')
 e37light(g,0,4.67,W*.75,2.141,6,'57585b')
 for(let a of [-.237,.224])e37light(g,a*W,.148,W*.432,2.278,3,'535356','474a47')
 bar(0,2.582,W*.967,1.072,'f3efe9',.096,.113)
 wall(-.193*W,2.608,.558*W,1.02,'593843',.221)
 wall(-.26*W,.411,W*.366,1.32,'2e775b',.169)
 wall(-.26*W,1.694,W*.366,.389,'8a433a',.176)
})
frontage28(20897,'마동 236-5',[3,2],g=>{
 const {W,j,H,wall,bar}=g
 wall(0,-.489,W,H+.431,'c4c1b9')
 if(j===3){e37light(g,0,4.434,W*.531,1.939,2);return}
 e37light(g,0,.287,W*.878,2.21,5,'736d69')
 for(let a of [-.226,.216])e37light(g,a*W,4.372,W*.362,1.936,3)
 bar(0,2.572,W,.989,'336c50',.099,.105)
})
// The reference ledger associates No.10 with the branch to Jungang-ro 15-gil.
frontage28(20934,'마동 252-1',[3,2],g=>{
 const {W,H,j,wall,bar,label}=g
 if(j===2){
  e37tiles(g,3.242,H,'855c55','6b4640')
  for(let y of [5.25,8.619])e37light(g,-.122*W,y,W*.162,1.408,2,'514844')
  return
 }
 wall(0,-.4,W,H+.4,'d0cac2')
 for(let b=.27;b<H;b+=.637)wall(0,b,W,.026,'a1968d',.096)
 e37light(g,.115*W,4.35,W*.675,2.193,6)
 e37light(g,.115*W,7.887,W*.675,2.151,6)
 e37rail(g,.115*W,7.897,W*.67,.8,34,'caced0')
 for(let k of [-.048,.277]){
  const x=k*W
  e37light(g,x,.155,W*.307,2.427,3,'535657')
  wall(x,.206,W*.286,1.149,'d4bc73',.173)
  wall(x,1.292,W*.286,.142,'9c4934',.185)
 }
 e37light(g,-.348*W,.098,W*.174,2.452,2,'85878a')
 for(let k=0;k<5;k++)e37light(g,-.348*W,3.067+k*1.49,W*.129,1.393,1,'aaa9a8')
 label('승민',W*.283,3.191,W*.138,.637,'#38312c')
 label('칼국수',W*.097,3.191,W*.224,.637,'#b2934b')
})
frontage28(20932,'마동 251',[5],g=>{
 const {W,H,bar}=g
 eastCourses36(g,W,3.108,H,'904939','aa6a58')
 for(let y of [3.936,7.276]){
  for(let k of [-1,0,1])e37light(g,k*W*.305,y,W*.248,2.048,3,'dbdcd1')
  bar(0,y-.13,W,.185,'e9e1d0',.437,.163)
  e37rail(g,0,y,W-.21,.877,38,'9eaba1')
 }
 bar(0,H-.346,W,.224,'397e73',.493,.159)
})
frontage28(20931,'마동 250-4',[2],g=>{
 const {W,H,wall,bar}=g
 eastCourses36(g,W,2.755,H,'925840','ad6c53')
 for(let k=-2;k<=2;k++)e37light(g,k*W*.185,4.896,W*.119,1.718,2,'d3d1c6')
 for(let k of [-.26,.076,.352])bar(W*k,2.781,W*.236,.396,'488066',.431,.171)
 bar(0,7.337,W,.718,'cab17b',.136,.136)
})
// 121-7 and 121-8. Reading the elevations from the alley, the orange
// panel and the blue door plate sit on opposite sides of the road.
frontage28(21347,'마동 352-4',[3,0],g=>{
 const {W,H,wall,bar,label,j}=g
 wall(0,-.431,W,H+.41,'dfded6')
 for(let y=.166;y<H;y+=.711)wall(0,y,W,.017,'b1b1ab',.098)
 if(j===0){
  e37light(g,-.173*W,4.312,.473*W,1.795,2,'53514b','89bbbf')
  e37light(g,-.145*W,.154,W*.595,2.468,3,'bfc6c3','8ca8a3',1.714)
  return
 }
 e37light(g,.318*W,.084,W*.295,2.592,3,'9ca39f','84a3a2',1.755)
 e37light(g,-.029*W,.078,W*.323,2.632,4,'cecfc7','8da39f',1.878)
 e37light(g,-.324*W,.078,W*.214,2.636,3,'a0a2a4','607571')
 for(let c of [-.029,-.324])wall(c*W,.316,W*(c===-.029?.311:.203),.348,'e68427',.162)
 e37light(g,.196*W,5.264,W*.104,.675,2,'c8c7bd')
 e37light(g,-.082*W,5.071,W*.135,1.516,2,'989289')
 e37light(g,-.421*W,5.033,W*.111,.811,2,'aaa89f')
 bar(0,2.848,W*.943,1.403,'ded8c7',.093,.117)
 wall(-.167*W,2.861,W*.592,1.376,'df7120',.239)
 label('서우축산물유통',-.167*W,3.115,W*.507,.735)
})
frontage28(21373,'마동 355-1',[3,4],g=>{
 const {W,H,j,wall,bar,step}=g
 e37tiles(g,-.396,H,'934a3d','c27760')
 if(j===4){
  eastRoll36(g,0,.068,W*.734,2.514,'8b8179')
  e37light(g,0,4.042,W*.61,1.627,2,'c6c4bd')
  return
 }
 for(let k of [-.241,.245]){
  const u=W*k
  e37light(g,u,4.125,W*.407,1.872,4,'d1d2ce','64899a')
  for(let n of [-1,1])wall(u+n*W*.157,4.202,.019,1.692,'baafa1',.158)
  e37light(g,u,.124,W*.411,2.623,4,'4d3b32','a7a49a',2.201)
  step(u,2.995)
 }
 wall(.26*W,2.194,.236*W,.561,'333365',.199)
 bar(-.241*W,2.46,W*.443,.499,'22262c',.391,.163)
})
frontage28(21359,'마동 354-3',[2,3,4],g=>{
 const {W,H,j,wall,bar,label}=g
 e37tiles(g,-.391,H,'9c513e','c57352')
 if(j===2){
  eastRoll36(g,-.055*W,.039,W*.635,2.679,'d4cec8')
  e37light(g,-.055*W,4.43,W*.585,1.548,2,'4b4749')
 }else if(j===3){
  e37light(g,0,.162,W*.834,2.617,4,'73787a','2e3232')
  e37light(g,0,4.37,W*.719,1.683,2,'423939')
  bar(.06*W,3.059,W*.693,.638,'285585',.104,.109)
  label('종합보험 컨설팅',.06*W,3.18,W*.609,.397)
 }else{
  for(let u of [-.383,-.097])e37light(g,W*u,4.389,W*.191,1.718,2,'54484b')
  for(let u of [-.382,-.096]){
   eastRoll36(g,u*W,.104,W*.209,2.705,'a7a3a0')
   wall(u*W,3.09,W*.217,.548,'d6b257',.132)
  }
 }
})
frontage28(21349,'마동 352-6',[4],g=>{
 const {W,H,bar,wall}=g
 wall(0,.03,W,H-.079,'d4d6d4')
 for(let b of [3.701,6.559])e37light(g,0,b,W*.882,1.953,6,'b8c0ba','779293')
 eastRoll36(g,W*.344,.156,W*.284,2.651,'bfbcad')
 e37light(g,-.093*W,.103,W*.471,2.619,4,'b4b4b1')
 bar(0,5.984,W,.229,'eeeeed',.148,.093)
})
// Haeseong Villa, No.8-6. j1 is the small entrance projection.
// The two stair towers have different window widths and heights.
frontage28(21414,'마동 361-3',[5,1],g=>{
 const {W,H,j,wall,bar,label}=g
 eastCourses36(g,W,-.513,H,'673930','764239',.156)
 if(j===1){
  wall(0,.006,W,.723,'424248',.099)
  e37light(g,W*.26,.082,W*.409,2.088,2,'292826','202426')
  bar(W*.26,2.207,W*.46,.138,'78736f',.439,.105)
  e37light(g,W*.26,2.841,W*.244,6.467,3,'2b2627','365979')
  for(let k=1;k<11;k++)wall(W*.26,2.82+k*.591,W*.235,.046,'1d2124',.153)
  for(let [i,c] of [...'해성빌라'].entries())label(c,-W*.143,8.816-i*.812,.548,.638,'#c9bda5')
  label('8-6',-.424*W,1.974,.448,.243,'#eceef1','#273048')
  return
 }
 bar(0,H-.402,W,.386,'e2e0da',.163,.102)
 for(let i=0;i<3;i++){
  const y=1.091+i*2.947
  for(let a of [-.323,.183]){
   const x=W*a,w=W*.325
   e37light(g,x,y,w,1.689,8,'cbccc6','57636a')
   if(i===0)e37rail(g,x,y,w,1.682,23,'9b9fa2')
  }
  e37light(g,W*.418,y,W*.133,1.676,3,'bfbfb9')
 }
 e37light(g,-W*.068,.935,W*.095,8.071,3,'27282e','364956')
 for(let n=1;n<12;n++)wall(-W*.068,.928+n*.671,W*.093,.058,'252527',.16)
})
frontage28(21420,'마동 361-7',[2],g=>{
 const {W,H,wall,bar}=g
 wall(0,-.328,W,H+.319,'aca797')
 eastRoll36(g,-W*.152,.061,W*.518,2.394,'aaa59b')
 bar(0,H-.233,W,.184,'918e85',.199,.087)
})
