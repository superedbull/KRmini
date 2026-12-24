// Jungang underpass. Local alignment from OSM ways 548546017 / 687180573.
// Crest, invert, opening widths and headroom are visual estimates. The two
// open cuts are separate from the underground reach and from surface links.
const passageLine=[[-3490.2,2442.7],[-3526.8,2429.6],[-3866.33,2330.17],[-4007.78,2284.38],[-4118.6,2245.2]]
const passageS=[0],passageAngles=[]
for(let i=1;i<passageLine.length;i++){
 const [x,z]=passageLine[i-1],dx=passageLine[i][0]-x,dz=passageLine[i][1]-z
 passageS.push(passageS.at(-1)+hypot(dx,dz));passageAngles.push(Math.atan2(dz,dx))
}
const [,eastMouth,,westMouth,passageEnd]=passageS
const gradePoints=passageLine.map(([x,z],i)=>altitude(x,z)-(i===0||i===4?-.13:i===2?9.8:6.48))
function crossAt(s){
 const i=s<=eastMouth?0:s<=passageS[2]?1:s<=westMouth?2:3
 const a=passageAngles[i],d=s-passageS[i],t=d/(passageS[i+1]-passageS[i])
 const x=passageLine[i][0]+cos(a)*d,z=passageLine[i][1]+sin(a)*d
 // Average the normals at corners to keep both pavement edges watertight.
 const turn=(j)=>j===0||j===4?a:(passageAngles[j-1]+passageAngles[j])/2
 const b=mix(turn(i),turn(i+1),t)
 let y=mix(gradePoints[i],gradePoints[i+1],t)
 if(i===1||i===2)y=min(y,altitude(x,z)-6.42)
 return {x,z,y,a,p:(u,h=0)=>[x-sin(b)*u,y+h,z+cos(b)*u]}
}
const rampCuts=[[0,eastMouth],[westMouth,passageEnd]].map(([s,t])=>{
 const a=crossAt(s),b=crossAt(t),w=s?8.24:9.78
 const pts=[a.p(-w),b.p(-w),b.p(w),a.p(w)]
 const edges=pts.map(([x,,z],i)=>{
  const [u,,v]=pts[(i+1)%4]
  return p=>(u-x)*(p[2]-z)-(v-z)*(p[0]-x)
 })
 return {...extents(pts.flatMap(p=>[p[0],p[2]])),edges}
})
function onRamp(x,z){
 return x< -3484&&x> -4126&&z>2228&&z<2460&&rampCuts.some(c=>x>=c.x&&x<=c.u&&z>=c.z&&z<=c.v&&c.edges.every(f=>f([x,0,z])>=0))
}
function cutTerrain(a,b,c,d,m,v){
 const cut=rampCuts.find(q=>a[0]<q.u&&b[0]>q.x&&a[2]<q.v&&d[2]>q.z)
 if(!cut){quad(a,b,c,d,m,v);return}
 // Preserve the original two terrain planes. At each half-plane emit its
 // exterior once, passing only the remaining convex polygon to the next edge.
 for(let p of [[a,b,c],[c,d,a]]){
  for(const side of cut.edges){
   let inside=[],outside=[]
   for(let j=0;j<p.length;j++){
    const u=p[j],w=p[(j+1)%p.length],r=side(u),t=side(w)
    ;(r>=0?inside:outside).push(u)
    if((r>=0)!==(t>=0)){
     const q=u.map((x,k)=>mix(x,w[k],r/(r-t)))
     inside.push(q);outside.push(q)
    }
   }
   for(let k=2;k<outside.length;k++)tri(outside[0],outside[k-1],outside[k],m,v)
   p=inside
   if(p.length<3)break
  }
 }
}
function makeUnderpass(){
 const tile=swatch('e1e2de'),line=swatch('234065'),cement=swatch('adaeaa'),base=swatch('454b50')
 const coat=swatch('954e49'),safety=swatch('f1c737'),paving=swatch('668896'),screen=swatch('94aabc')
 const green=swatch('39fb98'),lampWhite=swatch('fffce4'),ceiling=swatch('545456')
 const oldGlow=glow,oldPitch=storeyPitch
 glow=0;storeyPitch=0
 function block(s,u,h,length,width,height,col,tilt=0){
  const a=crossAt(s),[x,y,z]=a.p(u,h)
  box(x,y,z,length,height,width,col,a.a+tilt)
 }
 for(let k=0;k<4;k++){
  const n=ceil((passageS[k+1]-passageS[k])/3.2),open=k===0||k===3
  for(let j=0;j<n;j++){
   const s=mix(passageS[k],passageS[k+1],j/n),t=mix(passageS[k],passageS[k+1],(j+1)/n)
   const a=crossAt(s),b=crossAt(t),mid=(s+t)/2
   const strip=(l,r,h,m,v=1)=>quad(a.p(l,h),b.p(l,h),b.p(r,h),a.p(r,h),m,v)
   const wall=(u,h,H,m,v=1)=>quad(a.p(u,h),b.p(u,h),b.p(u,H),a.p(u,H),m,v,Math.sign(u))
   const dim=open?1:.64+.075*cos(mid*.49)
   strip(-8.16,8.16,0,k===0?coat:base,dim)
   if(!open){
    strip(-10.18,10.18,5.32,ceiling,.6)
    wall(0,0,5.33,tile,dim)
    for(const h of [.68,3.55])wall(.026,h,h+.14,line)
   }else{
    wall(.18,0,.23,cement);wall(-.18,0,.23,cement);strip(-.19,.19,.23,cement)
    for(const h of [.45,.77])wall(.02,h,h+.145,grey)
    block(mid,0,.14,.12,.15,.8,steel)
   }
   for(let d of [-1,1]){
    const width=k===3?8.2:9.75
    strip(d*.51,d*.65,.039,safety,dim)
    strip(d*7.51,d*7.65,.039,white,dim)
    if(j%3!==1)strip(d*4.01,d*4.14,.04,white,dim)
    wall(d*7.8,0,.22,j%2?cream:black)
    strip(d*7.8,d*width,.22,k===3?cement:paving)
    if(k!==3){
     wall(d*7.92,.22,1.06,tile,dim);strip(d*7.86,d*8.09,1.06,grey)
     wall(d*7.91,1.33,1.4,steel)
     block(mid,d*7.96,.83,.07,.07,.62,steel)
    }
    const ground=(q)=>{const [x,,z]=q.p(d*width);return max(.67,altitude(x,z)-q.y+.42)}
    const A=open?ground(a):5.36,B=open?ground(b):5.36
    quad(a.p(d*width,-.18),b.p(d*width,-.18),b.p(d*width,B),a.p(d*width,A),tile,dim,d)
    for(const h of [.58,3.38])if(min(A,B)>h+.16)wall(d*(width-.036),h,h+.15,line)
    if(open){
     const rail=(h,H,col)=>quad(a.p(d*width,A+h),b.p(d*width,B+h),b.p(d*width,B+H),a.p(d*width,A+H),col)
     rail(0,.13,steel);rail(.49,.58,grey)
     if(!k){rail(.12,1.75,screen);rail(1.75,1.86,steel);rail(.93,1,grey)}
     block(s,d*width,A,.095,.16,k===0?1.92:.6,grey)
     quad(a.p(d*width,A),b.p(d*width,B),b.p(d*(width+.39),B),a.p(d*(width+.39),A),cement)
    }else{
     for(let row=1;row<11;row++)wall(d*(width-.024),row*.46,row*.46+.016,grey,.57)
     if(j%2===0){
      block(mid,d*6.83,4.75,1.9,.54,.36,steel)
      glow=1;block(mid,d*6.83,4.67,1.68,.41,.095,lampWhite);glow=0
     }
     wall(d*6.99,4.86,5.07,steel)
    }
   }
  }
 }
 for(const [s,sign]of [[eastMouth,1],[westMouth,-1]]){
  const q=crossAt(s)
  block(s,0,5.21,1.04,20.92,1.44,cement)
  block(s,0,6.58,1.15,21.12,.16,tile)
  for(const u of [-9.8,0,9.8])block(s,u,-.17,1.03,u?.74:.66,5.53,cement)
  for(const u of [-5.81,-2.38,2.38,5.81]){
   block(s-.92*sign,u,5.39,.14,.93,.92,black)
   glow=1
   block(s-1.02*sign,u,5.76,.06,.1,.45,green)
   for(const v of [-1,1])for(let n=0;n<5;n++)block(s-1.02*sign,u+v*n*.058,5.56+n*.055,.06,.12,.12,green)
   glow=0
  }
  const e=landmarkWall(q.x,q.z,q.a-sign*PI/2,20)
  letter(12357,e,0,q.y+5.44,3.35,.74,'중앙지하차도','#364d52','#ffffff',.64)
 }
 for(const s of [5,passageEnd-10]){
  for(const u of [-7.83,7.83])block(s,u,0,.19,.19,5.93,grey)
  for(let n=0;n<32;n++)block(s,n*.5-7.75,5.45,.33,.501,.49,n%2?black:safety)
  for(let n=0;n<2;n++)block(s,n?5.2:-5.2,4.8,.05,.046,.69,steel)
  for(let n=0;n<22;n++)block(s,n*.5-5.25,4.75,.16,.5,.14,n%2?black:safety)
 }
 glow=oldGlow;storeyPitch=oldPitch
}
let driveEpoch=0
function tunnelCars(time){
 time-=driveEpoch
 if(abs(centerX+3800)>1300||abs(centerZ-2340)>980||!eye&&scale<.72)return
 for(const d of [1,-1])for(let j=0;j<12;j++){
  const n=(time*12.8+55*j+32)%passageEnd,s=d>0?n:passageEnd-n
  if(!eye&&s>eastMouth+8&&s<westMouth-8)continue
  const q=crossAt(s),[x,y,z]=q.p((j%2?2.19:5.81)*d,.04)
  if(eye&&hypot(x-eye.x,z-eye.z)>195)continue
  carMesh({x,y,z,id:65600+j,a:q.a+(d>0?0:PI),col:cars[(j*5+4+d)%cars.length]})
 }
}
function followUnderpass(dt){
 if(motion)eye.chain+=dt*12.8*rate
 if(eye.chain>=passageEnd){exitMode();visitStreet(86);return}
 const s=eye.chain,q=crossAt(s),[x,y,z]=q.p(5.81,1.75),[u,h,v]=crossAt(min(s+10,passageEnd)).p(5.81,1.75)
 Object.assign(eye,{x,y,z,a:Math.atan2(u-x,z-v)+vehicleLook,e:Math.atan2(y-h,hypot(u-x,v-z))+.032})
 $('hud').textContent='중앙지하차도　익산역 → 송학동　'+round(s)+' m'
 dirty=true
}
