"""Fit Changin and Mokcheon lanes after terrain generation, before route assembly."""
import json
from pathlib import Path

def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Check Iksan lane anchor '+a)
        engine=engine.replace(a,b)
    data=json.loads(Path(__file__).with_suffix('.json').read_text())
    if set(data['routes'])!=set(data['guides']):raise ValueError('Check Gojan route IDs')
    key='for(const [id,p] of Object.entries(alignment8.paths)){'
    once(key,"""const centralQuery20=new URLSearchParams(location.search)
const central20=centralQuery20.get('central20')==='0'||centralQuery20.get('footprints')==='1'?null:"""+json.dumps(data,ensure_ascii=False,separators=(',',':'))+"""
if(central20)for(const [group,changes]of Object.entries(central20))for(const [id,row]of Object.entries(changes)){
 if(alignment8[group][id])throw Error('Duplicate Iksan correction '+group+' '+id)
 alignment8[group][id]=row
}
"""+key)
    key='madong16.guides[route.id]||'
    once(key,'central20?.guides[route.id]||'+key)
    key=' const lead=traffic.find(t=>t.bus)'
    once(key,""" // Keep V391's opposing pair on the two straight passing sections.
 // Other routes may change the seeded sequence, so phase this pair locally.
 if(central20)for(const t of traffic)if(t.path.id===391)t.start=t.path.len*(t.sign<0?.10:.34)
"""+key)
    key='  if(b.plain74)continue // No generic symmetric sidewalk'
    once(key,'  if(central20?.paths[b.id])continue\n'+key)
    key='  if((b.id===2272||b.id===2274)&&b.profile){'
    once(key,"""  if(central20?.paths[b.id]){
   street(b.a,b.w,b.profile,0,b.k==='track'?'#afa48d':b.id===1518?'#929394':'#949693')
   continue
  }
"""+key)
    key='  if(madong16.paths[id])continue'
    once(key,key+'\n  if(central20?.paths[id])continue')

    # The two observed sections of the west verge are reddish. Keep
    # colours inside the surveyed surface and break at the junction.
    key=' paintJunctions(g,x,z,size,density)'
    once(key,key+"""
 if(central20&&density>.7&&near({x:-4320,u:-4225,z:4770,v:5025})){
  const p=central20.paths[3212].profile
  g.save();g.lineCap='butt'
  for(const [i,start,end]of [[8,.63,1],[9,0,1],[10,0,.43],[13,.51,1],[14,0,1],[15,0,.29]]){
   const j=i*3,x0=p[j],z0=p[j+1],u=p[j+3]-x0,v=p[j+4]-z0,L=hypot(u,v)
   const point=t=>{const r=(mix(p[j+2],p[j+5],t)*.5-.29)/L;return [x0+u*t-v*r,z0+v*t+u*r]}
   line([...point(start),...point(end)],.44,'#a46f61')
  }
  g.restore()
 }
""")
    key='const heldOutlines=new Set([...roadReviewHolds].map(i=>D.buildings[i]))'
    records=json.loads((Path(__file__).resolve().parents[1]/'audit/iksan20-pyeonghwa.json').read_text())
    once(key,"""const pyeonghwaLots20="""+json.dumps(records,ensure_ascii=False,separators=(',',':'))+"""
for(const [k,sig]of Object.entries(pyeonghwaLots20)){
 const i=+k,b=D.buildings[i]
 if(!central20){roadReviewHolds.delete(i);continue}
 if(!b||retiredParts.has(i)||streetFronts.has(i)||F.shops[i]?.length||
    JSON.stringify([0,1,2,3,5,7,8,13,14,15,16].map(j=>b[j]))!==JSON.stringify(sig))
    throw Error('Review Pyeonghwa access B'+i)
 roadReviewHolds.add(i)
}
"""+key)
    once(key,"""// Preserve the previous road-based hold in comparison mode only.
if(!central20&&centralQuery20.get('footprints')!=='1'){
 const b=D.buildings[28069]
 if(b[2]!==-4084.42||b[3]!==4902.37||b[14]!=='목천동 1312'||F.shops[28069]?.length||streetFronts.has(28069))throw Error('Review the old Gojan lot')
 roadReviewHolds.add(28069)
}
"""+key)
    return engine
