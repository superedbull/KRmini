// Local coordinates in metres. Public records supply storeys, the visible
// front and roof silhouettes are modelled from the street and sky observations.
function localParts(i,base){
 const [,,x,z,,,,,,,,,a]=D.buildings[i]
 const pt=(u,v,h)=>[x+cos(a)*u-sin(a)*v,base+h,z+sin(a)*u+cos(a)*v]
 const put=(u,v,h,L,W,H,m,cap=m)=>box(...pt(u,v,h),L,H,W,m,a,L,W,cap)
 return [pt,put]
}
function cinemaHall(i,face,y,h){
 const B=y-h,[pt,put]=localParts(i,B)
 const ivory=swatch('e7e5de'),sand=swatch('c5bcb1'),copper=swatch('a66d57'),sun=swatch('cc9679'),slit=swatch('716b62')
 landmarkShell(i,face,y,h,ivory,sand)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  const corner=j>=2&&j<=5,front=j===6,east=j===1
  const at=(u,v,d)=>[e.x+u*e.dx+d*e.dz,B+v,e.z+u*e.dz-d*e.dx]
  const strip=(u,v,a,z,d,r,m)=>{
   const s=.5*r/hypot(u-a,v-z),du=(v-z)*s,dv=(a-u)*s
   quad(at(u+du,v+dv,d),at(a+du,z+dv,d),at(a-du,z-dv,d),at(u-du,v-dv,d),m)
  }
  b(0,h-.31,w,.51,porcelain,.31)
  const n=ceil(w/4.8)
  for(let l=0;l<4;l++){
   const v=.24+l*4.64
   c(0,v,w,l===0?3.89:3.16,ceil(w/1.58),2,l<1?2:0)
   if(!corner)for(let k=0;k<n;k++)b(w*(k/n-.5),v-.14,.31,4.31,ivory,.23)
   b(0,v+3.97,w,.57,porcelain,.25)
  }
  if(!front&&!east&&!corner){
   for(let v=21;v<41;v+=3.21)p(0,v,w,.05,sand)
   continue
  }
  for(let v=18.51;v<44;v+=1.62)p(0,v,w,.03,sand)
  for(let k=0;k<n;k++)p(w*(k/n-.5),30,.033,23,sand)
  // Rising perforated screen connects both faces through a curved return.
  function lower(u){
   if(corner)return 20.3
   const dist=front?u+w/2:w/2-u
   return 9.4+10.9*clamp(1-(dist-3)/20,0,1)
  }
  const bays=ceil(w/1.7)
  for(let k=0;k<bays;k++){
   const a=w*(k/bays-.5),b=a+w/bays,v=lower(a),z=lower(b)
   for(let r=0;r<3;r++){
    const dh=r*1.59
    strip(a,v+dh,b,z+dh,.47,.094,copper)
    strip(a,v+dh,b,z+dh+1.59,.481,.107,copper)
    strip(a,v+dh+1.59,b,z+dh,.491,.094,sun)
   }
   strip(a,v,a,v+4.77,.5,.111,copper)
   strip(a,v+4.77,b,z+4.77,.48,.16,copper)
  }
  b(0,32,w,11.78,sand,.336)
  const tiles=ceil(w/3.36)
  for(let row=0;row<6;row++)for(let k=0;k<tiles;k++){
   const u=w*((k+.5)/tiles-.5),v=33.05+row*1.86,r=w/tiles*.467
   const A=at(u-r,v,.36),C=at(u+r,v,.36),E=at(u,v-.14,.865)
   tri(A,E,C,slit);tri(A,at(u,v+.63,.36),E,ivory);tri(C,E,at(u,v+.63,.36),sand)
  }
  if(front){
   b(29.3,30.6,23.7,13.1,grey,.92)
   for(let l=0;l<24;l++)b(29.3,30.67+l*.546,23.78,.135,ivory,1.19)
   t(-12.7,38.18,28.4,3.38,'cinema',1.12)
   for(const [pos,L,s,bg,fg] of [[-29,9.3,'SUBWAY','#087941','#ffdf4a'],[-14.8,6.2,'광장약국','#d9592d','#fff'],[7.3,8,'kt','#393d40','#fff']]){
    letter(i,e,pos,B+3.34,L,1.09,s,bg,fg,.39)
    b(pos,3.27,L,.12,steel,.87)
   }
   letter(i,e,14.8,B+14.61,9.2,1.12,'쿠우쿠우   3F',null,'#a34833',.43)
  }
 }
 put(-28,0,44,31,34,.6,sand,roofB)
 put(-28,-3,44.6,26,24,1.4,ivory)
 put(10,-12,44,53,8,3.35,grey,porcelain)
 for(const u of [-39,35]){
  put(u,-9.9,44,8.12,12.67,3.38,sand)
  for(let k=0;k<6;k++)put(u,-15+k*2.04,47.38,7.1,1.45,.31,swatch('41535c'))
 }
 for(const u of [-3,23]){
  put(u,7.4,44,21,10,.67,sand,swatch('718260'))
  for(let k=0;k<8;k++)put(u-8.4+k*2.37,6.45,44.68,1.51,1.77,.51,swatch('586d46'))
 }
 // Glass triangle over the stair on the public forecourt.
 for(let s of [-1,1]){
  quad(pt(31,21,.12),pt(31+s*4,25,.12),pt(31+s*4,31,.12),pt(31,27,2.65),swatch('539193'))
  tri(pt(31,27,2.65),pt(31+s*4,31,.12),pt(31,33,.12),swatch('648a8d'))
 }
}
function raumTower(i,face,y,h){
 const B=y-h,[pt,put]=localParts(i,B)
 const stone=swatch('e8e5de'),cream=swatch('dfd1c6'),char=swatch('3e414c'),slate=swatch('595d67')
 // Leave the undercroft open. The lift lobby and piers touch the ground.
 landmarkShell(i,face,y,h,stone,porcelain,B+4.08)
 put(0,2.55,4.02,31,13.1,.11,slate)
 put(-6.1,-8.95,4.02,9.8,9.9,.11,slate)
 put(-5,-6.7,-.48,6,9.7,5.46,char)
 for(let u of [-14.68,-8.17,-1.15,6.01,14.65])for(let v of [-3.34,8.2])
  put(u,v,-.91,.66,.76,5.91,slate)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  const long=j===6,tip=j===2,wing=j===4||j===5||j===7
  b(0,4.08,w,3.62,char,.24)
  b(0,4.08,w,.17,steel,.38)
  const n=long?10:wing||tip?3:2
  for(let k=0;k<n;k++){
   const u=w*((k+.5)/n-.5),broad=long||tip&&k===0||j===5&&k===1
   if(k%3===1)p(u,7.61,w/n,33.3,cream)
   if(k===0&&!long&&!tip)p(u,7.61,w/n,13.38,slate)
   if(long&&k%2===0)b(u-w/(2*n),7.51,.39,33.71,porcelain,.44)
   for(let f=0;f<=11;f++){
    const v=5.31+f*3.04
    if(tip&&f>=10)continue
    const L=min(w/n*.81,broad?2.76:k===0?.96:1.36)
    if(broad){
     b(u,v-.27,L+.23,2.39,porcelain,.27)
     c(u,v-.09,L,2.02,3,2,1,.289)
     b(u,v-.24,L+.24,.14,porcelain,.48)
    }else{
     p(u,v,L+.17,k===1?.9:1.37,porcelain,.263)
     c(u,v+.08,L,k===1?.72:1.21,k===1?2:1,1,1,.294)
    }
   }
  }
  b(0,h-.31,w,.36,porcelain,.33)
  if(tip){
   letter(i,e,0,y-3.92,6.43,1.56,'RAUM',null,'#323943',.59)
   letter(i,e,0,y-5.12,6.7,.85,'배산라움엘포레',null,'#394450',.58)
   b(0,4.02,9.47,.22,steel,1.96)
  }
 }
 put(-5.7,-7,h,7.63,8.7,1.09,stone)
 for(let u of [-11.2,-3.75,4.15,11.18]){
  put(u,5.8,h,6.89,4.38,.3,slate)
  for(let j=-2;j<=2;j++)put(u+j*1.35,5.8,h+.31,1.28,4.21,.08,swatch('415368'))
 }
 put(1.6,-10,.08,1.6,2.63,2.14,silverPaint)
 put(1.6,-10,1.35,1.65,2.69,.66,steel)
 put(1.6,-10,2.21,2.14,3.1,.22,char)
}
function campusStore(i,face,y,h){
 const B=y-h,low=i===29445,clinic=i===29440
 landmarkShell(i,face,y,h,low?inkStone:swatch('cec8bd'),roofB)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  if(w<2)continue
  const front=j===(low?1:clinic?4:0)
  for(let l=0;l<(low?2:4);l++){
   c(0,l*h/(low?2:4)+.31,w-.73,l===0?3.03:1.86,ceil(w/1.81),2,low?2:1)
  }
  if(!front)continue
  if(!low){
   const u=(clinic?-1:1)*(w*.5-1.41)
   b(u,0,2.82,h+.58,swatch('aaa59e'),.41)
   c(u,.17,1.63,h-.61,2,8,2,.425)
   b(0,h-.21,w,.34,grey,.37)
  }
  const signs=clinic?[[0,9.13,8.63,'원광유도관','#226d67'],[0,6.25,9.24,'인연의원','#fbfafa'],[0,3.08,8.26,'T world','#f1f2f3']]:
   low?[[0,3,w*.97,'쥬씨차얌','#d7533d']]:[[0,9.92,8,'운전면허','#457694'],[0,6.45,7,'PC','#534d5b'],[1.4,3.16,5.2,'한솥','#35332a'],[-3.24,3.16,3.9,'DESSERT 39','#433531']]
  for(let [u,v,l,s,bg] of signs)letter(i,e,u,B+v,min(l,w-.1),1.26,s,bg,bg.startsWith('#f')?'#213f55':'#fff',.613)
 }
}
