// Surveyed surface junctions around Cheonghak-ro. See central5.md.
const central5Street=(()=>{
 const bounds={x:-305,z:-1150,u:155,v:-575}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save()
  g.lineCap='butt'
  // The school crossing has red approaches and yellow bands.
  const zebra=(x,z,a,school=false)=>{
   g.save();g.translate(x,z);g.rotate(a)
   if(school){
    g.fillStyle='#a65948'
    g.fillRect(3,-6.9,23,6.6);g.fillRect(-13,.3,10,6.6)
    g.fillStyle='#faf0d4'
    for(let i=3;i<24;i+=7)g.fillRect(i,-3.65,3,.15)
    g.fillRect(-9,3.5,3,.15)
   }
   g.fillStyle=school?'#ffda56':'#fcf8ec'
   for(let j=-6;j<=6;j++)g.fillRect(-2,j-.22,4,.44)
   g.fillRect(-3.6,.2,.37,6.5);g.fillRect(3.23,-6.7,.37,6.5)
   g.restore()
  }
  for(const p of [[-263,-718.48,-168.91,-744.76],[69.14,-809.44,99,-818.9,120,-829.4,133.87,-838.94],
   [-210,-991.9,-185.58,-1020.2]]){
   for(const d of [-.18,.18])stroke(p,d,.14,'#ffbe28')
  }
  // Four-way caution surface at the lakeside parking entrance.
  g.save();g.translate(...ST.central5.lot);g.rotate(-.81)
  g.fillStyle='#af574e';g.fillRect(-5,-4,10,8);g.restore()
  for(const d of [-.18,.18])stroke(D.roads[ST.central5.turn][2],d,.13,'#e5b450')
  zebra(-267,-717.36,-.2724,true)
  zebra(66,-808.55,-.288)
  zebra(141,-844.88,-.67)
  zebra(-116,-1089.8,-.792)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const pale=swatch('eeeae5'),red=swatch('cd392d'),orange=swatch('ed782c'),blue=swatch('595da5')
  for(let x=-260;x<=-242;x+=2){
   const z=-713.09-.2793*(x+282.3),y=altitude(x,z)
   box(x,y,z,.13,.83,.13,orange)
   box(x,y+.55,z,.14,.13,.14,pale)
  }
  // Seorak Rodeo Street gate, east of the junction and clear of the zebra.
  const a=-.483,x=-111.5,z=-715.33,y=altitude(x,z),c=Math.cos(a),s=Math.sin(a)
  const at=(v,h)=>[x-s*v,y+h,z+c*v]
  for(const side of [-1,1]){
   const [u,,v]=at(side*8.2,0),base=altitude(u,v)
   box(u,base,v,1.45,y+3.7-base,1.4,side>0?red:pale,a)
   board({x,z,dx:-s*side,dz:c*side},0,y+8.1,4.6,.77,.85,{siteText:'설악 Rodeo Street',ink:'#a61a2b'})
  }
  const curve=(i,h)=>at(8.2*Math.cos(i*Math.PI/24),3.6+h+5.25*Math.sin(i*Math.PI/24))
  for(let i=0;i<24;i++){
   stroke3(curve(i,0),curve(i+1,0),.76,pale,8)
   stroke3(curve(i,-.48),curve(i+1,-.48),.45,orange,8)
   stroke3(curve(i,-.94),curve(i+1,-.94),.13,blue,6)
  }
  box(x,y+6.92,z,.36,.58,4.6,swatch('292b32'),a)
  // Keep the store register and put the upper signs on the observed facades.
  for(const [id,j,siteText,ink] of [[6857,9,'NEPA','#213533'],[6617,1,'T','#df4236']]){
   const b=D.buildings[id],face=Array.from({length:b[13]},(_,i)=>[b[8][2*i],0,b[8][2*i+1]])
   const e=sectionOf(face,j),base=roofs[id]-b[4]
   surface(e,0,base+4,e.l,2.3,pale,.28)
   board(e,0,base+4.5,Math.min(5,e.l*.8),1.25,.34,{index:id,siteText,ink})
  }
 }
 return {bounds,draw,build}
})()
