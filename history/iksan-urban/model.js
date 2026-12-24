let seed=271
function rand(){seed=seed*16807%2147483647;return seed/2147483647}
const whiteMap=paint('ffffff'),roofColors=['9bb4ac','a6b3ac','77aca1','a9aca4','739fab','babab0','68a294','c28063'].map(paint)
const facades=['f7efdc','dfd9c9','f4f2e4','ebd4bb','fff2df','c8d6d8','e8e3d8','fdf9ed'].map(paint)
function city(){
 let boundary=[],prev=null
 glow=-1000
 let xs=[-D.w],zs=[-D.h]
 for(let i=0;i<D.n;i++){let x=D.start[0]+D.step[0]*i;if(abs(x)<D.w)xs.push(x)}
 for(let i=0;i<D.m;i++){let z=D.start[1]+D.step[1]*i;if(abs(z)<D.h)zs.push(z)}
 xs.push(D.w);zs.push(D.h)
 for(let z of zs){
  let row=xs.map(x=>[x,altitude(x,z),z])
  if(prev)for(let i=1;i<row.length;i++)quad(prev[i-1],prev[i],row[i],row[i-1],whiteMap,.91)
  prev=row
 }
 glow=0
 for(let x of xs)boundary.push([x,-D.h])
 for(let z of zs)boundary.push([D.w,z])
 for(let x of [...xs].reverse())boundary.push([x,D.h])
 for(let z of [...zs].reverse())boundary.push([-D.w,z])
 let edge=boundary.map(([x,z])=>[x,altitude(x,z),z])
 join(edge.map(([x,y,z])=>[x,-22,z]),edge,stone)
 join(edge.map(([x,y,z])=>[x,-31,z]),edge.map(([x,y,z])=>[x,-22,z]),slate)
 for(let i=0;i<D.buildings.length;i++){
  let [type,name,x,z,h,f,src,floorObs,a,t,len,dep,theta,n]=D.buildings[i],y=roofs[i],apt=type==='apartments',commercial=type==='retail'||type==='commercial'
  let wall=apt?facades[[0,2,4,7][floor(rand()*4)]]:facades[floor(rand()*facades.length)],cap=apt?roofColors[0]:roofColors[floor(rand()*roofColors.length)]
  if(type==='school')wall=facades[3]
  if(type==='greenhouse')cap=white
  let top=[];for(let j=0;j<a.length;j+=2)top.push([a[j],y,a[j+1]])
  let face=top.slice(0,n)
  let bottom=face.map(([u,_,v])=>[u,min(y-.3,altitude(u,v)-1.35),v])
  glow=type==='greenhouse'||type==='roof'?0:-y
  join(bottom,face,wall,.99)
  glow=0
  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)
  if(dep>6&&len>10&&f>1){
   let lip=face.map(([u,_,v])=>[u,y-.54,v])
   join(lip,face,white)
   if(dep>8&&len>13){
    let size=min(3.8,dep*.28),w=min(5,len*.21)
    box(x,y,z,w,apt?2.5:1.55,size,apt?cream:stone,theta,w,size,slate)
    if(apt&&len>34&&n===4){
     for(let side of [-1,1]){
      let step=len*.29
      box(x+side*cos(theta)*step,y,z+side*sin(theta)*step,w,2.25,size,cream,theta,w,size,slate)
     }
    }
   }
  }
  if(commercial&&dep>5){
   let y1=y-h+2.7
   let a=face.map(([u,_,v])=>[u,y1,v]),b=a.map(([u,_,v])=>[u,y1+.73,v])
   glow=.32;join(a,b,[steel,red,brick,aqua,gold,glass,skyblue,roof][floor(rand()*8)]);glow=0
  }
 }
 for(let [x,z,r] of TREES){
  let y=altitude(x,z),f=leaves[floor(rand()*6)],t=rand()*1.7
  let base=ring(x,y+r,z,r*.85,r*.85,5,t),crown=ring(x,y+r*2.1,z,r,r,5,t)
  join(base,crown,f,.85)
  for(let i=0;i<5;i++){
   tri(crown[i],crown[(i+1)%5],[x,y+3*r,z],f)
   tri(base[i],base[(i+1)%5],[x,y-.1,z],wood)
  }
 }
}
