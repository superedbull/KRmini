"""Bridge the Mahan-ro gap in the 2025 Busong 4 development."""
from pathlib import Path


def transform(engine):
    if 'function connectLine36(' in engine or 'const groundsS25=' in engine:
        return engine
    def patch(key, replacement):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check line36 '+key[:70])
        engine=engine.replace(key,replacement)
    patch(" const limit13=(i,j)=>", """ if(!source&&heights13.count&&n===1665&&m===1529)gradeLine36(Y,X,Z,n,ax,az)
 const limit13=(i,j)=>""")
    patch('const sections32={',"""const sections32={
 desian:['ISB308001454','ISB555000019','부영5차아파트 → 부송데시앙아파트'],
 buyoung:['ISB555000020','ISB308000756','부송데시앙아파트 → 부영5차'],
 samsung:['ISB555000020','ISB308000754','부송데시앙아파트 → 삼성동주민센터'],""")
    patch('function linePoint25(r,s){',Path(__file__).with_suffix('.js').read_text()+'\nfunction linePoint25(r,s){\n if(r.line36)return pointLine33(r.line36,s)')
    patch(' if(gunik79&&gunikEntry79)connectSong31()', ' connectLine36()\n if(gunik79&&gunikEntry79)connectSong31()')
    patch('.map(mouthLine35)', '.map(mouthLine35).map(paveLine36)')
    patch('const stopIndex29=new Map(','''// Keep the WGS84 inputs unchanged. Use opposite sides of the new north-south street.
for(const [id,x,z,a]of [
 ['ISB555000019',566.70,-502.67,-1.7308],
 ['ISB555000020',550.86,-503.55,1.41079]
])sourceStops29.find(t=>t[0]===id).splice(2,3,x,z,a)
const stopIndex29=new Map(''')
    return engine
