from pathlib import Path
import json

def transform(engine):
 plan=json.loads(Path(__file__).with_name('iksan15.json').read_text())
 def once(a,b):
  nonlocal engine
  assert engine.count(a)==1, (a,engine.count(a));engine=engine.replace(a,b)
 src=json.dumps(plan,separators=(',',':'),ensure_ascii=False)
 key='const namjung14=new URLSearchParams'
 once(key,"""const pyeong15="""+src+"""
for(const [table,rows]of Object.entries(pyeong15))for(const [id,row]of Object.entries(rows)){
 if(alignment8[table][id])throw Error('Recheck Pyeonghwa road '+table+' '+id)
 alignment8[table][id]=row
}
"""+key)
 if plan['guides']:once('route.id===176||route.id===564',''.join('route.id==='+k+'||'for k in plan['guides'])+'route.id===176||route.id===564')
 if any(v.get('profile')for v in plan['paths'].values()):
  once('profile:id===1376?dongProfile14:hakProfile15[id]||CLEAR.widths[id]','profile:correction?.profile||(id===1376?dongProfile14:hakProfile15[id]||CLEAR.widths[id])')
  once('const curb=b.id===1376||','const curb=hakProfile15[b.id]||pyeong15.paths[b.id]?.profile||b.id===1376||')
  once('  shape(CLEAR.roads[id]||revised?.after||p,revised?.w??widthOf(k,name,p,lanes,one),id)',"""  if(pyeong15.paths[id]?.profile){
   const profile=pyeong15.paths[id].profile
   for(let j=3;j<profile.length;j+=3){
    const w=min(profile[j-1],profile[j+2])
    if(w>0)shape([profile[j-3],profile[j-2],profile[j],profile[j+1]],(profile[j-1]+profile[j+2])*.5,id)
   }
   continue
  }
  shape(CLEAR.roads[id]||revised?.after||p,revised?.w??widthOf(k,name,p,lanes,one),id)""")
 if '2402' in plan['paths']:
  once("   if(typeof gunikHit79==='function'&&gunikHit79(x,z,.45))continue","""   // Keep the existing storefront planter at the east corner of the same lot.
   if(p.index===12690&&id===5337&&hypot(x+3549.531,z-2576.191)<.01){
    x=-3539.408;z=2582.727;y=altitude(x,z)
   }
   if(typeof gunikHit79==='function'&&gunikHit79(x,z,.45))continue""")
 return engine
