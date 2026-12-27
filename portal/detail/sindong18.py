"""Manseok, Sinyong and Sindong lanes. Keep D, ST and the terrain intact."""
import json
from pathlib import Path

def transform(engine):
    def once(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check Sindong anchor '+old)
        engine=engine.replace(old,new)
    plan=Path(__file__).with_suffix('.json').read_text().strip()
    data=json.loads(plan)
    if data['guides'].keys()!=data['routes'].keys():raise ValueError('Check Sindong guides')
    key='const namjung14=new URLSearchParams'
    once(key,"""const sindongQuery18=new URLSearchParams(location.search)
const sindong18=sindongQuery18.get('sindong18')==='0'||sindongQuery18.get('footprints')==='1'?null:"""+plan+"""
if(sindong18)for(const [group,table] of Object.entries(sindong18))for(const [id,row] of Object.entries(table)){
 if(alignment8[group][id])throw Error('Duplicate Sindong correction '+group+' '+id)
 alignment8[group][id]=row
}
"""+key)
    once('madong16.guides[route.id]||','sindong18?.guides[route.id]||madong16.guides[route.id]||')
    key="  if(b.plain74)continue // No generic symmetric sidewalk"
    once(key,"  if(sindong18?.paths[b.id]&&b.id!==1410&&b.id!==1393)continue // unmarked village roads\n"+key)
    key="  if((b.id===2272||b.id===2274)&&b.profile){"
    once(key,"""  if(sindong18?.paths[b.id]&&b.id!==1410&&b.id!==1393){
   const color=b.id===2694?'#bda98a':b.id===2676?'#b1a796':b.id===2710||b.id===2645?'#a6a8a6':b.id<2000?'#8c908f':'#9c9f99'
   street(b.a,b.w,b.profile,0,color)
   continue
  }
"""+key)
    key='  if(madong16.paths[id])continue'
    once(key,key+'\n  if(sindong18?.paths[id])continue')
    # Keep each planter and passer-by on the same shop frontage. Check the
    # registry and shop IDs together before replacing procedural offsets.
    key="function patronOffset13(p,index,t,stop){"
    once(key,"""const shopEdges18={
 7459:[24157,1.03],7385:[24158,.57],6796:[26783,.87],5900:[28417,.387],
 7795:[29112,.283],5068:[29281,.92],8786:[33976,.571],6308:[26784,.46]
}
"""+key+"""
 const lane=sindong18&&shopEdges18[index]
 if(lane&&lane[0]===p.index)return lane[1]+.032*sin(t)-.044*stop""")
    key="function gyemunWalk17(p,index,u){"
    once(key,key+"""
 if(sindong18){
  if(index===7385&&p.index===24158)return u*.73-.74
  if(index===5900&&p.index===28417)return u*.64-.98
  if(index===7795&&p.index===29112)return u*.67-1.08
  if(index===8786&&p.index===33976)return u*.7-.55
 }""")
    key='   if(p.index===17099&&id===7017)'
    once(key,"""   if(sindong18&&(id===7385||id===5900||id===8786)){
    if(p.index===24158&&id===7385)[x,z]=at(-5.13,.49)
    if(p.index===28417&&id===5900)[x,z]=at(-5.11,.46)
    if(p.index===33976&&id===8786)[x,z]=at(2.35,.41)
    y=altitude(x,z)
   }
"""+key)
    return engine
