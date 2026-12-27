"""Add Sindong's unmarked streets after sindong18. D, ST and terrain stay intact."""
import json
from pathlib import Path

def transform(engine):
    def once(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check Sindong 19 anchor '+old)
        engine=engine.replace(old,new)
    plan=Path(__file__).with_suffix('.json').read_text().strip()
    data=json.loads(plan)
    if data['guides'].keys()!=data['routes'].keys():raise ValueError('Check Sindong 19 guides')
    key='const namjung14=new URLSearchParams'
    once(key,"""const sindong19=sindongQuery18.get('sindong19')==='0'||sindongQuery18.get('footprints')==='1'?null:"""+plan+"""
if(sindong19)for(const [group,table] of Object.entries(sindong19))for(const [id,row] of Object.entries(table)){
 const prior=alignment8[group][id]
 if(group==='paths'&&(id==='1396'||id==='1869')){
  if(!prior||JSON.stringify(prior.after)!==JSON.stringify(row.before)||prior.oldWidth!==row.oldWidth||prior.oldName!==row.oldName)throw Error('Unexpected R'+id+' in Sindong')
  alignment8.paths[id]={...row,before:prior.before}
 }else{
  if(prior)throw Error('Duplicate Sindong 19 correction '+group+' '+id)
  alignment8[group][id]=row
 }
}
"""+key)
    once('sindong18?.guides[route.id]||','sindong19?.guides[route.id]||sindong18?.guides[route.id]||')
    key="  if(b.plain74)continue // No generic symmetric sidewalk"
    once(key,"  if(sindong19?.paths[b.id])continue // unmarked residential roads\n"+key)
    key="  if((b.id===2272||b.id===2274)&&b.profile){"
    once(key,"""  if(sindong19?.paths[b.id]){
   street(b.a,b.w,b.profile,0,b.id>=2105?'#999d99':b.w>=5?'#838988':'#8f9391')
   continue
  }
"""+key)
    key='  if(sindong18?.paths[id])continue'
    once(key,key+'\n  if(sindong19?.paths[id])continue')
    # One adjacent pair has no clear front strip. Continue along the east
    # return of the same building, inside the existing R1388 sidewalk.
    key='outings.push({p,angle,at,phase:'
    once(key,"""const corner19=sindong19&&p.index===29382&&id===8407
   outings.push({p,angle:corner19?angle-Math.PI*.5:angle,at:corner19?(t,u)=>at(-7.64-u,t):at,phase:""")
    # Shop ID -> building ID, sidewalk offset, span factor, midpoint.
    key="function gyemunWalk17(p,index,u){"
    once(key,"""const shopEdges19={
 4193:[28530,1.0,0.94,-0.651], 4319:[29463,1.42], 4364:[29419,0.72,0.95,-0.805], 4367:[29621,1.15,0.97,-0.587], 4828:[29477],
 4840:[29452], 4910:[29010], 5078:[29451,1.42], 5086:[29007,0.41], 5129:[29603],
 5305:[29399], 5450:[23924], 5465:[29453,1.42], 5665:[29564], 5743:[29414],
 6056:[29452], 6107:[29399,0.41,1.0,-0.998], 6170:[29536], 6239:[28451,0.22,0.73,0.0], 6242:[24724,0.22,0.77,-3.254],
 6424:[29453], 6607:[29441], 6649:[29478], 7001:[29401], 7106:[29545,1.27,1.0,-0.436],
 7268:[29451,1.42], 7571:[29536], 7657:[29621], 7697:[29620], 7973:[29535],
 8113:[29666], 8185:[29610], 8254:[29587], 8260:[29661,0.52], 8407:[29382,0.61]
}
"""+key+"""
 const shop=sindong19&&shopEdges19[index]
 if(shop&&shop[0]===p.index&&shop.length===4)return u*shop[2]+shop[3]""")
    key="function patronOffset13(p,index,t,stop){"
    once(key,key+"""
 const shop=sindong19&&shopEdges19[index]
 if(shop&&shop[0]===p.index)return (shop[1]??.86)+.019*sin(t)-.024*stop""")
    key='   if(p.index===17099&&id===7017)'
    once(key,"""   if(sindong19){
    let pos
    if(id===5450&&p.index===23924)pos=at(5.12,.43)
    if(id===6242&&p.index===24724)pos=at(6,.3)
    if(id===5784&&p.index===29007)pos=at(1,.37)
    if(id===5127&&p.index===29383)pos=at(-4.3,.42)
    if(id===6303&&p.index===29548)pos=at(-1.85,.4)
    if(id===7527&&p.index===29584)pos=at(-6,.1)
    if(pos){[x,z]=pos;y=altitude(x,z)}
   }
"""+key)
    return engine
