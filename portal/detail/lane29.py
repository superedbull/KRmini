"""Reconcile the v28 Seonhwa-ro 6-gil junction with the survey corridor."""
from pathlib import Path
import json

def transform(engine):
    if 'function paveLane29(' in engine or 'const groundsS25=' in engine:
        return engine
    def patch(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError('Lane 29 anchor changed '+mark[:65])
        engine=engine.replace(mark,code)
    patch('function linePoint25(r,s){','function beforeLane29(r,s){')
    patch('function along(route,s,lateral=0,vehicle=false){','function alongBeforeLane29(route,s,lateral=0,vehicle=false){')
    marker='const gunikSource12=D.buildings[31303]'
    patch(marker,Path(__file__).with_suffix('.js').read_text()+'\n'+marker)
    a='const paintedRoads52=sourcesI26.map(roadI26).map(paveI27).map(paveLane28)'
    patch(a,a+'.map(paveLane29)')
    register=(Path(__file__).resolve().parents[1]/'audit/iksan.holds').read_text()
    if register not in engine:
        old=[r for r in json.loads(register) if r[0]!=31586]
        patch(json.dumps(old,separators=(',',':')),register)
    marker='for(const [key,signature] of Object.entries(railData18.hold)){'
    patch(marker,'''for(const [id,[raw,hash]]of sourceLots29)if(hashText(JSON.stringify(raw))!==hash||retiredParts.has(id)||streetFronts.has(id))throw Error('Recheck Seonhwa-ro lot B'+id)
if(!lane29Enabled||new URLSearchParams(location.search).get('footprints')==='1')roadReviewHolds.delete(31586)
else{
 const b=D.buildings[31586]
 if(hashText(JSON.stringify(b))!==3054837480||retiredParts.has(31586)||F.shops[31586]?.length||streetFronts.has(31586))
  throw Error('Check surveyed crossing B31586')
 roadReviewHolds.add(31586)
}
'''+marker)
    patch('const heldOutlines=new Set([...roadReviewHolds]', 'vergesLane29()\nconst heldOutlines=new Set([...roadReviewHolds]')
    patch('  potential.push({...r,mark})', '''  if(lane29Enabled&&abs(x+4648.89)<.001&&abs(z-1641.68)<.001){
   r.x+=shiftLane29(2721,x,z)
   for(const arm of r.arms)if(arm.name==='배산로3길'&&cos(arm.a)>.9)arm.a=0
  }
  potential.push({...r,mark})''')
    arm='   b.cross=max(4,...arms.map(t=>abs(sin(t.a-b.a))>.46?t.w*.5+.74:0))'
    patch(arm,arm+'''
   if(lane29Enabled&&abs(r.x+4663.69)<.001&&abs(r.z-1641.68)<.001&&b.name==='배산로3길'&&cos(b.a)>.9)b.cross=11.3''')
    # At 2x relief the downhill pole head would sit just 4.83m above the uphill lane.
    patch('  box(X,Y-.25,Z,.23,6.96,.23,steel,a)', '''  const lift29=lane29Enabled&&abs(r.x+4663.69)<.001&&abs(r.z-1641.68)<.001?.6:0
  box(X,Y-.25,Z,.23,6.96+lift29,.23,steel,a)''')
    for mark in ['Y+6.05,Z+depth*c*.5','Y+5.20,k,.35,.776','Y+5.89,k+.12*s','Y+5.59,k,a,r,b,false']:
        patch(mark,mark.replace('Y+','Y+lift29+'))
    return engine
