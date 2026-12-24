function stupa(x,z,n,k=1,ruin=false){
 let y=1
 function block(w,h,c,f=w,d=w,b=d){
  box(x,y,z,w*k,h*k,d*k,c,0,f*k,b*k);y+=h*k
 }
 block(24,1.4,slate);block(22,1.2,stone);block(19,2,stone,18);block(20,1.2,white)
 for(let i=0;i<n;i++){
  let W=14*(1-i*.079),H=i===0?8:3.4-i*.14
  if(ruin&&i>1){x+=.95*k;z-=.29*k;W*=1-(i-1)*.138}
  block(W+1,.66,slate)
  for(let j of [-1,1])for(let v of [-1,1])box(x+j*W*.42*k,y,z+v*W*.42*k,2*k,H*k,2*k,white)
  if(i===0){
   for(let j of [-1,1]){
    box(x+j*W*.305*k,y,z,W*.36*k,H*k,W*.89*k,stone)
    box(x,y,z+j*W*.26*k,W*.91*k,H*k,W*.32*k,stone)
    box(x,y,z+j*W*.43*k,W*.25*k,H*k,.28*k,black)
   }
  } else {
   for(let j=-1;j<2;j++)box(x+j*W*.31*k,y,z,W*.302*k,H*k,W*.93*k,j===1&&ruin?slate:stone)
   y+=H*k
  }
  if(!i)y+=H*k
  block(W+.5,.7,white);block(W+3,.8,slate);block(W+5,.75,stone)
  block(W+8,1.05,white);block(W+8,1.6,stone,W*.9)
  if(ruin)for(let j=0;j<5;j++)box(x-(W*.55+1)*k,y-k,z+(j-2)*W*.24*k,between(1.4,4)*k,between(1,3)*k,2.3*k,j%2?stone:slate)
 }
 if(!ruin){block(5,1,slate);block(3,2,stone);for(let i=0;i<4;i++)block(4-i*.6,1.06,slate,2);spire(x,y,z,k,4*k,slate)}
}
function tileRoof(x,y,z,w,d,h){
 box(x,y,z,w,.87,d,steel)
 box(x,y+.8,z,w,h,d,roof,0,w*.74,1.7)
 box(x,y+h+.6,z,w*.8,1.1,2,steel)
 for(let i of [-1,1])for(let j of [-1,1])box(x+i*(w/2-1),y+.4,z+j*(d/2-1),2,1.8,2,roof,0,1,.8)
}
function pond(x,z,w,d){
 disk(x,1.18,z,w+1.8,d+1.8,sand,28);disk(x,1.32,z,w,d,river,28)
 for(let i=0;i<13;i++)quad(...rect(x+between(-.58,.58)*w,1.46,z+between(-.63,.63)*d,between(.8,.32*w),.45),foam)
}
function park(x,z,w,d){
 quad(...rect(x,.93,z,w,d),lawn)
 for(let i=0;i<45;i++){
  let a=rand()*TAU
  let xx=x+cos(a)*w*.53,zz=z+sin(a)*d*.56
  if(abs(xx-x)<w*.21&&zz>z||!inside(xx,zz))continue
  tree(xx,zz,between(8,17),pick(leaves),height(xx,zz),rand()<.25,true)
 }
}
function landmark(i){
 let [,,,x,z]=places[i]
 if(i===0){
  park(x,z,108,78)
  for(let v of [-1,1]){
   box(x+v*47,1,z-3,2.5,1.5,49,stone)
   pond(x+v*23,z+29,17,7)
   box(x+v*22,1,z-21,25,1.4,12,stone)
   for(let j=-2;j<3;j++)for(let d of [-1,1])box(x+v*22+j*5,2.4,z-21+d*4,1.6,.85,1.6,slate)
   for(let a of [-1,1])box(x+v*13+a*1.4,1,z+18,1.4,9,1.7,stone)
  }
  for(let k of [-1,0,1])quad(...rect(x+28*k,1.04,z,5,43),path)
  quad(...rect(x,1.05,z+15,93,4),path)
  quad(...rect(x,1.05,z+29,6,30),path)
  box(x,1.1,z,17,1,17,slate);box(x,2.1,z,15,.64,15,stone)
  for(let a of [-1,1])for(let b of [-1,1])box(x+6*a,2.8,z+b*6,1.8,1,1.8,white)
  stupa(x-28,z,6,.91,true);stupa(x+29,z,9,.82)
 }else if(i===1){
  park(x,z,83,86)
  for(let a of [-1,1]){
   box(x+36*a,1,z,2,2,82,slate);box(x+20*a,1,z+40,34,2,2,slate)
   box(x+20*a,1,z-40,34,2,2,slate)
   quad(...rect(x+27*a,1.04,z,3,80),path)
   for(let j of [-1,1]){
    box(x+a*21,1,z+j*20,14,1,10,stone)
    for(let r=0;r<4;r++)for(let l of [-1,1])box(x+a*21-6+r*4,2,z+j*20+l*4,1.4,.84,1.4,slate)
   }
  }
  quad(...rect(x,1.04,z,5,84),path);quad(...rect(x,1.06,z+14,56,3),path)
  stupa(x,z,5,.94)
 }else if(i===2){
  quad(...rect(x+18,1.01,z,40,82),grey)
  for(let a of [-1,1]){
   box(x+7*a,1,z,4,1.35,81,cream)
   for(let k=-35;k<=35;k+=7)box(x+7*a,2,z+k,.6,4,.6,grey)
   box(x+7*a,6,z,5,1.02,73,white)
   box(x+7*a,6.7,z,3,.5,72,blue)
  }
  box(x,8,z,23,6,16,glass);box(x,14,z,25,1,18,white)
  box(x+17,1,z,14,14,52,cream);box(x+23,3,z,3,11,48,glass)
  for(let i=-23;i<24;i+=3)box(x+24.5,2,z+i,.68,13,.39,white)
  box(x+17,15,z,19,2,56,steel)
  for(let i=-8;i<9;i+=2)box(x+17+i,16.5+3*cos(i/6),z,2.2,.87,54,skyblue)
  box(x+22,9,z,12,1.36,28,white)
  for(let i=-11;i<=11;i+=5)box(x+27,1,z+i,.64,8,.64,white)
  box(x+25,13,z,1,4,16,blue)
  // The station sign is set in raised, geometric Hangul strokes.
  for(let [q,r] of [[-4.4,15.8],[-4.4,14.5]])box(x+25.6,r,z-q,.28,.28,1.75,white)
  for(let q of [-5.27,-3.55])box(x+25.6,14.5,z-q,.28,1.5,.28,white)
  for(let [q,r,h] of [[-2.3,14.4,1.9],[-2.3,13.05,.96],[3.8,14.3,2],[1.1,13,.9]])box(x+25.6,r,z-q,.28,h,.3,white)
  for(let [q,r,w] of [[-3.75,14,3.2],[4.2,15.3,1.1],[2.5,13,3.1]])box(x+25.6,r,z-q,.28,.28,w,white)
  for(let j of [-1,1])quad([x+25.77,16.3,z-1.85],[x+25.77,16,z-1.85],[x+25.77,14.44,z-1.85-j*1.29],[x+25.77,14.83,z-1.85-j*1.29],white)
  for(let a of [-1,1])for(let u=0;u<6;u++)tree(x+32,z+a*(13+u*5),7,leaves[5],1)
  for(let k=0;k<7;k++)box(x+34,1,z+(k-3)*1.3,6,.17,.61,white)
 }else if(i===3){
  disk(x,1,z,21,18,turf)
  disk(x,1.23,z,14,13,path)
  box(x,1.3,z,19,1.6,16,slate)
  for(let a of [-1,1])for(let b of [-7,0,7])box(x+b,2.9,z+a*5.6,1.35,9,1.35,brick)
  box(x,11,z,18,2,14,pine);tileRoof(x,13,z,24,19,5)
  for(let j=0;j<5;j++)box(x,1,z+8+j,8,2-j*.35,1,stone)
  for(let j=0;j<8;j++)tree(x+j*3-7,z+15+rand()*6,between(7,13),leaves[j%8],1)
  for(let j=0;j<3;j++){
   let X=x-24+j*10,Z=z-9-j*7
   box(X,.9,Z,3,1.8,8,white,.7,4,9);box(X,2.67,Z,2,1.2,4,j===1?red:blue,.7)
  }
 }else if(i===4){
  park(x,z,54,65)
  quad(...rect(x,1.08,z,7,68),path)
  box(x,1,z-5,20,12,35,brick);tileRoof(x,13,z-5,25,40,7)
  for(let a of [-1,1])for(let j=-19;j<=10;j+=5){
   box(x+a*10,4,z+j,.85,6,2.7,cream);glow=.93;box(x+a*10.5,4.4,z+j,.76,5.7,1.85,glass);glow=0
   box(x+a*11.5,1,z+j,.55,11,.55,wood)
  }
  box(x,1,z+13,9,29,9,brick)
  for(let j of [1,12,21,30])box(x,j,z+13,10,1,10,cream)
  for(let a of [-1,1]){
   box(x+a*4.4,1,z+17.6,1,29,1,cream)
   box(x+a*4.55,23,z+13,1,5,3,steel)
  }
  box(x,2,z+17.6,4,7,1,wood)
  for(let j of [-2,0,2])box(x+j,23,z+17.7,1.26,5,.65,steel)
  box(x,31,z+13,10,15,10,roof,0,.47,.47)
  box(x,45,z+13,.58,5,.58,white);box(x,48,z+13,3,.56,.56,white)
 }else if(i===5){
  park(x,z,66,65);pond(x-18,z-23,20,14)
  box(x,1,z+3,52,3,34,stone)
  box(x,4,z+2,42,8,26,cream)
  box(x,9,z+2,44,3,27,glass)
  box(x,12,z+2,46,1.5,28,white)
  for(let j=0;j<8;j++){
   let w=34-j*4
   box(x,13.5+j*3,z+2,w,2.65,w,j%2?aqua:skyblue,0,w-3.5,w-3.5)
   box(x,16.15+j*3,z+2,w-3.5,.35,w-3.5,white,0,w-4,w-4)
  }
  let b=ring(x,10,z+25,8,8,8),c=ring(x,14,z+25,5,5,8,.18)
  for(let j=0;j<8;j++)tri([x,2,z+25],b[j],b[(j+1)%8],j%2?blue:aqua)
  join(b,c,skyblue);hull(c,white)
 }else{
  park(x,z,80,74)
  for(let a of [-1,1]){
   box(x+32*a,1,z,2,6,62,grey);box(x+20*a,1,z+30,24,6,2,grey)
   for(let b of [-1,1]){
    box(x+31*a,1,z+29*b,4,12,4,stone)
    box(x+31*a,13,z+29*b,7,4,7,glass);box(x+31*a,17,z+29*b,9,3,9,roof,0,5,5)
   }
  }
  box(x,1,z-21,60,15,14,stone);box(x,16,z-21,61,2,15,steel)
  for(let j=-26;j<28;j+=4)for(let d of [4,10])box(x+j,d,z-14,2,3,.32,steel)
  box(x,1,z+30,15,7,1,steel);box(x,8,z+30,19,2,4,grey)
  quad(...rect(x,1.15,z+7,5,46),path)
 }
}
function build(){
 ground();towns();woods();places.forEach((p,i)=>landmark(i))
}
const routes=[rail,...roads]
function routePoint(p,t){
 let length=p.lengths?.at(-1)
 if(!length){
  p.lengths=[0]
  for(let i=1;i<p.length;i++)p.lengths.push(p.lengths.at(-1)+hypot(p[i][0]-p[i-1][0],p[i][1]-p[i-1][1]))
  length=p.lengths.at(-1)
 }
 t=((t%length)+length)%length
 let i=1
 while(t>p.lengths[i])i++
 let a=p[i-1],b=p[i],k=(t-p.lengths[i-1])/(p.lengths[i]-p.lengths[i-1])
 return [mix(a[0],b[0],k),mix(a[1],b[1],k),Math.atan2(b[1]-a[1],b[0]-a[0])]
}
function motion(time){
 for(let i=0;i<routes.length;i++){
  let p=routes[i],train=!i
  for(let j=0;j<(train?2:5);j++){
   let dir=j%2?-1:1
   for(let k=0;k<(train?7:1);k++){
    let [x,z,a]=routePoint(p,(time*(train?21:9+j)-k*12)*dir+j*187+(train?747:0))
    let y=height(x,z)+(train?1.79:1.2),d=dir*(train?2.12:1.33)
    x-=sin(a)*d;z+=cos(a)*d
    let c=train?white:[red,white,blue,gold,cream][j]
    if(train){
     box(x,y,z,11.64,1.4,3.32,blue,a)
     glow=.88;box(x,y+1.4,z,11.45,1.31,3.19,steel,a);glow=0
     box(x,y+2.71,z,11.42,.88,3.14,c,a,10.5,2.86)
    }else{
     box(x,y,z,4.8,1.5,2.26,c,a);box(x,y+1.5,z,3,1.13,2,glass,a,2,1.78,c)
    }
    glow=1;box(x+dir*cos(a)*(train?5.82:2.42),y+.78,z+dir*sin(a)*(train?5.82:2.42),.19,.47,1.59,lamp,a);glow=0
   }
  }
 }
}

