// Existing clickable records are newer than the road view. Keep them
// on their own floors without filling every wall with a generated awning.
function eoyangTenant35(meta,e,j,base){
 const west=meta.index===6321&&j===0,east=meta.index===6336&&j===5
 if(!west&&!east)return false
 const id=meta.idStore
 if(west?![3364,3365,3366].includes(id):id!==3367)return false
 const centre=(west?(id===3365?.21:id===3366?-.25:-.15):-.075)*e.l
 board(e,centre,base+(id===3365?1.57:1.32),id===3365?6.35:3.14,id===3365?.74:.45,.295,
  {...meta,siteText:meta.txt,streetShop27:true,directory34:true,ink:'#fbfbf4',bg:id===3365?'#36579d':'#343b42'})
 return true
}
// West side of the narrow road. Dark framed display windows facing east.
frontage28(6321,'영등동 852-7',[0],({W,H,bar,wall,glass,doors,ground})=>{
 const y=ground(0)
 wall(0,-.26,W,H+.26,'bbb9b4')
 for(let i=1;i<5;i++){
  const h=i*H/5+.49
  glass(.115*W,.721*W,h,h+2.26,10,'919797','46596a')
  glass(-.368*W,.106*W,h,h+2.24,2,'939795','5a6870')
  wall(.115*W,h-.172,.721*W,.102,'807e7a',.153)
 }
 wall(.216*W,5.21,.408*W,.98,'38599d',.172)
 wall(.114*W,y,.744*W,3.97-y,'212429',.123)
 for(const u of [.04,.246,.394]){
  const w=(u===.394?.128:.192)*W
  wall(u*W,y+.214,w,2.358-y,'454a52',.157)
  wall(u*W,y+.243,w-.082,1.017,'777e87',.168)
  bar(u*W,y+.17,w+.122,.094,'191c21',.205)
 }
 wall(.114*W,2.87,.728*W,.923,'49494b',.163)
 bar(.114*W,3.79,.752*W,.125,'23252a',.324)
 glass(-.36*W,.194*W,y+.09,2.65,3,'3c4445','323737')
 doors(-.329*W,y+.078)
 bar(-.36*W,2.65,.204*W,.919,'e2ddd1',.139)
})
// East side. A pale panel field, gold trimmed lights, and a dark lobby.
frontage28(6336,'영등동 856-2',[5],({W,H,wall,bar,glass,doors,ground,step})=>{
 const y=ground(0)
 wall(0,-.27,W,H+.27,'c1b5ac')
 wall(.245*W,4.05,.51*W,H-4.05,'c6c4c2',.089)
 for(let n=0;n<9;n++)wall(.245*W,4.15+1.785*n,.51*W,.034,'959698',.097)
 glass(-.236*W,.038*W,1.53,H-1.25,1,'a08862','517674')
 for(let n=0;n<5;n++){
  const h=4.91+n*4.43
  for(const u of [-.122,.105,.233,.357])glass(u*W,1.204,h,h+2.04,1,'9b815a','7d999c')
  bar(-.236*W,h+.05,.983,.103,'a78e6e',.095,.127)
  glass(-.368*W,.105*W,h+.68,h+1.41,2,'906d4c','789897')
  for(const k of [.619,1.398])bar(-.368*W,h+k,.128*W,.115,'906a51',.296)
  wall(-.25*W,h-.369,.5*W,.057,'80786e',.09)
 }
 wall(.14*W,y,.72*W,4.138-y,'222226',.094)
 glass(.254*W,.331*W,y+.15,2.91,5,'3d4042','273033')
 glass(-.042*W,.189*W,y+.17,2.88,4,'414041','272c32')
 doors(-.064*W,y+.183,1.829);step(-.064*W,2.87)
 wall(-.056*W,2.985,.219*W,.712,'512e40',.162)
 bar(-.092*W,4.354,.216*W,.507,'284738',.168)
})
// Across Muwang-ro, facing north. West corner, three circular vents.
frontage28(7196,'어양동 638-7',[2],({W,H,wall,bar,glass,ground,doors,circle})=>{
 const y=ground(0)
 wall(0,-.27,W,H+.27,'ccc8bf')
 for(let k=1;k<8;k++)wall(0,1.94*k,W,.027,'aaa89f',.086)
 for(const u of [-.422,-.171,.101]){
  circle(u*W,H-1.645,.51,'aea89e',.116)
  circle(u*W,H-1.645,.368,'535652',.137)
 }
 for(let k=0;k<3;k++){
  const h=3.71+3.38*k
  glass(.336*W,.257*W,h,h+3.47,3,'47555a','2e4a50')
  if(k===1)glass(.015*W,.389*W,h,h+3.35,3,'474c4b','293942')
  for(const u of [-.412,-.273,-.119,.052]){
   if(k===1&&u>-.19)continue
   glass(u*W,(u===-.273||u===.052?1.448:.567),h+.474,h+2.55,1,'5b5e5a','60787b')
  }
 }
 glass(0,W-.53,y+.07,2.69,11,'404847','485363')
 doors(.295*W,y+.068)
 bar(.029*W,2.363,.883*W,.926,'37548b',.294)
 wall(.178*W,3.34,.594*W,1.635,'e4e1da',.175)
})
// East corner. Green square glazing, stone stair core, pink floral panels.
frontage28(7300,'어양동 650-1',[0],({W,H,wall,bar,glass,ground,doors,circle,label})=>{
 const y=ground(0)
 wall(0,-.29,W,H+.29,'a69583')
 glass(-.138*W,.651*W,3.19,H-.813,5,'58736d','4a827d')
 for(let k=1;k<=4;k++)wall(-.138*W,3.17+k*1.786,.65*W,.047,'35494a',.155)
 for(const h of [4.08,7.64])glass(.357*W,.151*W,h,h+1.884,2,'665f54','6d8980')
 for(const [u,h,r]of [[.065,9.16,.78],[-.346,6.03,.91],[-.111,7.32,.34]]){
  for(let k=0;k<5;k++)circle(u*W+cos(k*TAU/5)*r*.644,h+sin(k*TAU/5)*r*.644,r*.49,k%2?'c3829d':'cc93a4',.172)
  circle(u*W,h,.184,'f0dadc',.181)
 }
 glass(-.132*W,.649*W,y+.059,2.55,7,'272d30','383945')
 glass(.345*W,.217*W,y+.062,2.58,3,'332e29','3c3836')
 doors(-.104*W,y+.07)
 bar(-.131*W,2.349,.66*W,1.063,'322d32',.217)
 label('T WORLD',-.128*W,2.549,4.34,.664,'#efece9','#322d32')
 wall(-.129*W,4.377,.643*W,.81,'373235',.175)
 bar(-.129*W,H-.91,.657*W,.139,'6b9b73',.283)
})
