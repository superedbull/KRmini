"""Overlay Mohyeon lanes after terrain generation and before drawing traffic."""
from pathlib import Path
import json

def transform(engine):
    token='for(const [id,p] of Object.entries(alignment8.paths)){'
    guide='gyemun17?.guides[route.id]||'
    if engine.count(token)!=1 or engine.count(guide)!=1 or 'const mohyeon18=' in engine:
        raise ValueError('Check Mohyeon traffic and street anchors')
    table=Path(__file__).with_suffix('.json').read_text().strip()
    plan=json.loads(table)
    if plan['routes'].keys()!=plan['guides'].keys():
        raise ValueError('Mohyeon vehicle guide mismatch')
    engine=engine.replace(token,"""const mohyeon18=new URLSearchParams(location.search).get('mohyeon18')==='0'?null:"""+table+"""
if(mohyeon18)for(const [group,rows]of Object.entries(mohyeon18)){
 for(const [id,row]of Object.entries(rows)){
  if(alignment8[group][id])throw Error('Duplicate Mohyeon '+group+' '+id)
  alignment8[group][id]=row
 }
}
"""+token).replace(guide,'mohyeon18?.guides[route.id]||'+guide)

    # Keep the same tree on the same verge. A single crown now overhangs
    # the narrow western mouth of R2009, so follow its row by 2.20 m.
    tree='// All six ends are west of the base raster'
    if engine.count(tree)!=1:
        raise ValueError('Check Baesan-ro planting row')
    engine=engine.replace(tree,"""if(mohyeon18){
 const tree=TREES.find(p=>p[0]===-4070.9&&p[1]===1390.8)
 if(!tree||tree[2]!==1.99)throw Error('Check Baesan-ro roadside tree')
 tree[0]=-4070.26;tree[1]=1388.70
}
"""+tree)
    # On the four narrow lanes retain the full asphalt width without a
    # generic two-sided sidewalk crossing the walls on the inside of bends.
    curb='  if(b.plain74)continue // No generic symmetric sidewalk'
    if engine.count(curb)!=1:
        raise ValueError('Check Mohyeon curb drawing')
    engine=engine.replace(curb,"  if(mohyeon18?.paths[b.id]&&[1559,2009,2010,3235].includes(b.id))continue\n"+curb)
    hook='const heldOutlines=new Set([...roadReviewHolds]'
    if engine.count(hook)!=1:
        raise ValueError('Check surveyed building visibility')
    return engine.replace(hook,"""// The comparison switch restores the original road and its original holds.
if(!mohyeon18&&new URLSearchParams(location.search).get('footprints')!=='1'){
 for(const i of [25383,25384,25388])roadReviewHolds.delete(i)
 const b=D.buildings[25372]
 if(b[2]===-3342.09&&b[3]===1329.99&&!F.shops[25372]?.length&&!streetFronts.has(25372))roadReviewHolds.add(25372)
}
"""+hook)
