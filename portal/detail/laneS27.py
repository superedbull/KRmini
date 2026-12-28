"""Synchronize physical obstacles with displayed footprints in Sokcho."""
from pathlib import Path
import json


def transform(engine):
    if 'function cheongho27(' in engine:
        return engine

    def put(before, after):
        nonlocal engine
        if engine.count(before) != 1:
            raise ValueError('Recheck Sokcho lane anchor ' + before[:58])
        engine = engine.replace(before, after)

    # detail.clearance reads this list during a fresh build. Also allow
    # incremental application to a map which still embeds the v26 list.
    holds = (Path(__file__).resolve().parents[1]/'audit'/'sokcho.holds').read_text()
    rows = json.loads(holds)
    if [16463, 917.73, -401.98] not in rows:
        raise ValueError('Verify R2368 in audit/screen.py')
    if holds not in engine:
        prev = json.dumps([q for q in rows if q[0] != 16463], separators=(',', ':'))
        put(prev, holds)
    # Build the clearance index for every raw footprint. Only the query
    # reads the later, validated display decision, like the shadow pass.
    put('  lot.tri=b[9]', '  lot.bid27=i\n  lot.tri=b[9]')
    put('   if(y>lot.top||x+rx<lot.x',
        '   if(roadReviewHolds.has(lot.bid27))continue\n   if(y>lot.top||x+rx<lot.x')
    # Stay on the same side of the centreline. Carry the taper over
    # the preceding and following vertices using clearS26.transition.
    put(' const lanes=[\n  [-709,', ''' const lanes=[
  [1219,362,8,28,1.30,[1816,1817,1878]],
  [1157,1041,9,29,1.5,[1892]],
  [1228,1039,7,26,1.34,[1886,1887]],
  [940,-396,14,36,1.37,[1812]],
  [-709,''')
    put('function linePoint25(r,s){', 'function rawLaneS27(r,s){')
    anchor = 'function busPose25(t,time){'
    put(anchor, Path(__file__).with_suffix('.js').read_text()+'\n'+anchor)
    return engine
