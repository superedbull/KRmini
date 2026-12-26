// Daepo fishing harbour, public lot and waterfront hotel silhouettes.
const daepo9Street=(()=>{
 const {ids,ramada,westGate,gate}=ST.daepo9
 const bounds={x:2015,z:2024,u:2230,v:2356}
 // Two trunks and one canopy touch the missing southern wing. Keep them
 // on the planted gap to its south, before the engine builds tree cells.
 for(const pt of TREES){
  if(pt[0]===2186.2&&pt[1]===2218.1)pt[1]=2227.1
  if(pt[0]===2203.2&&pt[1]===2224.4)pt[1]=2227.1
  if(pt[0]===2216.1&&pt[1]===2217.2)pt[1]=2227.1
 }
 function ground(g){
  function polygon(colour,points){
   g.beginPath();g.moveTo(...points[0])
   for(const p of points.slice(1))g.lineTo(...p)
   g.closePath();g.fillStyle=colour;g.fill()
  }
  g.save()
  polygon('#c9c5b9',[[2017,2212],[2083,2174],[2093,2182],[2133,2160],[2164,2162],[2164,2234],
   [2124,2236],[2108,2241],[2068,2265],[2042,2238]])
  polygon('#898d90',[[2022,2212],[2081,2177],[2092,2186],[2136,2165],[2159,2166],[2162,2171],
   [2162,2229],[2157,2233],[2123,2234],[2107,2239],[2070,2261],[2040,2231]])
  // Paved court on the inland side and separated hotel service aprons.
  polygon('#c1c2b5',[[2147,2034],[2224,2034],[2224,2233],[2179,2233],[2178,2130],[2147,2105]])
  polygon('#d7ccba',[[2176,2254],[2221,2254],[2222,2351],[2176,2351]])
  g.restore()
 }
 function build(){
  const pale=swatch('f0eee4'),blue=swatch('336680'),glass=swatch('374953'),red=swatch('d05b40')
  // Median islands at the two breaks in the perimeter. Keep both lane
  // centres clear. Equipment is schematic, with no assumed toll or hours.
  for(const [[x,z],a] of [[gate,-Math.PI/2],[westGate,-.48]]){
   const block=(u,v,h,w,d,l,m)=>{
    const X=x+Math.cos(a)*u-Math.sin(a)*v,Z=z+Math.sin(a)*u+Math.cos(a)*v
    box(X,altitude(X,Z)+h,Z,w,l,d,m,a)
   }
   if(x===gate[0]){
    const metal=swatch('adaca7'),amber=swatch('e3ad49')
    block(0,0,-.08,7.5,1.87,.29,amber)
    block(0,0,.21,2.78,1.66,2.25,metal)
    block(0,0,1.21,2.81,1.7,1.12,glass)
    for(const s of [-1,1])for(const u of [-1.38,0,1.38])block(u,s*.84,1.2,.061,.09,1.2,metal)
    block(0,0,2.41,3.16,1.99,.29,metal)
    block(-.9,0,2.68,.08,.09,.99,glass)
    block(-.9,0,3.56,.23,.63,.17,metal)
    for(const s of [-1,1]){
     block(-.96,.34*s,3.57,.38,.22,.19,glass)
     for(let j=0;j<4;j++)block(s*(2.26+.38*j),-.92,-.03,.21,.08,.22,glass)
    }
    for(let j=0;j<5;j++){
     block(-4.4-j*1.3,0,-.04,.15,.15,.86,red)
     block(-4.4-j*1.3,0,.51,.16,.16,.11,pale)
    }
   }else block(0,0,-.08,5.8,.79,.23,pale)
   for(const s of [-1,1]){
    const pivot=x===gate[0]?2.04:1.4
    block(s*pivot,0,.12,.49,.42,1.07,blue)
    if(x===gate[0]&&s<0)continue
    block(s*pivot,0,1.19,.105,.12,1.66,pale)
    block(s*pivot,0,1.95,.12,.14,.37,red)
    block(s*2.5,0,.1,.1,.13,1.54,glass)
    block(s*2.5,0,1.58,.34,.24,.22,glass)
   }
  }
  // Low, teal-roofed building between the hillside road and the green.
  const y=altitude(2117,2153),x=2117,z=2153,a=-.56
  box(x,y-.45,z,10.2,3.28,12,swatch('d9d4c7'),a)
  box(x,y+2.8,z,10.9,.83,12.8,swatch('527e82'),a,8.7,10.6)
  box(x,y+3.62,z,1.72,.38,1.12,pale,a)
  const roof=ids.map(i=>roofs[i]),floor=Math.min(...ids.map(i=>roofs[i]-D.buildings[i][4]))
  // Air gaps below the glazed skybridges. Glass strips are continuous
  // across the spans, without a ground-level wall across the courtyards.
  for(let k=0;k<2;k++){
   const a=D.buildings[ids[k]],b=D.buildings[ids[k+1]]
   const u=a[3]+a[11]/2,v=b[3]-b[11]/2,L=v-u+.16,Z=(v+u)/2
   const y=Math.min(roof[k],roof[k+1])-6.1
   box(2205,y,Z,7.6,4.8,L,swatch('336669'))
   for(const v of [0,4.4])box(2205,y+v,Z,8.24,.5,L,pale)
   for(let n=-3;n<=3;n++)box(2205,y,Z+L*n/8,7.84,4.65,.13,pale)
   const x=k?2199:2197
   box(x,floor-.39,Z,35,10.7,L,pale)
   box(x,floor+10.3,Z,35.2,8,L,swatch('2e5961'))
   for(const h of [4,10.2,14.3,18.1])box(x,floor+h,Z,35.81,.49,L,pale)
  }
 }
 function tower(i){
  const b=D.buildings[i],h=b[4],base=roofs[i]-h,x=b[2],z=b[3],w=b[10],d=b[11]
  const white=swatch('eeeae1'),core=swatch('465360'),cap=swatch('98a5a5'),glass=swatch('44787e')
  const top=rect(x,roofs[i],z,w,d)
  box(x,base-1,z,w,h+1,d,white,0,w,d,cap)
  for(let j=0;j<4;j++){
   const e=sectionOf(top,j),[pane,bar,,windows]=facadeKit(i,e,base)
   if(j===3){
    // Inland face: vertical service slots and a projecting central pier.
    for(const u of [-3.1,0,3.1])pane(u,.4,1.29,h-2.05,core,.12)
    for(const u of [-.44,.44])bar(u*d,.01,1.6,h+.12,white,.72)
    if(i===ids[1])board(e,0,base+h-3.8,11.8,2.35,.21,{index:i,siteText:'CASSIA',bg:'#f3f2e9',ink:'#bc8736'})
   }else{
    const n=b[5]-5,step=(h-18.3)/n
    windows(0,.2,e.l-.85,17.8,Math.round(e.l/2.8),4,1)
    windows(0,18.2,e.l-1.04,h-18.63,Math.round(e.l/3.7),n,0)
    for(let k=0;k<n;k++){
     const y=18.2+k*step
     bar(0,y,e.l+.34,.28,white,1.03)
     pane(0,y+.28,e.l-.12,.67,glass,1.01)
     pane(0,y+.98,e.l,.095,white,1.05)
    }
    if(j!==1)for(const side of [-1,1])bar((e.l/2-2.1)*side,0,.83,h,white,1.12)
   }
  }
  box(x,roofs[i],z,w+1,.63,d+1,white,0,w+.7,d+.7,cap)
  box(x-w*.29,roofs[i]+.63,z,9,2.01,8.8,white)
  for(let j=0;j<3;j++)box(x+w*.18,roofs[i]+.63,z+(j-1)*2.85,3.8,.87,2.15,core)
  for(const u of [-1,1]){
   const p=x+(w*.5-2.72)*u
   box(p,roofs[i]+.63,z,4.9,2.85,d-1,glass)
   box(p,roofs[i]+3.48,z,6.1,.44,d+.69,white)
  }
 }
 function hotel(i){
  const b=D.buildings[i],y=roofs[i],base=y-b[4],h=19.2
  const cream=swatch('ddcebb'),stone=swatch('c4ac96'),silver=swatch('9ba4a5'),dark=swatch('344149')
  // Registered 35-vertex podium, recessed tower on top. Keep the two
  // ground-level store panels attached to their original west facet.
  const podium=Array.from({length:b[13]},(_,j)=>[b[8][2*j],base+h,b[8][2*j+1]])
  join(podium.map(([x,,z])=>[x,altitude(x,z)-.36,z]),podium,stone)
  for(let j=0;j<b[9].length;j+=3)tri(...b[9].slice(j,j+3).map(k=>podium[k]),silver)
  for(let j=0;j<podium.length;j++){
   const e=sectionOf(podium,j)
   if(e.l<6)continue
   const [pane,bar,,windows]=facadeKit(i,e,base)
   windows(0,j===29?4.45:.35,e.l-.54,j===29?13.95:18.05,Math.ceil(e.l/2.4),4,1)
   for(const yf of [4.45,8.7,13.3,18.45])bar(0,yf,e.l,.64,cream,.24)
   if(j===5||j===10)board(e,0,base+10,13.5,2.1,.41,{index:i,siteText:'RAMADA',ink:'#bf2035',bg:'#e6d6bf'})
   if(j===26)bar(0,4.16,15.1,.41,stone,4.37)
  }
  if(F.shops[i]?.length)businessFronts(podium,b,i)
  const x=2201.4,z=2303.45,a=-.024,w=31,d=79.5,H=y-base-h
  const top=rect(x,y,z,w,d,a)
  box(x,base+h,z,w,H,d,cream,a,w,d,silver)
  for(let j=0;j<4;j++){
   const e=sectionOf(top,j),[pane,bar,,windows]=facadeKit(i,e,base+h)
   const n=j%2?21:9
   windows(0,.3,e.l-.49,H-.79,n,15,2)
   for(let k=0;k<16;k++)bar(0,H*k/15,e.l+.1,.56,cream,j===1?.8:.35)
   for(let k=0;k<=n;k++)bar((e.l-.44)*(k/n-.5),0,.46,H,cream,.41)
   if(j===3)for(const u of [-1,1])bar(u*e.l*.38,0,3.51,H,stone,.55)
  }
  box(x,y+.48,z,w+1,.55,d+1,stone,a,w+.8,d+.8,silver)
  box(x-7,y+1,z,9.2,3.3,29,cream,a)
  for(let k=-1;k<=1;k++){
   box(x+5,y+1,z+9*k,7,1.45,5.8,dark,a)
   box(x+5,y+2.4,z+9*k,7.1,.26,6,silver,a)
  }
 }
 function shell(i){
  if(i===ramada)hotel(i)
  else if(ids.includes(i))tower(i)
  else return false
  return true
 }
 return {bounds,ground,build,shell}
})()
