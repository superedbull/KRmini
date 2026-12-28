// Visible text is limited to the dated photographs in audit/central28.md.
// Keep the business identifiers and original frontage registry for navigation.
function centralTenant28(meta,face,j){
 const i=meta.index
 const slot=centralPlate28.get(meta.idStore)
 if(!slot||slot[0]!==i||slot[1]!==j)return false
 const [,,edge,offset,y,width,h,siteText,ink,depth]=slot
 const e=sectionOf(face,edge)
 board(e,e.l*offset,roofs[i]-D.buildings[i][4]+y,e.l*width,h,depth,
  {...meta,central28:true,siteText,ink})
 return true
}
const centralPlate28=new Map([
 [5063,[12581,1,1,-.376,2.965,.179,.413,'더호프','#fdf1d2',.26]],
 [6063,[12581,1,1,-.018,2.947,.236,.501,'처갓집김밥','#fff4cd',.252]],
 [7983,[12603,2,1,-.053,3.103,.152,.499,'엘베강','#85ff92',.299]],
 [7883,[12603,2,1,.008,6.161,.716,.628,'한 술 연 구 소','#f7f3ee',.205]],
 [5146,[12602,3,3,.005,2.883,.693,.623,'원조 솜리함흥냉면','#175958',.154]],
 [6401,[12629,0,0,.192,2.878,.337,.411,'기차역 밥집','#ffdc7c',.259]],
 [4781,[12618,5,5,-.022,3.395,.494,.922,'시애틀모텔','#64222a',.263]]
])
// The v27 wall primitives use metres along the surveyed polygon and a local
// elevation above its base. Upper floors outside a photo retain the source shell.
iksanShop27(12581,'중앙동1가 16-8',[1],({W,wall,bar,label,circle})=>{
 const silver='bfc1bd',black='22272c',red='ae3037',yellow='edce49'
 wall(0,-.184,W,3.969,'686966')
 wall(.129*W,2.752,W*.742,.926,'ecd99f',.123)
 wall(-.009*W,2.811,W*.319,.818,'393131',.152)
 wall(-.373*W,2.753,W*.247,.917,'ac3033',.164)
 wall(.133*W,.007,W*.723,2.628,'29404b',.103)
 const strip=(u,y,w,h,c,z=.136)=>wall(u*W,y,w*W,h,c,z)
 strip(.363,1.427,.241,1.033,yellow)
 strip(.142,1.367,.112,1.113,yellow)
 strip(.354,.029,.253,1.285,'e4ddd1')
 strip(.141,.049,.109,1.257,'276289')
 for(let k=0;k<6;k++)for(let row=0;row<2;row++){
  let u=.267+k*.038
  strip(u,1.614+row*.419,.029,.201,(k+row)%2?'af663a':'7e4733',.167)
 }
 for(let u of [.232,.201,.082,-.141,-.223])bar(u*W,-.115,.078,2.774,silver,.073,.115)
 strip(-.034,.139,.225,.723,'1a517c',.146)
 strip(-.031,.897,.218,1.155,silver,.149)
 for(let n=0;n<3;n++)strip(.039-.071*n,1.063,.061,.878,'4f6267',.165)
 label('원조 꼬마김밥 전문점',W*.292,2.924,W*.247,.278,'#412e29')
 bar(-.051*W,2.581,W*.39,.129,'c74b43',.31)
 strip(-.366,-.13,.235,2.77,'282e32')
 strip(-.326,.052,.117,2.326,'723830',.171)
 strip(-.326,.179,.098,2.073,'344950',.178)
 bar(-.374*W,2.56,W*.228,.123,red,.293)
 circle(-.445*W,2.369,.337,'d8d9d2',.237)
 bar(0,3.705,W,.126,silver,.089)
 for(let k=0;k<8;k++)strip((k-3.5)/8,3.837,.122,.692,'394b58')
})
iksanShop27(12603,'중앙동1가 29-7',[1,2],({j,W,wall,bar,label})=>{
 const dark='1c272d',red='c5474c',glass='243839'
 if(j===2){
  // Narrow R2241 return. Only the corner and the blue hanging sign are visible.
  wall(-W*.155,-.08,W*.688,8.127,'535665')
  for(let k=0;k<6;k++)wall(W*(-.49+k*.115),-.05,.023,8.08,'3c404e',.087)
  wall(-W*.466,-.073,W*.061,8.15,red,.102)
  bar(-W*.456,4.811,.872,2.549,'264673',.139)
  for(let k=0;k<3;k++)label('엘베강'[k],-W*.456,6.425-k*.593,.547,.572)
  return
 }
 wall(0,-.164,W,8.271,'c5c5c3')
 for(const sign of [-1,1])wall(W*.466*sign,-.135,W*.067,8.247,red,.107)
 for(let k=0;k<5;k++){
  const u=W*(k-2)*.152
  wall(u,-.088,.151*W,3.104,dark,.114)
  wall(u,3.317,.151*W,3.706,glass,.117)
  wall(u,3.44,.149*W,.692,'8a9298',.124)
  wall(u,4.152,.151*W,.067,'d2d4d2',.137)
  wall(u,6.126,.149*W,.774,'213b31',.145)
 }
 bar(0,2.95,W*.838,.118,red,.284)
 bar(-W*.053,3.039,W*.181,1.143,'252935',.158)
 label('베어',-W*.045,3.681,W*.122,.446,'#ff766e')
 wall(-W*.053,.016,1.286,2.791,'171b21',.131)
 for(const side of [-1,1])bar(-W*.053+side*.648,.012,.049,2.804,'8a949d',.073,.09)
 for(let k=0;k<3;k++)label('엘베강'[k],-W*.066,1.714-k*.479,.48,.435,['#67b6f8','#ec6753','#7dcb75'][k])
 for(let u of [-.228,.407]){
  bar(u*W,.019,.86,1.319,'c0c5c1',.338)
  for(let k=0;k<8;k++)wall(u*W,.152+k*.14,.777,.046,'757b7b',.44)
 }
})
iksanShop27(12602,'중앙동1가 29-5',[3],({W,wall,bar,label})=>{
 wall(0,-.093,W,5.148,'e0d7c3')
 for(let n=1;n<22;n++)wall(0,n*.219,W,.017,'bcb4a7',.086)
 for(let n=1;n<39;n++)wall(W*(n/39-.5),0,.015,5.04,'bcb4a7',.086)
 for(let u of [.349,-.173,-.436]){
  const w=u<-.4?1.054:1.962
  wall(u*W,.065,w,2.424,'463f3c',.105)
  wall(u*W,.654,w-.139,1.766,'384348',.122)
  wall(u*W,.149,w-.11,.413,'9b9189',.126)
 }
 wall(.107*W,-.055,1.851,2.587,'242629',.131)
 wall(.061*W,.67,.04,.637,'cacabe',.151)
 bar(.005*W,2.773,W*.772,.879,'c7c4b8',.049,.096)
 bar(.133*W,2.543,2.415,.135,'e1d6bc',.251)
 wall(.349*W,1.364,1.676,.826,'efeee8',.136)
 label('우거지 소갈비탕',-.184*W,1.738,1.421,.244,'#f7f5e9')
 for(let k=0;k<3;k++)wall(W*(k-1)*.287,4.457,W*.271,.632,'555456',.11)
})
iksanShop27(12629,'중앙동1가 46-1',[0],({W,wall,bar,label})=>{
 const gold='de8d27',dark='263535'
 wall(0,-.218,W,4.451,'807368')
 for(let k=0;k<10;k++){
  const u=W*(k-4.5)*.088
  wall(u,-.021,W*.088,2.76,dark,.111)
  wall(u,.257,W*.088-.051,2.416,k%2?'3f5a61':'38535d',.125)
  wall(u,1.116,W*.088-.067,.083,'cbaf65',.136)
  wall(u,.347,W*.088-.071,.615,k%2?'8c5840':'926c57',.144)
 }
 for(const c of [-.446,0,.446]){
  bar(c*W,-.176,.194,2.934,gold,.149)
  for(let k=0;k<10;k++)wall(c*W,.223+k*.264,.058,.06,'fff5cd',.252)
 }
 bar(0,2.709,W*.942,.136,gold,.304)
 bar(0,2.848,W*.842,.519,'4f463b',.128)
 label('밥집',-.192*W,2.894,W*.201,.389,'#f9ce72')
 label('기차역 밥집 삼겹살',0,3.462,W*.73,.55,'#332f2c')
 for(let n=0;n<42;n++)wall(W*((n+.5)/42-.5)*.856,2.74,.059,.059,'fff2bf',.409)
})
iksanShop27(12618,'중앙동1가 42-17',[5],({W,wall,bar,label})=>{
 // Entrance only. The upper elevation is occluded in the reference.
 wall(0,-.16,W,5.83,'87342b')
 wall(0,-.058,W*.816,3.183,'28282b',.103)
 for(let k=0;k<74;k++)wall(W*((k+.5)/74-.5)*.785,.148,.058,2.882,['7a3a36','37504c','96674d'][k%3],.123)
 bar(0,3.053,W*.954,1.582,'eaa420',.134)
 wall(0,4.724,W*.934,1.728,'f0a22a',.148)
 label('SEATTLE',-.228*W,5.945,W*.253,.381,'#962c25')
 label('시애틀 모텔',0,4.97,W*.569,.774,'#882022')
 bar(-.421*W,5.451,.863,3.716,'ebae24',.142)
 for(let n=0;n<5;n++)label('틀애시텔모'[n],-.421*W,5.621+n*.678,.744,.611,n<3?'#992b23':'#39352b')
})
// Iri Jungang Church. The long wall at the street and the entrance at its
// west end have different materials and different window and arch profiles.
iksanShop27(12906,'중앙동3가 49-1',[3,6],({j,W,H,wall,bar,ground})=>{
 const b=D.buildings[12906],Y=roofs[12906]-H
 const e=sectionOf(Array.from({length:b[13]},(_,k)=>[b[8][2*k],0,b[8][2*k+1]]),j)
 const at=(u,y,d)=>[e.x+u*e.dx+d*e.dz,Y+y,e.z+u*e.dz-d*e.dx]
 const stone='888782',trim='d1cabb',glass='3e6669',brick='994d3b'
 // A mirrored pair of curved heads meets at a point above each window.
 function arch(u,y,w,h,c,d){
  const l=w/2,rise=w*.654,start=y+h-rise
  wall(u,y,w,h-rise,c,d)
  for(let n=0;n<12;n++){
   const y0=start+rise*n/12,y1=start+rise*(n+1)/12
   const w0=l*(sqrt(4-3*(n/12)**2)-1),w1=l*(sqrt(4-3*((n+1)/12)**2)-1)
   if(n===11)tri(at(u+w0,y0,d),at(u,y1,d),at(u-w0,y0,d),swatch(c),1,-1)
   else quad(at(u+w0,y0,d),at(u+w1,y1,d),at(u-w1,y1,d),at(u-w0,y0,d),swatch(c),1,-1)
  }
 }
 if(j===3){
  wall(0,-.734,W,5.253,stone)
  wall(0,4.514,W,H-4.514,brick)
  bar(0,4.328,W,.257,trim,.145)
  bar(0,H-.243,W,.231,stone,.156)
  const span=W*.86
  for(let n=0;n<12;n++){
   const u=span*(n/12-.5)+.124
   wall(u,.847,1.319,2.555,trim,.126)
   wall(u,.978,1.097,2.296,glass,.147)
   wall(u,.995,.057,2.26,trim,.163)
   arch(u,6.486,1.388,6.163,trim,.124)
   arch(u,6.613,1.166,5.882,glass,.157)
   wall(u,6.641,.038,5.55,stone,.173)
   for(let r=0;r<4;r++)wall(u,7.682+r*1.181,1.153,.056,'93a5a2',.181)
   if(n%2===0)bar(u-span/24,-.662,.486,H+.868,stone,.268)
  }
  const roof=swatch('7b888d'),a=W*.472
  for(const s of [-1,1]){
   const d=-7.49+s*7.59
   quad(at(-a,H,d),at(a,H,d),at(a,H+3.263,-7.49),at(-a,H+3.263,-7.49),roof)
   tri(at(a*s,H,.1),at(a*s,H+3.263,-7.49),at(a*s,H,-15.08),swatch(stone),1,s)
  }
  // Bell chamber, pyramidal roof and metal cross rise at the west end.
  const t=W*.438
  bar(t,-.14,4.079,H+3.126,stone,4.257,-3.926)
  bar(t,H+2.918,4.292,.242,trim,4.373,-3.947)
  for(let n=0;n<4;n++){
   const y=2.179+n*4.043
   wall(t,y,1.183,2.349,trim,.366)
   wall(t,y+.118,.971,2.093,glass,.393)
   wall(t,y+.119,.044,2.086,trim,.407)
  }
  for(const du of [-1,1])for(const d of [-3.126,-.742])bar(t+du*1.206,H+3.05,.259,2.753,trim,.259,d)
  const peak=at(t,H+7.544,-1.845)
  const corners=rect(peak[0],Y+H+5.648,peak[2],3.310,3.310,e.a)
  for(let n=0;n<4;n++)tri(corners[n],corners[(n+1)%4],peak,roof)
  bar(t,H+7.448,.117,1.723,'474741',.107,-1.896)
  bar(t,H+8.635,1.09,.122,'474741',.117,-1.904)
 }else{
  wall(0,-.659,W,H+.659,stone)
  for(let n=0;n<23;n++)wall(0,.291+n*.657,W,.029,'6c706e',.095)
  bar(W*.402,-.411,W*.181,H+.914,'4b7d7e',.285)
  for(let n=0;n<8;n++)wall(W*.402,.504+n*2.038,W*.178,.082,'27464e',.392)
  for(let k=-1;k<=1;k++){
   const u=W*(k*.254-.084)
   arch(u,1.195,W*.252,7.071,trim,.151)
   arch(u,1.197,W*.213,6.739,'282d31',.167)
   wall(u,1.229,W*.196,2.836,'433b33',.186)
   bar(u-W*.121,.973,.227,5.33,trim,.227)
  }
  for(let k=0;k<5;k++)bar(-W*.086,.071+k*.232,W*.782,.233,'b4aa9a',.257+(4-k)*.206)
  for(let c of [-.317,.021]){
   wall(W*c,10.718,W*.274,1.676,trim,.121)
   for(let n=-1;n<=1;n++)wall(W*c+n*.774,10.839,.699,1.436,'45666e',.155)
  }
 }
})
