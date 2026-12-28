"""Align local Iksan road and vehicle geometry after 26."""
from pathlib import Path


def transform(engine):
    if 'const localI27=' in engine or 'const groundsS25=' in engine:
        return engine
    def patch(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError('Iksan local street anchor changed '+mark[:55])
        engine=engine.replace(mark,code)
    patch('function linePoint25(r,s){','function beforeI27(r,s){')
    patch('function along(route,s,lateral=0,vehicle=false){','function alongBeforeI27(route,s,lateral=0,vehicle=false){')
    patch('const paintedRoads52=sourcesI26.map(roadI26)',
          Path(__file__).with_suffix('.js').read_text()+'\nconst paintedRoads52=sourcesI26.map(roadI26).map(paveI27)')
    return engine
