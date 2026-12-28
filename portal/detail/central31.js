// Jungang-ro in Ma-dong. Keep the source catalogue, draw identified signs only.
// normalStrip ends at depth + out. Keep letter panels at .244 or more
// and the fascia surface at .195, including the two-tone signs.
const centralPlate31=new Map([
 [7211,[21123,1,2,.00,2.73,.32,.54,'cafe 1인칭','#f7f7f5']],
 [4822,[21125,2,2,.13,2.83,.15,.63,'수화','#264789']],
 [5511,[21130,2,2,0,2.85,.67,.66,'궁전뼈다구탕','#15449c']],
 [6563,[21137,2,2,0,2.84,.76,.89,'왕궁뼈다귀탕','#ad2029']],
 [7728,[21139,2,2,.055,2.89,.14,.57,'三國','#f9dd29']],
 [5676,[21141,2,2,.02,2.85,.24,.76,'쌈짓','#fbf5dc']],
 [4627,[21390,3,3,.154,2.98,.112,.57,'익산','#282622']]
])
function centralTenant31(meta,face,j){
 const i=meta.index,id=meta.idStore
 if(i===21123&&j===1&&(id===7360||id===7447)||i===21137&&j===2&&id===6142||
    i===21141&&j===2&&id===7880||i===21390&&j===3&&id===7166)return true
 const row=centralPlate31.get(id)
 if(!row||i!==row[0]||j!==row[1])return false
 const [,,edge,k,y,w,h,siteText,ink]=row,e=sectionOf(face,edge)
 board(e,e.l*k,roofs[i]-D.buildings[i][4]+y,e.l*w,h,.244,{...meta,central31:true,siteText,ink})
 return true
}
function panes31({wall},x,w,n,h,y=-.36,frost=false){
 const d=w/n
 wall(x,y,w,h,'223339',.09)
 for(let k=0;k<n;k++){
  const u=x+d*(k+.5-n/2)
  wall(u,y+.098,d-.065,h-.187,k%2?'466067':'3b555e',.101)
  wall(u,y+h-.24,d-.05,.031,'a1b2b4',.108)
  if(frost&&k!==Math.floor(n/2))wall(u,.16,d-.061,1.021,'a4b0ad',.12)
 }
}
iksanShop27(21123,'마동 329-1',[2],o=>{
 const {wall,bar}=o
 wall(0,-.36,5.4,4.92,'efe8da')
 panes31(o,0,4.43,3,2.98)
 for(let u of [-2.465,2.465])bar(u,-.36,.47,2.91,'ede3d1',.12,.18)
 bar(0,2.56,5.23,.93,'24667a',.110,.085)
 wall(0,2.61,5.05,.024,'a3c5ce',.216)
 bar(0,2.44,4.64,.105,'795342',.17,.15)
 panes31(o,0,4.86,4,1.04,3.53)
})
iksanShop27(21125,'마동 329-3',[2],o=>{
 const {wall,bar,label}=o
 panes31(o,0,8.26,5,2.99)
 for(const u of [-4.03,-.96,4.03])bar(u,-.35,.25,2.99,'38373b')
 bar(0,2.62,8.63,1.07,'f4f3e9',.110,.085)
 label('뼈다구탕',-1.24,2.83,3.72,.63,'#d72e28',null,.245)
 for(let k=-2;k<=2;k++)bar(k*1.68,3.73,.52,.053,'d5d5d4',.24,.32)
})
iksanShop27(21130,'마동 329-7',[2],o=>{
 const {wall,W,H,bar}=o
 wall(0,-.5,W,H+.5,'995744')
 for(let y=3.83;y<H;y+=.158)wall(0,y,W,.013,'6a4237',.08)
 for(let u of [-.353,0,.353])panes31(o,u*W,1.82,2,1.44,3.82)
 panes31(o,0,W*.92,7,3.15,-.5,true)
 for(let u of [-.22,.19])wall(W*u,-.51,.33,3.16,'6d392b',.14)
 bar(0,2.64,W*.939,1.07,'f1eee2',.110,.085)
})
iksanShop27(21137,'마동 330-3',[2],o=>{
 const {W,wall,bar}=o
 wall(0,-.32,W,4.7,'e4dcca')
 for(let x=-W*.48;x<W*.49;x+=.176)wall(x,-.32,.014,4.69,'898076',.078)
 for(let y=.19;y<4.38;y+=.34)wall(0,y,W,.018,'82796e',.081)
 for(let u of [-.302,0,.302]){
  panes31(o,W*u,W*.269,3,2.95)
  bar(W*u,2.32,W*.28,.294,'326351',.24,.429)
 }
 for(let y of [2.701,3.82])bar(0,y,W*.9,.05,'8c8b86')
})
iksanShop27(21139,'마동 330-5',[2],o=>{
 const {W,wall,bar,circle,label}=o
 wall(0,-.39,W,7.08,'cbc9c2')
 for(let u=-W*.49;u<W*.49;u+=.31)wall(u,2.55,.024,4.13,'7e8180',.08)
 for(let u of [-.319,0,.319]){
  wall(W*u,4.156,W*.288,2.24,'983a36',.084)
  panes31(o,W*u,W*.281,3,2.092,4.226)
 }
 panes31(o,-W*.2,W*.477,6,2.95)
 panes31(o,W*.294,W*.219,2,2.89)
 bar(0,2.832,W*.739,.65,'25282b',.110,.085)
 circle(.204*W,3.181,.61,'23375d',.22)
 circle(.204*W,3.181,.566,'f5f4e9',.231)
 label('양꼬치',-.133*W,2.88,.208*W,.61,'#ed3435',null,.244)
})
iksanShop27(21141,'마동 330-7',[2],o=>{
 const {wall,bar,circle,label}=o
 wall(0,-.37,9.81,5.41,'a65e44')
 for(let k=0;k<11;k++)wall(0,3.8+k*.11,9.81,.016,'743d2d',.08)
 for(let u of [-2.25,2.25]){
  panes31(o,u,4.11,4,3.05,-.38,true)
  bar(u*1.49,.11,1.13,.92,'d4d1c4',.292,.21)
  for(let n=0;n<7;n++)wall(u*1.49,.185+n*.107,.97,.053,'757774',.516)
 }
 bar(0,-.37,.37,3.16,'353537')
 bar(0,2.71,9.28,1.06,'343536',.110,.085)
 circle(2.87,3.22,.483,'e3d9c8',.237)
 circle(2.87,3.22,.268,'c46457',.243)
 label('돈',-1.69,2.81,1.11,.83,'#d65c5b')
})
iksanShop27(21390,'마동 358-2',[3],o=>{
 const {wall,bar,label}=o
 panes31(o,0,9.25,7,2.94,-.36,true)
 bar(0,2.39,9.55,.309,'d17330',.28,.48)
 bar(0,2.76,9.54,1.04,'ede3d1',.110,.085)
 label('가마솥',.08,2.94,3.44,.66,'#9d302a')
 label('국밥',-2.967,2.98,2.37,.57,'#282622')
})
// The registry picked the western side. Photo shows the six southern edges.
iksanShop27(21046,'마동 291-2',[16,17,18,19,20,21],o=>{
 const {j,W,H,wall,bar,label}=o
 wall(0,-.76,W,H+.76,'d3d4d2')
 for(let k=1;k<W/1.12;k++)wall(k*1.12-W*.5,-.73,.023,H+.73,'a8afad',.08)
 for(let k=1;k<=11;k++)wall(0,k*1.327,W,.03,'9ca3a4',.081)
 if(j===16||j===21){
  for(let n=0;n<3;n++)for(let d of [-1,1]){
   const w=d===(j===16?-1:1)?1.13:1.86
   panes31(o,d*1.17,w,w>1.2?2:1,2.41,3.53+n*3.65)
   bar(d*1.17,3.43+n*3.65,w+.09,.121,'48525a')
  }
 }else{
  for(let k=0;k<7;k++)panes31(o,0,W,4,1.17,6.172+k*1.17)
  bar(0,5.91,W,.264,'e5e6e0',.22,.337)
  if(j===18||j===19){
   panes31(o,0,W,3,3.32,-.76)
   wall(0,2.59,W,1.13,'343840',.136)
   panes31(o,0,W,3,1.84,3.85)
   bar(0,14.41,W,.967,'434b53',.14,.11)
   label(j===18?'교육문화관':'익산학생',0,14.52,W*.98,.673,'#f6f5ee')
  }
 }
})
