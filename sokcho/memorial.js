// 속초시 6·25전쟁 및 월남전 참전기념탑. MPVA record 17-2-67 gives the
// tower (4.4 × 0.52 × 7.6 m) and two inscription walls (7 × 2.6 × 0.4 m).
// https://mfis.mpva.go.kr/community/openApiView.do
// https://www.newspim.com/news/view/20190513000706 (front, supplied by Sokcho)
// The adjacent thin GIS outline guides orientation only. The pedestal, spacing,
// forecourt and silhouettes are visual estimates. No inscriptions are inferred.
const daepoStone=swatch('23262b'),daepoSilver=swatch('d8dddf'),daepoBronze=swatch('58605a')
function drawDaepoMemorial(){
 const b=D.buildings[nearestBuilding(1994.63,3733.46,2)]
 if(!b||abs(b[10]-15)>.6||b[11]>1.5)throw Error('대포동 기념탑 기준 외곽 재확인')
 const x=b[2],z=b[3],a=b[12],c=cos(a),s=sin(a)
 const ground=(u,v)=>altitude(x+c*u-s*v,z+s*u+c*v)
 const base=ground(-7.9,-1.8)+.06
 const pt=(u,h,v=0)=>[x+c*u-s*v,base+h,z+s*u+c*v]
 // A level plinth over the local slope, edged by a sloping approach.
 box(...pt(0,-1.1,.6),15.8,1.1,4.8,granite,a)
 for(const sign of [-1,1]){
  const u=3.5*sign
  box(...pt(u,0,-1.35),7,2.6,.4,stone,a)
  box(...pt(u,.43,-1.14),6.65,1.84,.055,daepoStone,a)
  for(let j=1;j<12;j++)box(...pt(u-3.3+.55*j,.46,-1.104),.025,1.77,.026,steel,a)
  for(const t of [6.68,7.6])stroke3(pt(t*sign,0,-.64),pt(t*sign,6.9,-.64),.045,grey,5)
  const end=6.63*sign
  box(...pt(end,0,1.28),1.65,.77,1.44,stone,a,1.37,1.13)
  box(...pt(end,.26,1.97),1.02,.32,.08,daepoStone,a)
  // Small bronze figures at the two ends, simplified at street scale.
  for(const offset of sign<0?[-.28,.28]:[0]){
   const r=end+offset
   for(const k of [-1,1]){
    stroke3(pt(r+.16*k,.75,1.28+.13*k),pt(r+.085*k,1.54,1.28),.098,daepoBronze)
    stroke3(pt(r+.2*k,1.98,1.28),pt(r+.22*k,1.6,1.51),.075,daepoBronze)
   }
   box(...pt(r,1.48,1.28),.36,.58,.29,daepoBronze,a,.42,.33)
   box(...pt(r,2.04,1.28),.24,.31,.26,daepoBronze,a,.2,.21)
  }
 }
 for(let j=0;j<5;j++){
  const v=3+j*1.95
  const edge=(u,t)=>pt(u,t===3?.006:ground(u,t)-base+.05,t)
  quad(edge(-1.56,v),edge(1.56,v),edge(1.56,v+1.95),edge(-1.56,v+1.95),slate,j%2?.98:1)
 }
 // Central dark cylinder and the white circular tablet facing south.
 const drum=(h,r)=>ring(x,base+h,z,r,r,20,a)
 join(drum(0,1.63),drum(2.43,1.63),daepoStone)
 join(drum(2.43,1.82),drum(2.62,1.82),granite)
 hull(drum(2.62,1.82),granite)
 box(...pt(0,.01,1.75),1.46,.57,.71,granite,a)
 for(let i=0;i<24;i++){
  const rim=t=>pt(.84*cos(t),1.42+.84*sin(t),1.66)
  tri(pt(0,1.42,1.66),rim(i*TAU/24),rim((i+1)*TAU/24),stone,1,1)
 }
 // Extrude a vertical annulus. Preserve the winding on both inner and outer rims.
 const rim=(r,t,v)=>pt(r*cos(t),4.8+r*sin(t),v)
 for(let i=0;i<40;i++){
  const t=i*TAU/40,q=(i+1)*TAU/40
  for(const side of [-1,1]){
   const v=side*.26
   quad(rim(2.2,t,v),rim(2.2,q,v),rim(1.71,q,v),rim(1.71,t,v),daepoSilver,1,side)
  }
  for(const r of [1.71,2.2])quad(rim(r,t,-.26),rim(r,q,-.26),rim(r,q,.26),rim(r,t,.26),grey,1,r===2.2?1:-1)
 }
 // A pointed drop crosses the top of the hoop.
 const drop=(h,r)=>Array.from({length:12},(_,i)=>pt(r*cos(i*TAU/12),h,min(.26,r)*sin(i*TAU/12)))
 const levels=[[5.45,.035],[5.56,.28],[5.8,.44],[6.1,.48],[10.22,.032]].map(row=>drop(...row))
 for(let i=1;i<levels.length;i++)join(levels[i-1],levels[i],daepoSilver)
 hull(levels.at(-1),daepoSilver)
}
