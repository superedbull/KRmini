"""Local paint for the corrected R1701. All distances in metres from the north.

The markings follow observed types. Anchors and dimensions are estimates.
+1 is southbound in the west lane, -1 northbound in the east lane.
"""
import json

MARKS = {
    'crossings': [88.8, 154.3],
    'humps': [20, 96.5, 138.4],
    'speed30': [[1, 56], [-1, 148]],
    'diamonds': [[1, 30.8], [-1, 108], [1, 130.5]],
}


def transform(engine):
    anchor = 'function* streetPasses81(g,x,z,size,overview,density){'
    surface = "  street(b.a,b.w,b.profile,0,b.w<6?'#979994':b.w<8?'#868b89':'#626c72')"
    generic = "  if(trail||w<5.8&&name!=='무왕로20길')continue"
    hook = ' paintIksan8(g,near,line,density)\n'
    for tag in (anchor, surface, generic, hook):
        if engine.count(tag) != 1:
            raise ValueError('Check R1701 road paint hook ' + tag)
    engine = engine.replace(anchor, PAINT.replace('__MARKS__', json.dumps(MARKS)) + anchor)
    # Reuse the existing asphalt and curb passes. Never overlay a second mesh.
    engine = engine.replace(surface, surface.replace("b.w<6?", "b.id===1701&&seonhwa10?'#727879':b.w<6?"))
    engine = engine.replace(generic, '  if(id===1701&&seonhwa10)continue\n' + generic)
    return engine.replace(hook, hook + ' if(seonhwa10&&near(seonhwa10.road))paintSeonhwa10(g,line,density)\n')


PAINT = r"""
// The road is shared by the ground cache, the zoom patches and the fallback.
// Only prepare these strokes for the reviewed north-to-south alignment.
const seonhwa10=(()=>{
 const road=fineRoads.find(r=>r.id===1701)
 if(!road||road.trail||road.profile||road.one)return
 const {a,w}=road
 if(a.length!==14||hypot(a[0]+4062.3165,a[1]-1033.1733)>.5||
    hypot(a[12]+4132.6667,a[13]-1256.6617)>.5)return
 const marks=__MARKS__,runs=[],knots=[0],strokes=[],symbols=[]
 for(let j=2;j<a.length;j+=2){
  const x=a[j-2],z=a[j-1],dx=a[j]-x,dz=a[j+1]-z,L=hypot(dx,dz)
  if(L<.1)return
  const start=knots.at(-1),end=start+L
  runs.push({x,z,start,end,c:dx/L,s:dz/L})
  knots.push(end)
 }
 const point=(p,d,t)=>[p.x+(d-p.start)*p.c-t*p.s,p.z+(d-p.start)*p.s+t*p.c]
 // Reserve the crosswalk, stop bars and painted bumps on all five stripes.
 const cuts=[...marks.crossings.map(d=>[d-3.35,d+3.35]),
             ...marks.humps.map(d=>[d-1.75,d+1.75])].sort((a,b)=>a[0]-b[0])
 // First two service crossings, then the west, east footpath and west branches.
 // Retain the double yellow line opposite a T junction.
 for(const t of [0,w/2-.17,w/2-.45,.17-w/2,.45-w/2]){
  const gaps=[5,2.65,2.65,t<0?0:3.65,t<0?1.55:0,t<0?0:3.65,5]
  for(const [i,p] of runs.entries()){
   const lo=p.start+gaps[i],hi=p.end-gaps[i+1]
   let from=lo
   for(const [left,right] of cuts){
    if(right<=from||left>=hi)continue
    if(left>from)strokes.push([t,...point(p,from,t),...point(p,left,t)])
    from=right
   }
   if(hi>from)strokes.push([t,...point(p,from,t),...point(p,hi,t)])
  }
 }
 function add(kind,dir,d){
  const p=runs.find(p=>d>p.start+2&&d<p.end-2)
  if(!p)throw Error('Check R1701 symbol at '+d)
  const [x,z]=point(p,d,dir*(w/4-.16))
  symbols.push({kind,x,z,d,dir,a:Math.atan2(p.s,p.c)+(dir===0?0:dir*PI/2)})
 }
 for(const d of marks.crossings)add('cross',0,d)
 for(const d of marks.humps)add('hump',0,d)
 for(const [dir,d] of marks.speed30)add('30',dir,d)
 for(const [dir,d] of marks.diamonds)add('diamond',dir,d)
 return {road,strokes,symbols}
})()
function paintSeonhwa10(g,line,density){
 const {road,strokes,symbols}=seonhwa10,half=road.w/2
 g.save();g.lineCap='butt';g.lineJoin='round'
 g.globalAlpha=smooth(clamp((density-.18)/.72,0,1))
 for(const [t,x,z,u,v] of strokes)
  line([x,z,u,v],max(t?.115:.15,min(t?.21:.34,.59/density)),t?'#eeb847':'#f7c151')
 const white='#fffbea'
 for(const {kind,x,z,a} of symbols){
  g.save();g.translate(x,z);g.rotate(a)
  g.globalAlpha=smooth(clamp((density-.4)/(kind==='cross'||kind==='hump'?.9:1.9),0,1))
  if(kind==='cross'){
   g.fillStyle=white
   for(let i=-2;i<=2;i++)g.fillRect(-1.8,i*.97-.245,3.6,.49)
   for(const dir of [-1,1])g.fillRect(-dir*3.03-.16,dir>0?.13:.49-half,.32,half-.62)
  }else if(kind==='hump'){
   const e=half-.24
   g.fillStyle='#eab444';g.fillRect(-1.5,-e,3,2*e)
   g.beginPath();g.rect(-1.5,-e,3,2*e);g.clip()
   g.beginPath()
   for(let t=-e-2;t<e+2;t+=1.04){g.moveTo(-1.7,t+.97);g.lineTo(1.7,t-.97)}
   g.strokeStyle=white;g.lineWidth=.44;g.stroke()
  }else if(kind==='diamond'){
   line([-0.59,0,0,-1.88,.59,0,0,1.88,-.59,0],.16,white)
  }else{
   // Tall road numerals as local curves, independent of device fonts.
   g.strokeStyle=white;g.lineWidth=.17;g.beginPath()
   g.moveTo(-.78,-.96);g.quadraticCurveTo(-.77,-1.71,-.47,-1.71)
   g.bezierCurveTo(-.04,-1.71,-.005,-.08,-.44,-.06)
   g.bezierCurveTo(.02,-.07,-.02,1.71,-.47,1.71)
   g.quadraticCurveTo(-.8,1.71,-.79,.94)
   g.moveTo(.15,-.94);g.bezierCurveTo(.15,-1.98,.79,-1.98,.79,-.94)
   g.lineTo(.79,.94);g.bezierCurveTo(.79,1.98,.15,1.98,.15,.94);g.closePath();g.stroke()
  }
  g.restore()
 }
 g.restore()
}
"""
