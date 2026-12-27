"""Baesan, Iksan. Ground cover and grouped trees only. No height edits.
The outline is a conservative interpretation of the checked overhead view.
Reserve clearings, paths, two structures and the Oejangjae pond from the
provided NGII sheet 35604018, with an allowance for traced edges.
"""


def transform(engine):
    anchors = (
        ('function* streetPasses81(g,x,z,size,overview,density){', WOOD),
        (' if(infillWest)baesanGround(g,near,line,density)', ' if(baesanWood13)baesanWood13.paint(g,near)\n'),
        (' cityTiers.propEnd=ptr', ' if(baesanWood13)baesanWood13.plant()\n'),
    )
    for anchor, code in anchors:
        if engine.count(anchor) != 1:
            raise ValueError('Recheck Baesan wood hook ' + anchor)
        engine = engine.replace(anchor, code + anchor)
    marker = '  if(emitStatic){'
    if engine.count(marker)!=1:
        raise ValueError('Check common tree attributes')
    return engine.replace(marker,CANOPY+marker)


WOOD = r"""
const baesanWood13=infillWest&&(()=>{
 // Coordinates of the checked outline and clearances in the local survey frame.
 const path=a=>a.map((v,i)=>i%2?223+(v-299)*.963:-3705+(v-355)*.9678)
 const ridge=path([164,72,207,11,276,12,350,13,390,38,431,53,460,84,500,165,
  551,180,560,216,518,231,490,266,489,360,515,441,452,553,410,600,277,600,
  281,561,274,538,291,480,300,442,275,422,227,406,178,435,156,504,194,562,
  161,597,82,560,24,515,14,348,55,282,118,212,137,164,110,159,146,79])
 const gaps=[[134,399,153,392,166,410,158,428,136,426],[330,256,355,257,361,280,333,288],
  [469,323,489,314,503,362,485,361],[23,328,42,341,39,363,21,364]].map(path)
 const walks=[
  [501,468,496,457,488,446],
  [333,505,328,497,314,482,316,475,322,469],
  [30,497,30,445,28,408,28,391,31,367,38,339,52,261,54,257,80,229,89,221,115,187,149,161,155,154,165,135,172,127,188,116,202,96],
  [333,505,335,510,341,515,347,517,352,517,365,513,367,511,367,503],
  [346,276,349,298,348,318,346,324,341,331,331,341,328,350,320,361,319,362,315,352,311,347,297,344,284,344,263,350,231,353,206,362,191,364,186,366,176,378,164,384,155,391,150,397,150,405],
  [271,608,215,575],
  [367,503,369,516,368,524,358,554,337,588,328,604],
  [30,497,45,513,66,537,79,549,90,556,106,574],
  [367,503,367,492,371,480,373,460,365,452,365,446,370,433,370,430,365,424,366,409,365,393,364,390,357,385,356,381,358,375,365,366,365,362,363,354,364,351,372,341,376,333],
  [281,467,288,471,305,493,313,497,326,501,333,505],
  [41,532,32,508,30,497],
  [509,407,507,419],
  [142,543,132,558,120,571,113,577],
  [507,419,512,450],
  [507,419,494,395,490,385,490,367,474,350,474,340,476,328,494,327],
  [284,468,289,451,305,414],
  [276,3,272,11,272,18,270,24,259,36,242,65,227,73,213,88,202,96],
  [456,118,451,115,450,107,453,103,459,99,461,89,464,86]
 ].map(path)
 const bounds=extents(ridge),local=r=>r.x<bounds.u+12&&r.u>bounds.x-12&&r.z<bounds.v+12&&r.v>bounds.z-12
 const grove=[]
 let tile
 function plant(){
  if(grove.length)return
  // A small local index keeps placement independent of the rest of the city.
  const cells=new Map(),key=(x,z)=>floor(x/16)*1024+floor(z/16)
  function add(x,z,u,v,r){
   const dx=u-x,dz=v-z,e={x,z,dx,dz,r,l:dx*dx+dz*dz||1},b=r+6
   for(let a=floor((min(x,u)-b)/16);a<=floor((max(x,u)+b)/16);a++)
    for(let j=floor((min(z,v)-b)/16);j<=floor((max(z,v)+b)/16);j++){
     const k=a*1024+j
     if(!cells.has(k))cells.set(k,[])
     cells.get(k).push(e)
    }
  }
  function edge(a,d,closed=false){
   for(let i=2;i<a.length;i+=2)add(a[i-2],a[i-1],a[i],a[i+1],d)
   if(closed)add(a[a.length-2],a[a.length-1],a[0],a[1],d)
  }
  edge(ridge,0,true)
  for(const a of gaps)edge(a,1,true)
  for(const a of walks)edge(a,2.36)
  for(const r of fineRoads)if(local(r))edge(r.a,r.w/2+.85)
  for(const r of paths5Extents)if(local(r))edge(r.a,2.5)
  for(const b of D.buildings)if(b[2]> -4100&&b[2]< -3420&&b[3]> -120&&b[3]<600)edge(b[8],1,true)
  for(const [x,z,r] of TREES)if(x> -4100&&x< -3420&&z> -120&&z<600)add(x,z,x,z,r)
  function blocked(x,z,r){
   const nearby=cells.get(key(x,z))
   if(nearby)for(const e of nearby){
    const X=x-e.x,Z=z-e.z,t=clamp((X*e.dx+Z*e.dz)/e.l,0,1)
    if((X-t*e.dx)**2+(Z-t*e.dz)**2<(e.r+r)**2)return true
   }
   return hitsLot(x,z,r)||gaps.some(a=>withinRing(a,x,z))
  }
  for(let j=1;j<=9600&&grove.length<1300;j++){
   const x=mix(bounds.x,bounds.u,hashUnit(j*271)),z=mix(bounds.z,bounds.v,hashUnit(j*887))
   if(!withinRing(ridge,x,z))continue
   const band=sin(x*.067+z*.034)+cos(z*.079-x*.042)
   const r=3.1+2.1*hashUnit(j*4423)+.32*band
   if(blocked(x,z,r))continue
   grove.push([x,z,r]);add(x,z,x,z,r*.74)
  }
  TREES.push(...grove)
 }
 // One transparent ground tile. Existing GPU/CPU season passes recolour its
 // greens. Leave all path surfaces and shadows to the regular street pass.
 function ground(){
  const c=canvasOf(ceil(bounds.u-bounds.x),ceil(bounds.v-bounds.z)),g=c.getContext('2d')
  g.translate(-bounds.x,-bounds.z)
  function trace(a,loop=true){
   g.beginPath();g.moveTo(a[0],a[1])
   for(let i=2;i<a.length;i+=2)g.lineTo(a[i],a[i+1])
   if(loop)g.closePath()
  }
  trace(ridge);g.clip();g.fillStyle='#80a15e';g.fill()
  const stamp=canvasOf(64),pen=stamp.getContext('2d'),halo=pen.createRadialGradient(32,32,0,32,32,32)
  halo.addColorStop(0,'#24472bc9');halo.addColorStop(.54,'#395e3657');halo.addColorStop(1,'#40603900')
  pen.fillStyle=halo;pen.fillRect(0,0,64,64)
  // Dapple the understorey without allocating an extra texture per tree.
  for(let i=1;i<100;i++){
   pen.fillStyle=i%3?'#19421f2b':'#c7dd7731'
   pen.fillRect(9+hashUnit(i*699)*43,9+hashUnit(i*473)*43,2,3)
  }
  for(const [x,z,r] of grove){
   const s=2.35*r
   g.drawImage(stamp,x-s,z-s,s*2,s*2)
  }
  g.globalCompositeOperation='destination-out'
  // Feather inward. The extra mapped tracks only open a break in the canopy.
  g.lineJoin='round';g.lineCap='round'
  trace(ridge)
  for(const w of [14,8,4,2]){g.globalAlpha=.29;g.lineWidth=w;g.stroke()}
  g.globalAlpha=.26;g.lineWidth=1.7
  for(const a of walks){trace(a,false);g.stroke()}
  g.globalAlpha=1
  for(const a of gaps){trace(a);g.fill()}
  return c
 }
 function paint(g,near){
  if(!near(bounds)||!grove.length)return
  if(!tile)tile=ground()
  g.drawImage(tile,bounds.x,bounds.z)
 }
 return {plant,paint,grove,bounds,gaps,walks}
})()
"""

# Preserve all seasons and use the existing geometry and atlas. Group spring
# flowering trees near the lower walks. This is a visual mix, not a tree census.
CANOPY = r"""
  const isBaesan13=x> -4100&&x< -3420&&z> -120&&z<600&&baesanWood13&&withinRing(baesanWood13.bounds.a,x,z)
  if(isBaesan13||(x> -1250&&x< -600&&z>3100&&z<3570&&withinRing(woods,x,z))){
   const seed=hashUnit(floor(x*817.31-z*752.6))
   const stand=.53*sin(.061*x+.047*z)+.33*cos(.022*x-.084*z)+.14*sin(.326*x)
   const high=clamp((y-13)/(isBaesan13?59:34),0,1)
   const exposure=clamp((altitude(x+12,z+4)-altitude(x-12,z-4))/14,-1,1)
   const light=.45*stand+.38*exposure+.16*high+.45*(seed-.5)
   let slot=light>.425?4:light>.19?5:light>-.045?3:light>-.28?7:6
   if(stand>.32&&seed<.36*(1.-.79*high))slot=floor(s*3)
   s=(slot+((s*8)%1))/8;m=leaves[slot]
  }
"""
