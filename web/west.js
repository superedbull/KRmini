// Preserve IDs of the southern supplement and its hand-restored complexes.
if(western){
 const {cols,m,dem,buildings,roads,shops,hidden,base}=western
 if(!SOUTH||D.buildings.length!==base||m!==D.m||dem.length!==m*cols)throw Error('서부 확장 기준 자료 불일치')
 const n=D.n+cols,posts=new Int16Array(n*m)
 for(let j=0;j<m;j++){
  posts.set(dem.slice(j*cols,(j+1)*cols),j*n)
  posts.set(D.dem.subarray(j*D.n,(j+1)*D.n),j*n+cols)
 }
 D.start[0]-=cols*D.step[0];D.dem=posts;D.n=n
 for(const [id,b] of Object.entries(western.replace)){
  if(D.buildings[id][14]!==b[14])throw Error('서부 경계 지번 불일치')
  D.buildings[id]=b
 }
 for(const id of hidden)retiredParts.add(id)
 for(const [dst,rows] of [[D.buildings,buildings],[D.roads,roads],[TREES,western.trees],
   [ST.routes,western.routes],[ST.points,western.points],[F.bays,western.bays],[F.parking,western.parking]])
   for(const row of rows)dst.push(row)
 for(const [j,w] of Object.entries(western.estimatedWidths||{}))widthReviews.set(roads[j][2],w)
 for(const [id,j,fl,row] of shops){
  const i=id<0?-1-id:base+id
  ;(F.shops[i]??=[]).push([j,fl,S.length]);D.links[S.length]=i;S.push(row)
 }
}
