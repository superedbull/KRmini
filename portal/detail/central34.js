// Photo addresses, dates and unconfirmed surfaces are in audit/central34.md.
// Retain registry rows, including ones assigned to courtyards or back walls.
const centralLetters34=new Map([
 [7164,[21135,1,2,-.052,3.12,.648,.879,'뼈다귀감자탕','#f6f7f3']],
 [5157,[21356,2,5,-.034,2.757,.462,.613,'황궁쟁반짜장','#fff2be']],
 [5633,[21364,1,1,.011,2.631,.212,.737,'왕가','#ffe849']],
 [5882,[21371,2,2,-.109,3.388,.122,.565,'따봉','#2654a5']],
 [4621,[21394,1,1,-.156,3.018,.288,.793,'미소담','#32312c']],
 [8264,[21150,9,9,.008,3.118,.679,.78,'동산국수','#f9f8ee']],
 [7183,[21413,3,3,.27,3.604,.174,.557,'돌담옥','#fff9ef']]
])
function centralSign34(meta,face,j){
 const i=meta.index,id=meta.idStore
 // The 179 rear stair and the 141 service elevation have no shop signs.
 if(i===21465&&j===2&&[4767,6991,7296].includes(id)||i===21468&&j===1&&id===7457||
    i===21394&&j===1&&id===8064||i===21150&&j===9&&id===4197)return true
 const spec=centralLetters34.get(id)
 if(!spec||spec[0]!==i||spec[1]!==j)return false
 const [,,edge,u,y,w,h,siteText,ink]=spec,e=sectionOf(face,edge)
 board(e,e.l*u,roofs[i]-D.buildings[i][4]+y,w*e.l,h,.282,
   {...meta,streetShop27:true,siteText,ink})
 return true
}
function centralPanes34({wall},x,w,b,t,n,frost=0,frame='263038',pane='41555b'){
 wall(x,b,w,t-b,frame,.101)
 const step=w/n
 for(let k=0;k<n;k++){
  const u=x+(k+.5-n/2)*step
  wall(u,b+.056,step-.063,t-b-.107,k%2?pane:'52666c',.118)
  if(frost)wall(u,b+.056,step-.063,frost,'a3acaa',.129)
 }
 wall(x,t-.346,w,.052,frame,.14)
}
function centralTile34({wall},x,w,b,t,c,gap,stride=.226){
 wall(x,b,w,t-b,c,.079)
 const n=Math.round(w/stride)
 for(let k=1;k<n;k++)wall(x+(k/n-.5)*w,b,.021,t-b,gap,.086)
 for(let y=b+.491;y<t;y+=.491)wall(x,y,w,.017,gap,.089)
}
// 128. Three openings in a stone surround below a rounded red brick fascia.
frontage28(21135,'마동 330-1',[2],g=>{
 const {W,H,wall,bar,label,doors,step,ground}=g
 wall(0,-.48,W,H+.48,'9f604d')
 centralTile34(g,0,W,2.963,4.396,'854d40','653e36',.178)
 wall(0,-.48,W,3.341,'c7c6be',.08)
 for(let k=-1;k<=1;k++){
  const u=W*k*.316,base=ground(u)
  centralPanes34(g,u,W*.292,base-.047,2.857,4,.889,'8c8c86')
  bar(u,2.743,W*.303,.116,'777b79',.084,.11)
  if(k===-1){doors(u,base+.152,1.831);step(u,2.15)}
  else if(k===1){
   for(let q=-1.5;q<=1.5;q++)wall(u+q*W*.073,base+.121,W*.073-.057,1.691,'e0a330',.151)
   for(const off of [-.535,.535])wall(u+off,base+.167,.056,1.529,'f7e4a5',.156)
  }else wall(u,1.218,W*.291,.242,'e7af4e',.146)
 }
 for(let i=-1.5;i<=1.5;i++){
  const u=i*W*.316
  bar(u,ground(u)-.161,.368,3.024-ground(u),'b7b7b0',.148,.087)
 }
 bar(0,2.862,W,.174,'e1ded6',.244,.065)
 for(const y of [4.325,8.529])centralPanes34(g,0,W*.86,y,y+1.764,13,0,'453939','425e66')
 label('명진',.374*W,3.12,W*.187,.879,'#ffcf53')
})
// 162. Light grey stone, a red strip and dark glazed bays. No phone numbers.
frontage28(21356,'마동 354-1',[5],g=>{
 const {W,H,wall,bar,circle,ground,doors,step}=g
 wall(0,-.51,W,H+.51,'c0c2c4')
 for(const y of [.471,1.06,1.651,2.372,3.051])wall(0,y,W,.016,'aaaeb2',.087)
 for(let i=0;i<4;i++){
  const u=W*(.375-i/4),b=ground(u)
  centralPanes34(g,u,W*.227,i===0||i===3?b:.586,2.314,i===0||i===3?3:2,0,'8f908b','294643')
  if(i===0||i===3){doors(u,b+.156,1.816);step(u,2.094)}
  else for(const f of [-1,1])wall(u+.742*f,1.442,.419,.407,'b85b41',.147)
  wall(u,.99,W*.225,.175,'af2425',.155)
 }
 for(const x of [-.489,-.25,0,.25,.489])bar(x*W,-.352,.269,H+.368,'c8ccce',.086,.082)
 bar(0,2.949,W*.98,.255,'a82028',.104,.087)
 wall(-.034*W,2.703,.482*W,.708,'252e3a',.201)
 circle(.279*W,3.051,.47,'efe8db',.208)
 circle(.279*W,3.051,.428,'783c36',.212)
})
// 166. Three black framed sections, a freestanding door and lit borders.
frontage28(21364,'마동 354-6',[1],g=>{
 const {W,H,wall,bar,ground,label,doors,step,circle}=g
 wall(0,-.36,W,H+.36,'28272a')
 for(const k of [-1,0,1]){
  const u=W*(.031+k*.289)
  centralPanes34(g,u,W*.277,ground(u)-.05,2.409,6,k?1.011:0,'201e1c','524f49')
  wall(u,1.108,W*.28,.062,'191c20',.156)
 }
 for(let q=-1.5;q<=1.5;q++)bar(W*(.031+q*.289),-.07,.074,2.49,'f2e8dc',.069,.093)
 doors(.42,.119,1.94,'292725')
 step(.42,2.354)
 bar(.03*W,2.391,W*.877,1.104,'ca432b',.113,.088)
 bar(.03*W,2.37,W*.88,.046,'faedba',.151,.07)
 label('반점',-.208*W,2.631,.201*W,.737,'#fff8e8')
 label('중화요리',.261*W,2.76,.201*W,.429,'#fff7e7')
 circle(.414*W,2.92,.348,'efe5c8',.219)
 circle(.414*W,2.92,.253,'8c4529',.229)
})
// 170. The address plaque is on the red-tiled shop's right pier. Confine
// the lettering to this bay, excluding the rest of the adjoining premises.
frontage28(21371,'마동 354-9',[2],g=>{
 const {W,wall,bar,label,ground,doors,step}=g
 const x=-.204*W,w=W*.473
 centralTile34(g,x,w,-.419,6.639,'ac5f4b','603c38',.125)
 centralPanes34(g,x,w-.836,ground(x)-.04,2.617,5,.493,'9c9a90')
 centralPanes34(g,x,w-.944,5.258,6.994,4,0,'78645b','555e65')
 doors(x,ground(x)+.143,1.829)
 step(x,2.188)
 bar(x,3.196,w,1.156,'efede2',.114,.085)
 for(const k of [-1,1]){
  wall(x+k*(w/2-.239),3.216,.337,1.108,'25947e',.221)
  wall(x+k*(w/2-.547),3.341,.236,.883,'deb638',.223)
 }
 label('식당',-.276*W,3.388,.125*W,.565,'#c03439')
 bar(x,2.559,w*.758,.604,'d7d2c6',.136,.089)
 wall(x,2.594,w*.742,.531,'2f2d31',.235)
 for(let k=0;k<6;k++)wall(x,2.621+k*.092,w*.733,.014,'604442',.244)
 for(let k=-1;k<=1;k++)bar(x+k*w*.284,4.358,.256,.098,'d9dad4',.438,.057)
 wall(x-w*.461,1.912,.278,.214,'304e6b',.178)
})
// 171. Limit the treatment to the visible restaurant panel and glazing.
frontage28(21394,'마동 358-4',[1],g=>{
 const {W,wall,bar,label,ground,doors,step}=g
 const x=-W*.156,w=W*.541,b=ground(x)
 centralPanes34(g,x,w,b-.098,2.768,6,1.023,'81857e','526260')
 doors(x+.68,b+.145,1.822)
 step(x+.68,2.25)
 for(const u of [x+w*.441,x-w*.127]){
  bar(u,b-.131,.381,2.89-b,'d9dace',.153,.091)
  for(let k=0;k<4;k++)wall(u,.49+k*.469,.131,.134,'4b514b',.264)
 }
 bar(x,2.731,w,1.387,'e3e2d8',.117,.087)
 wall(x-2.23,3.133,.297,.296,'973733',.219)
 label('MISODAM',x-.543,2.843,1.782,.179,'#605956')
 for(let k=-2;k<=2;k++)bar(x+k*1.756,4.135,.176,.071,'9e9e9b',.391,.081)
})
// Gobong-ro 25. Blue fascia, yellow hanging banner and tiled upper floor.
frontage28(21150,'마동 331-2',[9],g=>{
 const {W,H,wall,bar,ground,label,doors,step}=g
 wall(0,-.36,W,H+.36,'c3c4be')
 centralTile34(g,0,W,4.106,6.782,'c5c5c0','a9aaa6',1.027)
 centralPanes34(g,0,W*.802,4.994,6.531,5,0,'d3d4ca','4a717b')
 centralPanes34(g,0,W*.87,ground(0)-.08,2.413,6,0,'aba99f')
 for(const s of [-1,1])wall(s*.298*W,.397,1.408,1.241,'e1e1d9',.157)
 doors(0,ground(0)+.143,2.033)
 step(0,2.296)
 bar(0,2.389,W,.505,'efcb4f',.095,.087)
 wall(-.311*W,2.417,.335*W,.442,'b54338',.204)
 label('물국수전문',.157*W,2.486,.342*W,.295,'#193e6f')
 bar(0,2.936,W*.952,1.226,'245aa5',.111,.09)
 for(const y of [2.991,4.067])wall(0,y,W*.914,.026,'e1e6e7',.219)
})
// Jungang-ro 31-gil. Use the same view point in all four street photographs.
// The northwest corner across the intersection has a chamfer with small panes.
frontage28(21410,'마동 360-7',[3,4],g=>{
 const {j,W,H,wall,bar}=g
 wall(0,-.334,W,H+.334,'57585c')
 const n=j===4?1:2
 for(let k=0;k<n;k++){
  const u=W*((k+.5)/n-.5),w=W/n-.575
  for(const b of [4.102,7.687]){
   wall(u,b,w,3.091,'adaeb0',.103)
   for(let m=1;m<=19;m++)wall(u,b+m*.151,w,.018,'8a8d8e',.112)
   centralPanes34(g,u,w*.774,b+1.223,b+2.852,2,0,'d7d9d6','49595f')
  }
 }
 centralPanes34(g,0,W-.531,-.188,2.871,n*2,.625)
 bar(0,3.087,W*.951,.555,'ced1cc',.059,.067)
 bar(0,H-1.21,W,1.084,'37383d',.068,.059)
 bar(0,H-.144,W,.143,'4e5055',.078,.052)
})
// The shed facing the restaurant has an unlettered short end and a longer
// return with a plain service door. The actual roof pitch is not surveyed.
frontage28(21464,'마동 364-1',[1,2],g=>{
 const {j,W,H,bar,wall,ground}=g
 wall(0,-.39,W,H+.39,'dbd9d3')
 for(let y=.06;y<H-.201;y+=.222)wall(0,y,W,.019,'a6a6a1',.096)
 bar(0,H-.196,W,.183,'854c3c',.129,.077)
 if(j===2){
  const b=ground(-.634)
  wall(-.634,b-.027,.983,2.146,'787972',.121)
  wall(-.634,b+.038,.902,2.016,'a28b73',.133)
  wall(.641,1.363,.81,.625,'efeee8',.124)
  for(const k of [-1,1])wall(.641+k*.183,1.421,.319,.491,'41565c',.139)
 }
})
// 179. The rear stair is visible from 31-gil. Do not duplicate the three
// registry entries as shops along the service balcony.
frontage28(21465,'마동 364-1',[2],g=>{
 const {W,H,wall,bar,ground}=g
 wall(0,-.38,W,H+.38,'d6d8d2')
 for(let k=1;k<3;k++){
  const y=k*H/3
  wall(0,y,W-.724,H/3-.23,'9a9f9f',.097)
  for(const u of [-.354,.35])wall(W*u,y+.31,1.259,1.71,'5c6b70',.13)
  wall(.136*W,y+1.296,1.077,.825,'d9dad7',.13)
  wall(.136*W,y+1.38,.88,.669,'354044',.145)
  bar(0,y-.133,W-.256,1.016,'d9dcd8',.387,.059)
  bar(0,y+.862,W-.166,.055,'eceee8',.409,.058)
  for(let f of [-.326,.283])bar(W*f,y+.839,.163,H/3-.828,'c1c6c1',.114,.059)
 }
 for(const x of [-.474,.474])bar(W*x,-.339,.583,H+.341,'e1e2de',.447,.071)
 const low=ground(-1.46),rise=(H/3-low)/15
 for(let i=0;i<15;i++){
  const u=-1.46+i*.28,y=low+rise*i
  bar(u,y,.287,rise+.004,'868e8e',.93,.144)
  bar(u,y+rise+.855,.303,.054,'b7bcb9',.042,1.068)
  if(i%3===1)bar(u,y+rise,.039,.875,'929c9b',.042,1.068)
 }
 bar(3.254,H/3-.122,1.413,.137,'979e9d',1.032,.071)
})
// 15. Brick, stucco and individual red awnings on the south-facing wall.
frontage28(21413,'마동 361-2',[3],g=>{
 const {W,H,wall,bar,doors,step,ground,label}=g
 wall(0,-.358,W,H+.358,'e5dfc9')
 wall(0,-.359,W,3.624,'b57453',.081)
 for(let y=.076;y<3.213;y+=.114)wall(0,y,W,.015,'dcb08c',.091)
 for(let n=0;n<4;n++){
  const u=W*(.375-.25*n),w=W*.235
  centralPanes34(g,u,w,n===0?ground(u):.678,2.695,4,0,'1c2527','202f32')
  if(n!==0)wall(u,1.304,w,.064,'1b2022',.155)
  else{doors(u,ground(u)+.129,1.902,'bcaa65');bar(u,ground(u)-.079,2.356,.198,'bcbab3',.285,.041)}
  bar(u,2.595,w+.124,.318,'c22538',.261,.091)
  bar(u,2.912,w+.124,.147,'e13a42',.148,.089)
  centralPanes34(g,u,w,4.885,6.962,3,0,'dadacc','627d7c')
 }
 bar(0,3.091,W,.142,'c8b68e',.195,.084)
 bar(.237*W,3.63,W*.413,.434,'a62a39',.103,.093)
 label('정육식당',.114*W,3.704,1.743,.287,'#f9f0e5')
 bar(W*.228,-.089,.94,1.032,'cbc8bc',.249,.086)
 for(let k=0;k<6;k++)wall(.228*W,.043+.121*k,.74,.055,'6e7773',.338)
})
// Next two northern service elevations. Do not infer the ground floors
// obscured by the yard walls or transpose their main-road shop signs.
frontage28(21466,'마동 364-2',[2],g=>{
 const {W,H,wall,bar}=g
 wall(0,2.992,W,H-2.992,'e2e1db')
 centralPanes34(g,0,W-.421,4.389,6.967,9,0,'abaeab','627780')
 bar(0,4.232,W,.148,'d7d8d2',.189,.083)
 wall(0,8.293,W-.673,2.658,'afb5b2',.093)
 for(let u of [-.31,.33])wall(u*W,8.421,1.264,1.658,'515f65',.121)
 bar(0,8.063,W,1.177,'deded9',.351,.066)
 bar(0,H-.423,W,.401,'d9d8d3',.394,.075)
})
frontage28(21468,'마동 364-3',[1],g=>{
 const {W,H,wall,bar}=g
 wall(0,2.644,W,H-2.644,'dddcd6')
 centralPanes34(g,0,W-.274,3.847,5.964,10,0,'545e63','6a7978')
 wall(0,4.793,W-.273,.063,'485257',.155)
 for(let k=-1;k<=1;k++)centralPanes34(g,W*k*.303,1.87,7.562,8.655,2,0,'c3c4bd','434e55')
 bar(0,3.082,W,.145,'445d78',.461,.059)
})
