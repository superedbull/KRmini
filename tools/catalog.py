"""Regenerate the searchable CSV index from verified Jeonbuk archives."""
import argparse
import csv
from collections import Counter
from pathlib import Path

from region import records
from verify_jeonbuk import ROOT, select, verify


def catalog(root):
    for entry in select(root):
        count = verify(root, entry)
        data = records(root / entry['file'], b'', set(), True)
        totals = Counter((p['code'], p['region']) for _, p, _ in data)
        if sum(totals.values()) != count:
            raise ValueError(entry['file'])
        for (code, region), n in sorted(totals.items()):
            yield [code, region, n, entry['file']]


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--root', type=Path, default=ROOT)
    args = parser.parse_args()
    rows = list(catalog(args.root))
    with (args.root / 'regions.csv').open('w', encoding='utf8', newline='') as out:
        writer = csv.writer(out, lineterminator='\n')
        writer.writerow(['법정동코드', '지역명', '레코드수', 'ZIP'])
        writer.writerows(rows)
    print(f'{len(rows):,} regions, {sum(r[2] for r in rows):,} records')
