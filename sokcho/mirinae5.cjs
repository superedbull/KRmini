// Display copy only. Observations, dates and measurement limits in mirinae5.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,line=id=>R[id][2]
 const eq=(a,b)=>a.length===b.length&&a.every((x,j)=>x===b[j])
 const base=line(1953),east=line(1837),bend=line(1919)
 const lots=[[16797,'1354-1'],[17415,'1353-5'],[17487,'1353-9'],[16819,'459-122'],[16823,'459-114']]
 if(lots.some(([i,n])=>D.buildings[i]?.[14]!=='청호동 '+n)||
    !eq(base.slice(0,4),[937.97,376.81,936.67,294.49])||
    !eq(east.slice(0,4),[983.43,363.55,984.29,301.61])||
    !eq(bend.slice(0,8),[976.17,365.36,983.43,363.55,983.61,367.18,986.93,372.39])||
    !eq(line(1957),[929.87,302.17,943.9,302.32])||
    !eq(line(1960),[943.9,302.32,979,301.71])||
    !eq(line(1959).slice(-2),line(1957).slice(0,2))||
    !eq(line(2108).slice(-2),east.slice(2,4)))throw Error('미리내길 영업점과 도로 원선 재확인')
 // Separate the two surveyed stretches from the unsurveyed northern streets.
 // Their original IDs and widths continue north from the same split points.
 const split=(id,points,w)=>{
  const [kind,name,path,n,one]=R[id]
  R[id][2]=path.slice(2)
  R.push([kind,name,[...path.slice(0,2),...points,...path.slice(2,4)],n,one,w])
 }
 const junction=[936.24,301.78]
 split(1953,[936.28,367,936.16,355.1,...junction],5.93)
 split(1837,[],8.2)
 // Across the hotel frontage, keep both corners clear of the carriageway.
 const corner=[943.9,301.64]
 R[1957][2]=[...line(1957).slice(0,2),...junction,...corner]
 R[1960][2]=[...corner,...line(1960).slice(-2)]
 R[1957][5]=R[1960][5]=5.96
 // The railing and the blue-roofed house lie south of the eastbound road.
 R[1919][2]=[...bend.slice(0,4),984.2,366.85,987.55,370.99,...bend.slice(8)]
}
