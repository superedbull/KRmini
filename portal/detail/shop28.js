// Each board retains its existing store key. The fit is local to the
// photographed elevation, u positive to the left when seen from outside.
const observed28=new Map([
 // store, lot index, edge, text, horizontal fraction, base, width fraction, height, ink, backing
 [5660,[12378,2,'형제  기사식당',-.05,2.32,.38,.72,'#fbbabb']],
 [6971,[12701,4,'우산각  중화요리',.07,3.06,.758,.68,'#ebc56f']],
 [6571,[12723,1,'토속식당',.044,3.08,.53,.692,'#922c28']],
 [8308,[12732,1,'로마노래주점',0,4.64,.844,.83,'#f9f4cb']],
 [6485,[12579,0,'LOTTERIA',.335,3.3,.277,.582,'#fcfbfa']],
 [7709,[12579,0,'RARA Nepal India Restaurant',.212,4.178,.458,.392,'#ffefbc','#b53731']],
 [7338,[12586,1,'본죽 & 비빔밥',.032,3.09,.226,.629,'#fffbde']],
 [8246,[12586,1,'Hoohoo',-.266,3.536,.188,.411,'#fff8e4']],
 [5140,[11678,1,'석봉토스트',-.146,3.378,.186,.639,'#a22227']],
 [7173,[11678,1,'동대문 엽기떡볶이',.248,3.42,.322,.617,'#fff7dd']]
])
function tenant28(meta,e,j,base){
 const row=observed28.get(meta.idStore)
 if(!row||row[0]!==meta.index||row[1]!==j)return false
 const [i,edge,siteText,u,y,w,h,ink,bg]=row
 board(e,u*e.l,roofs[i]-D.buildings[i][4]+y,e.l*w,h,.317,
  {...meta,streetShop27:true,observed28:true,siteText,ink,bg})
 return true
}
// Use the existing local wall, relief and panel functions. All dimensions
// are visual estimates. Unseen elevations retain their source treatment.
function frontage28(id,lot,edges,draw){
 iksanShop27(id,lot,edges,g=>{
  const {wall,bar,ground}=g
  function glass(c,w,y,top,n,frame='1d3038',tint='46666e',depth=.102){
   wall(c,y,w,top-y,frame,depth)
   for(let j=0;j<n;j++){
    const u=c+w*((j+.5)/n-.5),d=w/n-.062
    wall(u,y+.074,d,top-y-.142,j%3===1?'49636b':tint,depth+.014)
    wall(u,top-.519,d,.407,'8ba2a6',depth+.025)
    wall(u,top-.577,d,.044,frame,depth+.034)
   }
   bar(c,top-.062,w,.069,frame,.096,depth+.013)
  }
  function doors(c,y,w=1.64,frame='a7aeaa',handles='d7dcda'){
   for(const k of [-1,1]){
    bar(c+k*w*.5,y,.058,2.21,frame,.073,.151)
    bar(c+k*.102,y+.807,.046,.56,handles,.094,.213)
   }
   bar(c,y,.049,2.21,frame,.073,.151)
   bar(c,y+2.18,w,.072,frame,.073,.151)
  }
  function step(c,w){
   const y=ground(c)
   bar(c,y-.075,w,.163,'898b85',.44,.035)
   bar(c,y+.064,w,.116,'c4c5bd',.281,.067)
  }
  draw({...g,glass,doors,step})
 })
}
// 123. Reflective multipane wall under the white canopy. Do not extend
// supports into the sidewalk or model the adjacent petrol station here.
frontage28(12378,'창인동2가 1-156',[2],({W,wall,bar,label,ground,glass,doors,step})=>{
 const y=ground(0)
 glass(0,W-.22,y,3.52,16,'182e31','2f5156')
 for(let i=0;i<3;i++)wall(0,.89+i*.773,W-.22,.037,'243539',.153)
 doors(-.05*W,y+.12,1.78,'313a40')
 step(-.05*W,2.45)
 bar(0,3.485,W,.39,'e6e5de',.812,.057)
 for(const f of [-.454,-.286,.215,.438]){
  const u=W*f,g=ground(u)
  bar(u,g,.237,3.48-g,'cfcec7',.255,.508)
  bar(u,g,.265,.987,'f3b52d',.3,.476)
  for(let j=0;j<3;j++)bar(u,g+.12+j*.19,.27,.087,'343536',.31,.478)
 }
 wall(.325*W,2.306,W*.188,.904,'a93739',.238)
 label('한식뷔페',.325*W,2.475,W*.167,.586)
 label('백반전문',-.047*W,1.932,3.2,.286,'#dedad3')
})
// 138. Vertical dark cladding and the orange board on the parking side.
frontage28(12701,'중앙동2가 13',[4,5],({j,W,H,wall,bar,label,ground,glass,doors,step})=>{
 if(j===5){
  wall(0,-.22,W,H+.22,'a3a39b')
  bar(0,3.216,W*.88,1.644,'bd482a',.088,.093)
  label('중화요리',0,3.414,W*.805,1.219)
  return
 }
 wall(0,-.18,W,H+.18,'513738')
 for(let i=1;i<35;i++)wall((i/35-.5)*W,2.944,.052,H-2.944,'2c2221',.109)
 bar(0,H-.116,W,.119,'191d21',.244)
 for(const k of [-.381,-.172,.091,.354]){
  const u=k*W,w=k<-.3?.649:1.08
  wall(u,4.239,w,1.51,'151d20',.135)
  wall(u,4.355,w-.224,1.266,'d5d2be',.141)
  wall(u,4.386,w-.299,1.189,'30444a',.152)
  wall(u,4.374,.042,1.19,'a19a85',.174)
  bar(u,4.19,w+.089,.084,'20191d',.19,.062)
 }
 glass(.078*W,W*.811,ground(0),2.866,6,'191719','2e4044')
 doors(-W*.226,ground(-W*.226)+.074,1.373,'292627')
 step(-W*.226,1.94)
 bar(0,2.829,W,.155,'211d20',.316)
 wall(W*.157,2.141,W*.26,.489,'ebc258',.155)
 wall(-W*.239,2.141,1.94,.489,'ebc258',.155)
 label('중화요리',-W*.239,2.165,1.68,.387,'#983930')
 wall(.079*W,.738,.802*W,.232,'7d3032',.165)
})
// 142-16 and the adjacent 142-14, on the parking alley.
frontage28(12723,'중앙동2가 14-17',[1],({W,H,wall,bar,label,ground,glass,doors,step})=>{
 const y=ground(0)
 wall(0,-.13,W,H+.13,'ecebe2')
 glass(0,W-.194,y,2.754,3,'a8aba5','ede9db')
 wall(0,y+.159,W-.314,1.673,'e1e3e6',.149)
 wall(0,1.105,W-.296,.148,'ac3935',.153)
 wall(0,1.971,W-.296,.049,'9b392f',.155)
 for(const u of [-.154,.154])wall(W*u,y+.132,.056,2.49,'9d9895',.169)
 doors(0,y+.112,1.97)
 step(0,2.38)
 bar(0,2.772,W,.128,'848782',.298)
 bar(0,2.902,W,1.221,'f1f0e9',.141,.085)
 label('백반전문',-W*.383,3.27,W*.17,.29,'#303039')
 for(const a of [-1,1])label('토속식당',a*.514,1.08,.742,.204,'#af3b39')
})
frontage28(12732,'중앙동2가 14-59',[1],({W,H,wall,bar,ground,glass})=>{
 const y=ground(0)
 wall(0,y,W,5.923-y,'36a598')
 for(let c=0;c<2;c++){
  const u=W*(c?.157:-.217)
  wall(u,y,W*.325,2.768-y,'217874',.109)
  for(let k=1;k<22;k++)wall(u,y+k*.118,W*.322,.027,'409d93',.131)
 }
 bar(0,2.84,W,.957,'432d2b',.123)
 for(let k=0;k<8;k++)wall(0,2.911+k*.108,W,.039,'654545',.225)
 wall(0,3.856,W,2.08,'33a48b',.20)
 bar(0,5.91,W,.141,'c6bdb2',.175)
 bar(.17*W,y,.932,1.63,'bdc3b9',.36)
 for(let k=0;k<7;k++)wall(.17*W,y+.212+k*.176,.787,.082,'666d69',.47)
 // Only the visible upper window strip is taken from the photo.
 glass(.082*W,W*.695,6.237,min(7.703,H-.32),4,'adaca6','47605e')
})
// 158-1. Preserve the unverified tenant keys and the existing upper storey.
frontage28(12579,'중앙동1가 16-4',[0],({W,wall,bar,glass,doors,step,ground})=>{
 const u=W*.334,w=W*.322,y=ground(u)
 glass(u,w,y+.173,3.085,5,'323b42','55757d')
 doors(u+.31,y+.186,1.29,'28282a','b73835')
 step(u,w)
 bar(u,3.031,w,1.004,'595f66',.137,.088)
 bar(u,3.072,w,.084,'92998d',.219)
 wall(u,.893,w-.342,.149,'e5c886',.158)
 for(let i=0;i<5;i++)bar(u-w*.38+i*.187*w,2.536,.13,.149,'efe4a9',.037,.174)
 wall(.211*W,4.106,W*.463,.552,'ac3132',.195)
})
// 160. Green awning, brick fascia, transoms, planter ledge and folded frames.
frontage28(12586,'중앙동1가 17-2',[1],({W,wall,bar,label,glass,doors,ground,step})=>{
 const u=-.297*W,w=.40*W,y=ground(u)
 glass(.032*W,.254*W,y,2.78,4,'28372a','45614e')
 doors(.052*W,y+.072,1.298,'3f6248')
 bar(.032*W,2.859,.254*W,1.021,'29503e',.144)
 bar(.032*W,2.683,.254*W,.161,'503532',.46)
 glass(u,w,y+.131,2.94,6,'e8dfcb','7c7464')
 doors(u-.87,y+.156,1.361,'d5daca')
 bar(u,2.857,w,.103,'252c2b',.455)
 wall(u,2.979,w,1.202,'a8583e',.157)
 for(let i=0;i<9;i++){
  wall(u,2.98+i*.133,w,.012,'ceb197',.166)
  for(let k=1;k<=18;k++)wall(u-w*.5+(k-(i%2)*.5)*w/19,2.98+i*.133,.018,.126,'bc856a',.172)
 }
 label('COFFEE',-.266*W,3.114,.174*W,.365,'#fff6df')
 glass(-W*.146,W*.698,4.228,5.182,17,'241f1d','657579')
 for(let k=0;k<4;k++)bar(u-w*.46+k*.138,y+.11,.073,2.677,'dcded9',.26,.094)
 for(let j=0;j<6;j++)bar(u+w*(j*.14-.36),2.814,.154,.048,'faedbe',.12,.224)
 step(u,w)
 bar(u+w*.24,y+.469,2.96,.114,'965f3d',.243,.174)
 for(let k=0;k<4;k++){
  const p=u+w*.24+(.5-k/3)*2.25
  bar(p,y+.58,.368,.257,'d4ae86',.21,.156)
  bar(p,y+.823,.42,.226,k%2?'517239':'375732',.247,.14)
 }
})
// 165-1. Shared party wall between the red and white shop bands.
frontage28(11678,'창인동1가 11',[1],({W,H,wall,bar,label,ground,glass,doors,step})=>{
 for(const [u,c,a] of [[W*.25,'d32c47','303b42'],[-W*.25,'f4f3ed','12564f']]){
  const y=ground(u)
  glass(u,W*.492,y+.051,2.917,4,'4a4f4d',u>0?'574c40':'747776')
  bar(u,3.025,W*.498,H-3.025,c,.147)
  bar(u,2.886,W*.496,.134,a,.498)
  doors(u,y+.039,1.34,'807e74')
  step(u,1.67)
 }
 for(let k=0;k<15;k++)for(let j=0;j<2;j++){
  if(k>5&&k<9)continue
  wall(W*(.028+k*.031),.412+j*.232,.103,.112,'dfddd3',.161)
 }
 wall(-.25*W,1.259,W*.48,.09,'a34234',.154)
 for(const [j,t] of ['김','밥','천','국'].entries()){
  label(t,(-.337-.078*(j%2))*W,3.745-floor(j/2)*.543,.895,.496,'#fffaf3',['#ba4b45','#336c94','#b09a37','#218164'][j])
 }
 for(let i=0;i<4;i++)bar(-W*(.065+.12*i),H-.085,.163,.071,'c6c7bd',.376)
})
