// 대포항길 43–60. See observations.json for panoramas and date limits.
// The endpoints are registered centrelines. Intermediate control points,
// kerb offsets, paint dimensions and street furniture are visual estimates.
const portLink=[1893.93,2197.27,1902,2195.7,1911,2194.86,1920.33,2194.51]
const portStreet=(()=>{
 const west=D.roads[1978],east=D.roads[2604]
 if(west[1]!=='대포항길'||east[1]!==west[1]||west[3]!==4||east[3]!==4||
    west[2].slice(-2).some((v,k)=>v!==portLink[k])||east[2].slice(-2).some((v,k)=>v!==portLink[k+6]))throw Error('대포항길 접속점 재검토')
 // Aerial and street imagery show uninterrupted pavement here. Suppress the
 // two overlapping proxies in this view only. Never infer demolition.
 const occluded=[17906,17957]
 const blocked=new Set(occluded.map(i=>D.buildings[i]))
 for(const b of blocked)if(b[14]!=='대포동 421-1')throw Error('대포항길 외곽 번호 재검토')
 // The surveyed road envelope also includes the pedestrian space. Narrow the
 // riding surface inside it to clear the storefronts. Keep the branch mouths.
 const line=[...west[2].slice(4,-2),...portLink,1925.12,2194.67,1932.12,2195.62,1947.5,2199.18]
 const setbacks=[0,1.55,2.28,2.94,2.8,2.05,1.78,1.68,1.53,1.45,1.15,0]
 if(line.length!==setbacks.length*2)throw Error('대포항길 보도 폭과 차도 외곽 재확인')
 const pts=[]
 for(let j=0;j<line.length;j+=2){
  const x=line[j],z=line[j+1],k=max(0,j-2),l=min(line.length-2,j+2)
  const a=Math.atan2(line[l+1]-line[k+1],line[l]-line[k])
  const shift=setbacks[j/2]
  pts.push({x:x+sin(a)*shift,z:z-cos(a)*shift,w:mix(6.13,8.92,max(0,1-min(x-line[0],line.at(-2)-x)/16))})
 }
 const route={len:0,a:[]}
 let crossing
 for(let j=1;j<pts.length;j++){
  const p=pts[j-1],q=pts[j],l=hypot(q.x-p.x,q.z-p.z)
  if(j===6)crossing=route.len
  route.a.push({...p,dx:(q.x-p.x)/l,dz:(q.z-p.z)/l,l,s:route.len,endWidth:q.w})
  route.len+=l
 }
 const at=(u,v=0)=>along(route,crossing+u,v)
 const sample=(u,d,proportional)=>{
  const t=crossing+u,p=route.a.find(p=>p.s+p.l>=t)||route.a.at(-1)
  const w=mix(p.w,p.endWidth,clamp((t-p.s)/p.l,0,1))
  return at(u,d*(proportional?w:1)).slice(0,2)
 }
 const from=-crossing,to=route.len-crossing
 function draw(g,stroke,density){
  g.save();g.lineCap='butt';g.lineJoin='round'
  const white='#fffef2',gold='#ffc333'
  function strip(a,b,d,width,color,pattern=null,proportional=false){
   const path=[]
   for(let i=a;i<b;i+=.65)path.push(...sample(i,d,proportional))
   path.push(...sample(b,d,proportional))
   stroke(path,0,width,color,pattern)
  }
  function local(u,v,fn){
   const [x,z,a]=at(u,v)
   g.save();g.translate(x,z);g.rotate(a);fn();g.restore()
  }
  // Repaint only the strip between curbs, including its taper at each end.
  const path=[]
  for(const side of [1,-1])for(let i=0;i<=160;i++){
   const u=mix(from,to,side>0?i/160:1-i/160)
   path.push(sample(u,side,true))
  }
  g.beginPath()
  for(const p of path)g.lineTo(...p)
  g.closePath();g.fillStyle=roadAsphalt;g.fill()
  // Close the ends of the short access road markings at the kerb.
  strip(-5.15,4.22,1.16,1.79,roadAsphalt,null,true)
  const openings=[[-1,[[from,22],[27,to]]],[1,[[from,-5.1],[4.2,to]]]]
  for(const [side,runs] of openings)for(const [a,b] of runs){
   strip(a,b,side*1.186,2.18,'#c6c4bf',null,true)
   strip(a,b,side*1.016,.24,'#969b9f',null,true)
   if(density>.55){
    strip(a,b,side*.963,.15,gold,null,true)
    if(density>1.2){
     strip(a,b,side*1.19,.38,'#a5a49e',[.41,2.85],true)
     strip(a,b,side*1.115,.3,'#dad7cf',[.36,.5],true)
    }
   }
  }
  if(density>.55){
   for(const side of [-1,1]){
    for(const [a,b] of [[from,-3.5],[3.5,to]]){
     strip(a,b,side*.145,.162,gold)
     strip(a,b,side*.5,.147,white,[3,5],true)
    }
    local(-5.25*side,side*3.1,()=>{
     g.fillStyle=white;g.fillRect(-.22,-2.84,.44,5.68)
    })
   }
   local(0,0,()=>{
    g.fillStyle='#a34f43';g.fillRect(-3.64,-6.13,7.28,12.26)
    g.fillStyle=white
    for(const side of [-1,1]){
     for(let i=0;i<6;i++){
      const v=side*(.67+i*.96)
      g.fillRect(-2.03,v-.255,4.06,.51)
      const p=side*2.39
      g.beginPath();g.moveTo(p,v-.38);g.lineTo(side*3.45,v);g.lineTo(p,v+.38);g.fill()
     }
     g.fillStyle='#efb42e';g.fillRect(-1.8,side*6.57-.24,3.6,.48);g.fillStyle=white
    }
   })
   for(const lane of [1.55,4.61]){
    local(-28,lane,()=>{
     g.beginPath();g.moveTo(-2,0);g.lineTo(0,-.72);g.lineTo(2,0);g.lineTo(0,.72);g.closePath()
     g.setLineDash([]);g.strokeStyle=white;g.lineWidth=.16;g.stroke()
    })
    local(14,lane,()=>{
     g.fillStyle=white;g.fillRect(-2.13,-.135,3.95,.27)
     g.beginPath();g.moveTo(2.57,0);g.lineTo(.94,-.52);g.lineTo(1.18,0);g.lineTo(.94,.52);g.fill()
     if(lane<2){
      g.fillRect(-.92,-.8,.26,.84)
      g.beginPath();g.moveTo(-.79,-1.35);g.lineTo(-1.28,-.61);g.lineTo(-.31,-.61);g.fill()
     }
    })
   }
  }
  g.restore()
 }
 function fixtures(){
  for(const u of [-2.25,-1.1,.1,1.34,2.55]){
   const [x,z]=at(u,6.97),y=altitude(x,z)
   for(const [h,r,c,v] of [[0,.09,black,.74],[.56,.094,gold,.07]]){
    join(ring(x,y+h,z,r,r,8),ring(x,y+h+v,z,r,r,8),c);disk(x,y+h+v,z,r,r,c,8)
   }
  }
  for(const u of [-32,6,33]){
   const [x,z,a]=at(u,-6.57),y=altitude(x,z)
   if(overlapsBuilding(x,z,y,0,.42,.42))continue
   box(x,y,z,.2,6.15,.2,steel,a,.1,.1);box(x,y,z,.34,1.08,.34,swatch('30665d'),a)
   for(const dir of [-1,1]){
    let prev=ring(x,y+5.72,z,.065,.065,6)
    for(let i=1;i<=5;i++){
     const f=i/5,h=5.72+1.42*f-.76*f*f,p=x+dir*f*1.26*cos(a),q=z+dir*f*1.26*sin(a)
     const next=ring(p,y+h,q,.062,.062,6);join(prev,next,steel);prev=next
     if(i===5)box(p,y+h-.09,q,.68,.13,.27,black,a,.51,.18,steel)
    }
   }
  }
 }
 return {draw,fixtures,at,occluded,blocked,bounds:extents(line)}
})()
