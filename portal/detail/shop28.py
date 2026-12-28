"""Observed elevations on the station approach, after shop27."""
from pathlib import Path


def transform(engine):
    if 'function tenant28(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, addition in [
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(tenant27(meta,e,j,base))return', '   if(tenant28(meta,e,j,base))return\n')
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero facade hook '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
