"""NGII 35604029 and the photographed Seodong-ro 30-gil frontage."""
from pathlib import Path
import json

def transform(engine):
    if 'const kitchenSource36=' in engine or 'const groundsS25=' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError('Review madong36 '+a[:75])
        engine=engine.replace(a,b)
    p=Path(__file__)
    register=(p.parents[1]/'audit/iksan.holds').read_text()
    if register not in engine:
        old=json.dumps([r for r in json.loads(register) if r[0]!=20277],separators=(',',':'))
        patch(old,register)
    site,rest=p.with_suffix('.js').read_text().split('// Register\n')
    hold,shop=rest.split('// Shop\n')
    for a,text in [('const gunikSource12=D.buildings[31303]',site),
                   ('for(const [key,signature] of Object.entries(railData18.hold)){',hold),
                   ('function* frontageDetail(',shop),
                   ('   if(eastSign35(meta,face,j))return','   if(kitchenSign36(meta,face,j))return\n'),
                   ('  if(f&&+arg===222&&(i===20432||i===20282)){','  if(f&&+arg===222&&i===20276){e=.98;lift=2.22;span=22;a+=.19}\n')]:
        patch(a,text+a)
    patch('const routes=ST.routes.map(([name,walk,w,one,coords],id)=>{',
          'const routes=ST.routes.map(([name,walk,w,one,coords],id)=>{\n coords=carPath36(id,coords)')
    patch(' a=terminalPaint8.get(id)||CLEAR.roads[id]||a',
          ''' a=terminalPaint8.get(id)||CLEAR.roads[id]||a
 if(madong36&&id===1903){
  erased.push([a.slice(0,12),w])
  a=lane36
 }''')
    # Keep the commercial trim draw of the duplicate for downstream palettes.
    patch('  if(roadReviewHolds.has(i))continue\n  if(i===34908&&gate14)',
          '  if(roadReviewHolds.has(i)){if(i===20277)rand();continue}\n  if(i===34908&&gate14)')
    # Preserve previous group order and public hashes, including filtered rows.
    patch(' for(const original of fineRoads){\n  const baesan=', ''' for(const current of fineRoads){
  const original=madong36&&current.id===1903?{...current,...extents(laneSource36)}:current
  const baesan=''')
    patch("  const b=D.buildings[i],x=b[2],z=b[3],lot=b[14]||'',prev=streetFronts.get(i)",
          "  const b=D.buildings[i],ref=i===20276?kitchenSource36:b,x=ref[2],z=ref[3],lot=b[14]||'',prev=streetFronts.get(i)")
    # Keep the existing 5 m elevation samples along the new centreline.
    # Conforming splits propagate to the neighbouring faces on both sides.
    patch('formation24?.[j*n+i] ? .08:', '''madong36&&!source&&heights13.count&&
  X[i]>-1420&&X[i]<-1388&&Z[j]>3014&&Z[j]<3048&&
  abs((Z[j]-3031.81)*.8136-(X[i]+1404.05)*.5814)<8 ? .005:
  formation24?.[j*n+i] ? .08:''')
    return engine
