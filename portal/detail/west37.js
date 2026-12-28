// Only this annex shares a building with an earlier review. Never redraw j5.
const extraWest37=new Map()
if(!shopModel25.get(6336)?.walls.has(5)||shopModel25.get(6336).walls.has(4))throw Error('1109 side')
frontage28(6336,'영등동 856-2',[4],({W,wall,bar,label,ground,step,glass,doors,circle})=>{
 const y=ground(0),top=y+W*.374
 wall(0,y-.15,W,top-y+.15,'e5e8e9')
 // Recess under a square notch. Three separate glass bays and two door leaves.
 const a=-W*.149,w=W*.538
 wall(a,y,w,2.97,'353433',.089)
 for(const k of [-1,1]){
  const m=a+k*w*.304,d=.374*w
  wall.pane(m,y+.12,d,2.769,'37454b',.108)
  for(let i=0;i<4;i++)circle(m+(i-1.5)*d*.235,y+2.74,.037,'ffedc8',.14)
 }
 glass(a,w*.219,y+.107,y+2.92,2,'4c4a49','273536')
 doors(a,y+.15,w*.203,'686763');step(a,w)
 bar(a,y+2.905,w,.081,'515050',.23)
 wall(.007*W,top-1.56,.093*W,1.61,'8d7866',.113)
 glass(.007*W,.084*W,top-1.5,top-.065,2,'94826e','4e6269',.138)
 for(let i=-4;i<=4;i++)bar((.007+i*.009)*W,top-1.49,.026,.6,'b3b0ac',.046,.191)
 bar(.007*W,top-.89,.095*W,.051,'b2aeaa',.06,.2)
 label('LIFEWORK',.283*W,top-.825,.223*W,.57,'#352e2b')
},extraWest37)
frontage28(5792,'영등동 770-8',[2],({W,wall,bar,label,ground,doors,step,circle})=>{
 const y=ground(0),top=y+3.46
 wall(0,y-.15,W,5.72,'8f8d87')
 for(const m of [-1,1]){
  const u=(.235*m+.008)*W
  wall(u,y,.410*W,3.46,'595958',.098)
  for(let k=0;k<3;k++){
   const x=u+(k-1)*W*.134
   wall.pane(x,y+.127,.132*W,3.247,'5a6763',.115)
   for(let n=0;n<3;n++)wall(x,top-.258-n*.28,W*.128,.039,'ddd9c8',.137)
   wall(x,y+.58,W*.131,.05,'a6a5a3',.137)
  }
 }
 const entry=W*.14
 doors(entry,y+.1,2.03,'797972');step(entry,2.162)
 wall(0,top,W,2.053,'c5c3c3',.137)
 for(let n=-54;n<=54;n++)wall(n*W/110,top,.016,2.02,'a7a5a4',.146)
 bar(0,top-.04,W,.073,'535251',.181)
 label('OLIVE',W*.098,top+.966,W*.146,.814,'#f6f5ed')
 label('YOUNG',-W*.126,top+.966,W*.174,.814,'#f6f5ed')
 // The sign's round accent has a green surround and a small red light.
 const x=-W*.007
 circle(x,top+1.31,.423,'b0b636',.161)
 circle(x,top+1.27,.306,'d1cfc9',.175)
 circle(x,top+1.511,.115,'b62e27',.191)
})
frontage28(6250,'영등동 845-1',[7],({W,wall,bar,label,doors,step,ground})=>{
 const y=ground(0),top=y+3.35
 wall(0,y-.18,W,5.831,'d6d4cf')
 for(let n=0;n<23;n++)wall(0,top+.094*n,W,.013,'c5c2bd',.091)
 wall(0,y+.04,W-.082,3.319,'777573',.105)
 for(const u of [.329,.097,-.097,-.329]){
  const w=Math.abs(u)>.19?.313:.145
  wall.pane(u*W,y+.123,W*w,3.17,'313a3c',.137)
 }
 doors(.074*W,y+.1,W*.215);doors(-.154*W,y+.1,W*.209)
 step(0,W-.09)
 label('A R T B O X',0,top+1.039,W*.733,.96,'#b62029')
 bar(0,top-.093,W,.102,'84827e',.206)
})
// Two buildings across the 16-gil mouth, looking west.
frontage28(5796,'영등동 770-12',[0],({W,H,wall,bar,ground,glass,label})=>{
 const y=ground(0)
 wall(0,y-.12,W,H-y+.12,'b5b1ac')
 for(let n=1;n<=3;n++)bar(0,n*3.29,W,.126,'8a867d',.143)
 for(const n of [0,1,2,3]){
  const h=n===0?y+.12:n*3.29+.59
  glass(.061*W,W*.847,h,n*3.29+(n?2.66:2.768),n===3?13:9,'666462','516364')
 }
 glass(-.423*W,W*.126,y+.159,H-.13,2,'afacac','49575b')
 for(let k=0;k<13;k++)wall(-.423*W,.21+k*1.061,.126*W,.055,'aeacaa',.171)
 label('다성학원',.114*W,9.699,W*.32,.891,'#f1eeec','#7a7172')
 label('다 성 영 수 학 원',.052*W,8.33,W*.547,.772,'#fff2e9','#b94b36')
 for(const [k,c]of ['e1dace','b23928','546042','436a8b','5b4531'].entries())wall((.382-.168*k)*W,2.68,.156*W,.85,c,.158)
 label('ISAAC',-.117*W,3.094,W*.149,.508,'#f3e4dc','#a43c2e')
})
frontage28(5795,'영등동 770-11',[10,9],({j,W,H,wall,bar,glass,label,ground})=>{
 const y=ground(0)
 wall(0,y-.15,W,H-y+.15,'a9a59f')
 if(j===9){
  for(let k=0;k<4;k++)glass(0,W-.076,k*4.026+.18,k*4.026+3.12,1,'434347','374a51')
  for(let k=0;k<4;k++)wall(0,k*4.026+3.16,W,.84,k===0?'302d31':'807f7b',.115)
  return
 }
 glass(.31*W,W*.128,y+.117,H-.66,3,'54595a','609287')
 for(let n=0;n<4;n++){
  const h=n===0?y+.088:4*n+.125
  glass(-W*.166,W*.623,h,4*n+3.225,4,'3e4144','3b535c')
  wall(-W*.166,4*n+3.051,.65*W,.933,n===0?'242429':'374350',.157)
 }
 label('T WORLD',-.186*W,3.54,.31*W,.455,'#eeeae2')
 wall(-.164*W,9.234,.637*W,1.806,'3e5353',.167)
 label('척추 · 관절',-.21*W,10.02,W*.421,.63,'#eef1ed','#3e5353')
})
// Rear glazing and vents at the start of 18-gil.
frontage28(6343,'영등동 857-1',[1,3],({j,W,wall,bar,glass,circle,ground,label})=>{
 const y=ground(0)
 wall(0,y-.166,W,8.57-y,'bcbcb9')
 for(let k=0;k<2;k++){
  wall(0,3.531+4.18*k,W,.199,'31635b',.115)
  glass(.032*W,.081*W,.92+k*4.159,2.35+k*4.159,1,'6d6d68','383b37')
 }
 if(j===3)label('어뉴 필라테스',0,2.578,W*.828,.74,'#373f45','#eeeded')
 for(const k of [-1,1]){
  const u=k*.278*W,h=k===1?1.497:2.102
  bar(u,h,1.102,.873,'d1d0ce',.313)
  circle(u-.118,h+.441,.314,'454748',.42)
 }
})
frontage28(6344,'영등동 857-2',[2],({W,wall,bar,glass,H})=>{
 wall(0,2.74,W,H-2.74,'dbd1c0')
 for(const h of [4.53,8.25]){
  glass(0,W-.416,h,h+2.026,10,'696b68','64747b')
  bar(0,h-.081,W,.079,'877f73',.113)
 }
 bar(.341*W,3.461,.271*W,.169,'43403f',.243)
})
frontage28(6345,'영등동 857-3',[2],({W,wall,glass,bar})=>{
 wall(0,3.05,W,10.413,'c4967d')
 for(const h of [4.63,8.266]){
  glass(-.04*W,.831*W,h,h+2.154,9,'625955','565961')
  bar(-.041*W,h+2.154,.839*W,.107,'6c5752',.136)
 }
 glass(.125*W,W*.1,11.77,12.571,1,'7d6862','493e38')
})
// Two sides of the lane. Faces only, including a tiled eave on the east.
frontage28(6231,'영등동 843-6',[5],({W,wall,bar,glass,label,ground,doors})=>{
 const y=ground(0)
 wall(0,y-.16,W,7.7-y,'b9afa2')
 glass(.097*W,W*.689,y+.093,2.66,6,'2f2d2d','342f2e')
 doors(.202*W,y+.128)
 wall(-.346*W,y+.046,W*.169,2.61-y,'686565',.104)
 for(let k=0;k<19;k++)wall(-.346*W,y+.121+k*.122,.164*W,.016,'444341',.119)
 bar(-.364*W,2.586,.266*W,.211,'735b51',.247)
 wall(.083*W,2.687,.754*W,1.024,'272737',.142)
 label('부라보 맥주',.025*W,2.871,W*.408,.636,'#e4b44a')
 glass(.075*W,W*.794,3.969,5.48,5,'65605c','604953')
 wall(.074*W,4.62,.77*W,.605,'c1a1a8',.162)
 wall(.075*W,5.661,.821*W,1.51,'e6e3dd',.156)
 bar(.069*W,2.624,.821*W,.106,'3e3c3f',.299)
})
frontage28(6280,'영등동 847-10',[2],({W,wall,bar,glass,ground,label,doors})=>{
 const y=ground(0),u=-.157*W
 wall(0,y-.199,W,8.17-y,'bab6ae')
 glass(u,W*.627,y+.109,2.638,5,'302e2c','272725')
 bar(u,2.49,.636*W,.231,'252425',.32)
 glass(u,W*.633,4.35,6.038,5,'594846','534b46')
 for(const h of [3.618,6.079]){
  wall(u,h,.645*W,.678,'726b62',.126)
  for(let k=-16;k<=16;k++)wall(u+k*.0194*W,h,.02,.678,'b7afa2',.156)
  for(let n=1;n<3;n++)wall(u,h+n*.221,W*.637,.018,'b6afa3',.161)
 }
 doors(u,y+.158,1.689,'634837')
 for(const k of [-1,1])bar(u+k*1.06,y+.063,.131,2.62-y,'644939',.18,.168)
 bar(u,2.662,2.95,.125,'2a2626',.44)
 for(let k=-6;k<=6;k++)bar(u+k*.211,2.702+k*k*.005,.166,.127,'3d3938',.497)
 wall(.321*W,3.26,W*.331,4.859,'352f2f',.123)
 for(let k=0;k<7;k++)wall(.321*W,3.427+k*.688,W*.333,.127,'d9d2c5',.134)
 label('인생맥주',-.378*W,2.487,W*.133,.219,'#eae6e2','#2c2828',.439)
})
frontage28(6230,'영등동 843-5',[5],({W,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.14,W,8.29-y,'bebbb6')
 glass(0,.938*W,y+.13,2.584,6,'392f2e','31332e')
 wall(0,2.57,W,.99,'645348',.131)
 bar(0,2.54,W,.106,'3c2d27',.365)
 glass(0,.85*W,4.093,6.51,4,'616362','505d5e')
 for(const h of [4.35,4.77,5.187])bar(0,h,.839*W,.056,'a39d91',.107,.129)
 wall(0,6.56,.896*W,1.203,'624c42',.168)
})
frontage28(6271,'영등동 847-1',[6],({W,wall,bar,glass,label})=>{
 wall(0,2.29,W,8.98,'c4c1bc')
 for(const h of [4.261,8.095]){
  glass(0,.875*W,h,h+1.776,5,'666561','454f51')
  bar(0,h-.08,W,.108,'8f8c85',.108)
 }
 wall(0,2.548,.927*W,1.146,'e8e5db',.135)
 bar(0,2.538,W,.098,'393b34',.31)
})
frontage28(6279,'영등동 847-9',[3],({W,wall,bar,ground})=>{
 const y=ground(0)
 wall(0,y-.12,W,3.96-y,'81584a')
 wall(.132*W,y,.626*W,2.856-y,'302c2b',.116)
 bar(.121*W,2.901,.683*W,.273,'332e29',.274)
 bar(.129*W,3.254,.731*W,.115,'b59a72',.139)
 bar(.145*W,3.72,.686*W,.093,'393735',.216)
})
// Keep same-wall clickable records separate from photo-only signs.
function muwangTenant37(meta,e,j,base){
 const b=meta.index
 if(![5795,6344,6345,6230,6231,6280,6271,6279].includes(b))return false
 if(!shopModel25.get(b).walls.has(j))return false
 const list=F.shops[b].filter(v=>v[0]===j&&v[1]===meta.fl)
 const k=list.findIndex(v=>v[2]===meta.idStore)
 if(k<0)return false
 const w=min(2.918,e.l*.649/list.length)
 board(e,(k-(list.length-1)/2)*(w+.117),base+1.21,w,.379,.354,
  {...meta,directory34:true,streetShop27:true,siteText:meta.txt,ink:'#f5f2ea',bg:'#393b3e'})
 return true
}
