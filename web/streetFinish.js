function seonhwaDetail(){
 let x=-2153,z=1910,ang=-.2707,c=cos(ang),s=sin(ang)
 function bar(u,v,h,L,H,D,m){
  let X=x+u*c-v*s,Z=z+u*s+v*c
  box(X,altitude(X,Z)+h,Z,L,H,D,m,ang)
 }
 // Frontage street, retaining wall, planting troughs and pedestrian barriers.
 const azalea=paint('d85a8c 70a034 ad4830 f2f6f6'),mdLeaf=paint('50783a 366a34 994221 55654e')
 for(let u=-46;u<37;u+=2.53){
  bar(u,-10.57,-.15,2.56,.43,1.76,grey)
  bar(u,-10.26,.12,.13,1.08,.14,inkStone)
  for(let k=0;k<3;k++)bar(u,-10.26,.52+k*.31,2.58,.061,.067,k===2?walnut:inkStone)
  bar(u,-10.77,.46,2.31,.34,.58,walnut)
  for(let j=-2;j<=2;j++){
   let U=u+.437*j
   bar(U,-10.77,.748,.479,.21,.55,mdLeaf)
   bar(U+.065,-10.77,.922,.317,.11+.071*sin(U*91),.362,azalea)
  }
  if(u>=1&&u<27){
   bar(u,-17.62,-.08,.13,1.14,.132,inkStone)
   for(let k=0;k<3;k++)bar(u,-17.62,.31+k*.323,2.56,.063,.081,k===2?ochre:inkStone)
  }
 }
 for(let u=-44;u<42;u+=3.1){
  bar(u,0,.01,.13,.84,.13,inkStone)
  bar(u,0,.49,3.13,.044,.051,steel)
  bar(u,0,.68,.14,.081,.15,yellow)
 }
 const coord=(u,v)=>[x+u*c-v*s,z+u*s+v*c]
 for(let n=0;n<11;n++){
  let q=n*2.3-.86,p=md(30.8,-q),y=altitude(...p)

  box(p[0],y-.47,p[1],.49,3.72,2.31,creamAsh,mdA)
  for(let j=0;j<3;j++)box(p[0]-.25*mdC,y+.63+.77*j,p[1]-.25*mdS,.11,.53,2.31,(j+n)%3===0?silverPaint:porcelain,mdA)
  box(p[0],y+3.24,p[1],.18,.91,.17,inkStone)
  box(p[0],y+4.1,p[1],.13,.09,2.36,inkStone,mdA)
 }
 for(let [u,v] of [[15.2,3.42],[17.2,3.12],[19,2.73],[18.9,1.71],[18.92,-1.22]]){
  let [X,Z]=md(u,v),Y=altitude(X,Z)
  for(let j=0;j<6;j++){let r=.19+.24*hashUnit(j);let a=ring(X+cos(j)*.49,Y+.06,Z+sin(j)*.56,r,.4,7),b=ring(X+cos(j)*.49,Y+.54,Z+sin(j)*.56,r*.74,.36,7);join(a,b,mdLeaf);hull(b,mdLeaf)}
 }
}
function paintSeonhwa(g,x,z,size){
 if(hypot(x+2153,z-1910)>size+94)return
 g.save();g.translate(-2153,1910);g.rotate(-.2707)
 function f(a,b,w,h,c){g.fillStyle=c;g.fillRect(a,b,w,h)}
 f(-47.46,-17.58,82.46,7.32,'#828689')
 f(-48,-11.48,82.6,1.58,'#75835b')
 f(-47.9,-11.88,81.8,.143,'#ffe06c')
 for(let t of [-16.99,-17.25])f(-47.46,t,81.36,.121,'#ffcf59')
 f(-47.8,-10,83,20,'#73797a')
 for(let t of [-8.62,-.87,.87,8.62])f(-47.8,t,83,.141,'#e5c16b')
 for(let t of [-4.5,4.5])for(let k=-47;k<30;k+=7.44)f(k,t,3.47,.15,'white')
 f(-14,-18.1,7.5,1.45,'#868988')
 for(let i=0;i<6;i++)f(30,-16.99+i*.84,2.7,.411,'#f7f6e9')
 g.restore()
}
function yean(e,y,h){
 const m=paint('737b7f')
 normalStrip(e,0,y,e.l,h,.34,m,.08)
 for(let k=0;k<36;k++)segmentPanel(e,-e.l/2+k*e.l/36,y,.077,h,inkStone,.437)
 for(let v of [0,5]){
  segmentPanel(e,0,y+v,e.l,4.28,glaze,.449)
  for(let k=0;k<=21;k++)segmentPanel(e,-e.l/2+k*e.l/21,y+v,.117,4.28,silverPaint,.47)
 }
 for(let k=-4;k<=4;k++){
  segmentPanel(e,k*2.52,y+11,1.24,2.35,glaze,.454)
  segmentPanel(e,k*2.52,y+10.9,1.31,.11,ivoryMetal,.468)
 }
 segmentPanel(e,2.86,y+16.61,16.3,2.71,glaze,.45)
 board(e,-9,y+16.35,7.53,1.89,.51,{index:6575,venue:'예안교회'})
}
