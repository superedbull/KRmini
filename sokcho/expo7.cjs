// Expo-ro side streets, bridge and Cheolsae-gil. See expo7.md for view links.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,road=i=>R[i][2],head=i=>road(i).slice(0,2),tail=i=>road(i).slice(-2)
 const hotelLot='교동 1024-1'
 if(ST.expo7||String(head(796))!=='-301.36,243.7'||String(tail(795))!=='-301.66,248.91'||
    String(tail(1144))!=='-279.74,-142.74'||String(head(1145))!==String(head(1144))||
    String(head(1231))!==String(head(1146))||String(tail(987))!=='-295.83,130.23'||
    String(ST.routes[97][4].slice(-2))!=='-233.55,381.52'||ST.routes[187][4][0]!==-279.74||
    !road(796).includes(-279.24)||D.buildings.some(b=>b[14]===hotelLot)||
    [F.roofs,ROOFS.form,ROOFS.index].some(a=>a.length!==D.buildings.length))
  throw Error('엑스포1교와 엑스포로 109 도로·대장 재확인')
 const links=[],reserved={},refs={}
 function add(kind,name,points,n,w){
  const id=R.length
  links.push(id);R.push([kind,name,points.flat(),n,0,w])
  return id
 }
 // Preserve the southern stretch outside the field check. The source
 // sign of R795 remains northbound. Route 97 ends at the R812 split.
 const split=head(812),b=road(795).indexOf(-244.1)
 if(b!==32||String(split)!==String(tail(838)))throw Error('엑스포로 남측 분기 확인')
 const south=road(795).splice(0,b,...split)
 R.push([...R[795].slice(0,2),[...south,...split],...R[795].slice(3)])
 // Join each short side road at the exact point along the main road.
 // A straight R1145→R795 would cut through a block and the river.
 for(const [id,p] of [[987,tail(987)],[942,head(942)],[1231,tail(1231)],[1146,tail(1146)],[1144,tail(1144)]]){
  const line=road(796),j=line.findIndex((v,k)=>k%2===1&&v<p[1])
  if(j<3||Math.abs(line[j-1]-p[0])>11)throw Error('엑스포로 접점 확인 '+id)
  line.splice(j-1,0,...p)
 }
 const cross=[-301.52,246.52]
 road(801).splice(2,0,...cross)
 road(805).splice(-2,2,...cross)
 const east=add('residential','철새길',[cross,head(806)],1,4.5)
 // Align the narrow approach by the corner property and register the
 // two transverse streets on R985. All source building IDs are retained.
 road(985).splice(2,0,-406.75,-138.15,...tail(1364))
 road(985).splice(-4,0,...head(1516))
 road(969).splice(-2,0,...tail(985))
 for(const [id,w] of [[795,7.2],[801,7.2],[796,7.2],[805,7.2],[806,4.5],[879,4.5],
  [1144,7.2],[1146,6.6],[1231,6.6],[985,6],[1364,6.5],[1516,6],[942,7],[969,7],[867,7],[738,7.2],[987,7.2]]){
  reserved[id]=R[id].slice(3);widths[id]=w
  if(id===806||id===879)R[id][3]=1
 }
 // Two approach lanes at the hotel and a planted island. Do not invent
 // a connection to underground parking or through the buildings.
 const north=[-389.5,33.41],southGate=[-386.2,154.66]
 road(969).splice(2,0,...north);road(738).splice(4,0,...southGate)
 const circle=Array.from({length:20},(_,j)=>{
  const a=2*Math.PI*j/20
  return [Number((-391.5+9*Math.sin(a)).toFixed(2)),Number((88-9*Math.cos(a)).toFixed(2))]
 })
 const entrance=add('service','',[north,circle[0]],1,5.8)
 const island=add('service','',[...circle,circle[0]],1,4.6)
 const exit=add('service','',[circle[10],[-391.1,129.4],southGate],1,5.8)
 // Vehicles continue north over R801 (named for the cross street).
 const route=[...road(795),...road(801).slice(2),...road(796).slice(2)]
 refs[187]=[795,801,796].flatMap(id=>Array(road(id).length/2-1).fill(id+1))
 ST.routes[187][4]=route
 links.push(795,801,796,1144,1146,1231)
 const ids=[],roof=ROOFS.palette.indexOf('99a298')
 if(roof<0)throw Error('체스터톤스 지붕색 재검토')
 // The four approximate volumes use their orientation around the courtyard.
 // Letter-to-wing assignments have not been verified.
 for(const [x,z,w,d,a] of [[-435,78,59,21,1.63],[-349,57,72,21,.057],[-350,110,71,20,-.255],[-427,134,49,19,-.255]]){
  const c=Math.cos(a),s=Math.sin(a)
  const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([u,v])=>[x+(w*c*u-d*s*v)/2,z+(w*s*u+d*c*v)/2])
  ids.push(D.buildings.length)
  D.buildings.push(['hotel','체스터톤스 속초',x,z,38,12,0,0,pts,[0,2,1,0,3,2],w,d,a,4,hotelLot,'숙박시설',''])
  F.roofs.push(-1);ROOFS.index.push(roof);ROOFS.form.push(0)
 }
 ST.expo7={links,refs,reserved,ids,east,entrance,island,exit,cross}
}
