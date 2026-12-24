const palettes=[]
function paint(str){
 let a=str.split(' ').map(s=>parseInt(s,16))
 palettes.push([a[0],a[1]??a[0],a[2]??a[0],a[3]??a[0]])
 return palettes.length-1
}
const lawn=paint('9dc865 78b350 ccb05d e2ecf3'),turf=paint('85b75a 65a548 c3a45a d6e6e9'),forest=paint('68994d 447e40 93783d b8cfd6')
const fields=['bcd968 94bb45 f7c458 f0f4ef','d4df82 afd35e ecc277 e5f0f5','a9d676 91c148 d9ac4e cddfe8','e3d58d a9c86a e4a746 f3f5f4','bfd978 86be57 eeb949 e6eff0','96c962 73ae51 ce984e d9e5e9'].map(paint)
const leaves=['77ae3f 418544 cd6033 b4cbd3','96c945 58a345 e59728 cadcdc','528b38 35713a c8431c b2c9d1','aad653 76b337 f7bd2d d1e4ec','5fa745 319254 df6b26 bfd4d8','bad962 6cb543 ffc044 d2dfe6','ffb5ca 72aa39 d84c24 f4f7ff','ffd6e0 5d9838 ff912f f5f7ff'].map(paint)
const pine=paint('307250 185741 3d7542 618c8b'),darkpine=paint('235e44 185344 275c43 407171')
const wood=paint('875437'),soil=paint('b78654'),cut=paint('936344'),sand=paint('ead69d'),path=paint('f8e8c6  f5e2be e9d6ad e5e5de'.replace('  ',' ')),river=paint('4cbfcb 3eb8cc 56b6c8 88bcd7'),foam=paint('a7eee4'),blue=paint('358fc0'),roof=paint('38495a 38495a 38495a e3edf5'),stone=paint('ded7c2'),slate=paint('aca690'),white=paint('fcfaf0'),cream=paint('f6edd7'),grey=paint('a3b1b3'),road=paint('858f91'),steel=paint('405465'),glass=paint('5288a3'),brick=paint('b34d30'),red=paint('e25735'),gold=paint('fba231'),aqua=paint('42c3ce'),skyblue=paint('84cada'),lamp=paint('ffdb84'),black=paint('28363d')
let buf=new Float32Array(27*310000),ptr=0,tint=1,glow=0
function tri(a,b,c,m,v=1,sign=0){
 const u=b[0]-a[0],w=b[1]-a[1],j=b[2]-a[2],i=c[0]-a[0],k=c[1]-a[1],l=c[2]-a[2]
 let X=w*l-j*k,Y=j*i-u*l,Z=u*k-w*i,r=(sign||(Y<0?-1:1))/(sqrt(X*X+Y*Y+Z*Z)||1)
 if(ptr+27>buf.length){let b=new Float32Array(buf.length*1.5);b.set(buf);buf=b}
 for(let p of [a,b,c]){
  buf[ptr++]=p[0];buf[ptr++]=p[1];buf[ptr++]=p[2];buf[ptr++]=X*r;buf[ptr++]=Y*r;buf[ptr++]=Z*r;buf[ptr++]=m;buf[ptr++]=v*tint;buf[ptr++]=glow
 }
}
function quad(a,b,c,d,m,v=1,s=0){tri(a,b,c,m,v,s);tri(c,d,a,m,v,s)}
function rect(x,y,z,w,d,a=0){
 let X=cos(a)*w*.5,Z=sin(a)*w*.5,T=sin(a)*d*.5,V=cos(a)*d*.5
 return [[x-X+T,y,z-Z-V],[x+X+T,y,z+Z-V],[x+X-T,y,z+Z+V],[x-X-T,y,z-Z+V]]
}
function join(a,b,m,v=1){
 for(let i=0;i<a.length;i++){let j=(i+1)%a.length;quad(a[i],b[i],b[j],a[j],m,v,1)}
}
function box(x,y,z,w,h,d,m,a=0,t=w,l=d,cap=m){
 let base=rect(x,y,z,w,d,a),top=rect(x,y+h,z,t,l,a)
 join(base,top,m);quad(...top,cap)
}
function ring(x,y,z,w,d=w,n=8,a=0){
 return Array.from({length:n},(_,i)=>[x+w*cos(i*TAU/n+a),y,z+d*sin(i*TAU/n+a)])
}
function hull(r,m,v=1){for(let i=2;i<r.length;i++)tri(r[0],r[i-1],r[i],m,v)}
function disk(x,y,z,w,d,m,n=18){hull(ring(x,y,z,w,d,n),m)}
function spire(x,y,z,r,h,m,n=6,tw=0){
 let base=ring(x,y,z,r,r,n,tw);for(let i=0;i<n;i++)tri(base[i],base[(i+1)%n],[x,y+h,z],m)
}
function strip(p,q,y,w,m,extra=0){
 const dx=q[0]-p[0],dz=q[1]-p[1],len=hypot(dx,dz)||1
 quad(...rect((q[0]+p[0])/2,y,(q[1]+p[1])/2,len+extra,w,Math.atan2(dz,dx)),m)
}
function pathPoints(list,step,fn){
 for(let i=1;i<list.length;i++){
  let [x,z]=list[i-1],[X,Z]=list[i],n=Math.ceil(hypot(x-X,z-Z)/step)
  for(let j=0;j<n;j++)fn(mix(x,X,j/n),mix(z,Z,j/n),Math.atan2(Z-z,X-x),j)
 }
}
function ribbon(p,w,m,y,topography=false,offset=0){
 let sides=[]
 for(let i=0;i<p.length;i++){
  let a=p[max(0,i-1)],b=p[min(p.length-1,i+1)],dx=b[0]-a[0],dz=b[1]-a[1],len=hypot(dx,dz)||1
  sides.push([-w/2+offset,w/2+offset].map(d=>[p[i][0]-d*dz/len,p[i][1]+d*dx/len]))
 }
 for(let i=1;i<p.length;i++){
  let a=sides[i-1],b=sides[i],n=topography?Math.ceil(hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1])/4):1,prev
  for(let j=0;j<=n;j++){
   let next=[0,1].map(k=>{let x=mix(a[k][0],b[k][0],j/n),z=mix(a[k][1],b[k][1],j/n);return [x,y+(topography?height(x,z):0),z]})
   if(prev)quad(...prev,next[1],next[0],m)
   prev=next
  }
 }
}
function tree(x,z,h=12,m=null,y=height(x,z),ever=false,full=false){
 let w=h*between(.22,.34),a=rand()*TAU
 tint=between(.91,1.09)
 if(full||h>11)box(x,y-1,z,w*.38,h*.48,w*.38,wood,a,w*.24,w*.24)
 if(ever){
  let color=rand()<.54?pine:darkpine
  spire(x,y+h*.18,z,w,h*.63,color,6,a)
  spire(x,y+h*.46,z,w*.78,h*.64,color,6,a+.5)
 }else{
  let c=m??pick(leaves),n=full?8:5,r=ring(x,y+h*.52,z,w,w*.96,n,a),s=ring(x+.06*w,y+h*.82,z,w*.8,w*.8,n,a+.23)
  for(let i=0;i<n;i++){
   let j=(i+1)%n
   tri(r[i],r[j],[x,y+h*.18,z],c,.72)
   tri(r[i],r[j],s[j],c,.97);tri(s[j],s[i],r[i],c,1)
   tri(s[i],s[j],[x,y+h,z],c,1.08)
  }
 }
 tint=1
}
function ground(){
 // Contour sides of the miniature
 const base=y=>outline.map(([x,z])=>[x,y,z])
 const top=outline.map(([x,z])=>[x,height(x,z),z])
 join(base(-32),base(-27),cut);join(base(-27),base(-12),soil);join(base(-12),base(-8),sand);join(base(-8),base(-5),soil);join(base(-5),top,turf)
 // Ear clipping fills the non-convex, flat base
 let polygon=base(0),cross=(p,q,r)=>(q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0])
 for(let it=0;polygon.length>=3&&it<400;it++){
  let n=polygon.length
  for(let i=0;i<n;i++){
   let a=polygon[(i+n-1)%n],b=polygon[i],c=polygon[(i+1)%n]
   if(cross(a,b,c)<=0||polygon.some(v=>v!==a&&v!==b&&v!==c&&cross(a,b,v)>=0&&cross(b,c,v)>=0&&cross(c,a,v)>=0))continue
   tri(a,b,c,lawn);polygon.splice(i,1);break
  }
 }
 let prev=[]
 for(let z=95;z<1138;z+=7){
  let row=[]
  for(let x=175,i=0;x<985;x+=7,i++){
   let X=x+between(-2.4,2.4),Z=z+between(-2.4,2.4),Y=height(X,Z)
   let p=row[i]=[X,Y,Z]
   if(i&&prev.length){
    let a=prev[i-1],b=prev[i],d=row[i-1]
    if(max(a[1],b[1],d[1],Y)<.02||!inside(x-3,z-3))continue
    let m=Y>10?forest:turf
    tri(a,b,p,m,between(.95,1.03));tri(a,p,d,m,between(.94,1.03))
   }
  }
  prev=row
 }
 for(let z=113;z<1120;z+=15)for(let x=184+rand()*14;x<969;){
  let w=between(12,31),X=x+w/2;x+=w
  if(!inside(X,z)||dist(X,z,outline)<13||height(X,z)>.5||inTown(X,z))continue
  quad(...rect(X,.17,z,w-1,14),pick(fields),between(.94,1.04))
  if(rand()<.23)for(let i=-5;i<7;i+=3)quad(...rect(X,.2,z+i,w-2,.54),lawn)
 }
 for(let [p,w,s] of [[geum,33,7],[mang,21,3],...[...streams].map(p=>[p,5,0])]){
  if(w>8)s=w*.5+2.5
  ribbon(p,w+5,sand,.35,false,s);ribbon(p,w,river,.48,false,s)
  if(w>8){
   ribbon(p,1.1,foam,.57,false,s+w*.43);ribbon(p,1.1,foam,.57,false,s-w*.43)
   pathPoints(p,5,(x,z,a)=>{let k=between(-w*.37,w*.37)+s;quad(...rect(x-sin(a)*k,.68,z+cos(a)*k,between(1.5,9),between(.45,1.25),a),rand()<.75?foam:skyblue)})
   let side=s-w*.5
   for(let i=1;i<p.length;i++){
    let a=p[i-1],b=p[i];quad([a[0],-5,a[1]],[a[0],.45,a[1]],[b[0],.45,b[1]],[b[0],-5,b[1]],river)
   }
  }
 }
 for(let p of roads){
  ribbon(p,8.4,path,.78,true);ribbon(p,5.6,road,.94,true);ribbon(p,.6,sand,1.06,true)
 }
 ribbon(rail,9,slate,1.15,true)
 for(let k of [-2.1,2.1]){
  ribbon(rail,3.5,steel,1.35,true,k)
  for(let i of [-1,1])ribbon(rail,.55,grey,1.56,true,k+i)
 }
 pathPoints(rail,4,(x,z,a)=>quad(...rect(x,1.45+height(x,z),z,.95,7.9,a),wood))
}
function towns(){
 for(let [cx,cz,w,d,dense] of [[538,857,116,108,1],[527,435,51,47,.43],[493,681,41,44,.52],[772,686,35,24,.34],[646,240,34,25,.24],[445,516,23,24,.3],[780,414,32,35,.24],[695,948,41,31,.4],[578,756,23,36,.57],[610,914,55,41,.33]]){
  for(let x=cx-w;x<cx+w;x+=13)for(let z=cz-d;z<cz+d;z+=14){
   if(((x-cx)/w)**2+((z-cz)/d)**2>1||height(x,z)>2||blocked(x,z,1)||!inside(x,z))continue
   quad(...rect(x,.63,z,13,14),road)
   quad(...rect(x,.69,z,11.4,12.5),grey)
   let n=rand()<.53?2:1
   for(let l=0;l<n;l++){
    let X=x+(n===2?(l-.5)*5.8:0),W=between(8.5,10.8)/n,D=between(6.5,10),H=3+dense*between(3,rand()<.27?41:16),m=pick([white,cream,cream,stone,white,white,grey])
    if(Math.abs(x-479)<62&&Math.abs(z-883)<58)H*=.56
    box(X,.7,z,W,H,D,m,0,W,D,rand()<.3?pick([blue,brick,roof,glass]):white)
    if(H>10){
     box(X,H+.65,z,W*.45,1.6,D*.44,grey)
     glow=.62
     for(let k=3;k<H-1;k+=3.5){
      for(let j of [-1,1]){
       quad([X-W*.37,k,z+j*(D/2+.06)],[X+W*.37,k,z+j*(D/2+.06)],[X+W*.37,k+1.32,z+j*(D/2+.06)],[X-W*.37,k+1.32,z+j*(D/2+.06)],glass)
       quad([X+j*(W/2+.06),k,z-D*.32],[X+j*(W/2+.06),k,z+D*.32],[X+j*(W/2+.06),k+1.36,z+D*.32],[X+j*(W/2+.06),k+1.36,z-D*.32],glass)
      }
     }
     glow=0
    }
   }
  }
 }
 for(let i=0;i<800;i++){
  let x=between(195,960),z=between(120,1100)
  if(!inside(x,z)||dist(x,z,outline)<9||blocked(x,z,2)||height(x,z)>1||inTown(x,z))continue
  let w=between(4,10),d=between(3,6)
  box(x,.2,z,w,4,d,pick([sand,cream,white]))
  box(x,4,z,w+1,2,d+1,pick([blue,roof,red,brick,steel]),0,w-1,.65)
 }
}
function woods(){
 for(let i=0;i<28000;i++){
  let x=between(186,970),z=between(115,1120)
  if(!inside(x,z))continue
  let h=height(x,z),wild=h>3
  if(!wild&&(rand()>.08||inTown(x,z)))continue
  if(blocked(x,z,-.5)||dist(x,z,outline)<4)continue
  let blossom=!wild&&sin(x/32+z/43)>.15
  tree(x,z,between(7,18),pick(blossom?leaves:leaves.slice(0,wild?6:7)),h,rand()<(wild?.55:.14))
 }
 for(let p of [roads[0],roads[2],roads[3],roads[5]]){
  pathPoints(p,10,(x,z,a)=>{
   let X=x-sin(a)*6.8,Z=z+cos(a)*6.8
   if(!inTown(X,Z)&&!blocked(X,Z,-2.4))tree(X,Z,between(7,11),pick([leaves[6],leaves[7],leaves[4]]))
  })
 }
}
