// See audit/east38.md for the date and observable extent of each elevation.
// Keep the existing register intact. A sign facing a different street stays there.
function eastSign38(meta,face,j){
 const {index:i,idStore:id}=meta
 if(i===16010&&j===2&&id===8357||i===16011&&j===5&&id===6854||
    i===16037&&j===2&&id===6338||i===16043&&j===2&&[6195,6576].includes(id)||
    i===16023&&j===0&&[5373,5496,6181,7325].includes(id))return true
 if(i===19813&&j===4&&id===5236||i===19810&&j===7&&id===4528){
  const e=sectionOf(face,j),m=i===19813
  board(e,e.l*(m?.289:.111),roofs[i]-D.buildings[i][4]+(m?1.41:2.543),e.l*(m?.237:.343),m?.36:.536,.289,
   {...meta,streetShop27:true,siteText:m?'미성전기':'삼화전기',ink:m?'#e0ecf1':'#ffedba'})
  return true
 }
 return false
}
function e38stone({wall,W},b,t,base='999e9f',line='808588',pitch=.61){
 wall(0,b,W,t-b,base)
 for(let y=b+.2;y<t;y+=pitch)wall(0,y,W,.021,line,.083)
 for(let x=-W*.5+1.08;x<W*.5;x+=1.08)wall(x,b,.018,t-b,line,.086)
}
// Seodong-ro 56. Street corner facing the junction. The long face is on
// the smaller street, not the arterial. The end wall has the shorter band.
frontage28(15839,'주현동 229-6',[0,3],g=>{
 const {W,H,j,wall,bar,ground,label,step}=g,y=ground(0)
 e38stone(g,-.45,H,'c5c4c0','969799')
 if(j===3){
  bar(.058*W,3.22,W*.88,1.41,'95969a')
  bar(.388*W,3.22,W*.22,1.41,'243364',.104,.115)
  e37light(g,.36*W,4.77,W*.163,1.68,2)
  label('KCC',-.285*W,3.738,.926,.31,'#263a72')
  return
 }
 for(let b of [3.22,6.55]){
  bar(0,b,W,1.44,'263762',.136)
  label('KCC 페인트',0,b+.337,W*.452,.784)
 }
 for(let x of [-.327,0,.342])e37light(g,x*W,4.709,W*.265,1.8,3,'dcdbd2','3c5965')
 g.glass(0,W-.33,y,3.21,9,'bfbfbb','394d53')
 for(const [u,w] of [[-.403,.174],[-.121,.126],[.096,.253],[.356,.237]]){
  wall(u*W,y+.251,w*W,2.839,u===.356?'b6b7b5':'4273a5',.162)
  wall(u*W,y+.262,w*W,.322,'d8d8cc',.169)
 }
 label('KCC paint',.096*W,1.527,W*.182,.461,'#def6f6')
 label('KCC paint',-.403*W,1.527,W*.143,.388,'#def6f6')
 step(0,W)
})
// The opposing shop and storage shutter at the 3-gil entrance.
frontage28(15818,'주현동 228-26',[3],g=>{
 const {W,H,wall,bar,ground}=g,y=ground(0)
 e38stone(g,-.49,H)
 e37light(g,-.252*W,y+.186,W*.472,2.474,4,'454342','3d4a50')
 wall(.24*W,y-.13,.496*W,2.746,'c2c1b6',.123)
 bar(.24*W,2.621,.51*W,.173,'d5d2c7',.281)
 for(const u of [-.394,-.089,.224])e37light(g,u*W,4.183,1.48,1.69,2,'d2d2cd','3f5d61')
 bar(0,6.14,W,.432,'adb0b2')
})
frontage28(16035,'주현동 246-1',[2],g=>{
 const {W,H,wall,bar,label,ground}=g,y=ground(0)
 e38stone(g,-.41,7.21,'bcbdbc','a4a49e')
 e37light(g,0,4.295,W-.146,1.795,11,'e0e1dc','77999c')
 eastRoll36(g,.309*W,y,.364*W,2.814-y)
 g.glass(-.162*W,W*.563,y+.038,2.817,6,'656761','555955')
 wall(-.162*W,1.256,.559*W,.066,'a8aaab',.189)
 bar(-.162*W,2.811,.67*W,1.434,'373f83',.148)
 label('세아',.052*W,3.32,.162*W,.73)
 label('전기조명',-.204*W,3.32,.31*W,.73,'#ffce39')
 label('PVC전선 · 고무전선 · 특수케이블',-.165*W,2.911,.565*W,.272)
})
// Corner immediately beyond the shutter. Only the visible upper windows
// and entrance outline are confirmed, not the small blue lettering.
frontage28(16010,'주현동 242-9',[2,3],g=>{
 const {W,H,j,ground,wall,bar}=g,y=ground(0)
 e38stone(g,-.45,H,'c2c1bd','a7a8a8')
 e37light(g,0,4.11,j===2?2.78:1.371,1.589,2)
 if(j===3){
  g.glass(.071*W,W*.692,y,2.562,3)
  g.doors(.071*W,y+.03)
  bar(.071*W,2.614,.707*W,.482,'415e90')
 }else{
  wall(0,y,W*.85,2.58-y,'4b5254',.102)
  wall(.295*W,y,.21*W,2.55-y,'798fa2',.118)
 }
})
frontage28(16011,'주현동 242-10',[5],g=>{
 const {W,H,wall,bar,ground}=g,y=ground(0)
 e38stone(g,-.42,H,'b3b6ba','969a9b')
 for(const x of [-.278,.19])e37light(g,x*W,4.302,W*.365,1.663,3,'d0d1cb','638591')
 for(const u of [-.274,.143]){
  e37light(g,u*W,y,W*.364,2.689-y,3,'343a3e','28383f')
  bar(u*W,2.693,W*.365,.12,'454c4e')
 }
 for(let k=0;k<4;k++)wall(.143*W,2.31+.091*k,W*.359,.077,'8a8984',.165)
})
// Low corrugated extension and the exposed upper wall of 63.
frontage28(16037,'주현동 246-2',[2],g=>{
 const {W,H,wall,bar}=g
 wall(0,-.48,W,H+.48,'b6b5ac')
 for(let x=.16;x<W;x+=.271)wall(x-W/2,.069,.026,H-.12,'a4a299',.09)
 for(let x of [-.047,.214])e37light(g,x*W,1.191,W*.242,1.642,2,'565557','333c43')
 bar(0,H-.224,W,.224,'254475',.151)
})
frontage28(16036,'주현동 246-2',[2],g=>{
 const {W,H,wall,bar}=g
 wall(0,4.293,W,H-4.293,'d2cdbe')
 for(const u of [-.36,-.099,.14,.401])e37light(g,u*W,5.142,1.273,1.698,2,'444240','4b555a')
 bar(0,7.584,W,.239,'c5c3b9',.199)
 e37light(g,0,8.549,W*.884,1.949,14,'3b4145','48565d')
 bar(0,H-.147,W,.147,'515054')
})
frontage28(16038,'주현동 246-3',[3],g=>{
 const {W,H,wall,bar}=g
 wall(0,4.39,W,H-4.39,'c7c6bd')
 e37light(g,0,4.497,W-.128,1.789,8,'878f92','47686c')
 e37light(g,0,7.504,W-.128,1.566,8,'2e393a','39545c')
 bar(0,H-.107,W,.1,'363633',.273)
})
frontage28(16039,'주현동 246-3',[2],g=>{
 const {W,H,wall,bar,ground}=g
 wall(0,-.41,W,H+.41,'c7c4b9')
 wall(.14*W,ground(0),W*.297,2.959,'2c3235',.103)
 e37light(g,-.146*W,1.66,.17*W,1.384,2,'504e4a','303842')
 bar(0,H-.15,W,.135,'67554b',.139)
})
// Seodong-ro 5-gil, no. 9. Narrow stairwell interrupts both ribbons.
// The glass at the base of the stair is absent in the photograph.
frontage28(16023,'주현동 244-10',[0],g=>{
 const {W,H,wall,bar,label,ground,glass,step}=g,y=ground(0)
 wall(0,-.55,W,H+.55,'ae9085')
 for(let x=.194;x<W;x+=.209)wall(x-W/2,-.49,.016,H+.49,'8d756e',.085)
 for(let h=.14;h<H;h+=.294)wall(0,h,W,.018,'8a756d',.088)
 for(const u of [-.263,.263])for(let b of [4.515,7.695]){
  e37light(g,u*W,b,W*.398,1.83,7,'304346','669197')
  wall(u*W,b+.537,W*.398,.077,'283d42',.166)
  for(let k=-3;k<=3;k++)wall((u+k*.398/7)*W,b+.08,.038,.461,'253e43',.169)
 }
 for(let u of [-.023,.023]){
  e37light(g,u*W,4.539,.64,4.951,1,'304346','416c70')
  for(let h of [5.794,6.183,8.232])wall(u*W,h,.64,.057,'253e43',.158)
 }
 for(let u of [-.397,.317]){
  eastRoll36(g,W*u,y,.117*W,2.525-y,'b7b6b1')
  for(let k=0;k<3;k++)wall(W*u,1.51+.093*k,.109*W,.091,['9badbc','c8a446','99494b'][k],.157)
 }
 glass(.126*W,.19*W,y,2.592,4,'393735','36575c')
 wall(.103*W,y+.066,.05*W,1.947-y,'b1b8b4',.176)
 wall(.194*W,y+.061,.047*W,1.951-y,'194d58',.176)
 wall(.42*W,y,.078*W,2.504-y,'dbdeda',.104)
 glass(-.204*W,.227*W,y,2.539,4,'292e32','374857')
 wall(-.209*W,y+.53,.181*W,1.418,'2d4979',.154)
 label('우레탄 냉동 · 냉장 · 저온창고',-.209*W,y+.989,.164*W,.309)
 const v=-.029*W
 wall(v,y,.082*W,2.567-y,'222220',.112)
 for(let k=0;k<9;k++)wall(v+.026*k,y+.168*k,.08*W-.064*k,.107,'59544d',.134)
 step(v,.078*W)
 bar(v,2.576,.082*W,.376,'e0e1df')
 label('후불제 여행사',v,2.628,.075*W,.264,'#30426e')
 bar(.333*W,2.599,W*.193,1.081,'544b84',.148)
 label('수성농자재',.333*W,2.879,.172*W,.661)
 bar(-.205*W,2.673,W*.242,1.193,'275e9e',.147)
 label('서원냉동',-.162*W,2.928,W*.138,.714)
 label('저온시스템',-.278*W,3.067,W*.081,.391)
})
// On the opposite side, a blockwork shed reaches the road ahead of
// the taller building. The frosted-in section is on the observer's left.
frontage28(16043,'주현동 246-6',[2],g=>{
 const {W,H,wall,bar}=g
 e38stone(g,-.39,H,'8f9089','73726e',.339)
 wall(-.273*W,.577,W*.393,3.467,'a9a9a1',.103)
 e37light(g,-.25*W,1.85,W*.348,1.905,3,'5d5d59','323635')
 bar(0,H-.398,W,.117,'b7b6af',.217)
 bar(-W*.43,2.18,.491,2.432,'737c7e',.188)
 bar(-W*.43,3.83,.493,.075,'4e5b5d',.196)
 wall(.337*W,-.08,.254*W,3.046,'353b3b',.106)
 for(let k=0;k<5;k++)wall((.221+k*.023)*W,-.08,.023,2.856,'5e6260',.135)
})
frontage28(16042,'주현동 246-6',[2],g=>{
 const {W,H,wall,bar}=g
 wall(0,4.389,W,H-4.389,'b6bcc1')
 for(const y of [4.59,8.022]){
  wall(0,y+.911,W*.97,2.51,'6a7177',.098)
  for(const k of [-.358,-.093,.234,.363])e37light(g,W*k,y+1.01,1.275,1.71,2,'383838','444343')
  for(const k of [-.217,0,.308])bar(W*k,y,.218,3.426,'bcc0c3',.143)
  bar(0,y,W,.98,'cfd3d5',.177)
 }
 e37light(g,.322*W,5.597,W*.312,2.347,6,'363733','777e7f')
 bar(0,11.46,W,.964,'cfd3d5',.177)
})
frontage28(16044,'주현동 246-7',[2],g=>{
 const {W,H,bar,wall}=g
 wall(0,3.721,W,H-3.721,'dedcd5')
 for(const y of [4.01,7.358]){
  for(const k of [-.365,-.087,.151,.391])e37light(g,W*k,y+.837,1.276,1.655,2,'474340','4a4445')
  bar(0,y,W,1.026,'e6e5e0',.172)
  bar(0,y+.912,W,.12,'d9ad7e',.185)
 }
 bar(0,H-.44,W,.376,'d5d3ce',.189)
})
// Dongsan-dong, no. 15, viewed across the corner of no. 15-1.
frontage28(19810,'동산동 1037-4',[7],g=>{
 const {W,H,wall,bar,ground}=g
 eastCourses36(g,W,2.133,H,'a65240','844233',.143)
 for(const k of [-.329,0,.321])e37light(g,k*W,4.082,2.303,1.546,3,'e0dcd0','70898e')
 g.glass(0,W-.32,ground(0),2.407,8,'b3b8b2','4d6a71')
 bar(.12*W,2.397,.64*W,.893,'ba573c',.132)
 bar(-.264*W,2.397,.127*W,.893,'3a3d55',.133)
 bar(-.413*W,2.397,.166*W,.893,'b1a69a',.131)
 bar(0,5.962,W,.094,'804636')
})
frontage28(19813,'동산동 1037-6',[4,0],g=>{
 const {W,H,j,wall,bar,label,ground,step}=g,y=ground(0)
 eastCourses36(g,W,3.396,H,'ac5944','8b4838',.144)
 e38stone(g,-.48,3.396,'bcb8ad','97968e',.376)
 for(let x=.129;x<W;x+=.245)wall(x-W*.5,H-.233,.154,.104,'673d31',.118)
 bar(0,H-.094,W,.091,'ba654b')
 if(j===0){
  e37light(g,0,y+.132,W-.093,2.323-y,1,'c4c4bf','7f9190',1.986)
  bar(0,5.698,W,.432,'e5e2d7',.155)
  return
 }
 for(let u of [-.25,.25]){
  g.glass(W*u,.464*W,y+.081,2.368,2,'7f8381','64797d')
  wall(W*u,1.893,.458*W,.056,'a7b2b5',.198)
 }
 step(.101*W,.192*W)
 bar(.141*W,y+.086,.052,2.182,'bbbdb4',.089,.164)
 bar(.124*W,.831,.046,.363,'d6d4ce',.094,.173)
 wall(.266*W,3.69,W*.464,1.975,'613e36',.117)
 wall(.214*W,3.761,W*.343,1.895,'bd995d',.146)
 for(let k=0;k<14;k++)wall(.214*W,3.821+.126*k,.343*W,.021,'a98958',.163)
 bar(.268*W,5.678,W*.46,.452,'e6e3da',.15)
 e37light(g,-.223*W,4.117,W*.259,1.541,4,'d4d3c9','80a0a7')
 bar(0,2.413,W*.477,.918,'efc932',.131)
 label('(유) 이공전기통신공사',0,2.632,W*.434,.467,'#2264a5')
})
frontage28(19815,'동산동 1037-8',[2],g=>{
 const {W,H,wall,bar,ground}=g
 e37tiles(g,-.44,H,'ae6653','854a3c')
 for(let y=.176;y<H;y+=.341)wall(0,y,W,.016,'804e42',.097)
 for(const k of [-.375,-.125,.125,.375]){
  if(k===-.375||k===.125)wall(k*W,4.147,.215*W,1.504,'d7d7ce',.107)
  e37light(g,k*W,4.158,.176*W,1.471,2,'d8dcd8','91a3a5')
  if(k<.375)e37light(g,k*W,ground(0),.202*W,2.391,2,'343737','7f9291',1.876)
 }
 wall(.371*W,ground(0),.19*W,2.463,'423934',.113)
 for(let k=0;k<5;k++)wall(.371*W,.19+k*.434,.178*W,.179,'be9568',.128)
})
frontage28(19821,'동산동 1038-2',[2],g=>{
 const {W,H,wall,bar,ground}=g
 e37tiles(g,-.44,H,'9b5b47','81463b')
 for(let k of [-.344,-.092,.15,.385])e37light(g,k*W,4.181,W*.139,1.545,2,'dedfd8','708485')
 for(let k of [-.245,.191]){
  bar(k*W,2.412,W*.335,.749,'d6c4b3',.107)
  wall(k*W,ground(0),W*.315,2.411,'7f8180',.106)
 }
})
frontage28(19823,'동산동 1038-4',[1],g=>{
 const {W,H,wall,bar,ground}=g
 eastCourses36(g,W,-.417,H,'924a3b','783f32',.109)
 bar(0,2.53,W,.122,'5e4137')
 for(let k of [-.332,0,.331]){
  e37light(g,k*W,ground(0),.303*W,2.489,2,'646764','485456',k>0?0:1.482)
  if(k>=0)for(let n=0;n<5;n++)wall(k*W,2.066+.088*n,W*.294,.077,'858884',.154)
 }
 bar(0,H-.113,W,.102,'523837')
})
frontage28(19825,'동산동 1038-6',[1],g=>{
 const {W,H,wall,bar,ground,label}=g,y=ground(0)
 e38stone(g,-.42,H,'a8abad','898c91',.54)
 e37light(g,.331*W,4.677,W*.235,1.782,4)
 e37light(g,-.088*W,4.677,W*.314,1.782,4)
 e37rail(g,-.088*W,4.683,W*.314,1.742,19,'93999c')
 e37light(g,-.383*W,4.677,W*.158,1.782,2)
 for(let n=0;n<17;n++)wall(.321*W,y+n*.153,W*.352,.129,n%3?'ccb8a5':'d2d0c6',.111)
 e37light(g,.331*W,y+.454,1.482,1.231,2)
 g.glass(-.153*W,.549*W,y,2.486,4,'565150','425056')
 bar(-.126*W,2.49,W*.428,.817,'787978',.13)
 bar(.048*W,2.49,W*.08,.814,'bf8f58',.139)
 label('서원상사',-.139*W,2.663,W*.21,.445,'#f4f3e6')
})
frontage28(19827,'동산동 1038-8',[1],g=>{
 const {W,H,wall,bar}=g
 e38stone(g,3.086,H,'cacbc5','a3a8a6')
 for(const u of [-.366,-.129,.118,.353])e37light(g,u*W,4.216,1.545,1.681,2,'9d9d9c','59696b')
 bar(0,3.486,W,.173,'a4a7a5')
})
