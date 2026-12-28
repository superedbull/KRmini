"""Illustrative bus queues. Positions verified by tests/wait34.cjs."""
from pathlib import Path

def transform(engine):
    def patch(key,value):
        nonlocal engine
        if engine.count(key)!=1: raise ValueError('Check wait34 anchor '+key)
        engine=engine.replace(key,value)
    here='function commuters33(){'
    patch(here,Path(__file__).with_suffix('.js').read_text()+'\n'+here)
    patch(' commuters33();lawn33();neighbours34()', ' commuters33();queuePeople34();lawn33();neighbours34()')
    return engine
