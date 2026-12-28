"""Four verified faces across Muwang-ro and the entrance to Muwang-ro 17-gil."""
from pathlib import Path


def transform(engine):
    if 'function eoyangTenant35(' in engine or 'const groundsS25=' in engine:
        return engine
    for marker, insert in [
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()),
        ('   if(namjungSign34(meta,e,j,base))return','   if(eoyangTenant35(meta,e,j,base))return'),
    ]:
        if engine.count(marker) != 1:
            raise ValueError('Review eoyang35 '+marker)
        engine=engine.replace(marker,insert+'\n'+marker)
    return engine
