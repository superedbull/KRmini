// The dated photographs and footprint-to-wall matches are in audit/east36.md.
// Suppress only boards that would cover a photographed wall. Keep source records.
function eastSign36(meta,face,j){
 const i=meta.index,id=meta.idStore
 if(i===21372&&j===4&&[4647,4906].includes(id)||
    i===21479&&j===2&&[4343,7485,8230].includes(id)||
    i===21482&&j===1&&id===6728||i===21486&&j===1&&id===6315||
    i===20429&&j===0&&id===6652||i===21447&&j===2&&id===8206)return true
 let u,y,w,h,siteText,ink
 if(i===21388&&j===6&&id===7009){
  j=2;u=.148;y=2.867;w=.398;h=.817;siteText='유한';ink='#effaf9'
 }else if(i===21443&&j===2&&id===7683){
  u=.153;y=2.745;w=.459;h=.497;siteText='익산냉동';ink='#f8fbf3'
 }else return false
 const e=sectionOf(face,j)
 board(e,e.l*u,roofs[i]-D.buildings[i][4]+y,w*e.l,h,.309,
   {...meta,streetShop27:true,siteText,ink})
 return true
}
function eastLight36({wall,bar},u,b,w,h,n,frame='252e33',pane='44545a',split=0){
 wall(u,b,w,h,frame,.117)
 const d=(w-.06)/n
 for(let k=0;k<n;k++){
  const x=u+d*(k+.5-n/2)
  wall(x,b+.064,d-.061,h-.123,k%2?pane:'50626b',.133)
  wall(x-d*.5+.046,b+.069,.019,h-.137,'809193',.142)
 }
 if(split)wall(u,b+h-split,w,.063,frame,.153)
 bar(u,b-.037,w+.043,.085,frame,.121,.087)
}
function eastRoll36({wall,bar},u,y,w,h,c='a3a7a8'){
 wall(u,y,w,h,'51595e',.104)
 wall(u,y+.071,w-.138,h-.114,c,.117)
 for(let t=y+.182;t<y+h-.051;t+=.132)wall(u,t,w-.132,.018,'797f82',.131)
 bar(u,y+h-.021,w+.05,.106,'727a7c',.127,.091)
}
function eastCourses36({wall},w,b,t,c='934d3e',join='763e34',pitch=.179){
 wall(0,b,w,t-b,c)
 for(let y=b+.083;y<t;y+=pitch)wall(0,y,w,.013,join,.086)
}
// 69. Windowed corner and unlettered return. Do not attach the old
// hearing-aid or pharmacy IDs to different lettering.
frontage28(21372,'마동 354-10',[4,3,2],g=>{
 const {W,j,wall,bar,ground,label}=g
 const y=ground(0)
 if(j===4){
  eastCourses36(g,W,-.39,5.37,'a8aeae','727a7d',.146)
  wall(-.331*W,y-.12,W*.171,2.528,'24282a',.107)
  wall(-.331*W,y+.037,W*.147,2.282,'888a85',.122)
  return
 }
 wall(0,-.432,W,6.392,'2c2b2c')
 eastLight36(g,0,.533,W-.295,1.804,j===3?4:2,'262828','444949')
 for(let f of [-.474,.474])bar(f*W,y-.207,.204,2.735-y,'272a2d',.151,.072)
 bar(0,2.394,W,1.468,'d5d6d1',.176,.087)
 bar(0,2.338,W,.066,'929897',.209,.073)
 eastLight36(g,0,3.981,W-.262,1.824,j===3?5:2,'3b4546','648295')
 if(j===3){
  label('현대오디나',.161*W,2.899,W*.403,.719,'#30363c')
  label('보청기클리닉',-.271*W,2.823,W*.351,.493,'#5a605d')
  wall(0,2.731,W*.78,.029,'474d4d',.268)
 }
})
// 129. The green corner board and the roller are in the lane.
frontage28(21388,'마동 356-6',[1,2,3],g=>{
 const {W,H,j,wall,bar,ground,label}=g
 wall(0,-.349,W,H+.349,'94897b')
 if(j===1){
  eastRoll36(g,0,ground(0)-.11,W-.248,2.544,'a2a6aa')
  bar(0,2.408,W,.316,'babcbf',.214,.086)
  return
 }
 eastLight36(g,0,ground(0)+.061,W-.159,2.238,j===2?2:1,'5e5a54','455355')
 for(let k=0;k<2;k++)wall(0,.18+k*.129,W-.163,.128,k?'8f4132':'557032',.154)
 bar(0,2.623,W-.057,1.25,'196254',.126,.098)
 if(j===2){
  for(let k of [-1,1])label('약',k*W*.234,1.273,.915,.815,'#9a2630')
  label('약',-.141*W,2.86,W*.155,.818,'#98232b')
  label('국',-.327*W,2.86,W*.167,.818)
 }
})
// The three units opposite the service station. Positions follow the
// sidewalk, not the order of business numbers.
frontage28(21479,'마동 365-3',[2],g=>{
 const {W,H,wall,bar,ground,doors}=g
 eastCourses36(g,W,-.396,H,'cdcbc5','b4b4b0',.267)
 for(let n=1;n<39;n++)wall((n/39-.5)*W,-.341,.016,H+.323,'afafaa',.091)
 for(let s of [-1,1]){
  const u=s*W*.236
  for(let h of [4.032,7.093])eastLight36(g,u,h,W*.351,1.632,4,'4d5151','536670')
  eastLight36(g,u,ground(u),W*.398,2.725,4,'6a6966','394746',.512)
  doors(u+s*.886,ground(u+s*.886)+.123,1.429,'747a7c')
  bar(u,2.804,W*.422,.89,s===1?'f2e8d9':'39727e',.141,.081)
 }
 for(let u of [-.471,0,.471])bar(u*W,-.353,.339,H+.304,'bfbdb7',.111,.084)
})
frontage28(21482,'마동 365-5',[1],g=>{
 const {W,H,wall,bar,ground,doors,label}=g
 eastCourses36(g,W,-.394,H,'8f413c','763533')
 for(let k=0;k<2;k++){
  const u=W*(k===0?-.104:.249)
  eastLight36(g,u,4.476,.235*W,1.293,4,'463233','839da3')
  if(k===0)label('나주교회',u,4.861,.197*W,.386,'#293e4c')
  eastLight36(g,u,ground(u),W*.299,2.611,4,'393733','394743',.481)
  doors(u,ground(u)+.116,1.353,'777a71')
 }
 bar(.249*W,2.693,W*.356,1.022,'355139',.13,.086)
 label('백세건강원',.247*W,2.948,W*.279,.446)
 bar(.248*W,2.33,W*.279,.31,'404344',.436,.083)
 bar(-.108*W,2.66,W*.326,1.109,'9f393c',.124,.092)
 label('막걸리나라',-.108*W,3.054,W*.273,.5)
 wall(-.108*W,2.339,W*.275,.386,'ba7450',.146)
 wall(-.372*W,-.12,.151*W,3.026,'332733',.103)
 wall(-.372*W,2.08,.165*W,1.213,'c8cedb',.149)
 label('나주',-.365*W,2.707,1.011,.437,'#253960')
 label('교회',-.395*W,2.18,1.005,.426,'#253960')
})
frontage28(21484,'마동 365-7',[4,0],g=>{
 const {j,W,H,wall,bar,ground,label}=g
 eastCourses36(g,W,2.835,H,'ad9e90','767470',.162)
 for(let k=1;k<14;k++)wall((k/14-.5)*W,2.871,.018,H-2.88,'cbc2b4',.088)
 for(let b of [3.957,6.853,9.583]){
  eastLight36(g,0,b,W*.489,1.308,2,'d1d0c2','586465')
  bar(0,b+1.346,W*.562,.136,'8ba64f',.152,.087)
  bar(0,b+.291,W*.474,.043,'bbbcb4',.071,.201)
 }
 const y=ground(0)
 wall(0,y-.17,W,2.786-y,'373b3b')
 for(const k of [-1,1])bar(k*W*.445,y-.182,.339,2.823-y,'767879',.18,.099)
 bar(0,2.501,W,.497,'848687',.148,.099)
 if(j===0)label('에코빌',0,2.603,W*.412,.253,'#e5c17d')
})
frontage28(21486,'마동 365-9',[1],g=>{
 const {W,H,wall,bar,ground}=g
 eastCourses36(g,W,-.352,H,'944d3e','6f3a31')
 for(let k of [-1,1]){
  const u=k*W*.223
  eastLight36(g,u,4.345,W*.302,1.384,3,'3c3835','576266')
  eastLight36(g,u,ground(u),W*.374,2.49,3,'433b37','4c5355',.562)
  bar(u,2.64,W*.414,.863,k===1?'e8deb6':'e4ded5',.131,.077)
 }
 bar(0,6.289,W,.203,'69342d',.108,.062)
})
// The two eastern units along the side lane of Seodong-ro 151.
frontage28(21432,'마동 362-1',[2],g=>{
 const {W,H,wall,bar,ground}=g
 wall(0,-.47,W,H+.47,'414a54')
 for(let k=1;k<23;k++)wall((k/23-.5)*W,2.992,.043,H-3.016,'626a71',.096)
 for(let k of [-1,0,1])eastLight36(g,k*W*.283,4.03,W*.117,1.297,2,'24292e','687074')
 eastRoll36(g,-.027*W,ground(-.027*W)-.04,W*.337,2.894)
 eastLight36(g,.306*W,ground(.306*W),W*.271,2.969,3,'353c43','304549')
 eastLight36(g,-.337*W,ground(-.337*W),W*.158,2.619,2,'292929','443937')
 bar(0,2.958,W,.101,'555e66',.143,.074)
})
frontage28(21433,'마동 362-2',[2,1,0],g=>{
 const {j,W,H,bar,wall,ground}=g
 const y=ground(0)
 wall(0,-.574,W,H+.574,'a95536')
 for(let k=1;k<Math.floor(W/.144);k++)
  wall(-W/2+k*.144,2.477,.027,H-2.477,'80452d',.099)
 for(let h of [2.537,2.887,3.239,3.58])wall(0,h,W,.031,'bb724c',.103)
 if(j===0){
  wall(0,y-.061,W-.379,2.529-y,'979a9a',.115)
  eastLight36(g,-.133*W,1.37,W*.464,.599,1,'e3e4df','526069')
  bar(0,2.493,W,.103,'73787a',.133,.069)
 }else{
  const bays=j===2?2:1,w=W/bays
  for(let k=0;k<bays;k++){
   const x=(k+.5-bays*.5)*w,b=ground(x)
   eastRoll36(g,x,b-.157,w-.251,2.627-b,'dadad5')
  }
  if(j===1)wall(.371*W,1.712,.29,.205,'315575',.143)
 }
})
// Facing pairs looking east along Jungang-ro 33-gil.
frontage28(20431,'마동 98-14',[1],g=>{
 const {W,H,wall,bar,ground,label,doors}=g
 eastCourses36(g,W,-.695,H,'824835','69382c',.15)
 for(let k of [-1,1]){
  const u=k*W*.23,b=ground(u)
  eastLight36(g,u,5.357,.402*W,1.437,4,'382d25','777772')
  if(k===1){
   eastRoll36(g,u,b-.137,W*.416,2.906-b,'b2b3b2')
   wall(u,2.908,.429*W,.748,'e1ded9',.14)
   label('서광건설',u,3.101,.277*W,.423,'#393d57')
  }else{
   eastLight36(g,u,b-.145,W*.394,2.93-b,3,'373830','305451')
   doors(u,b+.109,1.57,'48463a')
   bar(u,3.117,.391*W,.927,'e2e0dc',.113,.089)
   label('선진이엔씨',u,3.431,.302*W,.447,'#285942')
   wall(u,3.172,.143*W,.167,'893135',.213)
  }
 }
 bar(0,H-.279,W,.246,'ad997c',.199,.082)
})
frontage28(20430,'마동 98-13',[2],g=>{
 const {W,H,wall,bar,ground,doors}=g
 eastCourses36(g,W,-.455,H,'824431','60342c')
 for(let k of [-1,0,1]){
  const u=k*W*.307
  eastLight36(g,u,4.913,.205*W,1.492,2,'513d2e','667074')
  eastLight36(g,u,ground(u),W*.261,2.859,2,'44372d','474c41',.39)
 }
 bar(0,H-.692,W,.654,'53836b',.23,.082)
 bar(0,H-.106,W,.139,'3a6359',.26,.093)
 doors(-.307*W,ground(-.307*W)+.118,1.429,'443831')
})
frontage28(20429,'마동 98-1',[0],g=>{
 const {W,H,wall,bar,ground}=g
 eastCourses36(g,W,-.924,H,'8b543d','75442d',.21)
 wall(0,-.817,W*.797,2.876,'473d34',.103)
 for(let k of [-1,0,1])eastLight36(g,k*W*.256,3.211,W*.225,1.709,2,'654f3a','837468')
 bar(0,3.034,W*.794,.202,'8d6e51',.28,.072)
 bar(0,4.89,W*.811,.139,'694f3b',.214,.074)
})
frontage28(21443,'마동 362-9',[2],g=>{
 const {W,wall,bar,ground}=g
 wall(0,-.355,W,4.018,'714536')
 eastRoll36(g,-W*.21,ground(-W*.21)-.082,W*.496,2.57,'c3c1b9')
 for(let y of [.902,1.935])wall(-W*.21,y,W*.481,.057,'b6986d',.143)
 eastLight36(g,W*.267,ground(W*.267),W*.322,2.428,3,'342d2a','302f2a')
 bar(.153*W,2.519,W*.628,.941,'a1473f',.152,.076)
 bar(-.31*W,2.52,W*.28,.941,'ddd9c8',.152,.076)
})
frontage28(21445,'마동 362-11',[2],g=>{
 const {W,H,wall,bar,ground,doors}=g
 wall(0,-.393,W,H+.393,'303741')
 for(let k=1;k<21;k++)wall((k/21-.5)*W,2.806,.073,H-2.823,'4c525c',.097)
 for(let k of [-1,1])eastLight36(g,W*.278*k,4.012,W*.168,1.519,2,'293035','38454c')
 eastLight36(g,-.174*W,ground(-.174*W),W*.527,2.584,5,'203650','253849',.516)
 eastLight36(g,.283*W,ground(.283*W),W*.314,2.573,3,'27292d','333c3f',.59)
 doors(.28*W,ground(.28*W)+.104,1.737,'27292d')
 bar(0,2.671,W,.123,'505457',.119,.078)
})
frontage28(21447,'마동 362-13',[2],g=>{
 const {W,H,wall,bar,ground}=g
 eastCourses36(g,W,-.476,H,'814737','6d382f')
 for(let f of [-1,1]){
  const x=W*.218*f,b=ground(x)
  eastRoll36(g,x,b-.103,W*.329,2.759-b,'cfccc7')
 }
 eastLight36(g,0,4.052,W*.767,1.683,6,'40362f','677273',.447)
 bar(0,5.78,W*.83,.157,'572e28',.146,.081)
 bar(0,H-.34,W,.226,'61322c',.202,.068)
})
