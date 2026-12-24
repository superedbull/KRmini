// Survey notes are stored per site. No external imagery is embedded or requested.
const observedStreet=new Map([
 ['무왕로 1157',[1179788698,'c7b9ac','4a5657','684f44']],
 ['선화로 335',[1179808055,'ded7c7','445961','874f34']],
 ['동서로 359',[1180003142,'915d4c','445569','633f37']],
 ['인북로 42',[1179762486,'92837f','335557','4e4346']],
 ['마한로 141',[1179980340,'bbb3a8','315363','685e50']],
 ['하나로 434',[1179943242,'e8e4db','354755','23888e']]
])
const avenueNames=['무왕로','선화로','동서로','인북로','마한로','하나로'],streetFronts=new Map()
for(let [id,shops] of Object.entries(F.shops)){
 if(!shops||!D.buildings[id])continue
 for(let [j,f,k] of shops){
  let address=S[k]?.[5]||'',street=address.split(' ')[0]
  if(!avenueNames.includes(street))continue
  let i=+id,info=streetFronts.get(i)
  if(!info){info={street,address,edges:new Set(),observed:observedStreet.get(address)};streetFronts.set(i,info)}
  info.edges.add(j)
 }
}
function dressFront(i,face,y,h,f){
 if([6342,7188,7306,7334].includes(i))return
 const {address,observed,edges}=streetFronts.get(i)
 const seed=hashText(address),step=h/f,base=y-h
 const wall=observed?swatch(observed[1]):[creamAsh,frostTrim,veil,roseClay,almond,porcelain,swatch('967a69')][seed%7]
 const glass=observed?swatch(observed[2]):azureGlass[(seed>>>5)%8]
 const trim=observed?swatch(observed[3]):[coolSlate,steel,aluminium,sill,inkStone][seed%5]
 for(const j of edges){
  if(!face[j])continue
  let e=sectionOf(face,j),w=e.l
  if(w<2.6)continue
  e.reach=CLEAR.frontage?.[i]?.[j]??.21
  const cols=clamp(round(w/(address==='하나로 434'?3.16:3.83)),1,10),span=w/cols
  const occupied=new Set(F.shops[i].filter(v=>v[0]===j).map(v=>v[1]))
  for(let k=1;k<f;k++){
   const Y=base+step*k
   if(occupied.has(k+1))continue
   segmentPanel(e,0,Y,w,step,wall,.042)
   const strip=address==='하나로 434'||seed%3===0
   const wide=strip?.92:.76,tall=strip?.75:.52
   for(let c=0;c<cols;c++){
    const u=(c+.5)*span-w/2,v=Y+step*.22
    segmentPanel(e,u,v-.065,span*wide+.13,step*tall+.13,inkStone,.061)
    segmentPanel(e,u,v,span*wide,step*tall,glass,.082)
    for(const d of [-1,1])segmentPanel(e,u+d*span*wide*.21,v,.067,step*tall,silverPaint,.102)
    segmentPanel(e,u,v+step*tall*.69,span*wide,.065,silverPaint,.114)
    if(observed)normalStrip(e,u,v-.11,span*wide+.12,.098,.19,trim,.035)
   }
   segmentPanel(e,0,Y+.03,w,.16,trim,.115)
  }
  normalStrip(e,0,y-.12,w,.33,.205,wall,-.09)
  segmentPanel(e,0,y-.47,w,.16,trim,.067)
  if(observed)for(let a of [-1,1])normalStrip(e,a*(w*.5-.175),base+step,.35,h-step+.24,.23,trim,-.04)
 }
}
function martSolar(e,y){
 // Four long banks and the narrower western return seen from above.
 const bank=(u,d,w,l,angle,cols,rows)=>{
  const cx=e.x+e.dx*u-e.dz*d,cz=e.z+e.dz*u+e.dx*d
  function item(x,z,v,a,h,b,m){box(cx+x*cos(angle)-z*sin(angle),y+v,cz+x*sin(angle)+z*cos(angle),a,h,b,m,angle)}
  for(let j=0;j<cols;j+=3)for(let side of [-1,1])item((j+.5)*w/cols-w/2,side*l*.38,0,.16,.66,.16,coolSlate)
  item(0,0,.66,w,.16,l,swatch('263c53'))
  for(let j=0;j<=cols;j++)item(j*w/cols-w/2,0,.823,.054,.026,l,swatch('8498a4'))
  for(let j=0;j<=rows;j++)item(0,j*l/rows-l/2,.825,w,.03,.046,swatch('697f90'))
 }
 for(let j=0;j<4;j++)bank(-9.4,28.7+j*16.9,32.8,5.98,e.a,26,4)
 bank(28.7,54,18.8,4.36,e.a+PI/2,12,3)
}
function courtGround(g,near,line,density){
 if(near({x:-1122,z:261,u:-1073,v:354})){
  line([-1114,294,-1098,291,-1098.6,263,-1076,263,-1073.7,339,-1078,340,-1078,352,-1110,353,-1111,299],0,'#747d81',true)
  line([-1118.6,295.7,-1084,294.6,-1085.3,259],7.7,'#697276')
  for(let k=0;k<9;k++)line([-1094+k*.96,291,-1094+k*.96,297.5],.46,'#eeeede')
  for(let k=0;k<7;k++)line([-1089,277+k*.94,-1082,277+k*.94],.42,'#eeeede')
  for(let x of [-1101,-1088.4]){
   line([x,311,x+.82,337],.12,'#d7d3be')
   for(let z of [308,330])line([x-1,z+1,x,z,x+1,z+1],.22,'white')
  }
 }
 if(near({x:-70,z:1020,u:-22,v:1105})){
  line([-66,1021,-22,1024,-21,1103,-54,1101,-51,1062,-67,1059],0,'#858989',true)
  line([-65,1139,-52,1112,-50,1066,-30,1067],4.6,'#787c7b')
 }
}
function courtObjects(){
 for(const [x,z,a] of [...westCourt,...sparkCourt]){
  let u=x+sin(a)*2.13,v=z-cos(a)*2.13
  box(u,altitude(u,v),v,1.51,.14,.19,inkStone,a)
 }
 for(let [x,z,a] of [[-1108,296,-.03],[-1086,268,1.54]]){
  let y=altitude(x,z)
  for(let dir of [-1,1])box(x+sin(a)*dir*3.19,y,z-cos(a)*dir*3.19,.31,3.22,.31,inkStone,a)
  box(x,y+3.14,z,.46,.94,6.96,inkStone,a)
  let e={x,z,dx:sin(a),dz:-cos(a),l:6.9,a:a-PI/2}
  board(e,0,y+3.2,6.5,.79,.28,{siteText:'P   주차장   ↓',ink:'#ffffff',bg:'#235d74',index:6158})
  box(x,y,z,.75,.86,.48,ochre,a)
 }
}
// South face: 2024-05 panorama 1180004032. North block: 2019-06 panorama
// 1110509242. The latter predates Centum. Heights and roof equipment estimated.
function sparkTowers(i,face,y,h){
 const cent=i===sparkID+1,B=y-h,levels=cent?14:6,pitch=h/levels
 const pearl=swatch('e9e6df'),stone=swatch('9d9488'),ash=swatch('777777')
 const b=D.buildings[i],t=b[9]
 join(face.map(([x,,z])=>[x,B-1.8,z]),face,pearl)
 for(let j=0;j<t.length;j+=3)tri(face[t[j]],face[t[j+1]],face[t[j+2]],swatch('b7b6aa'))
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,front=e.dx<-.9&&w>20
  normalStrip(e,0,y-.1,w,.63,.22,porcelain,-.14)
  if(w<4)continue
  const cols=front?(cent?6:10):max(1,round(w/3.5))
  for(let k=0;k<levels;k++){
   let v=B+k*pitch
   segmentPanel(e,0,v,w,pitch,k===0?inkStone:cent?(k<=4?stone:pearl):(k<=2?ash:pearl),.045)
   segmentPanel(e,0,v,w,.044,sill,.063)
   for(let c=0;c<cols;c++){
    const side=c===0||c===cols-1
    const u=front&&cent?[-.44,-.267,-.088,.088,.267,.44][c]*w:((c+.5)/cols-.5)*w
    if(k===0&&!cent){
     normalStrip(e,u,v,.46,pitch,.45,veil,.05);continue
    }
    if(cent&&side)segmentPanel(e,u,v,w*.118,pitch,stone,.08)
    const vent=!cent&&c%4===2
    const ww=cent&&front?[1.43,3.04,2.13,2.13,3.04,1.43][c]:w/cols*(vent?.31:.73)
    const hh=vent?1.84:k===0?2.21:1.76,lo=v+.68
    segmentPanel(e,u,lo-.09,ww+.18,hh+.17,cent?inkStone:porcelain,.103)
    segmentPanel(e,u,lo,ww,hh,cent?azureGlass[(c+k)%5]:swatch('58777b'),.128)
    for(let r=1;r<(vent?7:3);r++)segmentPanel(e,u,lo+hh*r/(vent?7:3),ww,.055,cent?slate:aluminium,.144)
    if(!vent)segmentPanel(e,u,lo,.071,hh,cent?slate:porcelain,.148)
   }
  }
  if(front&&cent){
   for(let r=0;r<5;r++)normalStrip(e,(r-2)*w*.19,y,.27,2.48,.38,pearl,-.28)
   normalStrip(e,0,y+2.3,w*.78,.34,.48,pearl,-.31)
   board(e,0,y-.24,10.44,1.44,.34,{siteText:'에 스 파 크 센 텀',ink:'#31435a',index:i})
  }
 }
 for(const [x,z] of cent?[[-38,1089],[-31,1083]]:[[-56.4,1041],[-31,1042],[-44,1050]]){
  box(x,y,z,5.3,2.48,4.35,frostTrim,.07)
  box(x,y+2.48,z,5.7,.23,4.7,veil,.07)
  for(let j=-1;j<=1;j++)box(x+1.38*j,y+2.71,z,1.03,.46,.94,sill,.07)
 }
}

// No generic equipment boxes on Golden Castle. The four flat areas are
// recessed into the south plane. Two projecting stair housings break the ridge.
function goldenRoof(b,face,y,num){
 const a=b[12]+(cos(b[12])<0?PI:0),c=cos(a),s=sin(a)
 let us=face.map(([x,,z])=>x*c+z*s),vs=face.map(([x,,z])=>-x*s+z*c)
 const u=(min(...us)+max(...us))/2,v=(min(...vs)+max(...vs))/2
 const L=(max(...us)-min(...us))/2-.28,R=(max(...vs)-min(...vs))/2-.8
 const pt=(x,z,h)=>[(x+u)*c-(z+v)*s,y+h,(x+u)*s+(z+v)*c]
 const rect=(x,z,h,w,d,t,m)=>{let[X,Y,Z]=pt(x,z,h);box(X,Y,Z,w,t,d,m,a)}
 const tile=swatch('74464a 74464a 74464a e6eaed'),edge=swatch('50393b')
 const hip=(x0,x1,z0,z1,h0,h1,m)=>quad(pt(x0,z0,h0),pt(x1,z0,h0),pt(x1,z1,h1),pt(x0,z1,h1),m)
 const top=2.36,base=.41
 hip(-L,L,-R,0,base,top,tile)
 const flats={'101':[1,0,0,0],'102':[0,0,0,1],'103':[0,0,1,1]}[num]||[0,0,0,0]
 let last=-L
 for(let j=0;j<4;j++){
  const x=[-.8,-.245,.195,.76][j]*L
  hip(last,x-2.41,0,R,top,base,tile)
  hip(x-2.41,x+2.41,0,1.02,top,top-(top-base)*1.02/R,tile)
  for(let k of [-1,1])tri(pt(x+2.41*k,1,top-.31),pt(x+2.41*k,1,.2),pt(x+2.41*k,R,base),edge)
  rect(x,R/2+.49,.06,4.81,R-1,.19,flats[j]?aluminium:roofB)
  rect(x,R/2+.49,.25,.82,.82,.45,veil)
  last=x+2.41
 }
 hip(last,L,0,R,top,base,tile)
 rect(0,0,top-.09,2*L,.23,.21,edge)
 for(let side of [-1,1]){
  let x=L*side
  tri(pt(x,-R,base),pt(x,0,top),pt(x,R,base),creamAsh)
  const u=side*L*.5
  rect(u,-R*.64,0,3.63,5.66,3.11,creamAsh)
  rect(u,-R*.64,3.09,4.05,6.03,.24,tile)
  rect(u,-R*.64,3.33,1.26,1.28,.26,sill)
 }
}
const southEstates=new Map()
if(typeof SOUTH!=='undefined'){
 const palettes={
  ...(typeof infillWest!=="undefined"&&infillWest?infillWest.styles:{}),
  '모현동1가 883':['배산제일풍경채 에듀파크','westV','e5e5df c6c7bc 879392 908579 987b75 484948','제일풍경채'],
  '모현동2가 577':['배산휴먼시아 5단지','frame','e5e4dc b4c3be 879696 83827d 525c61 424854','휴먼시아'],
  '송학동 908':['익산라송센트럴카운티','westPanel','eae9e2 697985 455661 686967 d7d7ce 46576a','라송'],
  '송학동 330':['익산더샵','westCorner','e7e7e4 a9b7b8 586676 827c78 dadbd6 405369','더샵'],
  '송학동 890':['송학 지안리즈','westCorner','e3dfd7 c8b7a3 9a8d80 8d8883 dcd7c8 635043','지안리즈'],
  '동산동 1139':['그린팰리스','frame','e3e5e3 a4aeb8 7c8897 697584 5b956e 3b485b','그린팰리스',1179956154,315,'209동 남동측 회청색 하단과 흰 난간, 석재 기둥'],
  '동산동 1140':['동산여울휴먼시아 3단지','frame','eee8db d5bd87 9dafad 888a85 589a7e 426574','휴먼시아'],
  '동산동 1148':['수도산 광신프로그레스','progress','eeefed 94a2ac 526778 696e72 d9dad7 3b5062','광신프로그레스'],
  '마동 434':['익산자이 그랜드파크','xiPark','eeeae0 637483 45566a 74787d e4ded2 174d5e','xi'],
  '인화동2가 109-2':['익산인화행복주택','happy','f3f1e7 eac581 8999a2 8c8680 dcdedc 38657c','lh'],
  '인화동2가 54':['인화 제이파크','frame','ecece7 a2adae 788b91 878c89 879494 384658','제이파크',1179939258,295,'회백색 발코니와 좁은 실외기 열'],
  '동산동 995-5':['동산 우남','stripe','efedea d2a389 a69e94 96928b 989c99 534337','우 남',1180000829,293,'살구색 띠와 회색 하단'],
  '동산동 1058':['동산 비사벌','low','f0eeee d9c0bf c5b3b0 a48383 c9c6c1 534443','비사벌',1179955705,83,'흰색 긴 띠창과 옅은 분홍 수직면'],
  '동산동 145':['동산주공','frame','d8d9d7 949e9d 747873 777879 b9bcb8 363a3d','주공',1180001166,353,'회색 발코니 사이의 세로 홈'],
  '동산동 1060':['동산 세경 2차','stripe','edede9 b87e65 ba9a8e 957461 899f98 604131','세 경',1181592648,175,'흰 복도와 벽돌색 계단실'],
  '인화동1가 77':['청원아파트','stripe','eae7df 9baba9 c7b6a2 766b63 719682 3e514a','청원'],
  '동산동 667-1':['동산 제일 2차','frame','e7e9e8 93a4b2 a5aaaa 727c79 79978b 354854','제 일'],
  '마동 132':['마동 신설지','low','e7e4dc aab297 b7b6a2 92836c 6d9181 485343','신설지'],
  '동산동 1057':['동산 세경','low','e9e7da c9bbae a78271 8a7061 73967e 5e4e41','세 경'],
  '동산동 158-15':['삼호 1차','stripe','eeeae8 afb6b4 a38679 88827c 729886 505051','삼 호'],
  '동산동 87-2':['삼호 2차','stripe','eeeae8 afb6b4 a38679 88827c 729886 505051','삼 호'],
  '동산동 1061':['동산 한성','low','e6e4df b0b4ac ada392 787667 839983 4a514f','한 성']
 }
 for(const b of [...SOUTH.buildings,...Object.values(SOUTH.replace),...estateShapes,...(western?.buildings||[]),...(typeof infillWest!=="undefined"&&infillWest?infillWest.buildings:[])]){
  if(b[0]!=='apartments'||estatePlans.has(b[14]))continue
  let label=b[1].replace(/(?:주건축물|주)?제?(\d{1,4}|[가나다A-Z])동$|\s\d{3}$/,'').replace(/아파트|명칭없음/g,'').trim()
  if(['가동','나동','다동'].includes(b[1])||!label||label==='상우')label=b[14]
  const [name,profile,scheme,mark,pano,pan,note]=palettes[b[14]]||[label,b[5]<=5?'low':'frame','ebe9e3 b0aca5 959b99 80847f 83a195 444b50',label===b[14]?'digits':label]
  let [w,a,d,f,t,ink]=scheme.split(' ')
  let num=(b[1].match(/([0-9]{1,4}|[가나다A-Z])동$|\s([0-9]{3})$/)||[]).slice(1).find(Boolean)||''
  if(/^(주건축물|주)?제?\d+동$/.test(b[1]))num=''
  southEstates.set(b,{name,profile,mark,num,note,wall:swatch(w),band:swatch(a),detail:swatch(d),foot:swatch(f),top:swatch([t,t,t,'e8efef'].join(' ')),accent:'#'+ink,url:pano?'https://map.kakao.com/?panoid='+pano+'&pan='+pan:''})
 }
}

// Lot + block scoped roof observations. Each list follows the stated first block.
// A value counts modeled groups, not individual measured machines. Missing keys
// keep the existing estimator. Only 'golden' has a surveyed ridge layout here.
const roofLedger=new Map()
function roofRun(lot,first,counts,color,form='flat'){
 for(let j=0;j<counts.length;j++)if(counts[j]!=null){
  const ink=Array.isArray(color)?color[j]:color
  roofLedger.set(lot+'/'+(first+j),{groups:counts[j],form,ink,top:swatch(ink+' '+ink+' '+ink+' e6e9ec')})
 }
}
roofRun('영등동 147',101,[2,2,2],'709980','golden')
roofRun('영등동 821',501,[3,4,4,null,4,4,4,4,4,4,4],'c4c9c1','stairs')
roofRun('영등동 768-1',101,[4,null,5,null,5],'c4c9c6','cross')
roofRun('영등동 771-2',103,[3,3,3,3],'76a782','cross')
roofRun('마동 137-1',201,[3,3,3,2,3,3,3,4,3,2],'659d7d','stairs')
roofRun('마동 132',1,[5,6,3,2,3,2,4,3,3,3,4,3],'6e9b70','stairs')
roofRun('동산동 995-5',101,[1,1,1,1,2,2,3,2],'538f71','cross')
roofRun('동산동 1058',101,[3,4,4,5,5,5,4,5,5,5],'d3d1c7','stairs')
roofRun('동산동 1060',201,[2,2,2],'68b391','service')
roofRun('동산동 1061',1,[3,2,null,null,2,2],'508964','stairs')
roofRun('동산동 145',101,[2,2,2,3],'d3d4ca','panels')
roofRun('동산동 138',101,[4,4,1],['68a37d','6ea97f','477e70'],'cross')
roofRun('동산동 158-15',1,[2,2,2],'716f69','cross')
roofRun('동산동 87-2',4,[2,2,2],'716f69','cross')
roofRun('동산동 667-1',201,[4,5,4,2],'709781','cross')
roofRun('동산동 1053',1,[3,3,3],'d5d5c8','stairs')
roofRun('인화동2가 54',301,[3,1,1],'54896a','frame')
for(const [num,n] of [['가',3],['나',4],['다',5]])roofLedger.set('어양동 511-16/'+num,{groups:n,form:'stairs',ink:'599e7c',top:swatch('599e7c 599e7c 599e7c e9eeee')})
if(typeof SOUTH!=='undefined'){
 if(western){
  // Aerial colour and roof families. Service boxes and panel dimensions are estimates.
  roofRun('모현동1가 883',101,[1,2,2,1,1,2,2,1,1,2,2,1],
   ['c7c9c5','946e68','93716e','c6c8c4','c6c9c4','91746e','916f6a','c4c8c2','c7cac4','8d6c6a','926e69','c3c6c0'],'hub')
  roofRun('모현동2가 577',501,[2,2,2,2],'485457','panels')
  roofRun('모현동2가 577',505,[1,1,1,1],'414e51','frame')
  roofRun('송학동 908',101,[2,2,2,2,1,2,2,2,2,2],'d5d7ce','panels')
  roofRun('송학동 330',101,[2,2,2,2,1,2,2,2],'d5d7cf','frame')
  roofRun('송학동 890',101,[2,1,1,2,1,2,1],'d9d5c9','hub')
 }
 roofRun('동산동 1139',201,[2,2,2],'58976d','stairs')
 roofRun('동산동 1139',204,[0,0,0,0,0,0],'816d67','ridge')
 roofRun('동산동 1139',210,[1],'70847b','stairs')
 roofRun('동산동 1140',301,[2,2,2],'548d73','band')
 roofRun('동산동 1148',101,[2,2,1,2,2],'d6dcdb','panels')
 roofRun('인화동2가 109-2',101,[2,3,3,2],'d3d4ca','band')
 roofRun('마동 434',101,[2,2,2,3,3,3,3,2,2],'dedcd0','panels')
}
function roofStudy(b,s){
 const [x,z]=roofOrigins.get(b)||[b[2],b[3]]
 return roofLedger.get(b[14]+'/'+s.num)||aerialRoofs.get(roofPoint(b[14],s.num,x,z))
}
const roofBuilt=new WeakMap()
function roofReview(b){
 const lot=b[14]
 if(lot==='신동 142-111'||b[1].includes('부송 아이파크'))return 'construction'
 if(lot==='동산동 1057')return 'redevelopment'
 if(lot==='어양동 695'&&b[1].includes('607동'))return 'position'
 return 'aerial'
}
function sunBank(x,y,z,w,d,a,n=12){
 const c=cos(a),s=sin(a)
 function slab(u,v,h,l,b,t,m){box(x+u*c-v*s,y+h,z+u*s+v*c,l,t,b,m,a)}
 slab(0,0,0,w,d,.35,coolSlate)
 slab(0,0,.35,w,d,.18,swatch('233e54'))
 for(let j=0;j<=n;j++)slab((j/n-.5)*w,0,.54,.047,d,.034,sill)
 for(let j=-1;j<=1;j++)slab(0,j*d*.31,.54,w,.05,.026,veil)
}

// Clip existing roof triangles at the ridge. The eaves follow even the notched
// corners of Dongshin block 1. No footprint is approximated by a bounding box.
function gableSurface(face,indices,y,a,ink){
 const c=cos(a),s=sin(a),v=p=>p[2]*c-p[0]*s
 const levels=face.map(v),lo=min(...levels),hi=max(...levels),mid=(hi+lo)/2
 const rise=min(2.3,(hi-lo)*.18),lift=p=>[p[0],y+.49+rise*(1-abs(v(p)-mid)*2/(hi-lo)),p[2]]
 const crosses=(p,q)=>(v(p)-mid)*(v(q)-mid)<0
 function seam(p,q){
  const t=(mid-v(p))/(v(q)-v(p))
  return [mix(p[0],q[0],t),y,mix(p[2],q[2],t)]
 }
 for(let j=0;j<indices.length;j+=3){
  const a=[face[indices[j]],face[indices[j+1]],face[indices[j+2]]]
  for(let side of [-1,1]){
   const ring=[]
   for(let k=0;k<3;k++){
    const p=a[k],q=a[(k+1)%3]
    if((v(p)-mid)*side>=0)ring.push(lift(p))
    if(crosses(p,q))ring.push(lift(seam(p,q)))
   }
   for(let k=2;k<ring.length;k++)tri(ring[0],ring[k-1],ring[k],ink,side>0?.94:1)
  }
 }
 for(let j=0;j<face.length;j++){
  let p=face[j],q=face[(j+1)%face.length]
  if(crosses(p,q)){
   const r=seam(p,q)
   quad(p,lift(p),lift(r),r,frostTrim,.95,1);p=r
  }
  quad(p,lift(p),lift(q),q,frostTrim,.95,1)
 }
}

// Use the full axis, including separate façade bays. At each station, intersect
// the ring and choose a real interior span so equipment cannot bridge courtyards.
function roofStations(face,groups,form){
 const edges=face.map((_,j)=>sectionOf(face,j)),e=edges.sort((p,q)=>q.l-p.l)[0]
 const u=p=>p[0]*e.dx+p[2]*e.dz,v=p=>p[2]*e.dx-p[0]*e.dz
 const us=face.map(u),vs=face.map(v),lo=min(...us),step=(max(...us)-lo)/groups
 const stations=[]
 for(let j=0;j<groups;j++){
  let best=null
  for(const offset of [0,-.12,.12,-.24,.24]){
   const line=lo+(j+.5+offset)*step,ints=[]
   for(let k=0;k<face.length;k++){
    const l=(k+1)%face.length
    if((us[k]>line)!==(us[l]>line))ints.push(mix(vs[k],vs[l],(line-us[k])/(us[l]-us[k])))
   }
   ints.sort((a,b)=>a-b)
   for(let k=1;k<ints.length;k+=2){
    let depth=ints[k]-ints[k-1],at=(ints[k]+ints[k-1])*.5
    const weight=min(depth,form==='hub'?20:12)-abs(offset)*10
    if(!best||best.weight<weight)best={weight,depth,x:line*e.dx-at*e.dz,z:line*e.dz+at*e.dx}
   }
  }
  if(best)stations.push({...best,a:e.a,step})
 }
 return stations
}
function roofFurniture(face,y,plan){
 const {groups,form}=plan
 const stair=form==='stairs',cross=form==='cross',hub=form==='hub',band=form==='band'
 let built=0
 for(let station of roofStations(face,groups,form)){
  let {x,z,a,step,depth}=station
  let w=min(step*.60,stair?3.6:cross?3.85:hub?8.2:5.35)
  let d=min(depth*.86,stair?2.6:cross?9.4:hub?7.9:4.5)
  const fit=fitPenthouse(face,x,z,w,d,a)
  if(!fit)continue
  ;[x,z,w,d]=fit
  built++
  const h=stair?.88:cross?1.55:hub?3.05:2.14
  const part=(u,v,base,l,t,r,m,cap=m)=>box(x+u*cos(a)-v*sin(a),y+base,z+u*sin(a)+v*cos(a),l,t,r,m,a,l,r,cap)
  part(0,0,-.06,w,h,d,frostTrim)
  part(0,0,h-.06,w+.14,.18,d+.14,porcelain,stair?sill:plan.top)
  if(form==='frame'||hub){
   for(let k of [-1,1]){
    part(0,.45*d*k,h,w,.94,.16,porcelain)
    part(.46*w*k,0,h,.16,.94,d,porcelain)
   }
   part(0,0,h+.13,w*.72,.18,d*.65,coolSlate)
   if(hub){
    part(.13*w,0,h+.27,w*.42,.56,d*.49,aluminium,sill)
    for(let k=0;k<4;k++)part(-w*.22,(k-1.5)*.141*d,h+.37,w*.19,.08,.14,aluminium)
   }
  }else{
   for(let k=0;k<(cross?2:1);k++)part(0,cross?d*(k-.5)*.54:0,h+.12,w*.48,.23,min(d*.32,1.14),sill)
  }
  if(form==='panels')sunBank(x,y+h+.37,z,w*.89,d*.86,a,6)
  if(band){
   for(let side of [-1,1]){
    const width=min(9,(step-w-1)*.39)
    if(width<1.8)continue
    const u=side*(w/2+.45+width/2),pad=fitPenthouse(face,x+cos(a)*u,z+sin(a)*u,width,3.5,a)
    if(pad&&hypot(pad[0]-x,pad[1]-z)>(pad[2]+w)/2)
     box(pad[0],y+.1,pad[1],pad[2],.31,pad[3],sill,a,pad[2],pad[3],coolSlate)
   }
  }
 }
 return built
}
