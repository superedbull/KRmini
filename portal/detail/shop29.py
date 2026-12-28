"""Observed elevations on the station approach, after shop28."""
from pathlib import Path


def transform(engine):
    if 'function tenant29(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, addition in [
        # Keep the existing procedural treatment on floors 2 and 3 of the
        # long, partially photographed Changin shopping block.
        ('  if(shopModel25.get(i)?.walls.has(row.j))continue','  if(i!==12369)\n'),
        ('   if(shops?.some(s=>s[0]===j&&s[1]===l+1)){','   if(i===12369&&j===0&&l===0)continue\n'),
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(tenant28(meta,e,j,base))return', '   if(tenant29(meta,face,j))return\n')
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero facade hook '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
