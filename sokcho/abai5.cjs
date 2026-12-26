// Abai village. Only change the build's working copy.
// Map and panorama controls, unresolved measurements and limits are in abai5.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,T=ST.routes
 const [x,z]=R[2202][2],old=R[2454][2]
 if(ST.abai5||x!==785.72||z!==-1076.67||R[2174][2][0]!==738.36||
    T[136][4][0]!==709.42||T[136][3]!==1||old[10]!==750.01||old[27]!==-801.28||
    R[2301][2][0]!==838.79||R[2204][2][18]!==791.58||
    T[118][0]!=='아바이마을길'||T[90][0]!=='아바이마을1길'||
    D.start[0]!==-3257.18||D.start[1]!==-4123.01||D.step.some(d=>d!==16))
  throw Error('아바이마을 해안선과 램프 원자료 재확인')
 // Ground-level harbour street, not a straight chord from the port to
 // the village. Follow both the row of sheds and the foot of the ramp.
 const split=old.slice(14,16),north=old.slice(10,12)
 const road=(name,pts,n,one,w)=>R.push(['residential',name,pts,n,one,w])-1
 const portLink=road('아바이마을길',[x,z,777,-1059,765,-1038,...north,740.13,-972.77,
   ...split,739,-930,741.5,-918,741,-896,...R[2174][2].slice(0,2)],2,0,6.6)
 R[2202][1]='아바이마을길'
 // Curve into the terminal's access lane, south of the small B17145 lot.
 if(D.buildings[17145][14]!=='청호동 550-1'||R[2202][2][18]!==971.05)throw Error('항만 진입부 재확인')
 R[2202][2].splice(18,8,970.31,-1285.69,982.44,-1288.18,997.32,-1287.34,1049.36,-1283.56)
 widths[2202]=7.2
 for(const id of [2189,754,2196]){
  R[id][3]=2
  widths[id]=7
 }
 // The east parking lane continues north beside the park. Keep the
 // shore pavement, parking and beach distinct from the driving lanes.
 R[2301][2][0]=838.74;R[2301][2][1]=-858.54
 for(const id of [2300,2301]){
  R[id][3]=2
  widths[id]=6.6
 }
 R[2204][2].splice(18,0,797.02,-977.5)
 // These are narrow shop alleys. Keep the original junctions but follow
 // the bend between the opposing shop fronts instead of clipping B17457.
 if(R[2182][2][5]!==-883.29||R[2192][2][4]!==790.17||R[2184][2][2]!==757||
    D.buildings[17457][14]!=='청호동 906'||D.buildings[17284][14]!=='청호동 550-1')
   throw Error('아바이마을 상가 골목 재확인')
 R[2182][2].splice(4,2,780,-884.06,773,-882)
 R[2192][2].splice(4,2,779.87,-824.8,782.57,-811.3,785.6,-802,789.06,-794.42)
 widths[2182]=2.9
 widths[2184]=3.8
 widths[2192]=3.4
 // The small lane between the quayside lot and the park was missing.
 const beachLink=road('아바이마을1길',[...R[2204][2].slice(-2),816,-893.6,841.86,-894.8],1,0,4)
 // The mapped loop R2454 crossed all four deck lanes and carried traffic
 // in reverse. Split it into a northbound descent and southbound ascent.
 // Only the common merge points are at bridge-deck height.
 const down=[737.05,-775,737.34,-801.28,732.34,-830.87,729.75,-858.42,
   729.27,-879.41,729.51,-893.8,731.08,-915.77,...split]
 const up=[709.42,-941.27,706.09,-913.02,704.6,-884.84,705.05,-861.66,705.98,-844.82,
   707.41,-829.33,709.44,-814.33,713.15,-796.12,723.78,-775]
 const out=road('아바이마을길',[...north,742.26,-1003.72,733.76,-993.36,727.4,-983.3,
   719.03,-967.38,...up.slice(0,2)],1,1,4.2)
 R[2454][2]=down
 widths[2454]=3.8
 const west=road('설악금강대교로',up,1,1,3.8)
 const rampId=T.push(['설악금강대교로',false,3.8,1,up])-1
 T[136]=['설악금강대교로',false,3.8,1,down]
 const refs={}
 function route(id,ids,w){
  const path=[],list=[]
  for(const k of ids){
   const line=R[k][2]
   if(path.length&&(path.at(-2)!==line[0]||path.at(-1)!==line[1]))throw Error('아바이 경로 접속 '+k)
   path.push(...line.slice(path.length?2:0))
   list.push(...Array(line.length/2-1).fill(k+1))
  }
  T[id][4]=path
  T[id][2]=w
  refs[id]=list
 }
 route(90,[2301,2204],6.6)
 route(118,[portLink,2174,2189,754,2196,2300],6.8)
 route(136,[2454],3.8)
 route(rampId,[out,west],3.8)
 // Shoreline registered to the two road bends, the south mole, the sand
 // and the terminal parking lot. This is not a cadastral or tidal line.
 const land=[
  695,-902,703,-944,716,-980,735,-1015,751,-1037,771,-1079,791,-1109,825,-1154,
  861,-1203,889,-1231,929,-1267,970,-1311,1099,-1298,1099,-1164,
  889,-1181,875,-1167,892,-1146,895,-1107,891,-1060,881,-1016,876,-982,
  878,-927,882,-889,888,-856,900,-838,912,-826,927,-824,939,-831,937,-848,954,-851,
  958,-811,928,-794,909,-785,861,-769,801,-748,739,-727,718,-781,697,-850]
 const wet=new Uint8Array(D.dem.length)
 let start=0
 D.wet.forEach((n,i)=>{if(i&1)wet.fill(1,start,start+n);start+=n})
 if(start!==wet.length)throw Error('아바이 수면 격자 확인')
 const dry=[]
 for(let j=0;j<D.m;j++){
  const v=D.start[1]+j*16
  if(v< -1312||v> -718)continue
  for(let i=0;i<D.n;i++){
   const u=D.start[0]+i*16,k=j*D.n+i
   if(u<694||u>1100||!wet[k])continue
   let hit=false
   for(let a=0,b=land.length-2;a<land.length;b=a,a+=2){
    const x=land[a],z=land[a+1],X=land[b],Z=land[b+1]
    if((z>v)!==(Z>v)&&u<x+(v-z)*(X-x)/(Z-z))hit=!hit
   }
   if(hit){
    wet[k]=0
    // Interpolate the beach apron down from the road on the west side.
    D.dem[k]=u>860&&v> -1165?Math.max(3,16-Math.round((u-860)*.48)):17
    dry.push(k)
   }
  }
 }
 const runs=[0]
 for(const bit of wet){
  if(((runs.length-1)&1)!==bit)runs.push(0)
  runs[runs.length-1]++
 }
 D.wet=runs
 ST.abai5={portLink,beachLink,west,out,rampId,refs,land,corrected:dry.length}
}
