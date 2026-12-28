"""Collapse only reviewed duplicate sign panels, preserving both registry rows."""
import json
from pathlib import Path


def transform(engine):
    city = 'sokcho' if 'const groundsS25=' in engine else 'iksan'
    ledger = json.loads(Path(__file__).with_suffix('.json').read_text())[city]
    pairs = [[r['building'], [r['keep'], *r['aliases']]] for r in ledger]
    if len(set(row[0] for row in pairs)) != len(pairs):
        raise ValueError('Review multiple sets of sign aliases on one building')
    code = Path(__file__).with_suffix('.js').read_text()
    code = code.replace('SIGN_PAIRS', json.dumps(pairs, separators=(',', ':')))
    for old, new in (
        # Merging panels does not create a broader sidewalk. In particular
        # the old bakery sign at B29432 was too short to spawn a planter.
        ('  if(p.apt||p.fl!==1)continue','  if(p.apt||p.fl!==1||signPairs26.get(p.index)?.includes(p.idStore))continue'),
        ('function businessFronts(',code+'\nfunction businessFronts('),
        ('for(let [j,f,id] of F.shops[i]){','for(let [j,f,id] of tenants26(i)){'),
        ('const shops=F.shops[i],arcade=', 'const shops=tenants26(i),arcade='),
    ):
        if engine.count(old) != 1:
            raise ValueError('Recheck shop rendering at '+old[:60])
        engine = engine.replace(old, new)
    return engine
