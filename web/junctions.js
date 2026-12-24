// Bearings point away from each crossing. A turn pocket is separate from through lanes.
const crossings6=[],signalAmber=paint('ffb715'),signalGreen=paint('1aff8e'),signalRed=paint('ff352d'),offLens=paint('233034')
function locateJunctions(){
 const nodes=new Map()
 for(let b of fineRoads){
  if(b.trail||b.w<5)continue
  let a=b.a
  for(let j=0;j<a.length;j+=2){
   let x=a[j],z=a[j+1],key=x+':'+z
   if(!nodes.has(key))nodes.set(key,{x,z,arms:[]})
   let r=nodes.get(key)
   for(let i of [j-2,j+2])if(i>=0&&i<a.length){
    let u=a[i]-x,v=a[i+1]-z,l=hypot(u,v),a0=Math.atan2(v,u)
    // Short knots on the adjusted centreline are not separate approaches.
    for(let t=i+(i-j);t>=0&&t<a.length&&l<40;t+=i-j){
     let du=a[t]-x,dv=a[t+1]-z
     if(cos(Math.atan2(dv,du)-a0)<.987||hypot(du,dv)<=l)break
     l=hypot(du,dv)
    }
    if(l>.2&&!r.arms.some(q=>cos(q.a-a0)>.955))r.arms.push({a:a0,w:b.w,n:b.n||round(b.w/3.3),name:b.name,one:b.one,incoming:!b.one||i<j,l})
   }
  }
 }
 let potential=[]
 for(let r of nodes.values()){
  let {x,z,arms}=r
  if(arms.length<3)continue
  arms.sort((a,b)=>b.w-a.w)
  let mark=ST.points.some(([k,u,v])=>k==='traffic_signals'&&hypot(x-u,z-v)<3)
  let principal=arms[0].w>=12.5&&arms.some(t=>t.w>=12.5&&abs(sin(t.a-arms[0].a))>.48)
  if(!mark&&!principal)continue
  potential.push({...r,mark})
 }
 potential.sort((a,b)=>Number(b.mark)-Number(a.mark))
 for(let r of potential){
  if(crossings6.some(p=>hypot(p.x-r.x,p.z-r.z)<34))continue
  let {arms}=r
  for(let b of arms){
   b.group=abs(cos(b.a-arms[0].a))>.69?0:1
   b.cross=max(4,...arms.map(t=>abs(sin(t.a-b.a))>.46?t.w*.5+.74:0))
   b.left=arms.some(t=>sin(t.a-b.a)>.48)
   b.right=arms.some(t=>sin(t.a-b.a)<-.48)
   b.straight=arms.some(t=>cos(t.a-b.a)<-.74)
   b.sampled=Math.abs(r.x+357.65)<2&&Math.abs(r.z-379.1)<2
   b.pocket=b.sampled&&b.name==='무왕로'
   if(b.sampled)b.l=67
   else if(b.w>=12&&b.l>9)b.l=max(b.l,34)
  }
  r.phase=crossings6.length*7%32
  crossings6.push(r)
 }
}
function signalState(r,b){
 let t=(simTime+r.phase+b.group*17)%34
 return t<10?3:t<14?2:t<16?1:0
}
function paintJunctions(g,x,z,size){
 for(let r of crossings6){
  if(abs(r.x-x)>size*.52+62||abs(r.z-z)>size*.52+62)continue
  for(let b of r.arms){
   let {w,cross:d}=b
   g.save();g.translate(r.x,r.z);g.rotate(b.a)
   g.fillStyle=w>=8?'#626c72':'#858987'
   g.fillRect(-.28,-w*.5+.03,d+5.02,w-.06)
   g.restore()
  }
  for(let b of r.arms){
   let {w,cross:d}=b,start=-w*.5,end=b.one?w*.5:0
   g.save();g.translate(r.x,r.z);g.rotate(b.a)
   g.fillStyle='#faf8ea'
   for(let v=start+.36;v<w*.5-.23;v+=1.08)g.fillRect(d+.83,v,3.82,.545)
   if(b.incoming&&b.l>6){
    g.fillRect(d+5.81,start+.17,.46,end-start-.28)
    let n=max(1,b.one?b.n:floor(b.n/2))
    let extra=b.pocket?1:0
    if(extra){
     g.fillStyle='#626c72'
     g.beginPath();g.moveTo(d+5,start-2.47);g.lineTo(d+36,start-2.47);g.lineTo(d+57,start);g.lineTo(d+5,start);g.fill()
     start-=2.47;g.fillStyle='#faf8ea';g.fillRect(d+5.81,start+.17,.46,2.48)
     g.fillStyle='#626c72';g.fillRect(d+6.3,start,33,-start-.15)
     g.fillStyle='#faf8ea'
    }
    let lane=(end-start)/(n+extra)
    if(b.sampled){
     g.fillStyle='#477f9e';g.fillRect(d+.14,-w*.5,.56,w)
     g.fillStyle='#a26159'
     let count=b.name==='무왕로'?2:3,first=1
     g.fillRect(d+6.31,start+first*lane+.11,32.29,count*lane-.18)
     for(let i=first;i<first+count;i++){
      g.save();g.translate(d+31.75,start+lane*(i+.5));g.rotate(-PI/2);g.fillStyle='#faf5ea';g.font='bold 1.66px "Malgun Gothic"';g.textAlign='center'
      if(b.name==='하나로')for(let j=0;j<4;j++)g.fillText('어린이보호'[j],0,-2.17*j)
      g.restore()
     }
     g.fillStyle='#faf8ea'
    }
    for(let j=0;j<n+extra;j++){
     let y=start+(j+.5)*lane
     if(j&&w>9)g.fillRect(d+6.34,y-lane*.5,.14+min(16,b.l-6),.142)
     if(w<9||b.l<12)continue
     for(let u of [d+13.3,d+33.4]){
      if(u>b.l+2)continue
      g.save();g.translate(u,y)
      let turn=b.left&&j===n+extra-1?1:b.right&&j===0?-1:0
      g.fillRect(-1.07,-.162,3.59,.324)
      if(b.straight&&(!turn||turn<0||n===1)){
       g.beginPath();g.moveTo(-2.78,0);g.lineTo(-.71,-.51);g.lineTo(-1.01,0);g.lineTo(-.71,.51);g.fill()
      }
      if(turn){
       g.scale(1,turn);g.beginPath();g.moveTo(.68,.10);g.lineTo(-.32,.81);g.lineTo(.06,1.04);g.lineTo(-1.53,1.23);g.lineTo(-.89,.19);g.lineTo(-.69,.56);g.lineTo(.13,-.12);g.fill()
      }
      g.restore()
     }
    }
   }
   g.restore()
  }
 }
}
function setupSignals(){
 for(let r of crossings6)for(let b of r.arms){
  if(!b.incoming||b.l<6)continue
  let {x,z}=r,{a,w,cross}=b,c=cos(a),s=sin(a),v=-w*.5-.76,u=cross+.72
  let X=x+u*c-v*s,Z=z+u*s+v*c,Y=altitude(X,Z)
  box(X,Y-.25,Z,.23,6.96,.23,steel,a)
  box(X,Y-.06,Z,.368,.69,.368,coolSlate,a)
  let depth=w*(b.one?.56:.37)+.68
  box(X-depth*s*.5,Y+6.05,Z+depth*c*.5,.225,.204,depth,slate,a)
  box(X,Y+2.41,Z,.31,1.12,.532,tire,a+PI/2)
  lights.push([X,Y+2.86,Z,a+PI/2,r,b,true])
  for(let t of depth>6?[depth-.78,2.37]:[depth-.42]){
   let h=X-t*s,k=Z+t*c
   box(h,Y+5.20,k,.35,.776,2.36,tire,a)
   box(h+.12*c,Y+5.89,k+.12*s,.64,.081,2.41,black,a)
   lights.push([h,Y+5.59,k,a,r,b,false])
  }
 }
 for(let b of fineRoads)if(b.name==='무왕로'&&b.n===6){
  let a=b.a
  for(let j=2;j<a.length;j+=2){
   let x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,l=hypot(dx,dz),ang=Math.atan2(dz,dx),n=ceil(l/2.35)
   for(let i=0;i<n;i++){
    let u=x+dx*(i+.5)/n,v=z+dz*(i+.5)/n
    if(u<-1314||u>-379&&u< -331||u> -20||ST.points.some(q=>q[0]==='crossing'&&hypot(q[1]-u,q[2]-v)<4.2)||crossings6.some(r=>hypot(r.x-u,r.z-v)<max(...r.arms.map(q=>q.cross))+7))continue
    let y=altitude(u,v)
    box(u,y-.08,v,l/n+.014,.28,.465,slate,ang)
    box(u,y+.18,v,.096,.73,.09,tire,ang)
    for(let h of [.39,.82])box(u,y+h,v,l/n+.03,.07,.072,black,ang)
   }
  }
 }
}
let lightGrid=null
function lampAnimation(){
 if(!lightGrid){lightGrid=makeGrid(256);for(let lt of lights)lightGrid.add(lt[0],lt[2],lt)}
 const [vx0,vz0,vx1,vz1]=viewBounds(30)
 lightGrid.query(vx0,vz0,vx1,vz1,lt=>{
  let [x,y,z,a,r,b,ped]=lt
  if(hypot(centerX-x,centerZ-z)>630)return
  let state=signalState(r,b),c=cos(a),s=sin(a)
  if(ped){
   let t=(simTime+r.phase+b.group*17)%34,go=t>=17&&t<27
   glow=1.2;box(x+c*.189,y+(go?-.29:.15),z+s*.189,.056,.213,.212,go?signalGreen:signalRed,a);glow=0;return
  }
  for(let j=0;j<4;j++){
   let v=(1.5-j)*.536,on=j===state||state===2&&j===3
   let lens=Array.from({length:12},(_,k)=>[x+.212*c-s*(v+.196*cos(k*TAU/12)),y+.196*sin(k*TAU/12),z+.212*s+c*(v+.196*cos(k*TAU/12))])
   glow=on?1.27:0;hull(lens,on?[signalRed,signalAmber,signalGreen,signalGreen][j]:offLens);glow=0
  }
 })
}
