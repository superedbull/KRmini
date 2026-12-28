// Retain clickable POIs without inventing a large storefront sign for a
// tenant whose position cannot be read in the photographs.
const nameplates34=new Map([
 [6509,[24549,5,.366,1.34,.159,.51]],
 [5611,[24545,1,.036,1.72,.21,.49]],
 [4780,[24352,8,-.025,2.507,.855,.68,'다슬기탕 전문','#a63735']],
 [4431,[23642,9,-.148,3.287,.632,.63,'제일안전철물','#babfc8']],
 [4316,[23641,2,.153,1.88,.211,.45]],
 [5651,[23641,2,.153,1.356,.211,.45]]
])
function namjungSign34(meta,e,j,base){
 const row=nameplates34.get(meta.idStore)
 if(!row||meta.index!==row[0]||j!==row[1]||meta.fl!==1)return false
 const [,,u,y,w,h,text,bg]=row
 board(e,u*e.l,base+y,w*e.l,h,.281,{...meta,streetShop27:true,directory34:!text,
  siteText:text||meta.txt,ink:bg==='#a63735'?'#fff6ec':'#444855',bg:bg||'#deded7'})
 return true
}
// 2021. Low shop in front of the building at 196-1. The back building and
// the multi-storey blue façade beyond it are separate and unmodified.
frontage28(11739,'창인동1가 48-2',[3],({W,H,wall,bar,glass,label,ground})=>{
 wall(0,-.14,W,H+.14,'393738')
 glass(0,W-.39,ground(0)+.073,2.413,6,'24272b','4c5a63')
 bar(0,2.452,W,1.123,'272425',.121)
 bar(0,H-.085,W,.09,'57534d')
 label('핫도그 & 캣',-.046*W,2.795,W*.531,.624,'#f6efdc','#272425')
 wall(.252*W,2.534,.257*W,.141,'9e5246',.224)
 for(const u of [-.29,.29])wall(W*u,.077,W*.065,2.31,'303031',.188)
})
// 2023. North half is beige with pink surrounds. The paler south half has
// a second fascia and independent rows of windows on the same footprint.
frontage28(24549,'남중동 480-2',[5],({W,H,wall,bar,glass,label,ground})=>{
 wall(0,-.22,W,H+.22,'e2e0d7')
 wall(W*.188,-.23,W*.624,H+.23,'cfbda0',.081)
 for(let k=0;k<2;k++){
  const y=3.66+3.058*k
  for(const x of [.335,.097]){
   glass(x*W,W*.205,y,y+1.912,5,'b8b5a8','6e858d')
   wall(x*W,y+.547,.204*W,.066,'d8ccbf',.165)
   for(const f of [-1,1])bar((x+.116*f)*W,y-.323,.19,2.764,'b68574')
  }
  glass(-.308*W,W*.314,y,y+1.94,5,'b4b6b6','85969e')
 }
 for(let i=0;i<2;i++)wall(.188*W,3.203+i*3.046,.61*W,.18,'b58172',.165)
 glass(.182*W,.587*W,ground(.19*W)+.054,2.51,8,'46423a','465357')
 glass(-.307*W,.34*W,ground(-.31*W)+.058,2.542,5)
 bar(-.308*W,2.461,.371*W,.896,'dde0e0',.121)
 bar(.183*W,2.494,.61*W,.621,'b9a68e',.126)
 for(const u of [-.127,.214])bar(u*W,.031,.279,2.61,'b29175')
 label('소통신문',.321*W,5.779,.18*W,.714,'#383339','#c8b496')
})
frontage28(24419,'남중동 462-13',[5],({W,glass,wall,bar,label,ground})=>{
 // Only the low, dark fascia and windows are visible behind the railing.
 const y=ground(0)
 wall(0,y-.09,W,3.672-y,'c2c2b7')
 glass(0,W-.18,y+.12,2.557,7,'4c504e','365449')
 wall(.309*W,.102,.316*W,1.026,'e0ded6',.172)
 for(const u of [.107,-.216])bar(u*W,y,.195,2.533-y,'c9c5ba')
 bar(0,2.473,W,1.133,'262527',.139)
 label('아트건설',.343*W,2.73,.204*W,.558,'#f0efeb','#262527')
 label('아트하우스',-.157*W,2.73,.403*W,.606,'#f0efeb','#262527')
})
frontage28(24547,'남중동 479-31',[1],({W,H,wall,bar,glass,label,ground})=>{
 wall(0,-.161,W,H+.161,'c1c2c3')
 for(const t of [-.326,0,.326])wall(W*t,3.94,.022,H-3.94,'9ea0a3',.084)
 for(const s of [-1,1])glass(s*W*.217,.369*W,4.588,6.344,2,'d6d6ce','4f676e')
 const y=ground(0)
 glass(.113*W,W*.711,y+.036,2.85,2,'727571','32393c')
 glass(-.364*W,W*.147,y+.035,2.85,1,'85817a','474742')
 bar(0,2.825,W,1.134,'d9d6ca',.113)
 label('송학액자',0,2.988,W*.834,.812,'#757777','#d9d6ca')
 bar(0,H-.122,W,.121,'5b646d')
})
frontage28(24542,'남중동 479-2',[1],({W,H,wall,bar,glass,doors,ground,label})=>{
 wall(0,-.12,W,H+.12,'adadae')
 for(let j=0;j<4;j++)wall(0,H-.72*j-.74,W,.025,'777a7c',.085)
 for(const k of [-1,1])wall(.238*k*W,7.402,.032,H-7.42,'878889',.09)
 glass(-.063*W,.341*W,8.37,9.942,2,'dddcd4','697e89')
 bar(0,7.291,W,.121,'404343')
 bar(0,6.267,W,.99,'d6d7da',.126)
 for(const [i,c] of ['ba5458','44497c','ae5172','557d96','67886b'].entries()){
  const u=(i-2)*W*.15
  glass(u,W*.146,4.606,5.46,2,'b6bab7','50565c')
  wall(u,5.45,W*.145,.694,'dad9d3',.126)
  wall(u,5.491,W*.144,.134,c,.154)
 }
 wall(0,-.16,W,4.441,'392621',.183)
 for(let k=0;k<20;k++)wall(0,k*.203,W,.021,'5e4639',.194)
 for(const [u,w] of [[.248,.263],[-.182,.465]]){
  const y=ground(W*u)
  glass(W*u,W*w,y+.096,2.564,2,'211e1c','343a3a',.201)
  bar(W*u,2.557,W*(w+.039),.177,'76352b',.26,.168)
 }
 doors(.248*W,.089,1.301,'6a4a3f')
 label('헤펠레목공방',.063*W,3.299,.724*W,.663,'#dfb15e','#392621')
 bar(0,4.108,W,.139,'211c18',.155,.113)
})
frontage28(24545,'남중동 479-10',[1,0],({j,W,H,wall,bar,glass,ground})=>{
 if(j===0){
  wall(0,-.141,W,H+.141,'a25f49')
  for(let k=0;k<24;k++)wall(0,.23+k*.329,W,.023,'bc806a',.087)
  glass(-.183*W,1.12,4.86,6.255,1,'dedbd0','483f3a')
  glass(-.125*W,2.476,.918,2.335,3,'d9cabb','443f37')
  return
 }
 wall(0,-.15,W,H+.15,'c5c2bd')
 wall(0,4.26,W-.77,H-5.07,'af7363',.091)
 for(const s of [-1,1]){
  const c=s*.224*W
  glass(c,W*.411,4.526,6.794,3,'c6c9bf','678088')
  for(const h of [4.53,5.246])bar(c,h,W*.413,.043,'9da5a3')
  for(let k=-4;k<=4;k++)wall(c+k*W*.044,4.53,.029,.718,'b3bcb8',.174)
  const y=ground(c)
  wall(c,y,W*.418,2.786-y,'343536',.107)
 }
 bar(0,2.816,W,1.068,'d4d2ca',.104)
 bar(0,.012,.254,2.806,'c0bfbb')
})
// The ledger wall and the registered shop at 247 are on different edges.
// Its j3 sign is left alone. The roadside j2 is a shuttered opening.
frontage28(24469,'남중동 469-11',[2],({W,H,wall,bar,glass,ground})=>{
 wall(0,-.136,W,H+.136,'c4bda4')
 for(let k=0;k<12;k++)wall(0,3.71+k*.221,W,.027,'a19e91',.084)
 glass(-.006*W,.331*W,4.282,5.867,3,'e0dfd8','abb1b0')
 bar(0,H-.211,W,.199,'ece5d4')
 for(const c of [.281,-.099]){
  const y=ground(c*W)
  wall(c*W,y,W*.368,2.62-y,'b4bac0',.125)
  for(let k=1;k<15;k++)wall(c*W,y+(2.59-y)*k/15,W*.368,.021,'999ea6',.154)
 }
 bar(.091*W,2.633,W*.793,1.022,'3c608d',.094)
 wall(-.401*W,.051,W*.148,2.271,'264e3e',.131)
 bar(-.401*W,2.372,W*.175,.117,'c3c2b6',.245)
})
frontage28(24352,'남중동 455-58',[8,7],({j,W,H,wall,bar,glass,ground})=>{
 wall(0,-.127,W,H+.127,'dddcd3')
 if(j===7){
  const y=ground(.21*W)
  wall(.209*W,y,W*.443,2.302-y,'c3c8cf',.125)
  for(const f of [.069,.217,.365])wall(f*W,y,.032,2.25-y,'929995',.162)
  glass(.259*W,W*.292,4.211,5.713,3,'aeb7ba','78858b')
  glass(-.152*W,W*.39,3.811,5.908,4,'c8c8bf','617479')
  for(let k=-5;k<=5;k++)wall(-.152*W+k*.037*W,3.733,.027,.9,'707a7d',.23)
  bar(-.15*W,4.586,W*.433,.049,'939999',.11,.181)
  bar(-.15*W,3.634,W*.444,.106,'aaa8a1',.153)
 }else{
  glass(-.058*W,W*.833,ground(0)+.116,2.331,5,'dfd8c7','737d76')
  bar(-.025*W,2.38,W*.919,.977,'a63735',.115)
 }
})
// The roadside address record of B24319 points to j16 (railway side).
// In the north-looking view only j3 and the first 7 m of j4 are matched.
// Keep the generic detail for the lower storeys and the rest of the wing.
const ewhaReturn34=7
function splitEwha34(j,p){
 if(p.start!==0||p.end!==17)throw Error('이화남중 층수')
 const oldH=p.H,oldY=p.y
 p.end=5;p.H=5*p.pitch;p.y=p.base+p.H
 if(j===4){
  const cut=ewhaReturn34,e=p.e
  const side={...e,l:e.l-cut,x:e.x+e.dx*cut/2,z:e.z+e.dz*cut/2}
  modules.push({...p,e:side,start:5,end:17,H:oldH-p.H,base:p.y,y:oldY,bays:max(1,round(p.bays*side.l/e.l))})
 }
}
frontage28(24319,'남중동 455-5',[3,4],({j,W,H,wall,bar})=>{
 const w=j===3?W:ewhaReturn34,c=j===3?0:(w-W)/2,dy=H/17
 wall(c,5*dy,w,H-5*dy,'e2e2db',.245)
 const panes=j===3?[[-.227*w,.342*w],[.227*w,.342*w]]:[[0,w-.531]]
 for(let l=5;l<17;l++){
  const y=l*dy+.265
  for(const [shift,b] of panes){
   const u=c+shift,n=j===3?4:5
   wall(u,y,b,dy-.501,'adb6b7',.253)
   for(let k=0;k<n;k++){
    const x=u+b*((k+.5)/n-.5)
    wall(x,y+.069,b/n-.085,dy-.663,
     ['627481','56636b','828f91','74818a'][(l*3+k)%4],.268)
   }
   wall(u,y+.803,b,.066,'b6bdbc',.281)
   wall(u,y+.875,b,.073,'485960',.28)
  }
  wall(c,y-.178,w,.121,'f2f1ea',.273)
 }
 for(const t of [-.478,.478])bar(c+w*t,dy*5,w*.037,dy*12,'eeeee9',.085,.249)
 if(j===3)bar(0,5*dy,w*.079,12*dy,'efeee7',.101,.251)
})
// 286 and 288 straddle the drive opposite the hardware shop. Leave the
// game room and other unverified upper floors above the labour office.
frontage28(23644,'남중동 350-17',[2],({W,wall,bar,glass,label,ground})=>{
 wall(0,-.16,W,4.061,'bdb5a9')
 for(const [u,w] of [[.408,.136],[.137,.369],[-.258,.387]]){
  glass(W*u,W*w,ground(u*W)+.06,2.724,3,'948c85','545b5b')
 }
 for(const u of [.035,.212])wall(u*W,.064,.161*W,1.032,'294882',.166)
 bar(.134*W,2.687,.382*W,1.171,'f2eee3',.129)
 bar(.134*W,2.524,.374*W,.142,'283967',.235)
 label('미래',.241*W,2.901,W*.115,.782,'#35588d','#f2eee3')
 label('인력',.126*W,2.901,W*.105,.782,'#b34343','#f2eee3')
 for(const x of [-.351,-.156])wall(x*W,1.766,.149*W,.374,'9da767',.16)
 bar(-.263*W,2.672,W*.416,.935,'bdb5a9',.12)
})
frontage28(23642,'남중동 350-11',[9,10],({j,W,H,wall,bar,glass,ground})=>{
 // The pair of arched openings occupies the southern bay.
 wall(0,-.13,W,H+.13,'e9e5db')
 if(j===10){
  for(const k of [-1,1]){
   const u=k*W*.217,w=W*.185,r=w/2,top=H-1.19
   wall(u,3.211,w,top-3.211,'819699',.108)
   for(let n=0;n<12;n++){
    const t=(n+.5)/6-1
    wall(u+t*r,top-.03,w/12+.003,r*sqrt(1-t*t)+.029,'879a9d',.117)
   }
   for(const y of [4.38,5.154,6.481,7.358])wall(u,y,w,.093,'e8e4d8',.147)
  }
  bar(0,H-.113,W,.116,'737879',.21)
  wall(0,.018,.664*W,1.49,'577aa3',.145)
  return
 }
 glass(0,W-.84,5.18,6.892,9,'d8d5c8','93a4a8')
 bar(0,7.239,W,.18,'c4bbb2')
 wall(0,7.87,W,.562,'44433c',.115)
 bar(0,H-.179,W,.161,'82817a',.21)
 for(const x of [-.33,0,.33])wall(x*W,ground(x*W),W*.303,3.101,'3a3934',.114)
 // Simplified shop racks inside the recess. No loose goods on the pavement.
 for(const u of [-.33,.012,.298]){
  const b=u*W
  for(let l=0;l<3;l++){
   wall(b,.217+.71*l,W*.196,.078,'a2a095',.143)
   for(let t=0;t<4;t++)wall(b+(t-1.5)*.041*W,.298+.71*l,.035*W,.41,
    ['ccb074','879896','b09075','c8c8bc'][(l+t)%4],.156)
  }
 }
 bar(0,3.106,W,.953,'babfc8',.126)
 bar(0,3.022,W,.092,'7a7670',.21)
})
frontage28(23641,'남중동 350-5',[2],({W,H,wall,bar,glass,ground})=>{
 wall(0,-.092,W,H+.092,'b2afa6')
 for(let k=1;k<8;k++)wall(0,k*.959,W,.022,'97948e',.082)
 for(let k=0;k<4;k++){
  const u=W*(k-1.5)*.226
  glass(u,.176*W,4.873,6.688,2,'d5d6cf','869796')
 }
 for(const t of [-.216,.003,.222]){
  glass(t*W,.203*W,ground(t*W)+.103,2.733,2,'79786f','4c5454')
  wall(t*W,.912,.199*W,.346,'545756',.155)
 }
 wall(-.398*W,.032,W*.089,2.113,'998979',.121)
 wall(-.398*W,.032,.038,2.113,'afa798',.142)
 bar(0,3.564,W,.101,'918d81')
})
frontage28(23647,'남중동 350-32',[4],({W,H,wall,bar,glass,ground})=>{
 // Brown left bay and green-edged lower panel at the north end of the gap.
 wall(0,-.092,W,3.856,'986f54')
 for(const s of [-1,1]){
  const u=s*W*.231
  glass(u,W*.429,ground(u)+.109,2.678,4,'392f28','8d8a7c')
  bar(u,2.698,W*.443,.873,'dfdad0')
 }
 bar(-.23*W,2.641,W*.431,.17,'4b856e')
 bar(.399*W,3.562,.161*W,H-4.635,'dddeda',.142,.271)
 for(let t=0;t<4;t++)wall(.399*W,3.833+t*.85,.107*W,.422,'657d96',.433)
})
