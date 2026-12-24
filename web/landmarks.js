// Separate landmark envelopes — dimensions not in the GIS are visual estimates.
function landmarkWall(x,z,a,l){return {x,z,dx:cos(a),dz:sin(a),a,l}}
function letter(i,e,u,y,w,h,label,bg,ink='#ffffff',out=.44){
 board(e,u,y,w,h,out,{index:i,siteText:label,bg,ink})
}
function landmarkShell(i,face,y,h,m,top,soffit=null){
 const b=D.buildings[i],t=b[9],r=[]
 for(let j=0;j<b[8].length;j+=2)r.push([b[8][j],y,b[8][j+1]])
 join(face.map(([x,,z])=>[x,soffit??min(altitude(x,z)-.7,y-h-.5),z]),face,m)
 for(let j=0;j<t.length;j+=3)tri(r[t[j]],r[t[j+1]],r[t[j+2]],top)
}
function stationHall(i,face,y,h){
 const B=y-h,silver=swatch('d6d8d8'),dark=swatch('273f5c'),panel=swatch('637f92')
 landmarkShell(i,face,y,h,pearl,silver)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  if(w<.7)continue
  b(0,h-.33,w,.59,silver,.37)
  if(j>2&&j<13){
   c(0,1,w,7.8,ceil(w/1.65),3,2)
   c(0,9,w,8.59,ceil(w/1.53),4,1)
   b(0,8.83,w,.51,porcelain,.59)
   b(-w*.48,-.1,.31,17.96,sill,.33)
  }else for(let v of [2.8,6.7,11.2,14.2])c(0,v,w*.92,1.91,ceil(w/1.81),1,1)
 }
 const H=railHeight(-3613,2399)+8.05
 function part(u,v,height,L,W,T,material,cap=material){
  const [x,z]=stationXY(u,v);box(x,H+height,z,L,T,W,material,railAxis,L,W,cap)
 }
 // Concourse over the operating tracks and narrow enclosed west footbridge.
 part(-47,0,-.92,96,39,1.14,coolSlate)
 part(-47,0,.22,96,38.2,8.93,panel)
 for(const side of [-1,1]){
  const [x,z]=stationXY(-47,19.13*side),e=landmarkWall(x,z,railAxis+(side>0?PI:0),96)
  const [p,b,t,c]=facadeKit(i,e,H)
  c(0,1,95.9,6.8,45,3,1)
  b(0,4.36,96,.24,silver,.31)
  for(let u=-46;u<48;u+=5.3)b(u,.55,.135,7.8,porcelain,.43)
 }
 part(-47,0,9.07,99,42,.71,silver,porcelain)
 for(let u=-94;u<2;u+=1.91)part(u,0,9.79,.064,41.94,.071,silverPaint)
 // Covered access fingers, looking north from the overhead hall.
 for(let u of [-17,-33,-50,-66,-82]){
  part(u,-36,-1.13,7.4,34,1.42,grey)
  part(u,-36,.21,7.35,34,3.29,panel)
  part(u,-36,3.48,8.04,34.6,.38,porcelain)
  for(let j=0;j<7;j++)part(u,-53-j*1.14,-1.24-j*.52,6.47,1.16,.66,sill)
 }
 part(-151,0,-1,113.7,6.91,1.18,steel)
 part(-151,0,.18,113.7,6.83,3.39,panel)
 part(-151,0,3.57,114.2,7.58,.32,silver)
 for(let u=-205;u< -94;u+=3.1)part(u,0,.16,.18,7.06,3.54,porcelain)
 for(let u of [-199,-175,-144,-119])part(u,0,-10,1.54,5.29,9.12,grey)
 part(-211,0,-9.6,10,13.6,14.2,silver)
 // Deep navy elevated eastern entrance and glazed double-height landing.
 const [x,z]=stationXY(36,.1),e=landmarkWall(x,z,railAxis+PI/2,37)
 const [p,b,t,c]=facadeKit(i,e,B)
 b(0,9,36,10.67,dark,14,-14.05)
 b(0,19.63,37,.38,porcelain,15,-14)
 b(0,8.9,36.51,.46,silver,15,-14)
 for(let j=-8;j<=8;j++)p(j*2.09,9,.09,10.6,steel,.071)
 for(let v of [9.45,12.49,16.1,19.32])p(0,v,36,.085,silverPaint,.077)
 letter(i,e,0,B+14.3,16.9,4.28,'익 산 역',null,'#ffffff',.24)
 letter(i,e,0,B+11.2,18.8,1.69,'Iksan Station  益山驛',null,'#f6fbff',.245)
 b(0,-.4,31,9,steel,8,-11)
 c(0,.18,30.94,8.42,17,3,1,-2.91)
 for(let u of [-16,16])b(u,-.49,.85,9.57,aluminium,.91,-1.25)
 b(0,4.7,32.89,.29,porcelain,4.8,-3.1)
 for(let n=0;n<6;n++)b(0,n*.131,33.7-n*.48,.139,sill,.56,.21-n*.56)
 // Roof plant and the arrival square on the east.
 for(const s of [-1,1]){
  part(14,s*35,B+18.74-H,12.45,26,.18,silver)
  part(15,s*38,B+18.92-H,4.1,15,.6,panel)
  for(let n=0;n<6;n++)part(15,s*(32+n*2.35),B+19.52-H,3.91,.19,.13,silverPaint)
 }
 part(15,0,B+20.1-H,8,8,.35,dark)
 for(let j=0;j<12;j++){
  const a=TAU*j/12,[x,z]=stationXY(51+cos(a)*15,-35+sin(a)*20)
  box(x,altitude(x,z)+.4,z,2.46,.24,.52,walnut,railAxis+a+PI/2)
  for(let k of [-1,1])box(x+.81*k*sin(a+railAxis),altitude(x,z)-.1,z-.81*k*cos(a+railAxis),.2,.54,.3,steel)
 }
 for(let [u,v] of [[72,67],[70,-73]]){
  const [x,z]=stationXY(u,v),g=altitude(x,z)
  box(x,g+3.21,z,2.4,.27,15.4,steel,railAxis,2.42,15.4,railRoof)
  for(let s of [-6,0,6]){
   const [X,Z]=stationXY(u,v+s)
   box(X,g-.75,Z,.26,4,.26,silverPaint)
  }
 }
 // Underpass portal. Actual depth and internal ramp are not surveyed.
 const [tx,tz]=stationXY(61,0),te=landmarkWall(tx,tz,railAxis+PI/2,19)
 const ty=altitude(tx,tz)
 normalStrip(te,0,ty-.42,19.3,4.38,2.5,sill,-2.55)
 for(let d of [-4.6,4.6])segmentPanel(te,d,ty-.12,8.47,3.49,fanBlack,.05)
 normalStrip(te,0,ty+3.96,20.2,.37,2.94,porcelain,-2.56)
 for(let j=0;j<3;j++)segmentPanel(te,0,ty+3.97+j*.096,19,.045,steel,.43)
}
function policeHall(i,face,y,h){
 const B=y-h,wall=swatch('d8d4ce'),edge=swatch('a19f9a'),policeBlue=swatch('176295'),isMain=i===27089
 landmarkShell(i,face,y,h,wall,isMain||i===27090?roofB:frostTrim)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  b(0,h-.23,w,.33,edge,.22)
  if(w<3)continue
  if(i===27091){
   c(0,.03,w,4.12,ceil(w/1.35),2,1)
   b(0,4.15,w,1.12,policeBlue,.66)
   if(j===3)letter(i,e,0,B+4.22,10,.91,'익산경찰서',null,'#ffffff',.74)
   continue
  }
  if(i===27084||i===27085){
   b(0,3.04,w,1.03,policeBlue,.275)
   c(0,.69,w*.83,2.24,ceil(w/2),1,1)
   if(j===17||j===9)letter(i,e,0,B+3.16,min(7.71,w*.82),.8,'종합민원실',null,'#ffffff',.315)
   continue
  }
  const bays=max(1,round(w/3.7)),floors=isMain?5:3
  for(let k=0;k<bays;k++){
   const u=((k+.5)/bays-.5)*w,d=w/bays
   if(isMain&&j===1&&abs(u)<7.4){c(u,.25,d,h-1.2,2,10,1);continue}
   if(j===1)b(u,1,d*.86,h-2,edge,.129)
   for(let l=0;l<floors;l++){
    const v=l*h/floors
    c(u,v+.93,d*.702,2.16,2,1,2,.166)
    b(u,v+.81,d*.755,.144,porcelain,.302)
   }
  }
  if(isMain&&j===1){
   for(let u of [-8,8])b(u,.4,.78,h-.41,porcelain,.49)
   b(0,h-3.52,17.2,3.9,wall,.63)
   letter(i,e,0,y-3,14.3,2.59,'익 산 경 찰 서',null,'#263c51',.73)
   b(0,h+.2,19.1,.28,silverPaint,.95)
   for(let u of [-21,19])b(u,h-.13,21.6,1.06,porcelain,14.2,-14.26)
  }
 }
 if(!isMain)return
 const x=-4140,z=910
 box(x,y,z,10,2.4,7,sill,.321,10,7,roofB)
 for(let j=0;j<3;j++){box(x+3*j,y+2.38,z+1*j,2.2,.86,2,grey,.32);disk(x+3*j,y+3.25,z+j,.72,.72,steel,12)}
 box(x-6,y,z,.22,10,.22,steel)
 for(let j=0;j<3;j++)box(x-6,y+6+j*1.1,z,2.7,.075,.13,steel,.32)
 const gate=landmarkWall(-4109.8,1016.4,PI+.32,16),g=altitude(gate.x,gate.z)
 for(let u of [-6.1,6.1])normalStrip(gate,u,g-.52,.83,6.16,1.1,gold)
 normalStrip(gate,0,g+5.32,15.31,1.59,1.27,porcelain)
 normalStrip(gate,0,g+4.96,14.24,.52,1.18,steel)
 letter(i,gate,0,g+5.56,8.2,1.16,'익산경찰서',null,'#213748',1.33)
 letter(i,gate,0,g+4.99,7.3,.4,'IKSAN POLICE STATION',null,'#ffffff',1.22)
}
function emartIksan(i,face,y,h){
 const B=y-h,tile=swatch('a76e60'),rose=swatch('ad8076'),rib=swatch('c5a487'),matte=swatch('847679')
 landmarkShell(i,face,y,h,tile,swatch('b5bab0'))
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j),w=e.l,[p,b,t,c]=facadeKit(i,e,B)
  const grade=min(-.06,altitude(e.x,e.z)-B-.25)
  if(grade<-.16){
   c(0,grade,w,.18-grade,ceil(w/1.93),2,2)
   b(0,.01,w,.14,steel,.33)
  }
  const corner=j<7||j===17
  b(0,h-.52,w+.12,.77,creamAsh,1.08)
  if(corner){
   c(0,.14,w+.06,h-1.2,max(1,round(w/1.5)),9,1)
   for(let v of [4.7,11.61,17.7,23.44]){
    for(let l=0;l<5;l++)b(0,v+l*.323,w+.19,.18,rib,.49)
   }
   b(0,4.52,w+.17,.37,porcelain,1.41)
   continue
  }
  c(0,.11,w,4.26,ceil(w/2.02),2,2)
  p(0,4.51,w,h-5.12,rose)
  for(let v of [4.3,10.68,16.4,22.1])b(0,v,w,.32,rib,.175)
  const n=max(1,round(w/8.31))
  for(let m=0;m<n;m++){
   let u=w*((m+.5)/n-.5),size=w/n
   if(m%4!==0&&w>12){
    for(let v of [13.4,19.16])p(u,v,size*.84,1.77,inkStone,.1)
    if(m%3===1)for(let k=-10;k<=10;k++)p(u+k*size*.03,11.36,.145,10.32,matte,.134)
   }
   b(u-size*.5,.21,.48,21.7,tile,.24)
  }
  if(j===7||j===16){
   const u=(j===7?1:-1)*(w*.5-13.4)
   b(u,12.2,23.82,12.19,swatch('f2b527'),.44)
   letter(i,e,u,15.26+B,20.5,6.23,'emart',null,'#383639',.54)
   const t0=j===7?w*.5-7:-w*.5+7
   b(t0,3.09,11.5,1.52,swatch('47362d'),.41)
   letter(i,e,t0,B+3.12,6.5,1.41,'emart',null,'#ffca2b',.51)
  }
 }
 const a=.451
 function pt(u,v){return [-2519+u*cos(a)-v*sin(a),3489+v*cos(a)+u*sin(a)]}
 function part(u,v,r,w,d,h,m){const [x,z]=pt(u,v);box(x,y+r,z,w,h,d,m,a)}
 for(let v of [-49,-31,-13,5,23,41]){
  part(0,v,.045,40,10,.056,swatch('86a17c'))
  for(let k=-8;k<=8;k++)part(k*2.5,v,.106,.092,10,.027,white)
  part(0,v,.108,40,.118,.034,porcelain)
  for(let s of [-1,1])for(let k=0;k<16;k++){
   const seed=hashUnit(k*505+v*29+s*312)
   if(seed>.112)continue
   const [x,z]=pt((k-7.5)*2.5,v+2.53*s)
   box(x,y+.25,z,4.44,.74,1.81,cars[k%cars.length],a+PI/2)
   box(x,y+.99,z,3.23,.72,1.77,autoGlass,a+PI/2,2.22,1.69,cars[k%cars.length])
  }
 }
 for(let u of [-26.8,26.8])for(let v of [-40,-22,-4,14,32])part(u,v,.049,4.6,15,.05,swatch('819679'))
 part(-7,52,.06,38,7,3.14,slate);part(-7,52,3.19,38.47,7.64,.35,sill)
 for(let k=-2;k<=2;k++)part(k*6-7,52,3.58,5,4,.17,coolSlate)
 const sign=landmarkWall(-2554.3,3556.3,PI+.45,3.64),g=altitude(sign.x,sign.z)
 normalStrip(sign,0,g-.25,3.44,8,.46,steel)
 for(let [v,text,bg,ink] of [[6.1,'emart','#ffbe19','#383332'],[4.65,'ELECTRO MART','#19779c'],[3.2,'주차장  P','#f0ece2','#222b33']])letter(i,sign,0,g+v,3.44,1.44,text,bg,ink,.5)
}
