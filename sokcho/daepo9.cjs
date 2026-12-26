// Daepo outer harbour. Model additions only, never reassign store links.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,B=D.buildings,ramada=18776,lot='대포동 937'
 const south=R[2572][2].slice(8,10),west=R[2606][2].slice(6,8)
 const roof=ROOFS.palette.indexOf('99a298')
 if(ST.daepo9||String(south)!=='2125.24,2243.18'||String(west)!=='2041.05,2242.36'||
    R[2614][2][0]!==2170.52||B[ramada][14]!=='대포동 939'||B[ramada][13]!==35||
    D.links[2676]!==ramada||B.some(b=>b[14]===lot)||roof<0||
    [F.roofs,ROOFS.index,ROOFS.form].some(a=>a.length!==B.length)||
    F.parking.some(([x,z])=>x>2032&&x<2160&&z>2174&&z<2238))
  throw Error('대포항 제1주차장·카시아·라마다 대장 재확인')
 // The source widths include the sidewalks. Leave the directional
 // splits, business footprints and every driveway node unchanged.
 const reserved={}
 const ledger=[[2592,3,14,9.5],[2572,2,12,7.5],[2606,3,15,9.5]]
 const arc=R[1718][2],front=R[2572][2],fish=ST.routes[132][4],port=ST.routes[162][4]
 if(ledger.some(([id,n,w])=>R[id][5]!==w||R[id][3]!==n||widths[id]!=null)||
    String(arc.slice(2,8))!=='2026.34,2272.95,2019.49,2266.22,2011.9,2259.56'||
    String(fish.slice(0,10))!==String(arc.slice(0,10))||
    String(front.slice(2,4))!=='2078.18,2266.3'||
    String(port.slice(10))!==String([...front.slice(0,2),...front.slice(4)])||
    B[17922][14]!=='대포동 778-3'||B[18750][14]!=='대포동 940-2'||B[18838][14]!=='대포동 940')
  throw Error('대포항희망길·희망1길 중심선과 대장 재확인')
 for(const [id,n,w,d] of ledger){reserved[id]=R[id].slice(3);widths[id]=d}
 // Shift only the three points of the eastern market bend. The remainder
 // of the long one-way loop and both junctions keep their original axis.
 const bend=[2025.16,2274.10,2018.65,2267.2,2011.23,2260.24]
 arc.splice(2,bend.length,...bend);fish.splice(2,bend.length,...bend)
 // Route 162 had simplified out the corner nearest the B18750 entrance.
 front.splice(2,2,2077.56,2265.2)
 port.splice(12,0,...front.slice(2,4))
 const links=[],bays=[],cars=[],ids=[]
 function add(w,...pts){
  const id=R.length
  R.push(['service','',pts.flat(),1,0,w])
  links.push(id)
  return id
 }
 const a=-.48,pi=Math.PI
 const point=(x,z)=>[+x.toFixed(3),+z.toFixed(3)]
 const p=(u,v)=>point(2050.08+u*Math.cos(a)-v*Math.sin(a),2251.88+u*Math.sin(a)+v*Math.cos(a))
 // Two distinct public-road mouths. Western block rotates to follow the hill.
 const hub=p(14,-13),elbow=p(55,-13),head=p(55,-29),foot=p(55,9)
 const gate=[2125.24,2226.5],cross=[2125.24,2218.5],upper=[2125.24,2180]
 const westGate=p(8,-13)
 const entrance=add(7.3,south,gate,cross)
 const side=add(6.6,west,westGate,hub)
 add(5.4,hub,p(20,-29),head,elbow,foot)
 add(5.4,hub,elbow)
 add(5.4,hub,p(23,9),foot,[2113,2227],gate)
 add(5.4,head,p(66,-29),upper,cross)
 add(5.4,upper,[2141,2173],[2157,2173],[2157,2228],[2141,2228],[2141,2218.5],cross)
 add(5.4,[2141,2173],[2141,2218.5])
 const row=(f,u,v,n,t)=>{
  for(let k=0;k<n;k++){
   const pt=f(u+2.7*k,v),i=bays.length
   bays.push([...pt,t])
   F.bays.push([...pt,t-pi/2])
   if(((i*31+7*Math.floor(i/8))%19)<7){
    F.parking.push([...pt,t+(i%3?0:pi),[0,11,3,1,8,2,0,6][i%8]])
    cars.push(i)
   }
  }
 }
 for(const [v,u,n] of [[-34.5,20,12],[-23.6,24,10],[-18.4,22,11],[-7.5,22,11],[3.5,26,10]])
  row(p,u,v,n,a+pi/2)
 for(const [x,z,n] of [[2114.4,2193,10],[2119.8,2190,10],[2130.6,2184,12],[2135.6,2184,12],[2146.4,2178,17],[2151.6,2178,17]])
  row((v,u)=>point(u,v),z,x,n,0)
 // Supplemental envelopes follow the three perpendicular slabs, not
 // individual occupancies, official floor data or named wing numbers.
 for(const [x,z,w,d,h,n] of [[2185,2052,66,22,83,24],[2200,2129,41,21,87,25],[2200,2211,41,22,90,26]]){
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([u,v])=>[x+u*w/2,z+v*d/2])
  ids.push(B.length)
  B.push(['hotel','카시아 속초',x,z,h,n,0,0,pts,[0,2,1,0,3,2],w,d,0,4,lot,'숙박시설',''])
  F.roofs.push(-1);ROOFS.index.push(roof);ROOFS.form.push(0)
 }
 ST.daepo9={reserved,ids,ramada,links,bays,cars,west,south,gate,westGate,entrance,side}
}
