"""Photo-supported Muwang facades and corner exposures behind the avenue."""
from pathlib import Path


def transform(engine):
    if 'function muwangTenant38(' in engine or 'const groundsS25=' in engine:
        return engine
    # Expose the existing local-to-world conversion to the diagonal window trim.
    target='draw({j,W:e.l,H:b[4],wall,bar,label,ground,circle})'
    if engine.count(target)!=1:
        raise ValueError('Check facade point helper')
    engine=engine.replace(target,target[:-2]+',point})')
    for marker,insert in [
        ('function* frontageDetail(',Path(__file__).with_suffix('.js').read_text()),
        ('   if(muwangTenant37(meta,e,j,base))return','   if(muwangTenant38(meta,e,j,base))return'),
        ('   if(i===5792){rand();continue}','   if([5789,6164,6186,6188].includes(i)){rand();continue}'),
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Check west38 insertion point '+marker)
        engine=engine.replace(marker,insert+'\n'+marker)
    return engine
