// The two shops are indexed on B11678, behind B11677 on the same lot.
// Their shared frontage faces the station entrance. Only the toast shop
// wraps onto Iksan-daero. Store IDs and source wall records stay intact.
function stationEdge32(j){
 const b=D.buildings[11677],a=b[8]
 if(b[14]!=='창인동1가 11'||b[13]!==6||D.buildings[11678][14]!==b[14])throw Error('익산역 앞 점포 경계 변경')
 const e=sectionOf(Array.from({length:b[13]},(_,k)=>[a[k*2],0,a[k*2+1]]),j)
 if(abs(e.l-(j===0?14.63339:20.35670))>.005)throw Error('익산역 앞 점포 전면 길이 변경')
 return e
}
function stationTenant32(meta,j){
 const row=observed28.get(meta.idStore)
 if(meta.index!==11678||j!==1||!row||row[0]!==11678||row[1]!==1)return false
 const [,,siteText,u,y,w,h,ink,bg]=row,e=stationEdge32(0)
 const Y=roofs[11677]-D.buildings[11677][4]
 board(e,u*e.l,Y+y,e.l*w,h,.317,
  {...meta,streetShop27:true,observed28:true,host32:11677,edge32:0,siteText,ink,bg})
 return true
}
frontage28(11677,'창인동1가 11',[0,5],({j,W,H,wall,bar,label,ground,glass,doors,step})=>{
 const white='f4f3ed',green='12564f'
 function tiles(c,dir){
  for(const [i,t] of ['김','밥','천','국'].entries())
   label(t,c+dir*(.5-i%2)*1.074,3.745-floor(i/2)*.543,.895,.496,
    '#fffaf3',['#ba4b45','#336c94','#b09a37','#218164'][i])
 }
 if(j===5){
  // Return from the SE corner. The next bay has a closed shutter.
  // No names or extra store locations are inferred from the blurred end.
  const w=7.94,c=W*.5-w*.5,y=ground(c)
  glass(c,w-.125,y+.064,2.914,6,'445c58','647678')
  bar(c,3.025,w,H-3.025,white,.147)
  bar(c,2.886,w,.134,green,.447)
  wall(c,1.26,w-.13,.09,'a34234',.154)
  for(let k of [-1,1])bar(c+k*w*.482,y,.133,2.857,'b2995b',.167,.08)
  label('석봉토스트',c+.171*w,3.382,w*.447,.622,'#a22227')
  tiles(c-.269*w,1)
  for(let k=0;k<4;k++)bar(c+w*(.39-k*.26),H-.085,.16,.071,'c6c7bd',.369)
  const d=5.96,m=c-w/2-d/2
  wall(m,y-.365,d,3.294-y,'858581')
  for(let k=0;k<25;k++)wall(m,y+.048+k*.108,d,.016,'666968',.098)
  bar(m,2.925,d,1.27,'e8e7df',.124)
  for(let k of [-1,1])bar(m+k*(d*.5-.075),y,.146,2.891,'b39868',.178)
  return
 }
 for(const [u,c,a] of [[W*.25,'d32c47','303b42'],[-W*.25,white,green]]){
  const y=ground(u)
  glass(u,W*.492,y+.051,2.917,4,'4a4f4d',u>0?'574c40':'747776')
  bar(u,3.025,W*.498,H-3.025,c,.147)
  bar(u,2.886,W*.496,.134,a,.456)
  doors(u,y+.039,1.34,'807e74')
  step(u,1.67)
 }
 for(let k=0;k<15;k++)for(let i=0;i<2;i++){
  if(k>5&&k<9)continue
  wall(W*(.028+k*.031),.412+i*.232,.103,.112,'dfddd3',.161)
 }
 wall(-.25*W,1.259,W*.48,.09,'a34234',.154)
 tiles(-.376*W,1)
 for(let k=0;k<4;k++)bar(-W*(.065+.12*k),H-.085,.163,.071,'c6c7bd',.376)
})
