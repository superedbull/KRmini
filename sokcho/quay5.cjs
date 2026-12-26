// Cheongcho lagoon working copy. Distinguish the unmarked concrete apron
// from the marked connector and signalised E-Mart junction. See ROADS5.md.
'use strict'
module.exports=(D,ST,widths,F,ROOFS)=>{
 const R=D.roads,main=R[1968][2],coast=R[815][2],west=R[245][2],pier=R[1500][2]
 const check=(a,x,z)=>a.at(-2)===x&&a.at(-1)===z
 if(!check(coast,808.87,506.54)||!check(pier,772.51,322.35)||west[0]!==772.91||
    main[12]!==881.18||R[2071][2][0]!==879.27||D.buildings[17322][14]!=='청호동 459-134'||
    !check(ST.routes[114][4],808.87,506.54)||!check(ST.routes[52][4],881.62,568.45))throw Error('청초호 부두 기준점 재확인')
 const add=(name,xy,lanes,w)=>{
  R.push(['tertiary',name,xy,lanes,0,w]);return R.length-1
 }
 const mid=[772.91,376.15],cross=[879.27,380.67],mart=[881.2,500.38]
 west.splice(2,0,...mid)
 const gap=add('',[...pier.slice(-2),...west.slice(0,2)],1,10)
 const across=add('',[...mid,...cross],2,8.2)
 // Make the same junction vertices visible to locateJunctions and along().
 // The mapped 23 m includes sidewalk space on both sides. Retain
 // four through lanes and keep the east storefronts in place.
 widths[1968]=17.6
 main.splice(12,0,...cross)
 main.splice(16,0,...mart)
 ST.routes[52][4]=[...ST.routes[52][4].slice(0,2),...main.slice(6)]
 const end=add('청초호반로',[...coast.slice(-2),...mart],4,16)
 ST.routes[114][4].push(...mart)
 ST.points.push(['traffic_signals',...mart,0,13])
 // The drive opposite is a narrower store entrance, not a continuation
 // of four traffic lanes through the building. The southern parking aisle
 // returns to the road in front of the pumping station.
 const entrance=add('',[...mart,896.7,500.3,923.7,500.45,935,501.55],2,7.2)
 const parking=add('',[773.54,437.76,802.52,441.25,804,458.3,804.7,482.55,806,506.78],1,5.6)
 const lane=add('',[802.52,441.25,839.4,441,844.5,445.9,844.9,457.7,839.8,464.3,804.35,465.8],1,5.4)
 // New display-only shop volume on the existing apron. Do not attach old
 // commercial register entries without an address match.
 const shop=D.buildings.length
 D.buildings.push(['retail','대박문어유통',756.8,354,4.9,1,0,0,[751.6,345,762,345,762,363,751.6,363],
  [0,3,1,3,2,1],18,10.4,1.570796,4,'청호동 부두','수산물 점포',''])
 ROOFS.form.push(0);ROOFS.index.push(ROOFS.palette.indexOf('a3aba1'));F.roofs.push(-1)
 // Colour, spacing, occupancy and trees are illustrative, not a census.
 const bays=[]
 for(const [x,z,n,step,a] of [[794,367,22,2.68,Math.PI/2],[799,343,21,2.68,Math.PI/2],[861,268,31,2.72,0],
   [788,390,8,2.68,Math.PI/2],[812,450,10,2.7,Math.PI/2]]){
  for(let k=0;k<n;k++){
   const u=x+(a?k*step:0),v=z+(a?0:k*step)
   bays.push([u,v,a])
   if((k*7+z)%9<5)F.parking.push([u,v,a,(k*5+z)%8])
  }
 }
 for(let k=0;k<7;k++)for(const sign of [-1,1]){
  const x=809+8.6*k
  ST.points.push(['avenue',x,506.54-(x-808.87)*.085+sign*10.2,-.085,sign,'quay5'])
 }
 ST.quay5={gap,across,end,entrance,parking,lane,shop,bays}
}
