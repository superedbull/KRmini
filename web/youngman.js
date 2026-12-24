// Youngman Elementary, Seonhwa-ro 4-gil 42-9. Local axes follow the GIS
// extension. Aerial plan and May 2024 street view are separate observations.
const ym=infillWest&&infillWest.youngman
if(ym){
 campusPlans.push([ym.name,'youngman',ym.outline,[D.buildings[ym.id].slice(2,4)],ym.field,[]])
 D.labels.push([ym.name,...ymAt(42,-46),'school'])
}
function ymAt(u,v){
 const [x,z]=ym.origin,a=ym.angle
 return [x+u*cos(a)-v*sin(a),z+u*sin(a)+v*cos(a)]
}
function ymGround(g,near,line,density){
 if(!near({x:-5070,z:1500,u:-4840,v:1645}))return
 const r=(u,v,w,h,k)=>{g.fillStyle=k;g.fillRect(u,v,w,h)}
 g.save();g.translate(...ym.origin);g.rotate(ym.angle)
 line([-65,-84,-13,-107,-6,-77,-4,12,-63,21],0,'#7b9c73',true)
 line([-30,-98,-32,-84,-39,-61,-47,-36,-46,-20,-42,-8,-40,12],2.1,'#b4aa8e')
 r(-6,-70,104,79,'#95af82')
 r(6,-98,49,12,'#929596')
 r(117,-97,37,12,'#919597')
 r(107,-66,54,9,'#929596')
 r(109,-40,15,18,'#929596')
 r(-5,-68,86,12,'#c6beb0');r(-6,-68,36,7,'#b8b4aa')
 r(29,-69,19,21,'#bd9780');r(32,-68,1.1,15,'#e4c46b')
 r(36,-46,13,47,'#bb9880');r(37,-38,7.7,23,'#959492')
 r(-4,-2,39,8,'#aca99c')
 r(45,-41,50,46,'#a6ad90')
 r(45,-38,4.7,40,'#c79367')
 for(let j=0;j<5;j++)r(45+.98*j,-38,.09,40,'#fff1cf')
 r(81,-60,14,13,'#b5baa0');r(82,-59,11,9,'#568889')
 for(let i=0;i<9;i++)r(i*3.3,-64,3.26,.095,'#e4dbca')
 g.restore()
}
function ymStreet(g,near,line){
 if(!near({x:-4970,z:1510,u:-4821,v:1610}))return
 const p=D.roads[2983][2]
 // The drive ends at a turning head, not a through road into the woods.
 line(p.slice(2),6.14,'#874f49')
 g.save();g.translate(...ym.origin);g.rotate(ym.angle)
 const bulb=[12,-78,2,-81,-2,-81,-5,-79,-5,-72,-2,-70,3,-70,12,-73]
 line(bulb,2.2,'#d6cdb9')
 line([-5,-79,-2,-81,2,-81,12.8,-78.9,12.8,-72.9,3,-70,-2,-70,-5,-72],0,'#777d7d',true)
 line([11,-78.4,3,-80,-1,-80,-4,-78,-4,-73,-1,-71,3,-71,11,-73.7],.22,'#eee9da')
 for(const side of [-1,1]){
  line([9,-76+side*2.82,19,-75+side*2.82,44,-73.4+side*2.82,62,-74+side*2.82,99,-74+side*2.82],.17,'#efd384')
 }
 g.fillStyle='#c7ad80';g.fillRect(97,-80,16,12)
 g.fillStyle='#f8e8b5'
 for(const u of [44,96,114]){
  for(let i=-3;i<=3;i++)g.fillRect(u-1.53,-74+i*.87,3.06,.44)
 }
 for(let j=-3;j<=3;j++)for(const v of [-81,-67])g.fillRect(105+j*.81,v-1.4,.41,2.8)
 g.fillStyle='#fff3dc'
 for(let u of [25,70,136]){
  g.save();g.translate(u,-74);g.rotate(PI/2)
  g.font='bold 2.7px sans-serif';g.textAlign='center';g.textBaseline='middle'
  g.fillText('30',0,0);g.lineWidth=.12;g.strokeStyle='#f6ebd8'
  g.beginPath();g.arc(0,0,2.16,0,TAU);g.stroke();g.restore()
 }
 g.restore()
}
function youngmanModel(i,y,h){
 const a=ym.angle,B=y-h
 const tile=swatch('dad9d0'),brick=swatch('b48767'),coast=swatch('5c8caa'),teal=swatch('47839b')
 const goldWall=swatch('e6b944'),red=swatch('993f37'),mint=swatch('85bda8'),deck=swatch('769d88')
 const blackboard=swatch('343835'),dark=swatch('405763')
 const wall=(u,v,w,angle=a)=>landmarkWall(...ymAt(u,v),angle,w)
 function piece(u,v,z,w,d,t,m,top=m){
  const [x,r]=ymAt(u,v);box(x,z,r,w,t,d,m,a,w,d,top)
 }
 function ground(u,v){return altitude(...ymAt(u,v))}
 function volume(l,t,r,b,H=h,cap=deck){
  piece((l+r)*.5,(t+b)*.5,B-1.4,r-l,b-t,H+1.4,tile,cap)
  for(let v of [t,b])piece((l+r)/2,v,B+H,r-l+.17,.21,.34,porcelain)
  for(let u of [l,r])piece(u,(t+b)/2,B+H,.21,b-t,.34,porcelain)
 }
 function windows(e,n,from=0,to=5){
  const w=e.l/n,p=h/5
  for(let f=from;f<to;f++){
   const base=B+f*p
   segmentPanel(e,0,base+.17,e.l-.07,p-.34,brick,.022)
   normalStrip(e,0,base-.12,e.l,.36,.12,tile)
   for(let j=0;j<n;j++){
    const u=(j+.5)*w-e.l/2
    segmentPanel(e,u,base+.81,w*.78,2.21,porcelain,.06)
    segmentPanel(e,u,base+.94,w*.73,1.95,azureGlass[(f+j)%3+2],.077)
    for(let k=-1;k<=1;k++)segmentPanel(e,u+k*w*.18,base+.94,.069,1.95,frostTrim,.10)
    segmentPanel(e,u,base+2.25,w*.74,.076,aluminium,.111)
    normalStrip(e,u,base+.76,w*.82,.125,.19,sill)
    segmentPanel(e,u,base+1.37,w*.8,.058,silverPaint,.16)
   }
  }
 }
 // Southern GIS wing, western hall, linking spine, northern classroom wing.
 const b=D.buildings[i],p=b[8],mesh=b[9]
 const point=j=>[p[j*2],y,p[j*2+1]]
 // The continuous outline also supplies the shadow and collision geometry.
 // Keep the sheltered gate passage visibly open below level two.
 const original=ym.extension
 const edge=Array.from({length:original.length/2},(_,j)=>[original[j*2],y,original[j*2+1]])
 join(edge.map(([x,_,z])=>[x,B-1.5,z]),edge,tile)
 for(let k=0;k<mesh.length;k+=3)tri(point(mesh[k]),point(mesh[k+1]),point(mesh[k+2]),deck)
 for(let j=0;j<edge.length;j++){
  const e=sectionOf(edge,j)
  if(e.l<2)continue
  normalStrip(e,0,y-.15,e.l,.48,.22,porcelain)
  if(e.l>=6.5)windows(e,max(1,round(e.l/4.8)))
 }
 volume(1,-15,21,-10,h-.03);volume(18,-44,36,-10,h-.02)
 volume(1,-56,24,-22,h-.02)
 volume(22,-56,32,-41,h-.02);volume(43,-56,80,-41,h-.02)
 piece(37.5,-48.5,B+3.78,11,15,h-3.78,tile,deck)
 for(let u of [34,40.8])for(let v of [-55,-48,-42])piece(u,v,B-1.2,.62,.62,5.04,sill)
 windows(wall(47.5,-41,63,a+PI),13)
 windows(wall(36,-25.7,29,a+PI/2),6)
 windows(wall(80,-48.5,15,a+PI/2),3)
 windows(wall(1,-39,32,a-PI/2),6)
 windows(wall(10.5,-56,19),4)
 windows(wall(56,-56,8),2)
 piece(69.5,-56.64,B-1.3,19,1.31,h+1.36,tile)
 windows(wall(69.5,-57.3,19),4)
 // Shallow barrel roof with standing seams above the west hall.
 const peak=u=>y+.42+1.32*(1-((u-12.5)/11.5)**2)
 function roof(u,v){const [x,z]=ymAt(u,v);return [x,peak(u),z]}
 for(let u=1;u<24;u+=2.875){
  const b=u+2.875
  quad(roof(u,-56),roof(b,-56),roof(b,-22),roof(u,-22),mint)
  for(const v of [-56,-22]){
   let p=roof(u,v),q=roof(b,v)
   quad(p,q,[q[0],y,q[2]],[p[0],y,p[2]],mint)
  }
  for(let v=-55;v<=-22;v+=6.55)stroke3(roof(u,v),roof(b,v),.092,porcelain)
 }
 const [sx,sz]=ymAt(58,-46.4)
 sunBank(sx,y+.3,sz,42.4,8.25,a,28)
 for(let i=0;i<5;i++)piece(28+i*1.97,-51,y+.08,1.38,1.64,.8,aluminium,sill)
 // Curved central bay, blue stair glazing, red octagonal window frames.
 piece(23.4,-56.15,B-1,5.6,.4,h+1.4,goldWall)
 piece(45,-56.67,B-1,6,1.34,h+1.7,tile)
 windows(wall(37.5,-56,10.8),3,1,2)
 function glazed(e,low,tall,cols,rows){
  segmentPanel(e,0,low,e.l,tall,teal,.08)
  for(let j=0;j<rows;j++){
   const yy=low+tall*j/rows
   segmentPanel(e,0,yy,e.l,tall/rows*.29,coast,.11)
   segmentPanel(e,0,yy+.3*tall/rows,e.l,.1,frostTrim,.13)
   segmentPanel(e,0,yy+.72*tall/rows,e.l,.085,coast,.13)
  }
  for(let k=0;k<=cols;k++)segmentPanel(e,(k/cols-.5)*e.l,low,.13,tall,coast,.14)
 }
 for(let j=0;j<7;j++){
  const x1=32+j*11/7,x2=x1+11/7,arc=x=>-56.3-1.17*(1-((x-37.5)/5.5)**2)
  const v1=arc(x1),v2=arc(x2),w=hypot(x2-x1,v2-v1)
  const e=wall((x1+x2)/2,(v1+v2)/2,w,a+Math.atan2(v2-v1,x2-x1))
  normalStrip(e,0,B+7,w+.07,h-6.5,1.8,tile,-1.8)
  glazed(e,B+7.9,h-8.25,2,3)
 }
 glazed(wall(28.2,-56.24,3.1),B,h,3,5)
 glazed(wall(46.1,-57.35,3.35),B,h,3,5)
 for(const u of [17.77,51.2]){
  const e=wall(u,-56.14,4)
  for(let j=0;j<5;j++){
   const v=B+j*h/5+2.08
   const points=Array.from({length:8},(_,k)=>{
    const t=(k+.5)*PI/4,[x,z]=ymAt(u+cos(t)*1.16,-56.18)
    return [x,v+sin(t)*1.16,z]
   })
   hull(points,dark)
   for(let k=0;k<8;k++)stroke3(points[k],points[(k+1)%8],.105,red)
   segmentPanel(e,0,v-1.05,.105,2.1,red,.13)
   segmentPanel(e,0,v-.05,2.08,.1,red,.13)
  }
 }
 // Gatehouse, cycle shelter, paving edge and gate stone with vertical plaque.
 const H=ground(38,-66)
 piece(45.6,-59.2,H-.45,4.2,4.2,3.93,tile)
 segmentPanel(wall(45.6,-61.31,4.2),0,H+1.03,2.45,1.42,dark)
 for(let j of [31,40,45.1]){
  piece(j,-66,H-.35,.93,.94,2.82,sill)
  piece(j,-66,H+2.46,1.17,1.18,.19,porcelain)
 }
 const plaque=wall(40,-66.48,.55)
 normalStrip(plaque,0,H+.42,.49,1.87,.045,blackboard)
 ;[...ym.name].forEach((ch,k)=>letter(i,plaque,0,H+1.97-.306*k,.3,.285,ch,'#323737','#ffffff',.065))
 letter(i,wall(45.1,-66.48,.77),0,H+1.71,.73,.42,'42-9','#34587a')
 const entrance=wall(37.5,-56.29,8)
 normalStrip(entrance,0,B+4.06,8.22,1.36,.27,dark)
 letter(i,entrance,0,B+4.14,7.97,1.18,ym.name,'#263c47','#fffcdf',.30)
 for(let j=0;j<12;j++){
  const u=31.45+j*.255
  for(let d of [-1,1])stroke3(ym3(u,H+.14,-66),ym3(u+d*.25,H+1.28,-66),.033,silverPaint)
 }
 function ym3(u,y,v){const [x,z]=ymAt(u,v);return [x,y,z]}
 for(let j=0;j<7;j++){
  const u=51+j*4.05
  piece(u,-63.8,H-.5,.09,.09,2.75,inkStone)
  if(j<6)piece(u+2.025,-63.8,H+2.23,4.04,2.41,.13,swatch('447879'))
 }
 function fence(u,v,end,lateral){
  const span=end-(lateral?u:v),n=ceil(span/3)
  for(let j=0;j<n;j++){
   const d=j*span/n,l=span/n,p=u+(lateral?d:0),q=v+(lateral?0:d),h=ground(p,q)
   piece(p,q,h-.24,.115,.115,1.72,silverPaint)
   for(const z of [.44,1.33])piece(p+(lateral?l*.5:0),q+(lateral?0:l*.5),h+z,lateral?l:.063,lateral?.063:l,.068,dark)
  }
 }
 fence(-3,-66,30,true);fence(46,-66,96,true);fence(97,-66,7,false);fence(-3,7,97,true)
 for(let j=0;j<6;j++){
  const u=39+j*1.1,v=-68.3
  piece(u,v,ground(u,v)-.14,.17,.17,.85,inkStone)
  piece(u,v,ground(u,v)+.52,.18,.18,.09,ochre)
 }
}
