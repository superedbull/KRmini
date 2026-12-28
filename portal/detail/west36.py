"""Add the photographed alley elevations without replacing the avenue fronts."""
from pathlib import Path


def transform(engine):
    if 'function alleyTenant36(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, insert in [
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()),
        ('   if(eoyangTenant35(meta,e,j,base))return','   if(alleyTenant36(meta,e,j,base))return'),
        ('   if(i===24893){rand();continue}','   if(i===7301){rand();continue}'),
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Review west36 '+marker)
        engine=engine.replace(marker,insert+'\n'+marker)
    return engine
