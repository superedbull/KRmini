"""Apply the Songhak lane survey after v19."""
from pathlib import Path
import json

def transform(engine):
    token='for(const [id,p] of Object.entries(alignment8.paths)){'
    guide='mohyeon19?.guides[route.id]||'
    curb='  if(b.plain74)continue // No generic symmetric sidewalk'
    if any(engine.count(a)!=1 for a in (token,guide,curb)) or 'const songhak20=' in engine:
        raise ValueError('Check Songhak v20 street and guide hooks')
    table=Path(__file__).with_suffix('.json').read_text().strip()
    plan=json.loads(table)
    if plan['routes'].keys()!=plan['guides'].keys():
        raise ValueError('Unpaired Songhak traffic guide')
    engine=engine.replace(token,"""const songhakQuery20=new URLSearchParams(location.search)
const songhak20=songhakQuery20.get('songhak20')==='0'||songhakQuery20.get('footprints')==='1'?null:"""+table+"""
if(songhak20)for(const [group,rows]of Object.entries(songhak20)){
 for(const [id,row]of Object.entries(rows)){
  if(alignment8[group][id])throw Error('Duplicate Songhak v20 '+group+' '+id)
  alignment8[group][id]=row
 }
}
"""+token)
    engine=engine.replace(guide,'songhak20?.guides[route.id]||'+guide)
    # Avoid adding symmetric pavements to tight residential lanes.
    return engine.replace(curb,"  if(songhak20?.paths[b.id]&&![2901,2987].includes(b.id))continue\n"+curb)
