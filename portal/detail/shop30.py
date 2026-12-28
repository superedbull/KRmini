"""Photo comparison of the Iksan station and campus approaches after shop29."""
from pathlib import Path


def transform(engine):
    if 'function tenant30(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, addition in [
        (' if(p.siteText){g.clearRect(0,0,1,1);if(p.bg)fill(0,0,1,1,p.bg);',
         ' if(p.vertical30){g.clearRect(0,0,1,1);const chars=Array.from(p.siteText);chars.forEach((ch,k)=>textFit(ch,.5,(k+.5)/chars.length,.952,.837/chars.length,p.ink));return}\n'),
        ('  if(i!==12369)\n  if(shopModel25.get(i)?.walls.has(row.j))continue', '  if(i!==11671&&i!==11670)\n'),
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(tenant29(meta,face,j))return', '   if(tenant30(meta,e,j))return\n')
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero facade hook '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
