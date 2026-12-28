"""Photo comparison of the Iksan station and campus approaches after shop30."""
from pathlib import Path


def transform(engine):
    if 'function tenant31(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, addition in [
        ('  if(i!==11671&&i!==11670)\n','  if(i!==11759&&i!==28578&&i!==11676&&i!==11675)\n'),
        ('   if(i===12369&&j===0&&l===0)continue',
         '   if((i===11676&&(j===2||j===3)||i===11675&&j===3)&&l>0)continue\n'),
        ('      const u=(n+.5)*slot-w/2,L=min(slot-.18,13),rise=min(step-.1,4.5)',
         '      if(i===28578&&j===1||i===11759&&j===5&&tenants[tenants.length-1-n][2]===5802)continue\n'),
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(tenant30(meta,e,j))return', '   if(tenant31(meta,e,j))return\n')
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero facade hook '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
