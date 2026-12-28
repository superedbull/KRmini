"""Surveyed residential lanes and connecting traffic in the Iksan map."""
from pathlib import Path

VIEWS = [
    ('lane38','신용동 480 안길',-3154,-548,.14,1.21,66,102,2),
    ('pyeong38','평동로3길',-3334,3211,.09,1.17,72,114,3),
    ('inbuk38','인북로10길',-3112,3234,.06,1.15,76,113,3),
    ('dongsan38','동산동 513-4 일대',-2176,4516,-.32,1.23,83,122,2),
]

def transform(engine):
    if 'function street38(' in engine or 'const groundsS25=' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a[:92])
        engine=engine.replace(a,b)
    def before(a,b):
        patch(a,b+'\n'+a)
    before('const jung37=',Path(__file__).with_suffix('.js').read_text())
    before('if(survey37)for(const [i,sig]of [[183,', '''if(survey38)for(const [id,[sig]]of Object.entries(traffic38)){
 if(hashText(JSON.stringify(ST.routes[id][4]))!==sig||CLEAR.traffic[id]||guide8[id])throw Error('Review traffic '+id)
}''')
    before(' if(survey37&&paths37[id])',' if(survey38&&lanes38[id])[a,w]=street38(id,a,w)')
    before('  if(survey37&&paths37[b.id])','  if(survey38&&[1686,2203,2207,1488].includes(b.id))continue')
    before(' const guide=guide8[id]||',' if(survey38)[coords,w]=route38(id,coords,w)')
    patch('if(vehicle&&(route.id===698','if(vehicle&&(survey38&&[247,265,267,623].includes(route.id)||route.id===698')
    patch('const radius=min(3.75,p.l*.5,q.l*.5)','const radius=min(survey38&&route.id===623?2.57:3.75,p.l*.5,q.l*.5)')
    # On narrow unmarked sections alternate directions would overlap at speed.
    # Keep a single flow for the simulated vehicles without reclassifying the road.
    before('   traffic.push({path,bus,walk,sign,start,shift:sign*shift',"""   if(survey38&&path.id===623){
    sign=1
    shift=0
   }""")
    before(" if(key==='jungang37'){focusScene",'\n'.join(
        f" if(key==='{key}'){{focusScene([key,'{name}',{x},{z},{a},{e},{mobile},{wide},{lift},790],true);return}}"
        for key,name,x,z,a,e,mobile,wide,lift in VIEWS))
    return engine
