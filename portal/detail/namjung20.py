"""Add Namjung's unmarked streets after sindong19. D, ST and terrain stay intact."""
import json
from pathlib import Path

def transform(engine):
    def once(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check Namjung 20 anchor '+old)
        engine=engine.replace(old,new)
    plan=Path(__file__).with_suffix('.json').read_text().strip()
    data=json.loads(plan)
    if data['guides'].keys()!=data['routes'].keys():raise ValueError('Check Namjung 20 guides')
    key='const namjung14=new URLSearchParams'
    once(key,"""const namjung20=sindongQuery18.get('namjung20')==='0'||sindongQuery18.get('footprints')==='1'?null:"""+plan+"""
if(namjung20)for(const [group,table] of Object.entries(namjung20))for(const [id,row] of Object.entries(table)){
 if(alignment8[group][id])throw Error('Duplicate Namjung 20 correction '+group+' '+id)
 alignment8[group][id]=row
}
"""+key)
    once('sindong19?.guides[route.id]||','namjung20?.guides[route.id]||sindong19?.guides[route.id]||')
    key="  if(b.plain74)continue // No generic symmetric sidewalk"
    once(key,"  if(namjung20?.paths[b.id]&&b.id!==1391&&b.id!==1637)continue\n"+key)
    key="  if((b.id===2272||b.id===2274)&&b.profile){"
    once(key,"""  if(namjung20?.paths[b.id]&&b.id!==1391&&b.id!==1637){
   street(b.a,b.w,b.profile,0,b.w<3.5?'#9b9d98':'#8d9190')
   continue
  }
"""+key)
    key='  if(sindong19?.paths[id])continue'
    once(key,key+'\n  if(namjung20?.paths[id])continue')
    key='// All six ends are west of the base raster'
    once(key,"""if(namjung20)for(const [x,z,u,v] of [
 [-3260.35,1476.01,-3264.75,1477.21],[-3077.36,1268.8,-3075.36,1272.4],
 [-3195.17,1550.84,-3194.77,1550.24],[-2826.61,816.06,-2826.01,816.06],
 [-2725.12,835.28,-2724.72,835.68]
]){
 const tree=TREES.find(t=>t[0]===x&&t[1]===z)
 if(!tree)throw Error('Check Namjung tree at '+x+','+z)
 tree[0]=u;tree[1]=v
}
"""+key)
    key="function gyemunWalk17(p,index,u){"
    once(key,"""const edges20={
 4268:[24044,1.42], 4400:[21707,1.42], 4985:[24064,1.42], 5041:[21723,6.14],
 5300:[24146,0.86,0.96,-0.871], 5306:[23800,1.42], 5354:[21746,0.72,1.0,-0.697], 5384:[23800,1.42],
 5440:[21680,0.86], 5480:[21723,6.14], 5650:[21685,0.72], 5690:[23856,1.15],
 5842:[24249,0.86], 6046:[22098,0.86], 6152:[21679,1.15,0.97,-0.569], 6260:[22097,1.42],
 6925:[24570,0.29], 6932:[24116,1.15,0.98,-0.578], 6946:[21669,0.75,0.92,-5], 6974:[21723,6.14],
 7351:[23849,0.86], 7394:[24048,0.86], 7490:[21718,0.41], 7937:[23592,0.86],
 8066:[21984,1.42], 8099:[24046,0.86]
}
"""+key+"""
 const slot20=namjung20&&edges20[index]
 if(slot20&&slot20[0]===p.index&&slot20.length===4)return u*slot20[2]+slot20[3]""")
    key="function patronOffset13(p,index,t,stop){"
    once(key,key+"""
 const slot20=namjung20&&edges20[index]
 if(slot20&&slot20[0]===p.index)return slot20[1]+.019*sin(t)-.024*stop""")
    key='   if(p.index===17099&&id===7017)'
    once(key,"""   if(namjung20){
    let pot
    if(id===5334&&p.index===21735)pot=at(-9,.31)
    if(id===5208&&p.index===21918)pot=at(-8,.31)
    if(id===5976&&p.index===24331)pot=at(-1.5,.54)
    if(pot){[x,z]=pot;y=altitude(x,z)}
   }
"""+key)
    key='const heldOutlines=new Set([...roadReviewHolds].map(i=>D.buildings[i]))'
    once(key,"""// The previous lane crossed the 310-3 footprint. Keep the old
// review state only when isolating the pre-v20 street alignment.
if(!namjung20&&sindongQuery18.get('footprints')!=='1'){
 const b=D.buildings[23389]
 if(b[2]!==-3065.17||b[3]!==1427.21||b[14]!=='남중동 310-3'||F.shops[23389]?.length||streetFronts.has(23389))throw Error('Review 310-3')
 roadReviewHolds.add(23389)
}
"""+key)
    return engine
