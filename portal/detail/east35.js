// The alley at Seodong-ro 161, the opposite commercial strip and 30-gil.
// Retain each building's footprint, height and registration. See audit/east35.md.
function eastSign35(meta,face,j){
 const i=meta.index,id=meta.idStore
 let y,x,w,h,siteText,ink
 if(i===30671&&j===3&&id===5701)return true // front board is on the roadside pair
 if(i===21463&&j===5&&id===7492)return true // old automatic board on a side wall
 if(i===20264&&j===3&&id===7269){
  j=2;x=.286;y=3.452;w=.044;h=.337;siteText='마리분식';ink='#fffdf2'
 }else if(i===20282&&j===1&&id===8456){
  x=.368;y=5.773;w=.179;h=.469;siteText='오디너리';ink='#242126'
 }else return false
 const e=sectionOf(face,j)
 board(e,e.l*x,roofs[i]-D.buildings[i][4]+y,w*e.l,h,.313,
  {...meta,streetShop27:true,siteText,ink})
 return true
}
// Put a projecting surround and sill around recessed glazing. Individual
// beads follow the pane divisions. All dimensions are in local metres.
function eastFrame35({bar,wall},x,y,w,h,n,frame='323638',pane='3d5259',transom=0){
 wall(x,y,w,h,'1e292d',.109)
 const d=(w-.087)/n
 for(let k=0;k<n;k++){
  const a=x+d*(k+.5-n/2)
  wall(a,y+.069,d-.055,h-.134,k%2?pane:'53676d',.124)
  wall(a-d*.5+.039,y+.071,.025,h-.136,'7b8a8c',.132)
  if(k)bar(a-d/2,y+.049,.053,h-.099,frame,.056,.128)
 }
 for(let f of [-1,1])bar(x+f*(w-.064)*.5,y,.083,h,frame,.087,.107)
 bar(x,y+h-.064,w,.081,frame,.1,.109)
 bar(x,y-.049,w+.061,.112,frame,.153,.093)
 if(transom)bar(x,y+h-transom,w,.064,frame,.057,.13)
}
// 70-1, western low unit, only lower glazing is represented on this footprint.
frontage28(20261,'마동 70-1',[1],g=>{
 const {W,H,wall,bar,ground}=g
 wall(0,-.466,W,H+.466,'b0b1a9')
 for(let f of [-1,1]){
  const x=W*f*.241,y=ground(x)
  eastFrame35(g,x,y+.086,W*.458,2.531-y,5,'494d49','32494f',.482)
 }
 for(let f of [-.482,0,.482]){
  const x=f*W
  bar(x,ground(x)-.172,.267,2.808-ground(x),'b9b6a7',.171,.08)
 }
 bar(0,2.631,W,.855,'282b2e',.144,.083)
 bar(0,3.458,W,.137,'d2cec3',.233,.069)
})
// 164 and 166 share one polygon. Independent shop boards on the older
// short end are retained. Only unit 109 is moved to the long street wall.
frontage28(20264,'마동 70-1',[2],g=>{
 const {W,bar,wall,ground,step,circle,label}=g
 const w=W*.105,x=W*.286,y=ground(x)
 wall(x,y-.409,w,4.901-y,'f0eee3')
 for(let n=1;n<12;n++)wall(x+(n/12-.5)*w,y-.156,.017,4.528-y,'d8d7d0',.082)
 for(let h=.557;h<4.428;h+=.488)wall(x,h,w,.014,'d1d1c8',.089)
 const door=x+w*.284,win=x-w*.11
 eastFrame35(g,door,y+.092,w*.261,2.742-y,1,'b6b7a9','405457',.518)
 bar(door-.499,y+.808,.044,.59,'d3d9d8',.084,.194)
 step(door,w*.271)
 eastFrame35(g,win,.739,w*.502,2.107,1,'c6c5b9','50443c',.599)
 bar(win,.738,w*.539,.072,'c8c7b9',.346,.069)
 wall(win,.129,.702,.475,'dae4e2',.177)
 label('TAKE',win,.371,.517,.156,'#912420')
 label('OUT',win,.171,.436,.156,'#912420')
 for(let k=0;k<5;k++)bar(x,2.982-k*.058,w,.087,k===4?'8a1421':'ad1d32',.166+.137*k,.087)
 for(let k=-3;k<=3;k++)wall(x+k*.6,2.68,.066,.052,'ffe4aa',.679)
 bar(x,3.098,w,.073,'dbd5c6',.151,.082)
 for(let k=-1;k<=1;k+=2){
  circle(x+.712*k,3.621,.398,'c8ab82',.181)
  circle(x+.712*k,3.621,.355,'851627',.195)
 }
 wall(x,3.221,1.431,.797,'c8ab82',.18)
 wall(x,3.266,1.436,.71,'851627',.199)
})
// 161. Alley-facing brick side and return. Omit present-day branding.
frontage28(21463,'마동 363-7',[5,4,2],g=>{
 const {j,W,H,bar,wall,ground}=g
 wall(0,-.33,W,H+.33,'744435')
 for(let y=.149;y<H;y+=.242)wall(0,y,W,.013,'925a47',.081)
 bar(0,H-.448,W,.462,'5c342c',.131,.079)
 if(j===5){
  eastFrame35(g,.277*W,3.638,W*.338,2.293,4,'292a2b','3e4242',.636)
  bar(.213*W,3.193,W*.498,.203,'75695b',.288,.063)
  return
 }
 eastFrame35(g,0,3.859,1.303,1.547,2,'342e2d','3a3936')
 eastFrame35(g,0,ground(0)+.051,W-.176,2.507,3,'4d4840','4d5850')
 bar(0,2.604,W,.409,'aab877',.201,.093)
 for(let k=-1;k<2;k++)wall(k*W*.317,2.624,W*.151,.369,'e7e4d5',.303)
})
// The low annex in front of 363-6 hides the bottom storey.
frontage28(21462,'마동 363-6',[2],g=>{
 const {W,H,bar,wall}=g
 wall(0,4.424,W,H-4.424,'e0e0d9')
 for(let k=1;k<16;k++)wall((k/16-.5)*W,4.52,.019,H-4.563,'c8cec8',.091)
 eastFrame35(g,0,5.384,W*.888,1.942,10,'545b5d','687c80',.486)
 for(let k=-1;k<=1;k++)eastFrame35(g,k*.261*W,9.071,.137*W,1.605,2,'494e4f','657778')
 bar(0,11.709,W,.168,'e2e2dd',.317,.08)
 eastFrame35(g,0,12.104,W*.935,2.486,12,'7c8580','87999a',.628)
 bar(0,H-.189,W,.18,'b9c1c2',.25,.105)
})
// Only the end bay beside the planted gap at the west of 25.
frontage28(20432,'마동 99-6',[0],g=>{
 const {W,H,bar,wall,ground}=g
 const u=-W*.325,w=W*.35,y=ground(u)
 wall(u,y-.339,w,H-y+.339,'e9e8e1',.082)
 eastFrame35(g,u+.134,y+.106,w-.365,2.265,2,'292f34','215477',.998)
 wall(u+.134,y+.174,w-.501,1.064,'343940',.146)
 wall(u+.134,y+1.221,w-.502,.084,'b9ca9f',.164)
 bar(u+.137,y+2.401,w-.344,.123,'473f3b',.163,.083)
 bar(u-w*.43,y-.13,.206,H-y+.123,'e5e5dd',.131,.088)
})
// 25. Deep window frames, raised entrance, canopy and black-lined balustrade.
frontage28(20282,'마동 77-2',[1],g=>{
 const {W,H,wall,bar,ground,label}=g
 wall(0,-1.164,W,H+1.164,'eae9e5')
 const x=W*.163,t=1.862
 eastFrame35(g,x,t,3.02,2.724,3,'23282a','30464c',.589)
 bar(x,4.526,4.031,.979,'e0e1df',1.386,.068)
 bar(x,4.476,4.064,.074,'27282c',1.427,.061)
 bar(x,5.473,4.064,.063,'27282c',1.427,.061)
 label('JOY',x-.962,4.711,.872,.431,'#292b30',undefined,1.526)
 for(let k=0;k<8;k++){
  const d=.331+k*.219
  const y=t-(k+1)*.173
  bar(x,y-.153,3.732,.327,'c4c6c2',.247,d)
  bar(x,y+.137,3.766,.041,'797c7c',.26,d)
 }
 for(const f of [-1,1]){
  const u=x+1.794*f
  for(let k=0;k<16;k++){
   const y=t-.085*k+.034,d=.341+k*.109
   bar(u,y+.871,.066,.071,'2e3336',.149,d)
   if(k%3===0)bar(u,y,.053,.911,'3a4143',.069,d)
  }
 }
 bar(x,6.424,3.986,.064,'343a39',.063,1.37)
 for(let k=-8;k<=8;k++)bar(x+k*.243,5.52,.033,.911,'363c3c',.042,1.39)
 for(let y of [2.463,6.731])eastFrame35(g,-.211*W,y,W*.491,3.595,6,'252c30','52636b',.843)
 bar(-.211*W,6.122,.496*W,.122,'313739',.521,.064)
 eastFrame35(g,W*.405,6.863,W*.083,3.283,1,'2f3032','40505a')
})
// Two street-facing parts of the same lot. The sign is above the grey
// sheeting next to the entrance, not above the registered rear footprint.
function eastWorks35({W,H,bar,wall,ground},boardSide){
 wall(0,-.54,W,H+.54,'b3b6b3')
 for(let y=.167;y<2.612;y+=.266)wall(0,y,W,.031,'83888b',.093)
 for(let k of [-.489,0,.489]){
  const x=k*W
  bar(x,ground(x)-.14,.094,2.849-ground(x),'919794',.089,.078)
 }
 bar(0,-.371,W,.649,'757975',.062,.087)
 bar(0,2.567,W,.636,'c7c7bf',.285,.076)
 for(let k=1;k<32;k++)wall((k/32-.5)*W,2.578,.032,.601,'989992',.368)
 bar(0,2.508,W,.085,'666c70',.305,.073)
 if(boardSide){
  bar(0,3.205,.957*W,.957,'edede6',.158,.089)
  wall(0,3.221,.938*W,.057,'a6322b',.256)
 }
}
frontage28(30676,'금강동 950-1',[2],g=>{
 eastWorks35(g,false)
 g.bar(-.137*g.W,1.596,.572*g.W,.627,'d6d8d6',.069,.098)
})
frontage28(30673,'금강동 950-1',[0],g=>{
 eastWorks35(g,true)
 g.label('정열자동차공업사',0,3.446,.772*g.W,.53,'#293041')
})
