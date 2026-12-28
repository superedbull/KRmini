"""Iksan-daero at the school entrance and the former second-hand shops."""
from pathlib import Path


def transform(engine):
    if 'function mohTenant35(' in engine or 'const groundsS25=' in engine:
        return engine
    def before(marker, line):
        nonlocal engine
        if engine.count(marker)!=1:
            raise ValueError('Review shop35 '+marker[:60])
        engine=engine.replace(marker,line+'\n'+marker)
    before('function* frontageDetail(',Path(__file__).with_suffix('.js').read_text())
    before('   if(namjungSign34(meta,e,j,base))return','   if(mohTenant35(meta,e,j,base))return')
    # Replace the generic band at 315 without changing the city's random seed.
    before('   if(i===24542||i===23647||i===11739){rand();continue}',
           '   if(i===24893){rand();continue}')
    return engine
