"""Gyemun-gil and its village approaches. The road and width checks run
in alignment8 before the geometry can be used by traffic or terrain."""
import json
from pathlib import Path

def transform(engine):
    def once(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check Gyemun anchor '+old)
        engine=engine.replace(old,new)
    plan=Path(__file__).with_suffix('.json').read_text().strip()
    data=json.loads(plan)
    if data['guides'].keys()!=data['routes'].keys():raise ValueError('Check Gyemun guides')
    key='const namjung14=new URLSearchParams'
    once(key,"""const gyemunQuery17=new URLSearchParams(location.search)
const gyemun17=gyemunQuery17.get('gyemun17')==='0'||gyemunQuery17.get('footprints')==='1'?null:"""+plan+"""
if(gyemun17)for(const [group,table] of Object.entries(gyemun17))for(const [id,row] of Object.entries(table)){
 if(alignment8[group][id])throw Error('Duplicate Gyemun correction '+group+' '+id)
 alignment8[group][id]=row
}
"""+key)
    once('madong16.guides[route.id]||','gyemun17?.guides[route.id]||madong16.guides[route.id]||')
    key='const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])'
    once(key,"""
// The 2010 registry shed occupied the lane. Keep the area, lot, height,
// storey count and the original object. Partitioning the shared roof
// at the neighbouring wall is an estimate, not a parcel determination.
const gyemunShed17=(()=>{
 if(!gyemun17)return null
 const id=34196,raw=D.buildings[id]
 if(!raw||[...JSON.stringify(raw)].reduce((n,c)=>(31*n+c.codePointAt(0))>>>0,7)!==274069981||
    retiredParts.has(id)||F.shops[id]?.length)
  throw Error('Recheck Gyemun shed B34196')
 const row=raw.slice()
 row[2]=-4388.844;row[3]=-1264.616
 row[8]=[-4391.31,-1263.66,-4391.17,-1266.01,-4388.67,-1266.1,-4386.0015,-1264.52,-4386.0215,-1263.27]
 row[9]=[0,1,2,0,2,3,0,3,4]
 row[10]=5.31;row[11]=2.65;row[12]=.0736;row[13]=5
 D.buildings[id]=row
 return {id,raw}
})()
"""+key)
    key="  if(b.plain74)continue // No generic symmetric sidewalk"
    once(key,"  if(gyemun17?.paths[b.id]&&b.id!==2890)continue // unkerbed village lanes\n"+key)
    key="  if((b.id===2272||b.id===2274)&&b.profile){"
    once(key,"""  if(gyemun17?.paths[b.id]&&b.id!==2890){
   // R3227 ends as a field path. No traffic extends onto the berm.
   if(b.id===3227){
    street(b.a,b.w,b.profile.slice(0,33),0,'#535958')
    street(b.a,b.w,b.profile.slice(30),0,'#af9c70')
   }else{
    const color=b.id===3229?'#bd9e74':b.id===3131||b.id===2735?'#a9aaa4':b.id===3230?'#a6a59d':'#898d89'
    street(b.a,b.w,b.profile,0,color)
   }
   continue
  }
"""+key)
    key='  if(madong16.paths[id])continue'
    once(key,key+'\n  if(gyemun17?.paths[id])continue')
    # The first approach moved to the east. Keep the two bridge openings,
    # the other six vertices and V781's rail approach under the original guard.
    once("!same(q.a,[-3657.18,-1360.85,-3643.71,", "!same(q.a,[...(gyemun17?[-3647.87,-1362.77]:[-3657.18,-1360.85]),-3643.71,")
    key='function patronOffset13(p,index,t,stop){'
    once(key,"""function gyemunWalk17(p,index,u){
 return gyemun17&&index===8644&&p.index===34199?u*.62+1.94:u
}
"""+key+"""
 if(gyemun17&&index===8669&&p.index===34071)return 2.76+.09*sin(t)-.17*stop""")
    once("at(u,patronOffset13(p,index,t,stop))","at(gyemunWalk17(p,index,u),patronOffset13(p,index,t,stop))")
    key='function sourceInfo(i){'
    once(key,key+"""
 if(gyemunShed17&&i===gyemunShed17.id)return '<div class="facts"><b>현영동 371-1</b><p>수치지형도의 지붕 윤곽과 골목 너비에 맞춰 건물 외곽을 추정했습니다. 건물 면적과 높이는 기존 모형을 따랐습니다.</p></div>'
""")
    return engine
