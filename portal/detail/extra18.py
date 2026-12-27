"""Adjust Iksan streets after terrain generation without changing source records."""
import json
from pathlib import Path

def transform(engine):
    plan=json.loads(Path(__file__).with_suffix('.json').read_text())
    token='for(const [id,p] of Object.entries(alignment8.paths)){'
    if engine.count(token)!=1:
        raise ValueError('Check Iksan road fitting order')
    panel="""if(new URLSearchParams(location.search).get('extra18')!=='0'){
 const paths="""+json.dumps(plan['paths'],separators=(',',':'),ensure_ascii=False)+"""
 for(const [id,p] of Object.entries(paths)){
  if(alignment8.paths[id])throw Error('Duplicate Iksan road correction '+id)
  alignment8.paths[id]=p
 }
}
"""
    return engine.replace(token,panel+token)
