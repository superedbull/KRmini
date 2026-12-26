// Exterior sketches, not surveyed elevations. Use the registered polygons,
// heights and storeys. Window sizes, roof sections and colours are estimates.
// https://www.yrhresort.com/images/contents/sight_img02.png
// https://www.allmytour.com/products/8569
// https://www.hotelscombined.co.kr/Hotel/Sea_Cruise_Hotel.htm
const stayIds=[5062,5048,7601].filter(i=>{
 const b=D.buildings[i]
 if(i===7601)return b?.[1]==='씨크루즈호텔 속초'&&b[13]===4
 if(b?.[14]!=='금호동 610-20')return false
 return i===5062?b[1]==='영랑호리조트'&&b[13]===28:
  b[13]===4&&hypot(b[2]+647.81,b[3]+2055.72)<1
})
const stayPaint={
 ivory:swatch('f5f0e7'),rose:swatch('ad9284'),buff:swatch('e2d5c5'),
 blue:swatch('547088'),shadow:swatch('343f50'),smoke:swatch('465163'),
 metal:swatch('888b95'),chalk:swatch('fcfbf6'),warm:swatch('d3b687')
}
function stayModels(){
 const m=stayPaint,previousGlow=glow
 glow=0
 for(const id of stayIds){
  const b=D.buildings[id],x=b[2],z=b[3],g=altitude(x,z),h=b[4],a=b[12]
  const at=y=>Array.from({length:b[13]},(_,j)=>[b[8][2*j],g+y,b[8][2*j+1]])
  const ground=at(0),edge=j=>sectionOf(ground,j)
  function cap(y,col){
   const p=at(y),t=b[9]
   for(let i=0;i<t.length;i+=3)tri(p[t[i]],p[t[i+1]],p[t[i+2]],col)
  }
  function shell(podium,top,lower,upper){
   join(ground.map(([u,v,w])=>[u,min(v-.3,altitude(u,w)-1.25),w]),at(podium),lower)
   join(at(podium),at(top),upper)
   cap(top,m.metal)
  }
  function pane(e,u,y,w,H,d=.06){
   const lit=hashUnit(round(y*157+u*71+e.x*13))<.095
   glow=lit?.8:0
   segmentPanel(e,u,y,w,H,lit?m.warm:m.blue,d)
   glow=0
  }
  // The adjoining east-side outline is consistent with the photographed
  // porte-cochère. Its parcel matches, but the register gives no use or name.
  if(id===5048){
   join(at(h-.48),at(h),m.rose)
   cap(h,m.buff)
   quad(...at(h-.48),m.shadow,1,1)
   for(const [u,,w] of ground){
    const X=mix(x,u,.82),Z=mix(z,w,.83),y=min(g,altitude(X,Z))-.4
    box(X,y,Z,.62,g+h-.45-y,.62,m.rose,a)
   }
   continue
  }
  if(id===5062){
   // One lobby, eighteen balcony rows, then the round observation floor.
   const pod=4.4,top=h-6,n=b[5]-2,pitch=(top-pod-.96)/n
   shell(pod,top,m.rose,m.ivory)
   for(let j=0;j<ground.length;j++){
    const e=edge(j)
    if(e.l<2.3)continue
    const main=e.l>12
    segmentPanel(e,0,g+.25,e.l*.83,3.33,m.shadow)
    if(main){
     // Preserve the stepped corners. The balconies have a central pier,
     // paired doors, a rail and shallow projecting floor slabs.
     segmentPanel(e,0,g+pod,6.65,pitch*n,m.shadow)
     normalStrip(e,0,g+pod,.34,pitch*n,.63,m.buff)
     for(const u of [-3.46,3.46])normalStrip(e,u,g+pod,.3,pitch*n,.66,m.ivory)
     for(let k=-3;k<=3;k++)segmentPanel(e,k*1.51,g+.25,.12,3.33,m.buff,.1)
    }
    for(let r=0;r<n;r++){
     const y=g+pod+pitch*r
     if(main){
      for(const s of [-1,1]){
       pane(e,s*5.23,y+.86,1.61,1.59)
       pane(e,s*1.56,y+.15,2.18,2.05,.11)
      }
      normalStrip(e,0,y,6.79,.23,.72,m.buff)
      segmentPanel(e,0,y+.32,6.54,.64,m.smoke,.68)
      segmentPanel(e,0,y+.99,6.56,.09,m.ivory,.7)
     }else pane(e,0,y+.84,min(e.l*.59,1.58),1.62)
    }
    normalStrip(e,0,g+top-.97,e.l,.97,.29,m.buff)
   }
   const drum=(y,t,R,S,c)=>{
    const lower=ring(x,g+y,z,R,R,28),upper=ring(x,g+t,z,S,S,28)
    join(lower,upper,c);hull(upper,c)
   }
   drum(top,h-4.62,10.6,10.6,m.buff)
   drum(h-4.62,h-2.48,10.4,10.4,m.blue)
   for(let j=0;j<28;j++){
    const t=j*TAU/28
    box(x+10.4*cos(t),g+h-4.62,z+10.4*sin(t),.32,2.14,.33,m.ivory,t)
   }
   drum(h-2.48,h-1.87,10.94,10.94,m.buff)
   drum(h-1.87,h,6.85,6.85,m.ivory)
   continue
  }

  // Cheongchohoban-ro runs along edge 3. The two sail frames share its
  // western end (vertex 0). Do not extend them onto the hotel next door.
  const pod=13.6,top=h-8.9,n=b[5]-3,pitch=(top-pod)/n
  shell(pod,top,m.buff,m.smoke)
  for(let j=0;j<4;j++){
   const e=edge(j),L=e.l
   for(const [y,H] of [[.18,4.3],[6.5,3.5],[11.29,1.92]]){
    segmentPanel(e,0,g+y,L-.48,H,m.shadow)
    const count=round(L/1.55)
    for(let k=1;k<count;k++)segmentPanel(e,L*(k/count-.5),g+y,.1,H,m.metal,.1)
    segmentPanel(e,0,g+y+H*.59,L-.48,.1,m.metal,.11)
   }
   if(j===3)board(e,-2,g+4.67,13.1,1.49,.18,{siteText:'SEA CRUISE HOTEL',ink:'#94611c'})
   if(j===1||j===2){
    // The unphotographed portion of the rear is kept simple.
    for(let k=0;k<n;k++){
     const y=g+pod+k*pitch
     segmentPanel(e,0,y,L,.32,m.metal)
     for(let s of [-1,1])segmentPanel(e,L*s*.295,y+.34,L*.36,pitch-.34,m.metal)
    }
    segmentPanel(e,0,g+pod,4.3,top-pod,m.shadow,.11)
    continue
   }
   const dir=j===0?1:-1,fromTip=d=>dir*(d-L/2)
   const p=(d,y,out=.19)=>[e.x+fromTip(d)*e.dx+out*e.dz,g+y,e.z+fromTip(d)*e.dz-out*e.dx]
   // Two parallel diagonal borders cut across all seventeen guest floors.
   const inner=t=>max(0,L*(.42-.57*t)),outer=t=>min(L,L*(1.21-.75*t))
   for(let r=0;r<n;r++){
    const t=r/n,v=(r+1)/n,y=pod+r*pitch
    quad(p(inner(t),y),p(inner(v),y+pitch),p(outer(v),y+pitch),p(outer(t),y),m.chalk,1,dir)
    normalStrip(e,0,g+y,L,.24,.15,m.metal)
    const start=j===0?8.4:0,count=j===0?8:12,step=(L-start)/count
    for(let k=0;k<count;k++){
     const d=start+(k+.5)*step,u=fromTip(d)
     const bright=d>inner(t+.5/n)&&d<outer(t+.5/n)
     pane(e,u,g+y+.67,step*(bright?.66:.77),bright?1.58:2.24,.25)
     if(!bright){
      segmentPanel(e,u,g+y+.17,step-.15,.58,m.shadow,.29)
      segmentPanel(e,u,g+y+.76,step-.15,.09,m.metal,.3)
      segmentPanel(e,u+dir*step*.46,g+y,.27,pitch,m.buff,.31)
     }
    }
   }
   normalStrip(e,0,g+top-.21,L,.57,.38,m.metal)
   const run=j===0?10.85:13.45
   for(let k=0;k<4;k++){
    const d=.44+run*k/4
    normalStrip(e,fromTip(d),g+top,.67,(h-top)*(1-k/4)-(k?.38:0),.68,m.chalk,-.48)
   }
   stroke3(p(.44,h-.43,0),p(.44+run,top,0),.43,m.chalk,5)
   if(j===0){
    board(e,fromTip(4.1),g+top-6.5,4.4,2.85,.35,{siteText:'SCH',ink:'#43424b'})
    board(e,fromTip(4.1),g+top-8.35,7.1,1.7,.35,{siteText:'씨크루즈',ink:'#43424b'})
    board(e,fromTip(4.1),g+top-9.94,4.1,1.5,.35,{siteText:'호텔',ink:'#43424b'})
   }
  }
  box(x,g+top,z,14,6.6,9,m.metal,a,14,9,m.buff)
  for(const u of [-10,10])for(const v of [-7,7]){
   const X=x+u*cos(a)-v*sin(a),Z=z+u*sin(a)+v*cos(a)
   box(X,g+top,Z,2.4,1.35,2.1,m.metal,a)
   disk(X,g+top+1.38,Z,.71,.71,m.smoke,8)
  }
 }
 glow=previousGlow
}
