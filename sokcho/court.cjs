// 법원사거리, Naver 2026-10 (OTuOS8Vek4ZTUtwlTuEs2g). Work on the
// in-memory map only. Preserve the source indices and D2130 through street.
module.exports=(D,ST,widths)=>{
 const roads=D.roads,route=60,merged=137
 const south=ST.routes[route][4],north=ST.routes[merged][4]
 const stub=roads[2343][2],cross=roads[2130][2]
 const same=(a,b)=>a.length===b.length&&a.every((v,i)=>v===b[i])
 if(ST.court||!same(south,roads[941][2])||!same(north,roads[2209][2])||
    !same(stub,[571.64,-1688.17,572.4,-1689.71])||!same(south.slice(-2),stub.slice(0,2))||
    !same(north.slice(0,2),[624.49,-1806.87])||!same(cross.slice(6,10),[598.26,-1789.8,638.01,-1777.88]))
  throw Error('법원사거리 수복로·장안로·법대로 원선 재확인')
 const [x,z]=stub.slice(-2),dx=north[0]-x,dz=north[1]-z
 const [u,v,U,V]=cross.slice(6,10)
 const f=((u-x)*(V-v)-(v-z)*(U-u))/(dx*(V-v)-dz*(U-u))
 const center=[x+dx*f,z+dz*f],links=[roads.length,roads.length+1]
 // The short registered stub at the end of D941 carries the same traffic.
 widths[2343]=widths[941]??18.36
 roads.push(['secondary','수복로',[x,z,...center],5,0,17.5],
            ['secondary','법대로',[...center,north[0],north[1]],4,0,14])
 // Positive 1-based road references, one per segment. Keep 137 addressable
 // by its old ID, but spawn traffic only on the continuous route.
 const refs=Array(south.length/2-1).fill(942)
 refs.push(2344,links[0]+1,links[1]+1,...Array(north.length/2-1).fill(2210))
 const line=[...south,x,z,...center,...north]
 let at=0
 for(let i=2;i<=south.length+2;i+=2)at+=Math.hypot(line[i]-line[i-2],line[i+1]-line[i-1])
 ST.routes[route][4]=line
 ST.court={route,merged,refs,links,center,at}
 // Use the common seasonal tree and billboard passes. The six avenue trees
 // follow the eastern pavement, outside the signal heads and retaining wall.
 const a=Math.atan2(z-center[1],x-center[0]),c=Math.cos(a),s=Math.sin(a)
 for(let i=0;i<6;i++){
  const u=22+i*13,v=10.15
  ST.points.push(['avenue',center[0]+u*c+v*s,center[1]+u*s-v*c,a,-1,'court'])
 }
}
