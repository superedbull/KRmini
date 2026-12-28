"""Reassign only the drawn facade and the shop view on the station corner."""
from pathlib import Path

def transform(engine):
    if 'function stationEdge32(' in engine or 'const groundsS25=' in engine:
        return engine
    start=engine.index('// 165-1. Shared party wall')
    stop=engine.index('\n})',start)+3
    if engine[start:stop].count("frontage28(11678,'창인동1가 11',[1],")!=1:
        raise ValueError('Check the old station frontage')
    engine=engine[:start]+Path(__file__).with_suffix('.js').read_text().rstrip()+engine[stop:]
    for marker,addition in [
        ('   if(tenant28(meta,e,j,base))return','   if(stationTenant32(meta,j))return\n'),
        # Preserve the random sequence of all other commercial bands.
        ('   if(i===21046){rand();continue}','   if(i===11677){rand();continue}\n'),
        # The original 223 view still points to the road. For 224 only,
        # rotate towards the station entrance and the shared corner.
        ('  if(f&&+arg===419&&(i===21130||i===21390))',
         '  if(i===11678&&+arg===322){const c=stationEdge32(0);x=c.x;z=c.z;a=Math.atan2(-c.dz,-c.dx)-.67}\n')
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Check corner integration '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
