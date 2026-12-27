"""Reversible default visibility for reviewed historical footprints.

Use only exact-centroid matches listed by the checked-in 2D audit. Preserve
original lots, RNG sequence and full geometry under ?footprints=1.
"""
from pathlib import Path

def _iksan_visibility(engine):
    """Use the same display decision for the other consumers of a shell."""
    def once(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Iksan visibility anchor changed: ' + old[:60])
        engine = engine.replace(old, new)

    signature=(Path(__file__).resolve().parents[1]/'audit'/'iksan-koat.json').read_text()
    once('const roadReviewHolds=new Set()', 'const koatRegistry9='+signature+'const roadReviewHolds=new Set()')
    once("  if(b&&b[2]===x&&b[3]===z&&b[0]==='yes'", """  if(koatRegistry9[i]){
   const signature=[0,1,2,3,5,7,14,15,16].map(j=>b[j])
   if(x!==b[2]||z!==b[3]||JSON.stringify(signature)!==JSON.stringify(koatRegistry9[i])||
      F.shops[i]?.length||streetFronts.has(i))throw Error('Review KOAT building B'+i)
   roadReviewHolds.add(i)
   continue
  }
  if(b&&b[2]===x&&b[3]===z&&b[0]==='yes'""")
    yucheon=(Path(__file__).resolve().parents[1]/'audit'/'iksan14-yucheon.json').read_text()
    once('const roadReviewHolds=new Set()', 'const yucheon14='+yucheon+'const roadReviewHolds=new Set()')
    once('  if(koatRegistry9[i]){', """  if(yucheon14[i]){
   const current=[0,1,2,3,5,7,8,13,14,15,16].map(j=>b[j])
   if(x!==b[2]||z!==b[3]||JSON.stringify(current)!==JSON.stringify(yucheon14[i])||
      F.shops[i]?.length||streetFronts.has(i)||retiredParts.has(i))throw Error('Recheck Yucheon road survey B'+i)
   roadReviewHolds.add(i)
   continue
  }
  if(koatRegistry9[i]){""")
    # The audit uses oldFootprints to identify replacement models. Keep the
    # temporary display exclusions in a separate set, keyed by object identity.
    once('function city(){', '''const heldOutlines=new Set([...roadReviewHolds].map(i=>D.buildings[i]))
function city(){''')
    once('if(oldFootprints.has(b))continue',
         'if(oldFootprints.has(b)||heldOutlines.has(b))continue')
    once('if(retiredParts.has(i))continue\n  const b=D.buildings[i],v=b[8],n=2*b[13]',
         'if(retiredParts.has(i)||roadReviewHolds.has(i))continue\n  const b=D.buildings[i],v=b[8],n=2*b[13]')
    once('if(retiredParts.has(i)||(i>=21826',
         'if(roadReviewHolds.has(i)||retiredParts.has(i)||(i>=21826')
    # Preserve the original sorted sequence for shared #road-* links. Skip
    # hidden lots in interactive walks and never generate detached facades.
    once('if(main)roadByBuilding[i]=record',
         'if(main&&!roadReviewHolds.has(i))roadByBuilding[i]=record')
    once('for(const k of shops||[])if(k[0]<b[13])walls.add(k[0])',
         'if(roadReviewHolds.has(i))continue\n  for(const k of shops||[])if(k[0]<b[13])walls.add(k[0])')
    once('const frontageRuns=collectFrontages()', '''const sourceRuns=collectFrontages()
const frontageRuns=sourceRuns.map(run=>run.some(([i])=>roadReviewHolds.has(i))
 ?run.filter(([i])=>!roadReviewHolds.has(i)):run)
function mapRoadStep(key,from,to){
 if(!/^road-[0-9]+-[0-9]+$/.test(key))return key
 const [,arg,step]=key.split('-')
 const src=from[arg],dst=to[arg]
 if(!src||src===dst)return key
 return 'road-'+arg+'-'+dst.indexOf(src[step])
}''')
    once("history.replaceState(null,'','#'+key)}catch{}\n}\nfunction tripPickers()",
         "history.replaceState(null,'','#'+mapRoadStep(key,frontageRuns,sourceRuns))}catch{}\n}\nfunction tripPickers()")
    once('if(changeTrip(key))return',
         'if(changeTrip(mapRoadStep(key,sourceRuns,frontageRuns)))return')
    return engine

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
    return _iksan_visibility(engine) if name=='iksan' else engine
