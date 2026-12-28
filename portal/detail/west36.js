// Only SBS is a title visible at the registered storefront. Keep the
// remaining clickable records on their own walls as small directory plates.
const sideSigns36=new Map([
 [1401,[7193,2,-.204]],[1403,[7194,1,-.275]],[1869,[7203,0,-.183]],[1868,[7203,2,-.242]],
 [1407,[7302,1,-.21]],[1410,[7303,1,-.22]],[1416,[7305,2,-.275]]
])
function alleyTenant36(meta,e,j,base){
 const row=sideSigns36.get(meta.idStore)
 if(!row||meta.index!==row[0]||j!==row[1])return false
 const sbs=meta.idStore===1416
 board(e,e.l*row[2],sbs?roofs[meta.index]-D.buildings[meta.index][4]+3.035:base+1.57,
  sbs?e.l*.399:min(3.02,e.l*.398),sbs?.899:.45,.337,
  {...meta,streetShop27:true,directory34:!sbs,siteText:sbs?'SBS 노래방':meta.txt,
   ink:'#fff9ed',bg:sbs?'#a03529':'#3e464b'})
 return true
}
function grille36(wall,u,y,w,h,n){
 for(let k=0;k<n;k++)wall(u+w*((k+.5)/n-.5),y,.032,h,'a7acaa',.177)
}
// The corner is chamfered. The vertical sign sits on the visible return.
frontage28(6314,'영등동 851-7',[1,2],({j,W,H,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.14,W,H-y+.14,'cac6bf')
 for(let n=1;n<11;n++)wall(0,n*1.103,W,.027,'a8a8a4',.086)
 if(j===2){
  glass(0,W*.913,8.32,10.12,4,'696665','516668')
  wall(0,4.71,.912*W,2.542,'9b9994',.121)
  for(const k of [-.46,.46])bar(W*k,4.36,.098,5.871,'54585a')
  wall(0,2.816,W,1.39,'e7e1df',.17)
  label('익산곱창',0,3.099,W*.72,.636,'#4a3434','#e7e1df')
  bar(0,2.69,W,.12,'332e2b',.265)
  glass(0,W-.3,y+.106,2.623,4,'393b38','473d35')
 }else{
  glass(0,W-.81,8.32,10.135,7,'626467','516475')
  glass(0,W-.73,4.29,6.884,5,'726d68','7c7a74')
  glass(0,W-.39,y+.092,2.72,6,'393b38','383b3c')
  bar(0,2.72,W,.237,'413736',.326)
  wall(0,3.018,W,1.061,'e3dfd9',.166)
  bar(.421*W,6.78,.675,4.144,'edc961',.282,.127)
 }
})
// Westward view past the stepped setback, toward the bathhouse.
frontage28(7193,'어양동 638-4',[2],({W,H,wall,ground,glass,bar})=>{
 wall(0,-.14,W,H+.14,'d5d2c9')
 for(const h of [4.06,8.048]){
  glass(0,W-.507,h,h+1.694,7,'868889','606366')
  bar(0,h+1.79,W,.15,'b1afaa',.16)
 }
 wall(0,ground(0),W*.947,2.654,'c1bfb6',.092)
})
frontage28(7200,'어양동 639-4',[0],({W,H,wall,glass,bar})=>{
 wall(0,2.618,W,H-2.618,'bb9485')
 for(const h of [4.104,7.972]){
  glass(0,W-.42,h,h+2.37,8,'5b5350','435158')
  wall(0,h-.228,W,.164,'946d63',.111)
 }
 bar(.066*W,2.679,.637*W,.245,'ae4951',.348)
})
// Low bands seen obliquely to the west. Leave the upper stories untouched.
frontage28(7194,'어양동 638-5',[1],({W,wall,glass,bar,ground})=>{
 const y=ground(0)
 wall(0,y-.08,W,12.497-y,'ccc6ba')
 for(let i=0;i<2;i++){
  const h=4.03+i*3.46
  glass(0,W-.94,h,h+1.67,7,'a0a29f','636764')
  bar(0,h-.44,W,.557,'cbc6b9',.197)
 }
 glass(0,.855*W,y+.08,2.59,4,'a9aaa5','727467')
 bar(0,3.291,W,.266,'a49a8f',.19)
})
frontage28(7201,'어양동 639-5',[0],({W,H,bar,wall,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.08,W,H-y+.08,'84695d')
 for(const h of [4.07,8.093]){
  glass(0,W-.89,h,h+2.509,9,'555252','566875')
  wall(0,h-.264,W,.264,'67544e',.118)
 }
 glass(0,W-.8,y+.084,2.743,5,'574b45','4e4c49')
 for(let k of [.166,.207])bar(k*W,y,.102,H-y,'9b9ca0',.141,.193)

})
frontage28(7195,'어양동 638-6',[1],({W,ground,bar,wall,glass,label})=>{
 const y=ground(0)
 wall(0,y-.15,W,11.6-y,'efe8dc')
 for(const [h,t] of [[4.361,'203866'],[8.064,'748695']]){
  glass(0,W-.37,h,h+2.421,12,'485565',t)
  wall(0,h-.245,W,.207,'ce8953',.148)
 }
 bar(.014*W,6.989,.565*W,1.222,'3a90b2',.178)
 label('박인성치과의원',.014*W,7.187,.535*W,.773,'#eedda9','#3a90b2')
 glass(-.232*W,.203*W,1.329,2.986,3,'484c47','323e41')
 grille36(wall,-.232*W,1.358,.201*W,1.589,17)
 for(const f of [-.454,.007,.226]){
  wall(W*f,y,1.02,2.55-y,'897f78',.096)
  wall(W*f,y+.086,.918,2.398-y,'c5c3b8',.107)
 }
 bar(0,3.433,W,.273,'c8c2b8',.349)
})
// Two storeys in the source footprint. Preserve that height.
frontage28(7202,'어양동 639-6',[0],({W,bar,ground,wall,glass,label})=>{
 const y=ground(0)
 wall(0,y-.117,W,10.09-y,'c9b7a4')
 for(const h of [4.619]){
  glass(0,W-.493,h,h+1.837,10,'79756e','5d676e')
  wall(0,h-.221,W,.189,'783e33',.13)
 }
 label('골 드 아 로 마',-.095*W,4.911,.462*W,1.175,'#e3d7b8','#4a4641')
 for(const f of [-.013,.285])glass(W*f,1.05,y+.087,2.55,1,'666561','4c4542')
 glass(.174*W,1.198,1.333,2.52,1,'5b514d','3e4548')
 grille36(wall,.174*W,1.34,1.18,1.15,7)
 bar(.281*W,2.715,.146*W,.46,'255f58',.371)
 bar(.242*W,3.245,W*.444,.097,'969b9c',.134,.135)
})
frontage28(7203,'어양동 639-7',[0,1,2,5],({j,W,H,bar,ground,wall,glass,label})=>{
 const y=ground(0)
 if(j===5){
  wall(.244*W,y-.17,W*.512,H-y+.17,'b1977f')
  for(const h of [4.13,7.921]){
   glass(.349*W,.102*W,h,h+1.461,2,'594e46','49878e')
   bar(.256*W,h-.983,.488*W,.668,'b49981',.249)
  }
  for(const a of [.349,.385])bar(a*W,2.181,.041,H-2.21,'b7b6b0',.049,.296)
  for(let n=0;n<21;n++)wall(.367*W,2.271+n*.435,.036*W,.041,'b7b6b0',.338)
  return
 }
 wall(0,y-.17,W,H-y+.17,'aea8a2')
 for(const h of [4.107,7.753]){
  if(j===2){
   glass(.23*W,.429*W,h,h+1.906,3,'464849','3e4b48')
   wall(-.174*W,h,.286*W,1.92,h>6?'534848':'e3bd52',.158)
  }else glass(0,.689*W,h,h+1.919,2,'55564f','536967')
 }
 if(j===2)label('노 래 방',.235*W,8.117,W*.354,.857,'#eeeede','#415d52')
 if(j===1)wall(0,8.262,.693*W,.811,'466458',.166)
 glass(0,W-.34,y+.132,2.596,j===2?7:3,'413f3f','3b3634')
 bar(0,2.566,W,.237,'443537',.191)
 bar(0,2.786,W,.946,'ba9869',.136)
 if(j===2)label('새벽시장',.247*W,2.908,.315*W,.703,'#5a2d25','#bb9a70')
})
frontage28(7309,'어양동 651-1',[6],({W,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.125,W,7.3-y,'aaa298')
 wall(0,y,W,3.423-y,'513932',.105)
 for(let k=1;k<22;k++)wall(0,k*.15,W,.024,'342c29',.122)
 wall(-.268*W,y,.455*W,1.12-y,'865842',.13)
 glass(-.186*W,.214*W,1.288,3.041,2,'c5bdae','686664',.14)
 wall(-.186*W,2.177,.207*W,.087,'cfad36',.206)
 bar(0,3.255,W,.292,'372c28',.259)
 wall(0,3.55,W,1.468,'dfb535',.178)
 label('병천 황토방 순대',0,3.759,W*.847,.968,'#5f342b','#dfb535')
 glass(-.028*W,W*.658,5.048,6.923,3,'595350','3e4c55')
})
// The pale open galleries east of the crossing. Only the visible levels.
function galleryWest36(g,n,paint,light){
 const {W,wall,bar,glass,ground}=g,y=ground(0)
 wall(0,y-.08,W,n*3.527+3.981-y,paint)
 glass(0,W*.936,y+.097,2.849,7,'978e83','766d67')
 for(let k=0;k<n;k++){
  const h=3.44+3.527*k
  wall(0,h,.919*W,3.098,'625955',.104)
  glass(0,W*.769,h+.109,h+2.588,6,'8b837b','77736e',.117)
  bar(0,h-.24,W,1.211,paint,.243,.145)
  bar(0,h+1.016,W,.046,light,.048,.273)
  for(let n=-3;n<=3;n++)wall(n*W*.138,h+.918,.048,.109,light,.262)
 }
 for(let k of [-1,1])bar(k*W*.474,y,.526,3.64+n*3.527-y,paint,.238,.16)
}
frontage28(7301,'어양동 650-2',[1],g=>{
 galleryWest36(g,3,'c79e8a','c5c5bc')
 g.wall(g.W*.153,3.004,.453*g.W,1.394,'9fba8a',.296)
})
frontage28(7302,'어양동 650-3',[1],g=>{
 galleryWest36(g,3,'dbccb4','c8c7c2')
 g.bar(.201*g.W,2.678,g.W*.491,.19,'c6c8c4',.284)
})
frontage28(7310,'어양동 651-2',[7],({W,H,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.09,W,H+.09-y,'bba384')
 glass(0,W-.59,9.236,10.958,6,'726c65','4c5c5e')
 glass(0,W-.73,y+.123,2.926,5,'655c4c','4e4741')
 bar(0,3.078,W,.413,'393533',.258)
 wall(0,3.641,W-.59,.983,'9a4f58',.128)
})
frontage28(7312,'어양동 651-4',[2,3],({j,W,H,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.095,W,H-y+.095,j===2?'a3694c':'88827f')
 if(j===3){
  for(let n=-1;n<=1;n++){
   const u=n*W*.331
   glass(u,W*.143,5.123,6.788,2,'393435','394149')
   bar(u,5.005,W*.166,.127,'3f4041',.17)
   wall(u-.111*W,6.558,.084,1.312,'6f6965',.102)
  }
  wall(-.089*W,y,W*.731,2.781-y,'514943',.132)
 }else{
  for(let n=0;n<12;n++)wall(0,3.007+n*.152,W,.022,'bd8467',.093)
  for(let u of [-.238,.248]){
   glass(u*W,.365*W,y+.1,2.949,3,'312f30','535448')
   glass(u*W,.367*W,5.273,7.193,3,'2f2c29','454748')
  }
  wall(.302*W,y+.124,W*.123,2.562-y,'43714f',.166)
 }
})
frontage28(7303,'어양동 650-4',[1],g=>{
 galleryWest36(g,2,'acaaa3','a7a8a6')
 g.bar(-.146*g.W,2.965,.53*g.W,.214,'9e9b90',.393)
})
frontage28(7304,'어양동 650-5',[0],({W,wall,glass,ground,label,bar})=>{
 const y=ground(0)
 wall(0,y-.128,W,12.492-y,'928e89')
 wall(-.074*W,y+.089,.737*W,2.764-y,'e7ac28',.168)
 glass(.367*W,.176*W,y+.078,2.851,2,'43403d','4f4d45')
 for(let n=0;n<2;n++){
  const h=3.36+4.084*n
  wall(0,h,.911*W,3.381,'554c4a',.098)
  bar(0,h-.247,W,.984,'938f8c',.281)
  bar(0,h+1.369,W,.049,'c1bfba',.052,.214)
  for(let k=-5;k<=5;k++)wall(W*k*.084,h+.602,.057,.767,'bdbdbb',.217)
  wall(-.026*W,h+.403,.68*W,1.929,n?'d2ac74':'e0d2ab',.247)
 }
 label('MARLEY COFFEE',-.026*W,4.315,.59*W,.914,'#68523c','#e0d2ab',.305)
 for(const u of [-.441,-.404])bar(u*W,y,.042,12.23-y,'c8c4bb',.044,.244)
 for(let n=0;n<19;n++)wall(-.4225*W,.401+n*.567,W*.037,.047,'c8c4bb',.263)
})
frontage28(7305,'어양동 650-6',[2],({W,wall,glass,bar,ground,circle})=>{
 const y=ground(0)
 wall(0,y-.136,W,12.125-y,'b7aa99')
 for(let k=0;k<2;k++){
  const h=4.331+3.966*k
  for(const u of [-.337,0,.337]){
   glass(u*W,2.147,h,h+1.924,2,'484647','667979')
   if(k)wall(u*W,h+.638,2.029,1.176,'a45068',.167)
  }
 }
 wall(.263*W,y,.456*W,2.661-y,'bcb6a6',.132)
 wall(.376*W,y,.973,2.17-y,'989991',.153)
 glass(-.243*W,.489*W,y+.089,2.486,4,'252c31','bab7a9')
 for(const k of [0,1,2])bar(-.242*W,2.361+.151*k,W*.488,.163,'263237',.127+.078*k,.148)
 wall(-.27*W,2.951,W*.434,1.022,'9e3629',.174)
 bar(.252*W,2.701,.47*W,.112,'766f63',.282,.145)
 for(let [u,h] of [[1.117,2.805],[1.117,3.637],[2.104,2.805],[3.229,2.805],[4.333,2.805]]){
  bar(u,h,.941,.764,'d3d2ca',.258,.152)
  circle(u,h+.382,.278,'55595b',.293)
 }
})
