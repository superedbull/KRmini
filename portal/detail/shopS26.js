// Coordinates are in metres. Positive U is left for a viewer facing the wall.
// The original shell and each shop record remain the source of height and address.
function detailS26(i,e,Y){
 const stone='eae7dc', white26='f7f7f3', black='1c2b35', glass='345363'
 const sheet=(u,y,w,h,c,z=.071)=>surface(e,u,Y+y,w,h,swatch(c),z)
 const bar=(u,y,w,h,c,depth=.09,z=.079)=>normalStrip(e,u,Y+y,w,h,depth,swatch(c),z)
 const letters=(siteText,u,y,w,h,ink,bg,sok26=true)=>board(e,u,Y+y,w,h,.236,{index:i,siteText,ink,bg,sok26})
 function panes(u,y,w,h,n,c=black,door=-1){
  sheet(u,y,w,h,c,.092)
  for(let k=0;k<n;k++){
   let s=w/n,x=u-w*.5+s*(k+.5)
   sheet(x,y+.075,s-.096,h-.15,k%3===0?'447386':glass,.109)
   sheet(x,y+h*.64,s-.096,h*.30,k%3===0?'86a8b1':'6690a2',.122)
   if(k===door)for(const sign of [-1,1])sheet(x+sign*.089,y+h*.33,.042,.58,stone,.137)
  }
 }
 return {stone,white26,black,glass,sheet,bar,letters,panes}
}
function frontageS26(i,lot,j,draw){
 const b=D.buildings[i]
 if(b[14]!==lot||j>=b[13]||shopModel25.has(i))throw Error('속초 전면 확인 '+lot)
 shopModel25.set(i,{walls:new Set([j]),draw(face,b,i,Y){
  const e=sectionOf(face,j)
  draw(detailS26(i,e,Y),e.l,b[4],b[5],e,Y)
 }})
}
// 3938-1. Continuous brick upper storey over the three original tenant panels.
frontageS26(15846,'조양동 1490-246',0,({sheet,bar,stone,panes},W,H,F)=>{
 const h=H/F
 sheet(0,0,W,H,'945941')
 for(let k=0;k<H/.224;k++)sheet(0,k*.224,W,.018,'c89273',.076)
 for(let k=1;k<F;k++){
  panes(0,h*(k+.214),W-1.34,h*.53,7,'ccc3ad')
  bar(0,h*(k+.214)-.036,W-1.12,.094,stone)
 }
 bar(0,H-.13,W,.13,stone)
})
// 3951. Stone plinth, set-back glass entry, dark spandrels and gold vertical fins.
frontageS26(15763,'조양동 1383-18',5,({sheet,bar,panes,letters,white26},W,H,F)=>{
 const h=H/F,entry=2*h,q=W/4
 sheet(0,0,W,H,'424754')
 panes(W*.307,.08,W*.329,entry-.4,2,'aeb6b8')
 panes(-W*.17,.04,W*.6,entry*.488,4,'708089',1)
 sheet(-W*.17,entry*.5,W*.6,entry*.47,'1d2c35',.119)
 for(let u of [-.474,.119,.474])bar(W*u,0,.66,entry,'c2c2bc',.13)
 bar(0,entry-.49,W,.72,white26,.145)
 letters('THE MARK SOKCHO RESIDENCE',0,entry-.427,W*.95,.56,'#242c3b')
 for(let k=3;k<F;k++){
  const y=k*h
  for(let n=0;n<4;n++)panes(q*(n-1.5),y+.73,q-.38,h-.91,2,'a6b5bd')
  if(k%4===2)bar(0,y,W,.405,'dcddd8')
 }
 for(let n=-2;n<=2;n++){
  const u=n*(q-.076)
  bar(u,entry+.24,.208,H-entry-.24,'e8e7db',.116)
  if(n!==0)sheet(u-Math.sign(n)*.235,entry+.24,.182,H-entry-.24,'d6ab4c',.15)
 }
 bar(0,H-.22,W,.224,white26)
})
// 3993. Two narrow vertical lights inside a white outer frame.
frontageS26(13117,'조양동 1420-6',6,({sheet,bar,panes,white26,black},W,H,F)=>{
 const h=H/F
 sheet(0,0,W,H,white26)
 panes(0,.03,W-.32,h-.15,5,black,1)
 for(let sign of [-1,1]){
  let u=sign*W*.201
  sheet(u,h,W*.33,H-h-.45,black,.096)
  for(let k=1;k<F;k++)panes(u,k*h+.47,W*.252,h*.47,1,black)
 }
 for(let u of [-.454,0,.454])bar(W*u,h-.16,W*(u?.087:.064),H-h+.16,white26,.132)
 bar(0,h-.155,W,.25,white26,.176)
})
// 4084. Small inset windows and two differently sized glazed end strips.
frontageS26(15575,'조양동 1013-1',5,({sheet,bar,panes,letters},W,H,F)=>{
 const h=H/F,wall='d7c3a7'
 sheet(0,0,W,H,wall)
 for(let k=0;k<F*5;k++)sheet(0,k*h/5,W,.031,'b89f85',.079)
 for(let n=-8;n<=8;n++)sheet(n*W/17,0,.031,H,'bfa88f',.081)
 for(let u of [.427,-.463])panes(u*W,.48,W*(u>0?.106:.044),H-1.15,u>0?2:1,'a39983')
 for(let k=0;k<F;k++){
  for(let n=0;n<4;n++){
   let u=(.15-n*.132)*W
   panes(u,k*h+1.015,W*.092,h*(k===F-1?.521:.326),2,'b1a591')
  }
  for(let u of [-.333,-.359])sheet(u*W,k*h+1.09,.318,1,'546973',.09)
  bar(.427*W,k*h+.32,.112*W,.082,'adac9d')
 }
 letters('속초정요양병원',.292*W,H*.359,1.24,H*.524,'#143f73',null,'vertical')
 bar(0,H-.21,W,.21,'9e9180')
})
// 4092. Five white balcony courses and a narrow centre bay below the dark eave.
frontageS26(14201,'조양동 1011-1',6,({sheet,panes,bar,letters,white26,black},W,H,F)=>{
 const h=H/F
 sheet(0,0,W,H,'efece3')
 panes(0,.03,W*.86,h-.12,10,'aab3ad',4)
 for(let k=1;k<F;k++){
  const y=k*h
  for(let sign of [-1,1])panes(sign*W*.436,y+1,W*.072,h*.413,2,'c0c8c4')
  if(k===F-1)continue
  sheet(0,y,W*.75,h,'726257')
  panes(0,y+.24,W*.14,h-.25,2,black)
  for(let sign of [-1,1]){
   panes(sign*W*.229,y+.235,W*.297,h*.615,4,'786e65')
   bar(sign*W*.078,y,.326,h,white26,.224)
   sheet(sign*W*.228,y+.21,W*.293,.83,'749297',.183)
   for(let n=0;n<6;n++){
    let u=sign*W*(.079+.049*(n+.5))
    let curve=.21*(n/5)**2
    bar(u,y-curve,W*.049,.42,white26,.223)
    bar(u,y+1-curve,W*.049,.074,'c0c7c5',.136)
   }
  }
 }
 bar(0,H-h-.18,W*.753,.36,white26,.21)
 bar(0,h-.5,W*.304,1.09,black,.136)
 letters('HOTEL 청초',0,h-.369,W*.266,.815,'#fff')
 bar(0,H-.41,W,.415,'373c41',.284)
})
// Preserve every store id and its original wall. For the two duplicated With U
// directory entries, use the two distinct name lines of one entrance sign.
function sokShop26(meta,e,j,u,Y,w,h){
 const i=meta.index
 const gelato=i===15846&&j===0&&meta.txt==='라또래요', hotel=i===13117&&j===6
 if(i===7654&&j===5&&meta.txt==='속초카츠'){
  // Keep the 25 artwork in this tenant slot. Project its fascia and sign
  // using the very same coordinates as the printed lines in drawBoard.
  const {bar}=detailS26(i,e,Y),W=w-.1,H=h-.07
  board(e,u,Y+.035,W,H,.158,{...meta,sok26:true})
  for(let k=0;k<49;k++){
   const pos=(k+.5)/49
   if(pos>.339&&pos<.967)continue
   bar(u+W*(.5-pos),.035+H*.62,.016,H*.38,'e1d6bd',.026,.163)
  }
  const du=u+W*(.5-.6535),base=.035+.639*H
  bar(du,base,.611*W,.338*H,'593526',.069,.168)
  board(e,du,Y+base+.036,.59*W,.302*H,.248,{index:i,siteText:'✿  속초카츠',ink:'#edd2a5',sok26:true})
  for(let k=0;k<4;k++)bar(u+W*(.461-k*.306),.06,.054,H*.599,'181e21',.066,.161)
  bar(u+W*.262,H*.595,W*.46,.047,'262526',.11,.144)
  return true
 }
 if(i===15356&&j===0){
  board(e,0,Y+4.201,e.l*.61,.971,.235,{...meta,sok26:true,siteText:'섭 국   해 장 국',ink:'#ad281d'})
  return true
 }
 if(i===11164&&j===4){
  // Keep the 19 original tenant records in their own floor and horizontal
  // order. The narrow directory strips are not interpreted as shop widths.
  const main=meta.txt==='속초농협하나로마트'
  board(e,main?-e.l*.173:u,Y+(main?4.161:.51),main?e.l*.231:w-.1,main?.838:.513,.271,
    {...meta,sok26:true,siteText:main?'하나로마트   LOCAL FOOD':meta.txt,
      ink:main?'#ffffff':'#ede8dd',bg:main?'#317652':'#30485a'})
  return true
 }
 if(!gelato&&!hotel)return false
 const {bar,sheet,panes,white26}=detailS26(i,e,Y)
 if(hotel){
  const short=meta.txt==='위드유'
  if(short)bar(e.l*.262,h-.99,e.l*.456,1.18,'333647',.127)
  board(e,e.l*.262,Y+h-(short?.54:.94),e.l*.413,short?.596:.34,.222,
    {...meta,sok26:true,siteText:short?'WITH U':'Hotel & Guesthouse',ink:'#fdfcf5'})
 }else{
  const blue='147eae',s=w/15
  panes(u,.05,w-.034,h*.648,3,'181e25',0)
  for(let n=0;n<15;n++){
   const a=u+(n-7)*s,col=n%2?white26:blue
   bar(a,h*.651,s,.061,col,.488,.071)
   bar(a,h*.651-.16,s,.17,col,.047,.515)
  }
  bar(u,h*.717,w*.355,h*.28,'f5efe7',.12)
  board(e,u,Y+h*.728,w*.344,h*.249,.221,{...meta,sok26:true,siteText:'라또래요',ink:'#266594'})
  for(let k=0;k<4;k++){
   const x=u+w*(.402-.148*k)
   bar(x,.404,.442,.084,'1968b4',.285,.134)
   bar(x,.488,.414,.346,'227abb',.066,.148)
   for(let a of [-1,1])bar(x+a*.175,.024,.044,.38,'586065',.043,.296)
  }
 }
 return true
}
// One church elevation spans two overlapping survey outlines of the same lot.
// Neither database record is removed. Suppress only the duplicate window pass.
if(D.buildings[11192][14]!=='교동 804-52')throw Error('만천교회 중복 면 확인')
shopModel25.set(11192,{walls:new Set([1]),draw(){}})
frontageS26(11343,'교동 804-52',0,({sheet,bar,panes},W,H,F,e,Y)=>{
 const brick='ad6447',trim='d18b5c',cap='563c36',window='49686d'
 sheet(0,0,W,H,brick)
 for(let x of [-.44,-.228,.228,.44])bar(x*W,0,.21,H,trim,.152)
 for(let x of [-.335,0,.335])for(let l=0;l<3;l++){
  const u=x*W,y=.51+l*3.07
  if(l===0&&x===0){panes(0,.044,1.88,2.57,2,'291f1b',0);continue}
  sheet(u,y,1.123,1.28,window,.115)
  for(let n=0;n<5;n++)sheet(u,y+1.28+n*.124,1.123-.2*n,.124,window,.115)
  bar(u,y,.062,1.82,trim,.052,.126)
  bar(u,y+.8,1.178,.067,trim,.048,.123)
  bar(u,y-.09,1.29,.1,trim,.063,.124)
 }
 for(let k=0;k<2;k++){
  const w=W*(.734-.212*k),y=8.94+k*1.98
  bar(0,y,w,2,brick,.17)
  bar(0,y+1.94,w+.24,.12,cap,.19)
  for(let u of [-.28,0,.28])sheet(w*u,y+.28,.55,1.16,window,.265)
 }
 const x=e.x-e.dz*1.48,z=e.z+e.dx*1.48
 for(let k=0;k<2;k++){
  let w=3.12-k*.88,y=H+k*1.72
  box(x,Y+y,z,w,1.76,2.98,swatch(brick),e.a)
  box(x,Y+y+1.6,z,w+.16,.14,3.11,swatch(cap),e.a)
  for(let u of [-.26,0,.26])sheet(u*w,y+.21,.35,1.14,'342d2c',.048)
 }
 box(x,Y+H+3.44,z,2.32,3.29,3.11,swatch('784131'),e.a,.12,.12)
 towerCross(x,Y+H+6.72,z,e.a,1.43,.86,.101,.078,swatch('efddaf'),swatch(trim),.48)
})
// 3897. The yellow sign continues around a pale wall. Only the front panel
// and the small glazed shelter are modelled on this side.
frontageS26(15356,'조양동 1287-11',0,({sheet,bar,panes},W,H)=>{
 sheet(0,0,W,H,'e8e4d8')
 const yellow='f9df36',ink='233038'
 for(let n=0;n<18;n++)sheet(0,n*.22,W,.021,'c2bca9',.076)
 for(let u of [-.295,.06,.368]){
  panes(u*W,.788,W*(u>.3?.19:.294),2.475,3,'322c2b')
  bar(u*W,2.209,W*(u>.3?.19:.294),.48,yellow,.049,.142)
 }
 bar(0,4.042,W,1.284,yellow,.145)
 bar(0,3.976,W,.082,ink,.126)
 for(let k=0;k<4;k++)bar(-W*.431,4.147+.275*k,W*.069,.197,'ac3126')
 const entry=W*.219
 panes(entry,.07,2.22,2.686,2,ink,0)
 for(let sign of [-1,1])bar(entry+sign*1.122,0,.113,2.779,ink,.321)
 bar(entry,2.715,2.448,.111,ink,.348)
 for(let n=0;n<6;n++)bar(entry,2.812+n*.102,2.391-n*.398,.104,n===5?ink:'556774',.336)
})
// 4202. The co-op's own photo shows a broad reddish frame around the
// curtain wall and a green market sign bordering the blue end tower.
frontageS26(11164,'교동 673-1',4,({sheet,bar,panes,letters},W,H)=>{
 const frame='bf8a7c',blue='1267aa',stone='e1e0d9'
 sheet(0,0,W,H,stone)
 panes(0,0,W-.61,4.03,39,'adb5ae',12)
 panes(W*.015,5.168,W*.859,H-6.4,38,'bcc4c9')
 for(let u of [.223,.251,.279,.307,.335,.363])bar(u*W,5.18,.452,H-6.437,frame,.15)
 for(let u of [.177,-.266])bar(u*W,5.137,.429,7.066,frame,.146)
 for(let y of [5.1,11.744])bar(-.0445*W,y,W*.449,.472,frame,.148)
 sheet(-W*.406,3.811,W*.123,H-4.02,'314765',.155)
 bar(-W*.406,H-2.995,W*.134,2.689,'2e904c',.158)
 letters('하나로마트',-W*.406,H-2.572,W*.112,1.73,'#ffffff')
 for(let u of [-.336,.446])bar(u*W,4.026,.916,H-5.027,blue,.146)
 bar(0,4.046,W,1.044,'32764f',.111)
 bar(W*.004,4.046,W*.085,1.044,blue,.147)
 letters('NH',W*.004,4.192,W*.066,.798,'#fff')
 bar(.111*W,H-1.449,W*.706,1.352,stone,.146)
})
