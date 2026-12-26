let treeSeason=-1
function foliageAtlas(){
 if(season===treeSeason)return
 treeSeason=season
 for(let j=0;j<8;j++){
  let R=512,canvas=canvasOf(R),g=canvas.getContext('2d'),seed=1403+971*j
  const random=()=>{seed=seed*16807%2147483647;return seed/2147483647}
  let bloom=season===0&&j<3,snow=season===3,fall=season===2&&j<6
  let tone=bloom?[220,147,164]:fall?(j%2?[191,83,30]:[209,146,33]):snow?[167,187,194]:[[60,123,65],[78,124,52],[65,110,56],[47,101,50],[86,134,48],[53,110,45],[34,87,59],[49,100,59]][j]
  const tint=v=>'rgb('+tone.map((t,i)=>clamp(round(t*v+max(0,v-1)*[59,38,19][i]),0,255)).join(',')+')'
  function twig(x,y,a,l,d){
   let u=x+l*cos(a),v=y+l*sin(a)
   g.strokeStyle=d>=3?'#554234':'#756450';g.lineWidth=1+d*d*.43;g.beginPath();g.moveTo(x,y);g.lineTo(u,v);g.stroke()
   if(d>0)for(let k of [-1,1])twig(u,v,a+k*(.28+.53*random()),l*(.59+.27*random()),d-1)
  }
  for(let n=0;n<9;n++)twig(256,400,-PI/2+(n-4)*.254,69+random()*29,4)
  let clusters=[]
  for(let n=0;n<122;n++){
   let a=2.40*n+random()*.27,d=sqrt(random()),r=26+random()*35
   let x=256+185*d*cos(a),y=242+164*d*sin(a)
   clusters.push({x,y,r,d,v:.70-d*.25-(x-256)*.00069-(y-243)*.00158+random()*.35})
  }
  clusters.sort((a,b)=>b.y-a.y+(b.d-a.d)*165)
  for(let {x,y,r,d,v} of clusters){
   if(snow&&j<6&&random()>.33)continue
   if(snow&&j>=6)v*=.84
   let sparse=snow&&j<6
   if(!sparse){
    g.fillStyle=tint(v*.71)
    g.beginPath();g.ellipse(x,y,r*.82,r*.66,0,0,TAU);g.fill()
   }
   for(let l=0;l<(sparse?29:119);l++){
    let a=random()*TAU,L=r*sqrt(random()),u=x+L*cos(a),dy=L*.8*sin(a),v1=y+dy
    let q=(sparse?2.3:4.2)+random()*(sparse?4.4:8.48)
    g.fillStyle=tint(v+random()*.358-dy/r*.31-L/r*.085)
    g.beginPath();g.ellipse(u,v1,q,q*(.41+random()*.45),random()*PI,0,TAU);g.fill()
   }
  }
  artSlots[44+j]={canvas,id:-11-j,left:j*512,top:3584,R,dirty:true}
 }
}
// [OPT-08] allAround=true로 회전 무관 360° 근접 나뭇가지 1회 수집(docs/ENGINE_OPTIMIZATION.md)
function foliageLayer(allAround=false){
 foliageAtlas()
 if(!eye&&scale<.32)return
 // [OPT-02] 나뭇잎 빌보드는 GPU 인스턴싱(billboardProg)에 위임하고 근접 가지만 CPU 생성(docs/ENGINE_OPTIMIZATION.md)
 if(gl&&!eye)return
 const lim=gl?min(160,focal/8+6):920
 const rows=allAround?gridAround(facadeTrees,centerX,centerZ,lim,lim):cameraRows(facadeTrees,14,lim)
 for(let [x,y,z,r,m,s] of rows){
  let h=y+1.83*r
  if(gl&&allAround){
   const dist=hypot(x-centerX,z-centerZ,h-eye.y)
   if(dist<.9||focal/dist<=8)continue
   for(let l=0;l<4;l++){
    let a=l*1.57+s*11,dx=cos(a)*r*.47,dz=sin(a)*r*.47,Y=h-r*.94
    let q=ring(x,Y,z,.074,.076,4,a),p=ring(x+dx,h-.11*r,z+dz,.042,.046,4,a)
    join(q,p,bark)
   }
   continue
  }
  let d=(x-centerX)*si-(z-centerZ)*co
  if(eye){d=d*cp-(h-eye.y)*sp;if(d<.9||d>730)continue}
  let k=eye?focal/d:scale,b=r*k*1.65
  if(b<1.1)continue
  if(gl){
   if(k<=8)continue
   let [u,v]=project(x,h,z)
   if(u< -b||u>width+b||v< -b||v>heightPx+b)continue
   for(let l=0;l<4;l++){
    let a=l*1.57+s*11,dx=cos(a)*r*.47,dz=sin(a)*r*.47,Y=h-r*.94
    let q=ring(x,Y,z,.074,.076,4,a),p=ring(x+dx,h-.11*r,z+dz,.042,.046,4,a)
    join(q,p,bark)
   }
   continue
  }
  let [u,v]=project(x,h,z)
  if(u< -b||u>width+b||v< -b||v>heightPx+b)continue
  let j=floor(s*8),rad=r*(1.29+.26*hashUnit(floor(s*78132)))
  if(eye&&k>8){
   for(let l=0;l<4;l++){
    let a=l*1.57+s*11,dx=cos(a)*r*.47,dz=sin(a)*r*.47,Y=h-r*.94
    let q=ring(x,Y,z,.074,.076,4,a),p=ring(x+dx,h-.11*r,z+dz,.042,.046,4,a)
    join(q,p,bark)
   }
  }
  let at=(a,b)=>[x+rad*(a*co+b*si*sp-si*cp*.43),h+rad*(b*cp+.43*sp),z+rad*(a*si-b*co*sp+.43*co*cp),(j+.5+a*.496)/8,(7.5-b*.496)/8]
  glow=-4044-j
  quad(at(-1,1),at(-1,-1),at(1,-1),at(1,1),white);glow=0
 }
}
function seasonalWeather(c){
 if(mode==='passage'&&eye&&eye.chain>eastMouth-2&&eye.chain<westMouth+2)return
 if(season!==0&&season!==3)return
 let snow=season===3,amount=eye?1:clamp(scale/6,0,1)
 if(amount<.17)return
 let t=simTime,n=round((snow?335:92)*width*heightPx/880000*amount)
 c.save();c.setTransform(dpr,0,0,dpr,0,0)
 // [OPT-06] 계절 날씨(벚꽃/눈) 입자를 색상별 2~3개 경로로 배칭(docs/ENGINE_OPTIMIZATION.md)
 const groups=snow?[['#ffffff',.54],['#ffffff',.78]]:[['#ffc1d9',.54],['#ffc1d9',.78],['#fff0f5',.66]]
 const W=width+106,H=heightPx+40,scaleBase=.67+.33*amount
 for(let g=0;g<groups.length;g++){
  c.fillStyle=groups[g][0];c.globalAlpha=groups[g][1];c.beginPath()
  for(let i=0;i<n;i++){
   let a=hashUnit(i*19867+423)
   let bucket=snow?(a<.5?0:1):(i%3?(a<.5?0:1):2)
   if(bucket!==g)continue
   let s=hashUnit(i*116601+151),sc=(.56+1.68*a)*scaleBase
   let x=(s*W+t*(17+a*20)+25*sin(t*1.69+i*312))%W-53
   let y=((hashUnit(i*3557+347)*H+t*(24+a*47)+(snow?1:8)*cos(t*1.87+i))%H)-16
   let rx=sc*(snow?.73:1.7),ry=sc*(snow?.92:.29+.7*abs(sin(i+t*3))),rot=i+t*1.76
   c.moveTo(x+rx*cos(rot),y+rx*sin(rot))
   c.ellipse(x,y,rx,ry,rot,0,TAU)
  }
  c.fill()
 }
 c.restore()
}
