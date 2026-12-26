// 법대로 20. Stepped massing and facade details are estimates. The B1 shops
// open to the pavement on the west side, below the upper residential deck.
const harbourStreet=(()=>{
 const {tower,shops}=D.harbour
 const owns=i=>i===tower||i===shops
 function sourceInfo(i){
  if(!owns(i))return ''
  return '<div class="facts"><b>속초 인트레빌하버뷰</b><p>동명동 287 · 법대로 20<br>지상 13층 · 지하 3층 · 사용승인 2019-04-15<br>'+
   (i===tower?'2~6층 오피스텔 · 7~13층 생활주택<br>본체 높이 약 40 m':'같은 건물의 도로변 지하 1층 상가 · 차니반점 B105호<br>2026년 10월 거리뷰의 GS25 간판을 표시했습니다. 상가 자료의 편의점 이름과 다릅니다.')+
   '<br>지도와 거리뷰에 맞춘 추정 모형입니다. 외곽 위치와 높이, 외벽 색, 창문과 간판 크기는 실측하지 않았습니다.</p></div>'
 }
 function shell(i){
  if(!owns(i))return false
  const b=D.buildings[i],h=b[4],base=roofs[i]-h,t=b[9]
  const wall=swatch('edece6'),ash=swatch('b4b7b8'),dark=swatch('525d65'),cap=swatch('a3aba1')
  const glass=['45606f','688292','597383','3d5664'].map(swatch)
  const level=i===tower?19.35:h,y=base+level
  const top=Array.from({length:b[13]},(_,k)=>[b[8][2*k],y,b[8][2*k+1]])
  const previous=glow
  glow=0
  join(top.map(([x,,z])=>[x,altitude(x,z)-.55,z]),top,i===shops?ash:wall)
  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)
  if(i===shops){
   const e=sectionOf(top,0),[p,bar,,windows]=facadeKit(i,e,base)
   const teal=swatch('00a8b2'),azure=swatch('006ba6'),red=swatch('a12d28')
   const step=e.l/9
   // The wall follows the grade. Keep each doorway at the local pavement.
   for(let j=0;j<9;j++){
    const u=(j-4)*step,w=step-.44
    const v=altitude(e.x+u*e.dx,e.z+u*e.dz)-base
    const gs=j===6,chani=j===3
    windows(u,v-.21,w,3.18,5,1,j%3)
    p(u-w*.5-.22,v-.42,.39,h-v+.4,wall,.16)
    bar(u,v+2.94,w+.1,1.02,gs?azure:chani?red:dark,.23)
    if(gs||chani){
     p(u,v+3.02,w,.85,gs?wall:red,.26)
     if(gs)for(const side of [-1,1])p(u+side*2.25,v+3.27,1.99,.26,teal,.28)
     board(e,u,base+v+3.04,gs?2.25:4.05,.81,.32,{index:i,venue:'shop',siteText:gs?'GS25':'차니반점',ink:gs?'#00699e':'#fff3d7'})
     bar(u,v+3.95,w+.24,.11,ash,.72)
    }
   }
   bar(0,h-.3,e.l,.31,wall,.25)
   for(let k=1;k<4;k++){
    const side=sectionOf(top,k)
    normalStrip(side,0,y-.3,side.l,.31,.11,wall)
   }
  }else{
   // The upper seven storeys are recessed above the wider office floors.
   const high=rect(731.4,base+h,-1958.35,25.8,13.7)
   join(high.map(([x,,z])=>[x,y,z]),high,wall)
   quad(...high,cap)
   function dress(face,start,pitch,count,upper){
    for(let j=0;j<face.length;j++){
     const e=sectionOf(face,j),w=e.l
     if(w<5)continue
     const [p,bar]=facadeKit(i,e,base)
     const n=max(1,round(w/(upper?4.2:3.85))),bay=(w-.46)/n
     for(let k=0;k<n;k++){
      const u=(k-(n-1)*.5)*bay
      if(k%3===0)p(u,start,bay-.12,pitch*count,ash,.035)
      for(let f=0;f<count;f++){
       const v=start+f*pitch
       p(u,v+.45,bay-.48,2.16,glass[(j*5+k+f*3)%4],.074)
       p(u+.25,v+.45,.086,2.16,ash,.098)
      }
     }
     for(let f=1;f<count;f++)p(0,start+f*pitch-.24,w,.27,ash,.105)
     bar(0,start+count*pitch-.35,w+.08,.35,upper?dark:ash,.22)
     if(!upper&&j!==5)p(0,.1,w,3.98,dark,.05)
    }
   }
   dress(top,4.35,3,5,false)
   dress(high,level,3,7,true)
   box(730.5,base+h,-1959,6.4,2.12,4.4,ash,0,6.4,4.4,dark)
  }
  glow=previous
  return true
 }
 return {owns,sourceInfo,shell}
})()
