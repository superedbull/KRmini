"""Reversible default visibility for previously unclassified single-storey shells.

Use only exact-centroid matches listed by the checked-in 2D audit. Preserve
original lots, RNG sequence and full geometry under ?footprints=1.
"""
from pathlib import Path

def transform(engine):
    name='sokcho' if 'REGION={"id":"sokcho"' in engine else 'iksan'
    holds=(Path(__file__).resolve().parents[1]/'audit'/(name+'.holds')).read_text()
    start="function city(){"
    assert engine.count(start)==1
    engine=engine.replace(start,"""
const roadReviewHolds=new Set()
if(new URLSearchParams(location.search).get('footprints')!=='1'){
 for(const [i,x,z] of HOLDS){
  const b=D.buildings[i]
  if(b&&b[2]===x&&b[3]===z&&b[0]==='yes'&&!b[1]&&b[5]===1&&!b[7]&&!F.shops[i]?.length&&!streetFronts.has(i))roadReviewHolds.add(i)
 }
}
""".replace('HOLDS',holds)+start)
    # Keep the original shell's two random palette draws.
    slot='  const b=D.buildings[i],districtStyle=apt?housing(name,b):null'
    assert engine.count(slot)==1
    engine=engine.replace(slot,slot+'\n  if(roadReviewHolds.has(i))continue')
    engine=engine.replace('const registry=D.buildings.flatMap((b,i)=>!retiredParts.has(i)', 'const registry=D.buildings.flatMap((b,i)=>!roadReviewHolds.has(i)&&!retiredParts.has(i)')
    # Avoid ghost shadows/occluders in the contact and reflection passes.
    engine=engine.replace('if(!b||retiredParts.has(i)||!(b[4]>0))continue','if(!b||retiredParts.has(i)||roadReviewHolds.has(i)||!(b[4]>0))continue')
    engine=engine.replace('if(!b||!near(b[2],b[3],64)||retiredParts.has(i))continue','if(!b||!near(b[2],b[3],64)||retiredParts.has(i)||roadReviewHolds.has(i))continue')
    return engine
