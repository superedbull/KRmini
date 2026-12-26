// 설악항방파제등대. Approximate chart position at the southern breakwater.
// https://www.marineradar.com/ar/lighthouse/seorak-hang-20550
// https://ibiblio.org/lighthouse/krsok.htm (Seorak Hang, 10 m tower, 17 m focal plane)
// https://cdn.newsagora.co.kr/news/photo/202402/8062_11616_2255.jpg
// The pier profile, ramp, railings and diameters are visual estimates. No timing simulation.
function drawSeorakLight(){
 const [x,z]=loc(128.6104,38.1629),height=10,deck=17-height
 // Follow the last long straight section of the mapped breakwater, south-southeast.
 const a=Math.atan2(3580.69-3528.41,2227.43-2218.38),c=cos(a),s=sin(a)
 const at=(u,h,v=0)=>[x+c*u-s*v,deck+h,z+s*u+c*v]
 const tube=(u,v,h,k,r,m)=>stroke3(at(u,h,v),at(u,k,v),r,m)
 const scarlet=swatch('c9212e'),iron=swatch('343e45'),cement=swatch('a5a49b')
 // Local support for the light and the ski-jump wall, down to the simplified DEM.
 box(...at(-6,-deck-.2),18,deck+.2,5.4,cement,a,18,5.4,stone)
 for(const v of [-2.57,2.57]){
  for(let j=0;j<=9;j++)tube(3-2*j,v,0,1.02,.045,iron)
  for(const h of [.47,1.02])stroke3(at(-15,h,v),at(3,h,v),.045,iron)
 }
 // The observed tower has flat octagonal faces, a projecting gallery and open rails.
 const level=(h,r)=>ring(x,deck+h,z,r,r,8,a+PI/8)
 const base=level(.22,1.51),rim=level(8.65,1.51),top=level(8.96,1.83)
 join(level(0,1.68),base,scarlet)
 join(base,rim,scarlet)
 join(rim,level(8.83,1.83),scarlet)
 join(level(8.83,1.83),top,iron);hull(top,grey)
 const guard=level(9.98,1.79)
 for(let i=0;i<8;i++){
  const j=(i+1)%8
  stroke3(top[i],guard[i],.044,iron)
  stroke3(guard[i],guard[j],.042,iron)
 }
 tube(0,0,8.96,9.77,.2,iron)
 const previousGlow=glow
 glow=1;join(level(9.77,.24),level(10.13,.24),lightRed);hull(level(10.13,.24),lightRed)
 glow=previousGlow
 // White and pale blue side bands convey the ramp silhouette without reproducing the mural.
 const profile=[[-14,.95],[-11.5,1.03],[-9,1.32],[-7,1.92],[-5.4,2.74],[-3,4.47],[-1.15,5.12]]
 const band=(i,v,t)=>at(profile[i][0],profile[i][1]*t,v)
 for(let i=1;i<profile.length;i++){
  quad(band(i-1,-.48,1),band(i,-.48,1),band(i,.48,1),band(i-1,.48,1),lightWhite)
  for(const v of [-.48,.48]){
   const from=v>0?i-1:i,to=v>0?i:i-1
   for(const [low,high,m] of [[0,.17,blue],[.17,.74,skyblue],[.74,1,lightWhite]])
    quad(band(from,v,low),band(to,v,low),band(to,v,high),band(from,v,high),m,1,1)
  }
 }
 quad(band(0,.48,0),band(0,-.48,0),band(0,-.48,1),band(0,.48,1),lightWhite,1,1)
}
