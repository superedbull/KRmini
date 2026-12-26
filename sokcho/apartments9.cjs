// Supplemental, not cadastral. One row per complex. Keep off-map and
// future buildings in local plans, never translate them into the DEM.
'use strict'
const homes=require('./apartments9.json')
const round=x=>Math.round(x*100)/100
function tower(p,j){
 const [x,z,w,d,a,n]=p.towers[j],c=Math.cos(a),s=Math.sin(a)
 const pts=[[-1,-1],[1,-1],[1,1],[-1,1]].flatMap(([u,v])=>[
  round(x+.5*(w*u*c-d*v*s)),round(z+.5*(w*u*s+d*v*c))])
 const h=round(n*(n<=5?3.2:2.92)+(p.type?2.1:0))
 const label=p.name+(p.blocks===1?'':' '+(101+j)+'동')
 return ['apartments',label,x,z,h,n,9,0,pts,[0,2,1,0,3,2],w,d,a,4,p.lot,'공동주택 · 표시용 추정','']
}
module.exports=(D,ST,widths,F,roofs)=>{
 const B=D.buildings,ids=[],rows=[],held=[],transfers=[]
 const storeTarget=new Map([[5556,['hill',6]],[4242,['5790',2]],[14508,['5041',0]]])
 if(ST.apartments9||B[5009][14]!=='중앙동 623-2'||B[14508][14]!=='조양동 672-1'||
  B[4242][16]!=='1979-12-29'||B[5556][16]!=='1978-12-22'||roofs.form.length!==B.length)throw Error('아파트 원장 재대조')
 for(const p of homes){
  if(p.ids.length+p.towers.length!==p.blocks||p.ids.some(i=>B[i][14]!==p.lot))throw Error('단지 대조 '+p.name)
  const list=p.ids.slice()
  if(p.key==='intra')for(const id of list)B[id][0]='apartments'
  if(!p.plan)for(let j=0;j<p.towers.length;j++){
   const i=B.length
   list.push(i);ids.push(i);B.push(tower(p,j))
   const color=p.key==='6887'?'c4c1b6':p.key==='5397'?'bdbdb5':'a5aaa9'
   if(!roofs.palette.includes(color))roofs.palette.push(color)
   roofs.index.push(roofs.palette.indexOf(color));roofs.form.push(0);F.roofs.push(-1)
  }
  for(const i of p.held){
   const b=B[i],target=storeTarget.get(i)
   if(!b||Math.hypot(b[2]-p.x,b[3]-p.z)>320||b[5]>5||b[0]==='apartments'||
      held.includes(i)||i===4201||i===5009||D.links.includes(i)&&!target)throw Error('기존 건물 확인 B'+i)
   if(target){
    if(p.key!==target[0]||!list[target[1]])throw Error('점포 재연결 '+i)
    D.links.forEach((old,j)=>{
     if(old===i){
      D.links[j]=list[target[1]]
      transfers.push([j,old,D.links[j]])
     }
    })
   }
   held.push(i)
  }
  const {towers,held:_,...summary}=p
  rows.push({...summary,ids:list,...(p.plan?{towers}:{})})
 }
 D.retiredBuildings=[...new Set([...D.retiredBuildings,...held])]
 const court=require('./courts9.json')
 const lanes=[],bays=[],cars=[]
 for(const [w,...path] of court.lanes){
  F.laneWidths[F.lanes.length]=w
  lanes.push(F.lanes.push(path)-1)
 }
 for(const [j,bay] of court.bays.entries()){
  bays.push(F.bays.push(bay)-1)
  if(j%5!==1)cars.push(F.parking.push([bay[0],bay[1],bay[2]+Math.PI/2,[0,11,1,2,6,8][j%6]])-1)
 }
 const yards={lanes,bays,cars,play:court.play,trees:court.trees,island:court.island}
 ST.apartments9={ids,rows,held,transfers,yards}
}
module.exports.tower=tower
