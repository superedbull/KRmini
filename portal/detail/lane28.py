"""Extend the 27th Iksan road plan with the Seonhwa-ro 1-gil realignment."""
from pathlib import Path
import json


def transform(engine):
    if 'function paveLane28(' in engine or 'const groundsS25=' in engine:
        return engine
    def patch(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError('Lane 28 anchor changed '+mark[:65])
        engine=engine.replace(mark,code)
    patch('function linePoint25(r,s){','function beforeLane28(r,s){')
    patch('function along(route,s,lateral=0,vehicle=false){','function alongBeforeLane28(route,s,lateral=0,vehicle=false){')
    marker='const paintedRoads52=sourcesI26.map(roadI26).map(paveI27)'
    patch(marker,Path(__file__).with_suffix('.js').read_text()+'\n'+marker+'.map(paveLane28)')
    # Accept either the previous bundle or a full rebuild using the new register.
    register=(Path(__file__).resolve().parents[1]/'audit/iksan.holds').read_text()
    if register not in engine:
        rows=[r for r in json.loads(register) if r[0] not in (31655,31657,31662,32288,32291)]
        patch(json.dumps(rows,separators=(',',':')),register)
    anchor='for(const [key,signature] of Object.entries(railData18.hold)){'
    patch(anchor,'''if(!lane28Enabled||new URLSearchParams(location.search).get('footprints')==='1'){
 for(const key of Object.keys(holdsLane28))roadReviewHolds.delete(+key)
}else{
 for(const [id,signature] of Object.entries(holdsLane28)){
  const i=+id,b=D.buildings[i]
  if(!b||retiredParts.has(i)||F.shops[i]?.length||streetFronts.has(i)||hashText(JSON.stringify(b))!==signature)
   throw Error('Recheck Seonhwa-ro frontage B'+i)
  roadReviewHolds.add(i)
 }
}
'''+anchor)
    return engine
