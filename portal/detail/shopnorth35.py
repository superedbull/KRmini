"""Iksan-daero at Sin-dong 411 and 386."""
from pathlib import Path


def transform(engine):
    if "frontage28(28577,'신동 386'" in engine or 'const groundsS25=' in engine:
        return engine
    def before(marker, line):
        nonlocal engine
        if engine.count(marker)!=1:
            raise ValueError('Review shopnorth35 '+marker[:60])
        engine=engine.replace(marker,line+'\n'+marker)
    before('function* frontageDetail(',Path(__file__).with_suffix('.js').read_text())
    return engine
