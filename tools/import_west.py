"""Restore only the pinned spatial extension from a published Mini Iksan HTML.
Does not execute JavaScript or save the complete page or optional artwork.
"""
import argparse
from hashlib import sha256
import json
from pathlib import Path
from urllib.request import urlopen

ROOT=Path(__file__).resolve().parents[1]
SITE='https://iksan-seasons.nearbyclove128.chatgpt.site/'
DIGEST='caeb1b1e9fec99ebd48f43442c339851b0df9f71a4a24570998b1cf245bf75be'
parser=argparse.ArgumentParser(description=__doc__)
parser.add_argument('--html',type=Path,help='Optional matching local build')
args=parser.parse_args()
if args.html:
    page=args.html.read_bytes()
else:
    with urlopen(SITE,timeout=45) as response:
        page=response.read(24*1024*1024)
raw=page.partition(b',WEST=')[2].partition(b',D=')[0].partition(b',RAIL=')[0]
if sha256(raw).hexdigest()!=DIGEST:
    parser.error('Scene missing or changed. Rebuild from source as described in WEST.md.')
scene=json.loads(raw)
if len(scene['buildings'])!=4371 or len(scene['roads'])!=676:
    parser.error('Unexpected record count')
path=ROOT/'web/data/west.json'
south=ROOT/'web/data/south.json'
if not south.exists() or sha256(south.read_bytes()).hexdigest()!='6f0574c7a65deef0285a0925c844b44a48a7de5143b21db9726c6de3f723d090':
    parser.error('Run tools/import_south.py first')
if path.exists() and path.read_bytes()!=raw:
    parser.error('A different local scene exists. Move it to a separate build first.')
if not path.exists():
    with path.open('xb') as target:target.write(raw)
print('Verified',path.name,len(raw),'bytes')
