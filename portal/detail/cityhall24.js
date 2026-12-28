// NGII 35604029 B0014114 #7CF & #7AB. Keep the former records available
// to the address ledger. Exclude superseded geometry within the civic site.
function retireCivic24(){
 for(const [id,stamp] of [[21829,460137662],[21832,3915077893],[21833,4116974127],
  [21834,3146651991],[21837,1894264352],[21854,3656046048]]){
  const b=D.buildings[id]
  if(!b||F.shops[id]?.length||[...JSON.stringify(b)].reduce((a,s)=>(a*31+s.codePointAt(0))>>>0,7)!==stamp)
   throw Error('청사 기존 도형 재확인 '+id)
  retiredParts.add(id);removed24.add(id);oldFootprints.add(b)
 }
}
function civicXY24(u,v){
 return [-2553.9736+u*.974691-v*.22355,1454.2524+u*.22355+v*.974691]
}
function hallObstacle24(x,z,r){
 if(x< -2570-r||x> -2456+r||z<1451-r||z>1525+r)return false
 const u=(x+2553.9736)*.974691+(z-1454.2524)*.22355
 const v=(z-1454.2524)*.974691-(x+2553.9736)*.22355
 return u>1.9-r&&u<63.6+r&&v>7.5-r&&v<36.6+r||
        u>-.56-r&&u<37.4+r&&v>-.28-r&&v<8.2+r||
        u>68.36-r&&u<95.25+r&&v>7.3-r&&v<43.06+r
}
function plaza24(line,overview){
 const path=(uv,w,c)=>line(uv.flatMap(p=>civicXY24(...p)),w,c,!w)
 const pad=(u,v,U,V,c)=>path([[u,v],[U,v],[U,V],[u,V]],0,c)
 pad(-3,1,97,125,'#c8c6bd')
 pad(-3,41,97,125,'#d8d2c5')
 path([[-4,27],[1,27],[1,46],[12,50],[83,50],[94,55],[98,66]],6,'#898d8d')
 pad(30,38,48,124,'#e7e0d6')
 if(!overview){
  for(let j=53;j<124;j+=3)path([[0,j],[96,j]],.12,'#bab6ae')
  for(let j=0;j<97;j+=3)path([[j,53],[j,124]],.1,'#c3beb5')
 }
 path([[49,60],[92,60],[92,116],[78,121],[49,121]],0,'#bfc4aa')
 pad(54,65,87,114,'#98b37c')
 path([[2,58],[23,58],[24,120],[11,120],[3,114]],0,'#9db680')
 path([[1,55],[27,55],[27,117],[22,123],[8,123],[-3,112],[-3,58],[1,55]],3.8,'#e9decb')
 path([[30,79],[49,79],[59,76],[92,76]],3,'#ded6c4')
 path([[81,53],[81,75],[86,86],[86,117]],2.6,'#e6dece')
}
// Local view geometry is separate from the parcel register. Main frontage
// 61.636 m and council frontage 26.567 m, each fitted to its own DXF edge.
function buildHall24(){
 const samples=[[2,8],[2,36],[63,8],[63,36],[68,8],[68,43],[95,43],[95,8],[37,0]]
 const ground=max(...samples.map(p=>altitude(...civicXY24(...p))))+.075
 const stone=swatch('d4d7d5'),blue=swatch('526f83'),dark=swatch('354b5b'),rim=swatch('e8e7df'),roof=swatch('9ca3a7')
 function part(u,v,U,V,y,Y,m,cap=m){
  const [x,z]=civicXY24((u+U)/2,(v+V)/2)
  box(x,ground+y,z,U-u,Y-y,V-v,m,.225454,U-u,V-v,cap)
 }
 const sign=(u,v,y,w,h,siteText,bg)=>{
  const [x,z]=civicXY24(u,v)
  board({x,z,dx:-.974691,dz:-.22355},0,ground+y,w,h,.116,{siteText,civic24:true,bg,ink:'#ffffff'})
 }
 // The rear and side surfaces not documented by the photographs are simplified.
 part(2.05,7.75,63.36,31.27,-5,47.48,stone,roof)
 part(-.50,-.21,37.37,8.2,-5,12.24,stone,roof)
 part(68.64,7.46,95,42.41,-5,22.58,stone,roof)
 part(63.27,20,68.74,29,4.7,17.75,blue,rim)
 part(2,31,63.41,35.69,-5,4.76,dark)
 part(1.05,22,22,40.48,-5,12.23,dark,roof)
 part(48.31,31.2,63.32,35.77,4.74,10.27,blue)
 part(1.98,31,22.32,35.64,12.21,13.66,stone)
 for(let j=0;j<10;j++){
  const y=j*4.51+1.43
  part(2.35,7.65,63.02,7.8,y,y+2.92,blue)
  part(63.34,8.8,63.49,35.86,y,y+2.93,blue)
  part(1.91,8.76,2.07,21.94,y,y+2.93,blue)
 }
 for(let j=0;j<14;j++)part(63.27,8.69+1.99*j,63.56,9.25+1.99*j,1,47.39,rim)
 for(let j=0;j<31;j++)part(2.38+1.98*j,7.52,2.95+1.98*j,7.72,1,47.39,rim)
 for(let j=0;j<3;j++){
  const y=7.25+j*4.63
  for(let i=0;i<10;i++)part(68.5,9.12+i*3.22,68.67,10.4+i*3.22,y,y+3.53,blue)
  for(let i=0;i<8;i++)part(70+i*3.2,7.31,71.4+i*3.2,7.5,y,y+3.53,blue)
 }
 part(68.62,41.7,95.17,42.77,-5,5.59,dark)
 for(let j=0;j<9;j++)part(68.6+j*3.26,42.65,69+j*3.26,43.17,-4.3,5.6,stone)
 for(let j=0;j<8;j++)part(20+j*3.34,35.65,20.16+j*3.34,35.94,-3,4.7,stone)
 part(25.2,34.7,43,41.74,4.5,4.98,dark,rim)
 for(const u of [26,42])part(u,40.85,u+.27,41.19,-4,4.58,rim)
 for(const [u,y] of [[30.66,31.1],[28.71,26.15],[24.96,22.4],[22.52,17.9],[22.52,13.55],[22.52,9.1]]){
  part(u,31.09,48.28,36.24,y-.33,y,rim)
  part(u,36.2,48.28,36.27,y,y+.64,blue)
  part(u,36.26,48.28,36.35,y+.64,y+.74,rim)
 }
 part(2.02,7.66,63.53,22,47.46,47.52,rim)
 part(3.05,8.61,62.42,21.76,47.51,47.59,swatch('253e52'))
 for(let j=0;j<6;j++)part(3,9+j*2.13,62.56,9.13+j*2.13,47.6,47.65,roof)
 part(68.61,7.38,95.16,42.69,22.56,22.64,rim)
 part(69.47,8.31,94.44,41.85,22.64,22.69,roof)
 // Façade studies 63 and 64 are reprojected, then connected to solid volumes.
 hallSouth24(ground)
 councilSouth24(ground)
 sign(8.56,36.68,43.24,12.83,3.98,'익산시청','#334c67')
 sign(80.88,43.11,16.57,9.15,3.69,'익산시의회','#463e37')
 for(const [u,v] of [[26,55],[51,56],[54,90],[64,90],[74,90],[84,90],[6,115],[6,85],[6,69],[90,116]]){
  const [x,z]=civicXY24(u,v)
  TREES.push([x,z,2.12])
 }
}
function hallSouth24(ground){
 const ux=.974691,uz=.22355,ox=-2553.9736,oz=1454.2524
 const pt=(u,v,y)=>{const U=1.989+(u-3.7)*.97985,V=36.511+(v-35.8)*.99996-(u-3.7)*.00887;return [ox+U*ux-V*uz,ground+y,oz+U*uz+V*ux]}
 const ink=swatch('28343e'),frame=swatch('d6d9d9'),trim=swatch('a6adb5'),beige=swatch('d9bd90')
 const glass=swatch('53728b'),blue=swatch('7e98aa'),shadow=swatch('324957'),edge=swatch('778b97')
 const solar=swatch('1e3244'),slab=swatch('666f7c')
 // Explicit surfaces and paint. The aperture ratios are optical measurements.
 const front=(u,U,v,y,Y,m)=>quad(pt(u,v,y),pt(u,v,Y),pt(U,v,Y),pt(U,v,y),m)
 const side=(u,v,V,y,Y,m)=>quad(pt(u,v,y),pt(u,V,y),pt(u,V,Y),pt(u,v,Y),m)
 const level=(u,U,v,V,y,m)=>quad(pt(u,v,y),pt(U,v,y),pt(U,V,y),pt(u,V,y),m)
 const L=3.7,R=66.6,F=35.8,H=47.5,depth=4.4,B=F-depth,cap=22
 const inner=50.9,glassWest=24.6
 function windowRow(u,U,n,y,Y,face,alt=false){
  const step=(U-u)/n,s=Y-y
  for(let i=0;i<n;i++){
   const l=u+i*step,r=l+step,a=l+.2*step,b=r-.2*step
   front(l,a,face,y,Y,frame);front(b,r,face,y,Y,frame)
   front(a,b,face,y,y+.05*s,trim)
   front(a,b,face,y+.05*s,y+.74*s,alt?blue:glass)
   front(a,b,face,y+.74*s,Y-.055*s,alt?edge:blue)
   front(a,b,face,Y-.055*s,Y,shadow)
  }
 }
 // Main fascia. The top has about 31 glazed bays across the full span.
 front(L,R,F,45.8,H,frame)
 windowRow(L,R,31,41.35,45.8,F)
 windowRow(L,R,31,37,41.35,F)
 front(L,R,F,35.9,37,frame)
 // The four visible notches are traced independently, not applied to the north.
 const steps=[[32.95,14,31.1,35.9],[30.97,13,26.15,31.1],[27.15,11,22.4,26.15],[24.65,10,17.9,22.4]]
 let prev=inner
 for(const [left,bays,y,Y]of steps){
  windowRow(L,left,bays,y,Y,F)
  side(left,B,F,y,Y,slab)
  level(left,prev,B,F,Y,ink)
  front(left,inner,B,y,Y,blue)
  front(left,inner,B+.025,y,y+(Y-y)*.29,trim)
  front(left,inner,B+.026,y+(Y-y)*.6,y+(Y-y)*.63,edge)
  side(inner,B,F,y,Y,edge)
  prev=left
 }
 // East edge of the main block. Keep the screened ground floor open in this study.
 for(const [a,b]of [[31.7,35.9],[27.2,31.7],[23,27.2],[18.8,23],[14.6,18.8],[10.2,14.6]])
  windowRow(inner,R,8,a,b,F)
 // Recessed lower glazing visible behind and above the warm stone base.
 for(const [y,Y]of [[13.55,17.9],[9.1,13.55],[4.8,9.1]]){
  const l=y>13?L:glassWest
  front(l,inner,B,y,y+1.05,trim)
  front(l,inner,B,y+1.05,Y,glass)
  front(l,inner,B+.025,y+2.7,y+2.81,Y>13?trim:edge)
 }
 level(L,glassWest,B,F,17.9,shadow)
 // Southwest return. Never continue across the unlocated northern roof break.
 side(L,cap,F,13.55,17.9,glass)
 side(L,cap,F,17.9,H,frame)
 for(let i=0;i<6;i++){
  const v=cap+(F-cap)*(i+.28)/6,w=(F-cap)*.42/6
  for(const [a,b]of [[17.9,22.4],[22.4,26.15],[26.15,31.1],[31.1,35.9],[35.9,41.35],[41.35,45.8]]){
   side(L-.035,v,v+w,a+.18,b-.08,glass)
   side(L-.044,v,v+w,a+(b-a)*.75,a+(b-a)*.78,blue)
  }
 }
 // Glazed lower storey and projected golden wall. No invented doorways.
 const w0=2.5,w1=24.2,sw=40.5,roofY=12.3,sill=3.94
 front(w0,w1,sw,0,sill,ink);side(w0,cap,sw,0,sill,ink)
 front(w0,w1,sw,sill,roofY,beige);side(w0,cap,sw,sill,roofY,beige)
 level(w0,w1,cap,sw,roofY,slab)
 for(let i=0;i<9;i++){
  let u=w0+(w1-w0)*(i+.5)/9,w=(w1-w0)*.23/9
  front(u-w,u+w,sw+.035,5.05,10.9,glass)
  front(u-w,u+w,sw+.045,7.1,7.16,trim)
  front(u-w,u+w,sw+.045,9.28,9.34,trim)
 }
 for(let i=0;i<8;i++){
  let v=sw-(sw-cap)*(i+.5)/8,w=(sw-cap)*.21/8
  side(w0-.035,v-w,v+w,5.05,10.9,glass)
  side(w0-.045,v-w,v+w,7.1,7.16,trim)
  side(w0-.045,v-w,v+w,9.28,9.34,trim)
 }
 // Aerial trace: southern field and light perimeter. Photovoltaic module
 // count and hardware are intentionally not inferred from the blurry grid.
 level(L,R,cap,F,H,frame)
 level(L+1.1,R-.56,cap+.47,F-.76,H+.03,solar)
}
function councilSouth24(ground){
 const ux=.974691,uz=.22355,ox=-2553.9736,oz=1454.2524
 const pt=(u,v,y)=>{const U=68.676+(u-69.5)*1.00435,V=43.058+v-43-(u-69.5)*.01391;return [ox+U*ux-V*uz,ground+y,oz+U*uz+V*ux]}
 const front=(u,U,v,y,Y,m)=>quad(pt(u,v,y),pt(u,v,Y),pt(U,v,Y),pt(U,v,y),m)
 const side=(u,v,V,y,Y,m)=>quad(pt(u,v,y),pt(u,V,y),pt(u,V,Y),pt(u,v,Y),m)
 const stone=swatch('c6c9cd'),joint=swatch('a6abb0'),glass=swatch('7290aa'),light=swatch('94b2c7')
 const lower=swatch('384e63'),tint=swatch('58738c'),alum=swatch('c3cbd1'),charcoal=swatch('424b56')
 const rib=swatch('ac905b'),bronze=swatch('61503b'),shade=swatch('4b4436'),border=swatch('85898d')
 const W=69.5,E=95.95,F=43,H=22.65,V=20.95
 front(W,E,F,6.7,H,stone)
 side(E,V,F,6.7,H,stone)
 // The south and east returns have a light grid of stone cladding.
 for(const y of [11.95,16.55,20.8]){
  front(W,E,F+.01,y,y+.044,joint)
  side(E+.01,V,F,y,y+.044,joint)
 }
 function pane(centre,w,y,Y,east=false,base=false){
  const lay=(l,r,b,t,d,paint)=>east?side(E+d,l,r,b,t,paint):front(l,r,F+d,b,t,paint)
  const a=centre-w/2,b=centre+w/2,step=Y-y
  lay(a-.08,b+.08,y-.07,Y+.07,.02,border)
  lay(a,b,y,y+.32*step,.032,base?lower:tint)
  lay(a,b,y+.32*step,y+.66*step,.032,base?lower:glass)
  lay(a,b,y+.66*step,Y,.032,base?tint:light)
  for(const frac of [.32,.66])lay(a,b,y+frac*step-.024,y+frac*step+.024,.04,alum)
 }
 // G: visible nine lower openings. The banner masks the upper left.
 for(const c of [71.2,74,76.6,79.35,82.14,84.75,87.22,90.31,93.43])
  pane(c,1.14,7.21,11.62)
 for(const c of [89.3,92.6])pane(c,1.16,12.1,16.28)
 for(const c of [90.5,93.1])pane(c,1.16,16.78,20.48)
 // Visible lower ends below the louvred panel and next to the banner.
 for(const c of [76.5,79.1,81.8,84.4,87.1])pane(c,1.13,12.13,14.5)
 // F: east strip only, as far as the edge of the dark side screen.
 for(const c of [22.05,24.53,27.46,30.1,32.9,35.54,38.7,41.5]){
  pane(c,1.1,7.37,11.22,true)
  pane(c-.38,1.13,11.97,16.24,true)
  pane(c-.05,1.1,16.93,20.46,true)
 }
 const end=33.4
 for(let i=0;i<10;i++){
  const width=(end-V)/10
  pane(V+(i+.5)*width,width-.065,2.68,6.5,true,true)
 }
 // Gold-toned trim under the raised face. Parking / doors are not extended.
 front(W,E,F,5.54,6.7,bronze)
 side(E,41.1,F,5.54,6.7,bronze)
 for(let i=0;i<3;i++){
  const y=5.6+i*.38
  front(W,E,F+.035,y,y+.26,rib)
  side(E+.035,41.1,F,y,y+.26,rib)
 }
 // Sign proportions from G. The offsets separate colour layers only.
 front(75.65,87.75,F+.072,14.48,22.36,border)
 front(75.87,87.52,F+.084,14.72,22.16,shade)
 for(let i=0;i<17;i++){
  const y=14.8+i*.43
  front(75.91,87.48,F+.096,y,y+.225,rib)
  front(75.91,87.48,F+.10,y,y+.055,bronze)
 }
 front(77.85,85.35,F+.113,17.11,20.05,charcoal)
}
