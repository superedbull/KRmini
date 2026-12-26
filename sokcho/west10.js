// Model only visible faces and street paint. Contact planes on the alley
// side use explicit offsets so that they do not protrude into the road.
const west10Street=(()=>{
 const bounds={x:-555,z:-853,u:-310,v:-470}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  g.save();g.lineCap='butt'
  const [x,z,X,Z]=D.roads[1321][2]
  g.translate(x,z)
  g.rotate(Math.atan2(Z-z,X-x))
  g.fillStyle='#ede9dc'
  for(let k=-3;k<=3;k++)g.fillRect(8.4,.86*k-.175,2.05,.35)
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const white=swatch('e3e3dc'),gray=swatch('b3b4b8'),sand=swatch('dbcb9a')
  const dark=swatch('303232'),glass=swatch('344d5b'),light=swatch('95b2ba')
  const black=swatch('171c21'),red=swatch('8c4941')
  function wall(i,j){
   const b=D.buildings[i],base=roofs[i]-b[4]
   const e=sectionOf(Array.from({length:b[13]},(_,k)=>[b[8][2*k],base,b[8][2*k+1]]),j)
   const panel=(y,w,h,m,d=.19,u=0)=>surface(e,u,base+y,w,h,m,d)
   const sign=(y,w,h,siteText,ink)=>board(e,0,base+y,w,h,.36,{index:i,siteText,ink})
   return {w:e.l,panel,sign}
  }
  // The convenience shop turns the corner at Gyodong-ro 2-gil.
  for(const j of [0,7]){
   const {panel,sign,w}=wall(10613,j)
   panel(.2,w,2.78,glass)
   for(let k=-2;k<=2;k++)panel(.19,.085,2.85,gray,.23,k*w*.185)
   panel(2.95,w,1.2,swatch('193653'),.26)
   panel(3.93,w,.1,swatch('38bfc7'),.29)
   panel(3.03,w,.08,swatch('e3ab52'),.29)
   sign(3.14,2.55,.73,'GS25','#f6fbff')
  }
  // Gray shed north of the bend. The solid wall sits very near the road.
  for(const j of [2,4]){
   const {panel,w}=wall(9044,j)
   panel(.04,w,3.9,gray,.035)
   for(let k=1;k<7;k++)panel(.55*k,w,.045,white,.045)
   panel(1.74,1.5,.78,glass,.055)
  }
  // The wall at Jungang-ro 40 shows the outdoor shop on its alley side.
  {
   const {panel,sign,w}=wall(11044,0)
   panel(.18,w,15.98,gray)
   panel(.3,w,4.2,black,.24)
   panel(4.55,w,.22,dark,.24)
   for(const h of [5.65,11.1])for(const u of [-2.8,0,2.8]){
    panel(h,1.78,2.64,red,.225,u)
    panel(h+.12,1.52,2.39,glass,.24,u)
   }
   sign(1.5,5.25,1.1,'BLACK YAK','#f4f5f5')
  }
  {
   const {panel,w}=wall(11264,7)
   panel(.18,w,9.2,sand)
   panel(2.97,w,1.35,dark,.23)
   for(const h of [1,5,7.4])for(const u of [-1.3,1.3]){
    panel(h,1.95,1.44,white,.225,u)
    panel(h+.08,1.79,1.26,glass,.245,u)
   }
  }
  // Narrow glazing on the east side of the western approach.
  {
   const {panel,w}=wall(11258,2)
   panel(3.8,w,16.25,white)
   for(const h of [5.6,9.9,14.25])for(let k=-3;k<=3;k++){
    panel(h,2.28,1.61,gray,.22,k*3.03)
    panel(h+.12,2.03,1.36,k%2?light:glass,.235,k*3.03)
   }
  }
 }
 return {bounds,draw,build}
})()
