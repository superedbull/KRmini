"""Iksan neighbourhood roads, traffic and adjacent scenery. Preserve D and ST."""
import json
from pathlib import Path

_TRAFFIC = """
const alignment8=__PLAN__
for(const [id,p] of Object.entries(alignment8.paths)){
 const r=D.roads[id]
 if(!r||r[1]!==p.oldName||r[2].join()!==p.before.join()||widthOf(...r)!==p.oldWidth||
    CLEAR.roads[id]||CLEAR.widths[id])throw Error('Recheck Iksan road R'+id)
}
for(const [id,source] of Object.entries(alignment8.routes)){
 if(JSON.stringify(ST.routes[id])!==JSON.stringify(source)||CLEAR.traffic[id])
   throw Error('Recheck Iksan vehicle route V'+id)
}
const guide8={
 819:[[-4873.661,1992.5,-4872.2471,1965,-4870.2,1944,-4864.46,1921.35,-4859.853,1898.87],Array(4).fill(1.17)],
 767:[alignment8.paths[2750].after.slice(16,22).concat(ST.routes[767][4].slice(6)),
      Array(ST.routes[767][4].length/2-1).fill(1.17)]
}
"""
_MOVES = """
// The adjusted alleys cross procedurally placed trees and parking rows.
for(const [key,start,dx,dz,points] of alignment8.moves){
 const source=key==='trees'?TREES:F[key]
 for(const [n,[x,z]] of points.entries()){
  const pt=source[start+n]
  if(!pt||pt[0]!==x||pt[1]!==z)throw Error('Recheck Iksan '+key+' '+(start+n))
  pt[0]=x+dx
  pt[1]=z+dz
 }
}
"""
_TURN = """
 // Blend the axis before applying the right/left offset. The tangent drives
 // both the heading and the normal, so the vehicle never jumps at a corner.
 if(vehicle&&(route.id===767||route.id===819)&&!route.pilot){
  const j=s-a.s<a.l*.5?lo:lo+1
  const p=route.a[j-1],q=route.a[j]
  if(p&&q){
   const radius=min(3.75,p.l*.5,q.l*.5),d=s-q.s
   if(abs(d)<radius){
    const t=(d+radius)/(2*radius),u=1-t
    const x=q.x+radius*(q.dx*t*t-p.dx*u*u),z=q.z+radius*(q.dz*t*t-p.dz*u*u)
    const dx=p.dx*u+q.dx*t,dz=p.dz*u+q.dz*t,k=lateral/hypot(dx,dz)
    return [x-dz*k,z+dx*k,Math.atan2(dz,dx),false]
   }
  }
 }
"""

def transform(engine):
    plan = json.loads(Path(__file__).with_name('iksan8.json').read_text())
    plan['paths'].update(json.loads(Path(__file__).with_name('iksan9.json').read_text()))
    def once(key, val):
        nonlocal engine
        if engine.count(key)!=1:
            raise ValueError('Iksan road anchor changed '+key)
        engine=engine.replace(key,val,1)
    # The west infill is appended later by fitWestYards. Edit its own copy
    # before the list is merged, with an exact position and crown guard.
    for x,z,r,u,v in plan.pop('yardTrees'):
        once(f'[{x},{z},{r}]',f'[{u},{v},{r}]')
    turn=' return [a.x+a.dx*(s-a.s)-a.dz*lateral'
    once(turn,_TURN+turn)
    routes='const routes=ST.routes.map(([name,walk,w,one,coords],id)=>{'
    once(routes,_TRAFFIC.replace('__PLAN__',json.dumps(plan,ensure_ascii=False,separators=(',',':')))+routes)
    once('const guide=(id===323', 'const guide=guide8[id]||(id===323')
    roads='const fineRoads=D.roads.map(([k,name,a,n,one],id)=>{'
    once(roads,_MOVES+roads)
    width=' let w=widthOf(k,name,a,n,one)'
    once(width,width+"""
 const correction=alignment8.paths[id]
 if(correction){
  a=correction.after
  w=correction.w??w
  name=correction.name??name
 }""")
    return engine
