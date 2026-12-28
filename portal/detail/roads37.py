"""Use survey alignment and retain the old road keys, search and colour order."""
from pathlib import Path
import json

def transform(engine):
    if 'function carPath37(' in engine or 'const groundsS25=' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a[:104])
        engine=engine.replace(a,b)
    p=Path(__file__)
    register=(p.parents[1]/'audit/iksan.holds').read_text()
    if register not in engine:
        old=json.dumps([r for r in json.loads(register) if r[0] not in (4159,10050,19903,26540,35878)],separators=(',',':'))
        patch(old,register)
    data,check=p.with_suffix('.js').read_text().split('// Verify register\n')
    for a,b in [('const gunikSource12=D.buildings[31303]',data),
                ('for(const [key,signature] of Object.entries(railData18.hold)){',check),
                (' if(madong36&&id===1903){',' if(survey37&&paths37[id])[a,w]=pave37(id,a,w)\n')]:
        patch(a,b+a)
    patch(' coords=carPath36(id,coords)',' coords=carPath37(id,carPath36(id,coords))')
    patch('  if(roadReviewHolds.has(i)){if(i===20277)rand();continue}',
          '  if(roadReviewHolds.has(i)){if(i===20277||inner37[i]&&commercial&&!F.shops[i]&&dep>5)rand();continue}')
    patch(' for(const current of fineRoads){\n  const original=madong36',
          ''' const ordered37=survey37?fineRoads.map(r=>previous37.has(r.id)?{...r,...previous37.get(r.id)}:r)
  .sort((a,b)=>a.w-b.w||a.id-b.id):fineRoads
 for(const current of ordered37){
  const original=madong36''')
    patch('  if(b.plain74)continue', '''  if(survey37&&paths37[b.id]){
   if(b.id===1383)street(jung37,11.62,null,0,'#c4bfb1')
   if([1449,1564,1575,1599].includes(b.id))continue
  }
  if(b.plain74)continue''')
    patch("const fineRoads=D.roads.map", """if(survey37)for(const [x,z,size,u,v] of [
 [-2939.05,1802.08,2.27,-2944.42,1806.13],[-2931.68,1779.95,2,-2934.4,1773.8]
]){
 const tree=TREES.find(p=>p[0]===x&&p[1]===z)
 if(!tree||tree[2]!==size)throw Error('Recheck Seonhwa-ro crossing trees')
 tree[0]=u;tree[1]=v
}
const fineRoads=D.roads.map""")
    marker=" if(key==='coach-yard'){focusScene"
    patch(marker, " if(key==='jungang37'){focusScene([key,'중앙로5길과 선화로',-2941,1818,.3,1.24,65,78,3,790],true);return}\n"+marker)
    patch(marker, " if(key==='corner37'){focusScene([key,'중앙로5길 모퉁이',-2943,1824,-.36,.76,58,66,4,790],true);return}\n"+marker)
    patch(marker, " if(key==='seon37'){focusScene([key,'선화로35길',-2981,1696,-.5,1.16,99,124,2,790],true);return}\n"+marker)
    return engine
