// See audit/seon35.md. The common area retains the original east wall,
// south corner and a return along the measured diagonal. No new footprint.
const seonQuery35=new URLSearchParams(location.search)
const seon35=lane29Enabled&&seonQuery35.get('footprints')!=='1'&&seonQuery35.get('seon35')!=='0'
const sourceSeon35=D.buildings[31577]
const holdsSeon35={31596:1449785536,31597:2937972517,31598:3040876574,31599:1550142429,31600:3110695060}
if(seon35){
 const b=sourceSeon35.slice()
 b[2]=-4681.032676;b[3]=1737.217340
 b[8]=[-4678.198,1740.400,-4681.148,1740.633,-4684.173,1737.066,-4684.507,1734.669,-4678.822,1734.319]
 b[9]=[0,2,1,0,3,2,0,4,3]
 b[10]=6.309;b[11]=6.314;b[13]=5
 D.buildings[31577]=b
}
// Check register
if(seon35&&(hashText(JSON.stringify(sourceSeon35))!==3209174702||retiredParts.has(31577)||F.shops[31577]?.length||streetFronts.has(31577)))
 throw Error('Recheck Seonhwa-ro corner B31577')
for(const [key,signature] of Object.entries(holdsSeon35)){
 const i=+key
 if(!seon35){roadReviewHolds.delete(i);continue}
 const b=D.buildings[i]
 if(!b||retiredParts.has(i)||F.shops[i]?.length||streetFronts.has(i)||hashText(JSON.stringify(b))!==signature)
  throw Error('Recheck Seonhwa-ro corridor B'+i)
 roadReviewHolds.add(i)
}
