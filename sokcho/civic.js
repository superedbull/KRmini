// 속초시청 본관, 중앙로 183. The east face and the 17 bays are visible here:
// https://t1.daumcdn.net/news/202603/26/NEWS1/20260326143926769qlko.jpg
// https://news.nateimg.co.kr/orgImg/sp/2026/04/22/news-p.v1.20260422.a5f6de5e8dc6439e9e7093c91e84bbcb_P1.jpg
// https://image.ajunews.com/content/image/2025/09/19/20250919114222166730.jpg
// Use the registered 3 floors, 12 m and full concave footprint. The unnamed
// 9.7 m outline at the centre of the facade is interpreted as the vestibule.
// Recesses, rear windows, equipment sizes and approaches are photo estimates.
const civicIds=[4617,4234]
const civicPaint={
 crimson:swatch('c62c4d'),trim:swatch('a99584'),mullion:swatch('222b38'),
 windows:['49647d','435668','3a5269','59788c'].map(swatch),
 concrete:swatch('c2bbb2'),walk:swatch('4a907d'),banner:swatch('394795'),hedge:swatch('527644 4b7137 836541 677d70')
}
function civicModels(){
 const [id,porch]=civicIds,b=D.buildings[id],entry=D.buildings[porch]
 if(b[1]!=='속초시청(본관)'||b[5]!==3||entry[14]!==b[14]||abs(entry[10]-9.7)>.3)throw Error('속초시청 본관·현관 외곽 재확인')
 const P=civicPaint,y=roofs[id],h=b[4],base=y-h,verts=b[8],t=b[9]
 const top=Array.from({length:verts.length/2},(_,i)=>[verts[2*i],y,verts[2*i+1]])
 const face=top.slice(0,b[13]),e=sectionOf(face,0)
 join(face.map(([x,,z])=>[x,min(base-.2,altitude(x,z)-.4),z]),face,lightWhite)
 for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],swatch("829660"))
 for(let j=0;j<face.length;j++){
  const f=sectionOf(face,j)
  box(f.x,y,f.z,f.l,.19,.16,grey,f.a)
  if(!j||f.l<5)continue
  const n=max(1,round(f.l/3))
  for(let k=0;k<3;k++){
   const level=base+k*3.86+.5
   surface(f,0,level,f.l-.9,2.35,P.windows[k],.06)
   for(let i=1;i<n;i++)surface(f,(i/n-.5)*f.l,level,.31,2.35,lightWhite,.11)
   surface(f,0,level+1.58,f.l-.86,.09,P.mullion,.15)
  }
 }
 // Local u points north (right when viewed from the car park), v east.
 const pt=(u,r,v)=>[e.x-e.dx*u+e.dz*v,base+r,e.z-e.dz*u-e.dx*v]
 const block=(u,r,v,w,rise,d,m)=>box(...pt(u,r,v),w,rise,d,m,e.a)
 const pane=(u,r,v,w,rise,m)=>surface(e,-u,base+r,w,rise,m,v)
 const sign=(u,r,v,w,rise,siteText,ink)=>board(e,-u,base+r,w,rise,v,{index:id,siteText,ink})
 const width=e.l-1.35,bay=width/17
 const accents=[[4,5,16],[6,7,14,15],[0,1,8,9,16]]
 for(let k=0;k<3;k++){
  const level=.40+3.89*k
  block(0,level+2.59,.32,e.l,.38,.71,lightWhite)
  if(k<2){
   pane(0,level+3,.17,width,.65,stone)
   block(0,level+3.61,.23,width,.1,.51,white)
  }
  for(let i=0;i<17;i++){
   if(!k&&i>=7&&i<=9)continue
   const u=(i-8)*bay,accent=accents[k].includes(i)
   const frame=accent?P.crimson:i%6===3||i%6===4?P.trim:lightWhite
   pane(u,level,.08,bay-.08,2.59,P.mullion)
   pane(u,level+.1,.13,bay-.39,2.39,P.windows[(i+3*k)%4])
   for(let l=-1;l<=1;l++)pane(u+l*(bay-.39)/4,level+.1,.18,.085,2.4,P.mullion)
   pane(u,level+1.59,.19,bay-.27,.115,P.mullion)
   for(const side of [-1,1]){
    if(side===-1&&i&&(!accent||accents[k].includes(i-1)))continue
    if(side===1&&!accent&&accents[k].includes(i+1))continue
    block(u+side*bay/2,level,.28,.21,2.6,accent?.82:.6,frame)
   }
   if(frame!==lightWhite){
    block(u,level+2.5,.37,bay,.21,.74,frame)
    block(u,level,.31,bay,.12,.65,frame)
   }
  }
 }
 for(const s of [-1,1])block(s*(e.l/2-.33),-1.6,.35,.66,h+1.6,.73,lightWhite)
 block(0,h-.86,.32,e.l,.86,.71,lightWhite)
 block(20.18,h-.78,.73,6.02,.64,.14,P.mullion)
 sign(20.18,h-.78,.84,6.02,.64,'속초시청 중앙로183','#ffffff')
 // Entrance glass and canopy. The adjacent small GIS footprint fixes its width and depth.
 const w=entry[10],front=hypot(entry[2]-e.x,entry[3]-e.z)+entry[11]/2
 block(0,0,front/2,w,3.44,front,P.windows[0])
 for(let i=-4;i<=4;i++)block(w*i/8,0,front+.04,.09,3.34,.11,grey)
 for(const r of [.07,2.42,3.23])block(0,r,front+.03,w,.11,.12,grey)
 block(0,3.33,1.37,w+.94,.32,2.78,lightWhite)
 block(0,3.65,2.62,w+.65,.88,.23,P.banner)
 sign(0,3.65,2.78,w+.65,.88,'시민은 하나로, 속초는 미래로!','#ffffff')
 block(0,-2.2,2.35,8.3,2.2,4.7,P.concrete)
 for(let j=0;j<8;j++)block(0,-2.1,4.86+.32*j,6.4,2.1-.17*(j+1),.325,P.concrete)
 for(const s of [-1,1]){
  block(3.61*s,-2.13,5.67,.8,2.34,3.22,P.concrete)
  block(6.38*s,-2,6.28,4.7,1.64,1.72,stone)
  const trunk=pt(5.25*s,-.36,5.66)
  box(...trunk,.21,.86,.21,wood)
  spire(...pt(5.25*s,.03,5.66),.75,2.89,P.hedge,8)
  block(16.1*s,-2.24,1.58,14.9,2.23,2.32,P.concrete)
  block(16.1*s,-.01,1.58,14.6,.63,2.07,P.hedge)
  // The two ramps meet the local sloping ground at different heights.
  const [x,,z]=pt(12*s,0,6.6),drop=base-altitude(x,z)-.12
  const corner=(t,d,r)=>pt((4.1+7.9*t)*s,r-drop*t,2.98+3.62*t+d)
  quad(corner(0,-1,0),corner(1,-1,0),corner(1,1,0),corner(0,1,0),P.walk)
  for(const d of [-1,1]){
   quad(corner(0,d,0),corner(1,d,0),corner(1,d,-1.5),corner(0,d,-1.5),P.concrete,1,-s*d)
   stroke3(corner(0,d,.78),corner(1,d,.78),.045,grey)
   for(let j=0;j<=5;j++)stroke3(corner(j/5,d,-.09),corner(j/5,d,.78),.035,grey)
  }
 }
 // Parapet, ventilation units and the three flagpoles above the main door.
 for(const r of [.38,.64])block(0,h+r,.03,e.l,.045,.065,grey)
 for(let i=-12;i<=12;i++)block(i*width/24,h,.03,.053,.7,.055,grey)
 for(const [u,v] of [[-21,-9],[-8,-3.5],[3,-10],[11,-4.5],[21,-9]]){
  block(u,h,v,1.8,1.03,1.06,grey)
  block(u,h+.95,v,1.94,.18,1.15,white)
  block(u,h+.22,v+.54,1.36,.55,.04,steel)
 }
 for(let i=-1;i<=1;i++){
  const u=i*2.26,r=h+(i?4.15:4.85)
  stroke3(pt(u,h,-1.2),pt(u,r,-1.2),.051,grey,5)
  for(const side of [-1,1]){
   quad(pt(u,r,-1.2),pt(u-1.45,r-.42,-.76),pt(u-1.45,r-1.39,-.76),pt(u,r-.97,-1.2),white,1,side)
   for(let j=0;j<12;j++){
    const dot=a=>pt(u-.74+.26*cos(a),r-.69+.26*sin(a),-.975-.08*cos(a)+side*.025)
    tri(pt(u-.74,r-.69,-.975+side*.025),dot(j*TAU/12),dot((j+1)*TAU/12),!i&&j<6?lightRed:bridgeBlue,1,side)
   }
  }
 }
}
