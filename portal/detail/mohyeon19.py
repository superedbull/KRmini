"""Apply the Mohyeon neighbourhood survey overlay after v18."""
from pathlib import Path
import json

def transform(engine):
    token='for(const [id,p] of Object.entries(alignment8.paths)){'
    guide='mohyeon18?.guides[route.id]||'
    curb='  if(b.plain74)continue // No generic symmetric sidewalk'
    hook='const heldOutlines=new Set([...roadReviewHolds]'
    if any(engine.count(a)!=1 for a in (token,guide,curb,hook)) or 'const mohyeon19=' in engine:
        raise ValueError('Check Mohyeon v19 street, guide and display hooks')
    table=Path(__file__).with_suffix('.json').read_text().strip()
    record=json.loads((Path(__file__).resolve().parents[1]/'audit/iksan19-mohyeon.json').read_text())
    plan=json.loads(table)
    if plan['routes'].keys()!=plan['guides'].keys():
        raise ValueError('Unpaired Mohyeon traffic guide')
    engine=engine.replace(token,"""const mohyeon19=new URLSearchParams(location.search).get('mohyeon19')==='0'?null:"""+table+"""
if(mohyeon19)for(const [group,rows]of Object.entries(mohyeon19)){
 for(const [id,row]of Object.entries(rows)){
  if(alignment8[group][id])throw Error('Duplicate Mohyeon v19 '+group+' '+id)
  alignment8[group][id]=row
 }
}
"""+token)
    engine=engine.replace(guide,'mohyeon19?.guides[route.id]||'+guide)
    # No second, symmetric sidewalk in the small residential alleys.
    engine=engine.replace(curb,"  if(mohyeon19?.paths[b.id]&&![3173,2251,1696].includes(b.id))continue\n"+curb)
    return engine.replace(hook,"""// Preserve the original registry even where its footprints are disputed.
for(const [key,signature]of Object.entries("""+json.dumps(record,ensure_ascii=False,separators=(',',':'))+""")){
 const i=+key,b=D.buildings[i]
 if(!mohyeon19||new URLSearchParams(location.search).get('footprints')==='1'){
  roadReviewHolds.delete(i)
  continue
 }
 if(!b||F.shops[i]?.length||streetFronts.has(i)||retiredParts.has(i)||
    JSON.stringify([0,1,2,3,5,7,8,13,14,15,16].map(j=>b[j]))!==JSON.stringify(signature))
   throw Error('Recheck Mohyeon v19 footprint B'+key)
 roadReviewHolds.add(i)
}
"""+hook)
