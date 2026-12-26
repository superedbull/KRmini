// Georeferenced at the inner end of R950. See market8.md for dated observations.
'use strict'
module.exports=(D,ST,widths,F)=>{
 const R=D.roads,B=D.buildings,a=.369,c=Math.cos(a),s=Math.sin(a)
 const to=(u,v)=>[286.25+u*c-v*s,-1093.34+u*s+v*c].map(t=>+t.toFixed(4))
 const old=[5768,5782,5784,5786,5821,6386,6387,6390,6392,6393,6394,6395]
 if(ST.market8||String(R[950][2])!=='286.25,-1093.34,310.65,-1083.72'||String(R[2345][2])!=='310.65,-1083.72,321.21,-1079.36'||
   String(R[2156][2].slice(-4))!=='243.68,-1138.75,196.16,-1076.57'||B[6455][2]!==205.71||
   !B[6455][1].includes('공중화장실')||old.some(i=>{
    const b=B[i];return b[14]!=='금호동 488-377'||b[0]!=='yes'||b[1]||b[6]||b[15]||b[16]||D.links.includes(i)
   }))throw Error('관광수산시장 대형주차장과 옹벽 재확인')
 if(String(R[2447][2].slice(-2))!=='242.42,-1189.44'||String(R[2452][2].slice(-2))!==String(R[2156][2].slice(0,2))||
    String(R[2334][2].slice(-2))!=='248.12,-1204.22'||B[6381][14]!=='금호동 488-437'||B[6381][1]||B[6381][6]||
    B[6381][15]||D.links.includes(6381)||B[6378][14]!=='금호동 488-120')throw Error('북쪽 계단과 갈림길 재확인')
 old.push(6381)
 // The 14 m missing side of the junction stops at the transverse road.
 R[2156][2].unshift(...R[2334][2].slice(-2))
 R[2447][2]=[221.6,-1172.1,221.9,-1175,224.7,-1179.6,229.2,-1183.8,232,-1185.8,235,-1186.8,239.8,-1189.2,242.42,-1189.44]
 widths[2447]=3.04;widths[2452]=3.04
 const home=B[6378],adjust=(v,k)=>+(v+(k%2?.25:.8)).toFixed(2)
 B[6378]=[...home];B[6378][2]=adjust(home[2],0);B[6378][3]=adjust(home[3],1);B[6378][8]=home[8].map(adjust)
 D.retiredBuildings=[...new Set([...(D.retiredBuildings||[]),...old])]
 // Keep the public toilet on the parking side of the kerb, no scaling.
 const b=B[6455],shift=(v,i)=>+(v+(i%2?2.05:5.3)).toFixed(2)
 B[6455]=[...b];B[6455][2]=shift(b[2],0);B[6455][3]=shift(b[3],1);B[6455][8]=b[8].map(shift)
 // Two inbound lanes, one outbound. Do not connect across the bus deck.
 for(const i of [950,2345]){R[i][3]=3;widths[i]=10.2}
 widths[2156]=6.6
 const lanes=[
  [[0,0],[-12,0],[-21,0],[-43,0],[-46,0]],
  [[-21,0],[-21,22],[-21,47],[-21,55.1]],
  [[-46,0],[-46,-33],[-46,-72],[-12,-72],[-12,0]],
  [[-46,0],[-46,35],[-21,35]]
 ]
 F.laneWidths??={}
 for(const line of lanes){
  F.laneWidths[F.lanes.length]=6.4
  F.lanes.push(line.flatMap(p=>to(...p)))
 }
 const gate=to(1,-3.4),at=to(-33,-9),path=pts=>pts.map(p=>to(...p))
 const approach=path([[27,-3.4],[10,-3.4],[1,-3.4],[-16,-3.4],[-27,-3.4],[-29,-3.5],[-31,-4.3],[-32.5,-5.9],[-33,-7.5],[-33,-9]])
 const depart=path([[-33,-9],[-33,-6.2],[-33.4,-4],[-34.8,-2],[-36.8,-.8],[-39,-.4],[-41,-.4],
  [-34,-.4],[-27,-.4],[-24,.4],[-22,2.3],[-21,5],[-21,20],[-21,49],[-21,54]])
 const reverse=6
 const stalls=[]
 for(const v of [-9,-22,-39,-55,-66,10,25,41])for(let j=0;j<5;j++){
  const u=-38.4+2.7*j
  if(v===-9&&j===2)continue
  const [x,z]=to(u,v)
  F.bays.push([x,z,a]);stalls.push([x,z,a])
  if((j*5+v+100)%4!==0&&(v!==-9||j<1||j>4)&&(v!==10||j<5))F.parking.push([x,z,a+Math.PI/2,[0,7,5,3,11,13,8][j]])
 }
 F.bays.push([...at,a])
 ST.market8={a,origin:to(0,0),old,links:[950,2345,2156,2447,2452],reserved:{2447:5.6,2452:5.6,950:11,2345:11,2156:8.7},
  approach,depart,gate,gateAngle:Math.PI+a,reverse,bay:[...at,a-Math.PI/2],stalls:stalls.length+1}
}
