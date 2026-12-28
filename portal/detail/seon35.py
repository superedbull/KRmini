"""Only apply the road review to the surveyed Iksan source rows."""
from pathlib import Path
import json

def transform(engine):
    p=Path(__file__)
    register=(p.parents[1]/'audit/iksan.holds').read_text()
    if register not in engine:
        before=json.dumps([r for r in json.loads(register) if r[0] not in range(31596,31601)],separators=(',',':'))
        assert engine.count(before)==1
        engine=engine.replace(before,register)
    area,validate=p.with_suffix('.js').read_text().split('// Check register\n')
    for anchor,part in [('const gunikSource12=D.buildings[31303]',area),
                        ('for(const [key,signature] of Object.entries(railData18.hold)){',validate)]:
        assert engine.count(anchor)==1
        engine=engine.replace(anchor,part+anchor)
    return engine
