// Wall coordinates increase to the left in a direct street view.
// Only photographed portions are covered. Store IDs remain on their original floor and face.
frontage28(5786,'영등동 770-2',[3],({W,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.15,W,4.6,'636367')
 for(const k of [-1,1]){
  const u=W*k*.287
  glass(u,W*.389,y+.103,y+3.32,4,'a4a6a3','394e56')
  bar(u,y+3.325,W*.393,1.025,'666566')
  label('kt',u,y+3.395,1.664,.843,'#ffffff')
 }
 wall(0,y,W*.156,4.391,'31303a',.154)
 bar(0,y+2.8,W*.146,.12,'d85854',.06,.173)
})
frontage28(5787,'영등동 770-3',[5],({W,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.15,W,7.884,'c1b3a2')
 for(const [u,w,name,c] of [[.26,.417,'Papageno','732830'],[-.187,.438,'P A R K L A N D','464445']]){
  glass(u*W,w*W,y+.13,y+2.923,5,'454243','36373a')
  bar(u*W,y+2.93,w*W,1.03,c)
  label(name,u*W,y+3.126,w*W*.863,.651,'#e8d8b3')
 }
 wall(0,y+4,W,1.179,'253852',.132)
 wall(0,y+5.179,W,2.364,'daa969',.131)
 for(let k=-5;k<=5;k++)wall(W*k/11,y+5.179,.04,2.364,'7f6145',.155)
 label('스터디카페',-.087*W,y+5.58,8.3,1.427,'#533d33')
 label('PREMIUM STUDY CAFE',0,y+4.577,8.4,.42)
})
frontage28(5788,'영등동 770-4',[2],({W,wall,bar,label,ground,glass,circle})=>{
 const y=ground(0)
 wall(0,y-.1,W,6.912,'d8d5cb')
 glass(0,W-.38,y+.064,y+2.946,9,'292931','394145')
 glass(0,W-.42,y+4.2,y+6.74,6,'625d5e','587c80')
 wall(.381*W,y+2.879,.234*W,1.348,'edeae8',.175)
 label('OLENS',.381*W,y+3.135,2.334,.682,'#786a80')
 wall(-.115*W,y+2.879,.756*W,1.348,'24252a',.184)
 for(const u of [.081,.184]){
  circle(u*W,y+3.56,.561,'dddcd6',.203)
  circle(u*W,y+3.56,.474,'24252a',.214)
 }
 bar(.132*W,y+3.61,.23,.08,'d6d6d6',.05,.214)
 label('제누네안경',-.194*W,y+3.271,4.96,.651)
})
frontage28(5789,'영등동 770-5',[0],({W,H,wall,bar,label,ground,glass,doors,circle,point})=>{
 const y=ground(0)
 wall(0,y-.15,W,H-y+.052,'343842')
 glass(.116*W,W*.526,y+.121,y+3.12,7,'101f2b','253944')
 doors(.13*W,y+.16,1.97,'1f292e')
 glass(-.395*W,.104*W,y+.08,y+3.24,2,'333138','293132')
 wall(.066*W,y+3.019,W*.716,1.167,'172732',.178)
 bar(.102*W,y+3.05,W*.602,.199,'1563a3',.096,.18)
 circle(.344*W,y+3.603,.461,'238bc4',.221)
 circle(.344*W,y+3.588,.277,'2f434a',.234)
 label('원광새마을금고  영등지점',.022*W,y+3.426,.483*W,.573)
 // Alternating long and short strip windows with a diagonal aluminium lattice.
 const line=(u,a,v,b)=>{
  const norm=.046/Math.hypot(v-u,b-a),x=(b-a)*norm,t=(u-v)*norm
  quad(point(u+x,a+t,.124),point(v+x,b+t,.124),point(v-x,b-t,.124),point(u-x,a-t,.124),swatch('a9abad'),1,-1)
 }
 for(let r=0;r<4;r++){
  const v=4.421+r*3.207
  for(let k=0;k<3;k++){
   const u=.085*W+(k-1)*.261*W
   wall(u,v,.237*W,1.24,'969798',.1)
   wall.pane(u,v+.065,.237*W-.123,1.105,'26343c',.116)
  }
  const p=-W*.408,m=-(r%2?.393:.326)*W
  wall(m,v+.223,1.521,.821,'acadb0',.1)
  wall.pane(m,v+.295,1.391,.67,'26343c',.117)
  if(r<3){
   for(const k of [-1,1])line(k*.266*W,v+1.25,k*.15*W,v+3.22)
   line(m,v+1.04,r%2?p+1.36:p,v+3.425)
  }
 }
 wall(.063*W,H-1.597,W*.77,1.451,'175594',.108)
 label('원광새마을금고',.063*W,H-1.379,W*.569,.918)
})
frontage28(5790,'영등동 770-6',[3],({W,wall,bar,label,glass,ground})=>{
 // Leave the eastern part behind B5791 alone.
 const y=ground(0),u=-W*.161,w=W*.629
 wall(u,y-.15,w,8.261,'76797c')
 glass(u,w-.56,y+.126,y+3.19,7,'212b32','3d4449')
 bar(u,y+3.205,w,1.008,'ba2633')
 label('BURGER KING',u,y+3.346,w*.781,.706)
 glass(u,w-.57,y+4.38,y+7.772,5,'282b30','373e42')
 label('304 COFFEE',u-.207*W,y+5.376,2.784,.934,'#48392a','#e3dac1')
})
frontage28(5791,'영등동 770-7',[0],({W,H,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.154,W,H-y-.016,'d5d3c9')
 glass(0,W-.33,y+.093,y+3.33,7,'333539','404850')
 glass(.402*W,W*.15,y+4.376,H-.951,2,'242d38','24384b')
 for(let n=0;n<4;n++){
  const v=4.359+3.718*n
  glass(-.095*W,.768*W,v,v+3.658,7,'374657','28536a')
  bar(-.095*W,v+3.544,.773*W,.174,'a13c54')
 }
 label('MRI  CT',-.247*W,5.12,W*.404,.904,'#dcdc78','#285849')
 label('사 고 력 수 학',-.022*W,12.93,W*.511,.835,'#d9b676')
 for(let n=-1;n<2;n++)wall.pane((-.105+n*.244)*W,H-2.294,1.056,1.338,'536677',.109)
})
frontage28(5793,'영등동 770-9',[0],({W,wall,bar,label,ground,glass,doors,step})=>{
 const y=ground(0)
 wall(0,y-.124,W,9.771,'e7e6e1')
 for(const [u,w,t,b,c] of [[.313,.35,'GS25','293041','#f7fbff'],[-.042,.32,'','e1dfdd'],[-.338,.263,'SUBWAY','0a753b','#ffda47']]){
  glass(u*W,w*W-.091,y+.077,y+2.97,5,'29363e','3b515a')
  bar(u*W,y+2.985,w*W,.959,b)
  if(t)label(t,u*W,y+3.08,w*W*.8,.719,c)
 }
 doors(-.037*W,y+.099,1.831,'cfceca');step(-.037*W,2.01)
 wall(0,y+4.021,W,.721,'008479',.133)
 wall(0,y+4.791,W,1.861,'287f82',.138)
 wall(0,y+6.758,W,2.539,'edecef',.136)
 label('하나증권',0,y+5.117,9.387,1.144)
 label('유유치과',0,y+7.018,9.614,1.766,'#293c68')
})
frontage28(5794,'영등동 770-10',[0],({W,wall,bar,label,ground,glass,doors,step,circle})=>{
 const y=ground(0),l=.141*W,r=-.279*W
 wall(0,y-.154,W,13.951,'afa69c')
 wall(.427*W,y,.129*W,6.771,'302b2c',.123)
 for(const [u,w]of [[l,.389],[r,.314]]){
  glass(u,W*w,y+.092,y+3.094,5,'6e7273','385361',.114)
  doors(u+.613,y+.132,1.573,'858787');step(u,W*w)
 }
 wall(r,y+3.092,W*.422,1.682,'dfd7d0',.159)
 for(let k=0;k<14;k++)wall(r,y+3.12+.119*k,W*.422,.013,'b9b2ab',.17)
 circle(r+1.451,y+3.939,.424,'ab3148',.196)
 label('LG U+',r-.388,y+3.612,2.527,.737,'#ffffff')
 bar(l,y+3.391,.425*W,1.367,'154680')
 label('우리은행',l+.451,y+3.736,4.711,.732)
 for(let k=0;k<2;k++){
  const v=y+4.867+3.593*k
  glass(-.043*W,W*.769,v,v+2.156,6,'355059',k?'325c70':'276069')
  bar(-.043*W,v+2.171,.768*W,1.313,k?'252124':'1f508f')
 }
 label('우리은행  WOORI BANK',-.037*W,y+7.251,9.824,.846)
 label('연어판다',-.105*W,y+10.767,5.379,1.034,'#eee1ca')
 wall(-.043*W,y+12.099,.767*W,1.721,'367888',.123)
 label('강 남 치 과',-.043*W,y+12.497,7.115,1.098)
})
// Keep the previously observed side street faces and the clickable directory.
if(!shopModel25.get(5795)?.walls.has(10)||shopModel25.get(5795).walls.has(4))throw Error('770-11 sides')
frontage28(5795,'영등동 770-11',[4],({W,wall,bar,label,ground,glass})=>{
 const y=ground(0)
 wall(0,y-.14,W,8.124,'a5a6a7')
 for(const s of [-1,1]){
  const u=.245*s*W
  glass(u,W*.471,y+.086,y+2.984,4,'e0dfdb','485661')
  bar(u,y+2.986,W*.486,1.341,s<0?'e5e4e3':'ebe3d6')
  label(s<0?'O’NEILL':'Kodak',u,y+3.321,W*.32,.739,s<0?'#222026':'#b32a34')
 }
 glass(0,W-.354,y+4.409,y+7.741,7,'363b43','4b5d6b')
},extraWest37)
frontage28(6164,'영등동 833-15',[9],({W,H,wall,bar,label,ground,glass})=>{
 const y=ground(0)
 wall(0,y-.136,W,H-y-.09,'e4e5e0')
 glass(0,W-.414,y+.16,y+4.012,10,'d9dddc','345561')
 wall(0,4.839,W,9.712,'465764',.115)
 for(let j=0;j<10;j++){
  const u=(j-4.5)*W/10
  for(let k=0;k<3;k++)wall.pane(u,4.881+k*3.196,W/10-.045,3.146,['244658','355f79','5c8297'][k],.139)
 }
 bar(0,4.664,W,.19,'e6e6e4',.181)
 bar(0,14.592,W,.121,'bdc6ca')
 label('NH',W*.151,4.064,1.932,.68,'#175d94')
})
frontage28(6186,'영등동 837-1',[6,7],({j,W,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.15,W,21.922,'bdb2a8')
 for(let k=0;k<5;k++){
  const v=y+.151+k*4.101
  glass(0,W-.526,v,v+3.84,j===6?6:4,'5a6669',k===4?'79adb6':'578991')
  bar(0,v+3.91,W,.168,'8c7971')
 }
 wall(0,y+4.265,W-.48,1.015,'dabb6a',.171)
 wall(0,y+8.526,W-.48,2.822,'efedea',.157)
 label('본 안과',-.032*W,y+9.096,j===6?7.01:4.61,1.253,'#2d424c')
 const a=W*.339
 wall(a,y+9.273,1.077,.358,'3c9186',.181)
 wall(a,y+8.919,.347,1.069,'3c9186',.181)
 if(j===6)label('휘트니스 헬스',0,y+20.876,9.26,.758,'#45403b')
})
frontage28(6187,'영등동 837-2',[0],({W,H,wall,bar,label,ground,glass,doors})=>{
 const y=ground(0)
 wall(0,y-.12,W,H-y-.076,'d5d1c7')
 for(const [u,c] of [[.299,'413938'],[.005,'e7e5de'],[-.271,'dbb449']]){
  glass(u*W,W*.262,y+.108,y+3.419,4,'585855','384247')
  bar(u*W,y+3.469,W*.272,1.569,c)
 }
 doors(.009*W,y+.117,1.914,'dbd8d3')
 label('안경매니져',.008*W,y+3.794,W*.209,.949,'#544e45')
 label('프라자약국',-.271*W,y+3.808,W*.227,.95,'#45352d')
 for(const k of [-1,1])label('약',W*(-.271+k*.083),y+1.829,1.213,1.417,'#be272a')
 for(let n=0;n<4;n++){
  const v=5.634+4.409*n
  for(let k=-3;k<=3;k++){
   const u=k*W*.133
   wall(u,v,W*.105,2.761,'393934',.118)
   if(!n)wall(u,v+.263,W*.103,2.284,'bad284',.136)
   else wall.pane(u,v+.113,W*.1,2.553,n===1?'bac8d0':'6c8b97',.131)
  }
 }
 bar(0,8.632,W-.719,1.297,'333132')
 label('우리들 안과 의원  2F',0,8.846,11.866,.827)
 label('요양   보호사   교육원',0,10.579,9.548,1.531,'#ab364d','#edebe7')
})
frontage28(6188,'영등동 837-3',[0],({W,H,wall,bar,label,ground,glass})=>{
 const y=ground(0)
 wall(0,y-.129,W,H-y-.082,'cecfca')
 glass(0,W-.584,y+.076,y+3.709,9,'dddcd6','709098')
 bar(0,y+3.629,W-.607,1.035,'0c887d')
 label('KEB하나은행',W*.09,y+3.749,6.914,.783)
 for(let k=0;k<6;k++){
  const v=4.86+k*3.975
  glass(0,W-.765,v,v+3.811,9,'344d50','365f64')
  bar(0,v+3.757,W-.712,.219,k===3?'c57b72':'9c938e')
 }
 wall(0,15.132,W-.715,2.513,'e8e3dc',.166)
 wall(0,14.401,W-.72,.709,'d09256',.17)
 label('웅진씽크빅',0,15.397,9.51,1.512,'#424a4a')
 for(let k=-3;k<=3;k++)wall.pane(W*.137*k,H-2.544,W*.079,1.943,'627679',.114)
})
frontage28(6189,'영등동 837-4',[2],({W,H,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 for(const k of [-1,1]){
  const u=k*W*.249
  wall(u,y-.113,W*.498,H-y+.016,k>0?'d4d4cc':'47494b')
  glass(u,W*.465,y+.069,y+3.223,5,k>0?'d4d3cc':'252627','31383a')
  bar(u,y+3.233,W*.495,.978,k>0?'deded8':'454547')
 }
 label('MLB',-.242*W,y+3.369,3.472,.757)
})
// Eastern shop windows of the corner, with just the photographed green return to the north.
frontage28(6143,'영등동 831-2',[0,1],({j,W,wall,bar,label,glass,ground,doors})=>{
 const y=ground(0)
 if(j===0){
  wall(W*.461,y-.088,W*.073,4.554,'3c9455',.126)
  bar(W*.46,y+4.171,W*.079,.233,'235738')
  for(let k=-1;k<=1;k++)wall(W*(.461+k*.019),y+.05,.046,4.086,'276842',.166)
  bar(.461*W,y+.019,.074*W,.089,'595950')
  return
 }
 wall(0,y-.137,W,15.711,'547672')
 glass(0,W-.618,y+4.428,y+15.444,19,'516b6f','749f9b')
 for(let k=0;k<3;k++)wall(0,y+7.095+k*3.081,W-.598,.064,'496465',.162)
 for(const [u,w,c]of [[.379,.226,'1a3f68'],[.17,.181,'e7dfd3'],[-.109,.226,'dfba60'],[-.345,.213,'3e8a54']]){
  wall(u*W,y-.044,w*W,4.392,c,.113)
  glass(u*W,w*W-.687,y+.114,y+3.155,5,'3f3e38','38474b',.134)
 }
 label('봄봄',.379*W,y+3.371,3.711,.738)
 for(const u of [-.036,-.16])label('약',W*u,y+1.828,1.36,1.366,'#d74647')
 doors(-.355*W,y+.123,1.759,'526558')
 bar(-.345*W,y+3.053,.205*W,.347,'973939',.477)
 label('본죽 & 비빔밥',-.345*W,y+3.532,5.57,.602)
 label('이비인후과',-.148*W,y+6.273,6.887,1.084)
 label('미서울치과',.253*W,y+10.316,9.121,1.342,'#f1d8d5','#5a4b50')
})
frontage28(6141,'영등동 830-7',[11,10],({W,j,wall,bar,label,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.141,W,14.111,'e4e1d8')
 glass(0,W-.449,y+.095,y+3.205,j===11?5:3,'5a5a57','47565c')
 bar(0,y+3.125,W,1.424,'e5e4df')
 label('이브통신',0,y+3.537,W*.638,.752,'#36394b')
 for(let k=0;k<2;k++)glass(0,W-.347,4.602+4.179*k,8.471+4.179*k,j===11?6:4,'3d5151','41636b')
 wall(0,8.121,W-.336,3.522,j===11?'313b41':'e1e0db',.157)
 label('PC',0,8.768,3.199,1.761,j===11?'#ecece5':'#292d2e')
})
frontage28(6157,'영등동 833-1',[5],({W,wall,bar,ground,glass})=>{
 const y=ground(0)
 wall(0,y-.12,W,14.54,'b8a08a')
 glass(0,W-.734,y+.153,y+3.073,7,'625650','37484d')
 for(let k=0;k<3;k++)glass(.117*W,W*.648,4.559+3.434*k,6.347+3.434*k,4,'453f3b','3e5054')
 bar(0,y+3.314,W-.2,.604,'555251')
})
function muwangTenant38(meta,e,j,base){
 const b=meta.index
 if(![5786,5787,5788,5790,5791,5793,5794,6187,6189,6143].includes(b))return false
 if(!shopModel25.get(b).walls.has(j))return false
 const list=F.shops[b].filter(v=>v[0]===j&&v[1]===meta.fl)
 const k=list.findIndex(v=>v[2]===meta.idStore)
 if(k<0)return false
 const w=min(2.918,e.l*.649/list.length)
 board(e,(k-(list.length-1)/2)*(w+.117),base+1.21,w,.379,.354,
  {...meta,directory34:true,streetShop27:true,siteText:meta.txt,ink:'#f5f2ea',bg:'#393b3e'})
 return true
}
