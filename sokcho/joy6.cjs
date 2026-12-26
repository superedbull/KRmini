// Joyang-ro: two staggered junctions beside Buyoung 201. See joy6.md.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,head=i=>R[i][2].slice(0,2),tail=i=>R[i][2].slice(-2)
 const lane=tail(787),signal=head(788)
 if(ST.joy6||String(lane)!=='-26.7,830.85'||String(signal)!=='-5.03,833.9'||
   String(tail(890))!==String(lane)||String(tail(863))!==String(signal)||
   !ST.points.some(([k,x,z])=>k==='traffic_signals'&&x===signal[0]&&z===signal[1])||
   D.buildings[14190][1]!=='부영아파트 201동'||D.buildings[15661][14]!=='조양동 978-1')
  throw Error('부영2단지 앞 재확인')
 // The mainline has two lanes per direction. Do not pull R890 and R863
 // into one cross. The western alley joins before the pedestrian crossing.
 const link=R.length,reserved={}
 R.push(['secondary','조양로',[...lane,...signal],4,0,14.4])
 for(const id of [817,787,788,863]){
  const [,,,n,,raw]=R[id]
  reserved[id]=[n,raw]
  widths[id]=id===863?7.4:14.4
 }
 // Preserve the east end of route 92 at R1838. Route 153 starts there.
 const stop=R[788][2].indexOf(237.9)
 const east=R[788][2].slice(0,stop+2)
 if(stop!==6||String(east)!==String(ST.routes[92][4])||
  String(ST.routes[123][4])!==String(R[787][2])||String(head(787))!==String(tail(817))||
  String(east.slice(-2))!==String(ST.routes[153][4].slice(0,2)))throw Error('조양로 차량 기준점 재확인')
 const line=[],tags=[]
 for(const r of [817,787,link,788]){
  const p=r===788?east:R[r][2]
  line.push(...p.slice(line.length?2:0))
  for(let j=2;j<p.length;j+=2)tags.push(r+1)
 }
 ST.routes[92][4]=line
 const trees=[]
 for(const s of [-1,1])for(let j=0;j<9;j++){
  const x=14+11.6*j+(s===1?3:0),z=838.6+.15*(x-28.71)+s*8.91
  trees.push([x,z])
  ST.points.push(['avenue',x,z,.149,s,'joy6'])
 }
 ST.joy6={link,links:[link],reserved,refs:{92:tags},merged:[123],lane,signal,trees}
}
