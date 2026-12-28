"""Iksan-daero 190–192-1, photographed sections only."""
from pathlib import Path


def transform(engine):
    if 'function changinSign33(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, addition in [
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(stationSign32(i,j,id))return','   if(changinSign33(meta,e,j,base))return\n'),
        ('  if(i!==11694)\n','  if(i!==11721)\n'),
        ('   if(i===11694&&j===1&&l<4)continue',
         '   if(i===11721&&j===0&&l>0)continue\n'),
        ('   if(i===11677){rand();continue}',
         '   if(i===11738||i===12354){rand();continue}\n'),
        ('  const sides=face.map((_,j)=>sectionOf(face,j))\n  const more=split.length>1',
         '  if(i===12367&&!start&&end===5&&!b[17])shopModel25.get(i).draw(face,b,i,ground)\n'),
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Review shop33 '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
