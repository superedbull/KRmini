// Listing data and model ids are separate so the map can never jump to a
// clamped or fake location for a complex beyond the western DEM boundary.
const apartmentTour=(()=>{
 const {rows,ids}=ST.apartments9
 const palettes={
  '5041':'e8e5de 557072 a2b8bb 626971 a9b2ae 31545c',
  '5472':'eee9e0 746865 b69c86 544e4c b3b1aa 6d3933',
  '6887':'e8edeb 657681 b5c0c2 575b5d c4c1b6 354a60',
  '5397':'e7e8e6 81786e b4c0c5 41484e bdbdb5 40555d',
  '4028':'eee9e0 91887d bfbab4 685e56 bdbab5 564d45',
  'hill':'ebeae5 807977 b7b5b5 56504d b7b5ad 7d343d',
  'ocean':'eaf0f2 445f68 a3bdc7 394554 a4acb0 36555c',
  '3213':'ece6dc 785e58 c9b5a6 685349 b0afac 683d35'
 }
 for(const p of rows){
  if(p.plan||p.key==='harr'||p.key==='harbor'||p.key==='hutis')continue
  const scheme=palettes[p.key]||(p.towers?.length||D.buildings[p.ids[0]][5]>5?
   'ebe9e4 737b82 bbc1c4 535b62 a5aaa9 3b4858':'e7e2db 90857b c5b7ac 6a605a a3a39d 524b46')
  estate(p.lot,p.name,'frame',scheme,p.name.replace(/^속초/,''))
 }
 estate('영랑동 216-2','무궁화아파트','frame','edf1f4 bac5c9 c2d3d6 4a5254 f1f0ed 53736a','무궁화')
 const byId=new Map(rows.flatMap(p=>p.ids.map(i=>[i,p])))
 // Cull tree trunks inside added footprints only. Keep planting on both sides.
 if(!sourceWidths)TREES.push(...ST.apartments9.yards.trees)
 const trees=new Set()
 for(const i of ids){
  const [,,x,z,,,,,,,w,d,a]=D.buildings[i],c=cos(a),s=sin(a)
  for(const t of TREES){
   const u=t[0]-x,v=t[1]-z
   if(abs(u)>60||abs(v)>60)continue
   if(abs(c*u+s*v)<w/2+.3&&abs(c*v-s*u)<d/2+.3)trees.add(t)
  }
 }
 if(trees.size){
  let k=0
  for(const t of TREES)if(!trees.has(t))TREES[k++]=t
  TREES.length=k
 }
 return {rows,byId,ids:new Set(ids)}
})()

// Park surfaces and planting are estimated envelopes only. Equipment
// details must be checked before placing individual structures.
function apartmentCourts(g){
 if(sourceWidths)return
 const {island,play}=ST.apartments9.yards
 g.save()
 g.fillStyle='#88aa73'
 g.beginPath();g.arc(...island,8.4,0,TAU);g.fill()
 for(const [x,z,w,d,a] of play){
  g.save();g.translate(x,z);g.rotate(a)
  g.fillStyle='#c7a077';g.fillRect(-w/2,-d/2,w,d)
  g.fillStyle='#93b486';g.fillRect(-w/2+.6,-d/2+.6,w-1.2,d-1.2)
  g.restore()
 }
 g.restore()
}
