"""Apply the small east Iksan route corrections without rewriting source records."""
import json
from pathlib import Path

def transform(engine):
    plan=json.loads(Path(__file__).with_suffix('.json').read_text())
    # Keep the original data available for height interpolation and rechecking.
    token='for(const [id,p] of Object.entries(alignment8.paths)){'
    old='route.id===176||route.id===564'
    if engine.count(token)!=1 or engine.count(old)!=1:
        raise ValueError('Check Iksan road and traffic fitting order')
    panel="""const east17=new URLSearchParams(location.search).get('east17')!=='0'
if(east17){
 const patch="""+json.dumps(plan,separators=(',',':'),ensure_ascii=False)+"""
 for(const key of ['paths','routes','guides'])for(const [id,p] of Object.entries(patch[key])){
  if(alignment8[key][id])throw Error('Duplicate east Iksan correction '+id)
  alignment8[key][id]=p
 }
}
"""
    return engine.replace(token,panel+token).replace(old,'east17&&(route.id===311||route.id===347||route.id===348)||'+old)
