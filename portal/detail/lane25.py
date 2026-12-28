"""Apply sparse per-service offsets after the vehicle and route transforms."""
import json
from pathlib import Path


def transform(engine,city):
    if city not in ['iksan','sokcho']:
        raise ValueError(city)
    here=Path(__file__).parent
    offsets=json.loads((here/('lane25-'+city+'.json')).read_text())
    helpers=(here/'lane25.js').read_text()
    start='function linePoint25(r,s){'
    point=' return [mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper),r.roads[l]]'
    target=' return inward25(r,s,l,k,dx,dz,len,mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper))'
    ready=' ready25=true\n}'
    for key in [start,point,ready]:
        if engine.count(key)!=1:
            raise ValueError('Bus integration changed at '+key[:48])
    # Indices are assigned after the optional local route ordering.
    load=""" for(const [i,id,first,curve] of DATA_LANE25){
  const r=lines25[i]
  if(r?.id===id&&r.stops[0][3]===first)r.inward25=curve
 }
""".replace('DATA_LANE25',json.dumps(offsets,ensure_ascii=False,separators=(',',':')))
    return engine.replace(start,helpers+'\n'+start).replace(point,target).replace(ready,load+ready)
