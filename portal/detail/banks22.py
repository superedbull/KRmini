"""Dongsan-dong retaining walls. Geometry provenance and checks in audit/banks22.md."""
import json
from pathlib import Path


_PATCH = """
// 35604029 F0047224. The DXF line is the crest in plan. Estimate its height
// from the uphill grade, sampling both sides again at every section.
function banks22(){
 const runs=__RUNS22__
 function section([x,z,u,v]){
  const y=altitude(x,z),back=altitude(u,v),top=Math.max(y,back)+.11
  const f=.26/Math.hypot(u-x,v-z)
  return [[x,y-.32,z],[x,top-.08,z],[x,top,z],
          [x+(u-x)*f,top,z+(v-z)*f],[u,back-.12,v]]
 }
 function end(p,sign){
  tri(p[0],p[2],p[3],slate,.86,sign)
  tri(p[0],p[3],p[4],slate,.86,sign)
 }
 for(const run of runs){
  let a=section(run[0])
  end(a,1)
  for(let j=1;j<run.length;j++){
   const p=run[j-1],q=run[j],n=Math.ceil(Math.hypot(q[0]-p[0],q[1]-p[1])/1.6)
   for(let k=1;k<=n;k++){
    const b=section(p.map((x,i)=>x+(q[i]-x)*k/n))
    quad(a[0],b[0],b[1],a[1],grey,.89,1)
    quad(a[1],b[1],b[2],a[2],stone,.94,1)
    quad(a[2],b[2],b[3],a[3],stone,1,1)
    quad(a[3],b[3],b[4],a[4],turf,.87,1)
    a=b
   }
  }
  end(a,-1)
 }
}
"""


def transform(engine):
    hook = ' cityTiers.terrainEnd=ptr'
    if engine.count(hook) != 1 or engine.count('function city(){') != 1 or 'function banks22(' in engine:
        raise ValueError('Check Iksan city geometry and banks22 placement')
    data = json.loads(Path(__file__).with_suffix('.json').read_text(encoding='utf-8'))
    runs = [row[-1] for row in data]
    patch = _PATCH.replace('__RUNS22__', json.dumps(runs, separators=(',', ':')))
    return engine.replace('function city(){', patch+'function city(){').replace(hook, ' banks22()\n'+hook)
