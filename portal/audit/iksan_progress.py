"""Track the 450 Iksan v8 crossings separately from the regenerated geometry.

    python3 -B audit/iksan_progress.py init --csv <v8.csv>
    python3 -B audit/iksan_progress.py review fixed B32592:R2905 --version 9 --note '...'
    python3 -B audit/iksan_progress.py report --all

Only record a fix after regenerating the CSV. Notes go into public Git history.
"""
import argparse
import csv
import hashlib
import json
import math
from pathlib import Path
from tempfile import NamedTemporaryFile

HERE = Path(__file__).resolve().parent
V8 = 'af2a84ee4f0b1edcda734b49a2390c1535994f298b2e1a535de9d4c655757cc7'
DECISIONS = ('fixed', 'verified', 'defer', 'recheck')


def snapshot(path):
    """Keep hold and zero-length rows distinguishable from absent rows."""
    rows = {}
    with path.open(encoding='utf-8-sig', newline='') as stream:
        for r in csv.DictReader(stream):
            key = r['건물ID'] + ':' + r['도로ID']
            length = float(r['중심선관통m'])
            if (not math.isfinite(length) or length < 0 or key in rows
                    or r['처리'] not in ('확인 필요', '표시 보류')):
                raise ValueError(f'Invalid or duplicate pair {key}')
            rows[key] = [r['분류'], r['처리'], length]
    if not rows:
        raise ValueError('Empty audit CSV')
    return rows


def active(row):
    return bool(row and row[:2] == ['차도', '확인 필요'] and row[2] > 0)


def validate(data):
    raw = json.dumps(data['baseline'], sort_keys=True).encode()
    if data['version'] != 8 or len(data['baseline']) != 450 or hashlib.sha256(raw).hexdigest() != V8:
        raise ValueError('Expected the unchanged 450 v8 crossings and lengths')
    for event in data['reviews']:
        if event['decision'] not in DECISIONS or not event['note'].strip():
            raise ValueError('Invalid review')
    return data


def record(data, rows, args):
    pairs = dict.fromkeys(args.pairs)
    known = set(data['baseline']).union(*(e['observed'] for e in data['reviews']))
    if not args.note.strip() or args.version < 8:
        raise ValueError('Specify a public review note and version')
    for key in pairs:
        row = rows.get(key)
        if key not in known and not active(row):
            raise ValueError('Unknown crossing ' + key)
        if args.decision == 'fixed' and row and (active(row) or row[1] == '표시 보류'):
            raise ValueError('Still crossing or display held: ' + key)
    data['reviews'].append(dict(version=args.version, decision=args.decision,
                                note=args.note.strip(), observed={k: rows.get(k) for k in pairs}))


def report(data, rows, limit=10, details=False):
    base = data['baseline']
    latest = {k: e for e in data['reviews'] for k in e['observed']}
    live = {k for k, row in rows.items() if active(row)}
    groups = {k: [] for k in ('unreviewed', *DECISIONS)}
    extras = {}
    for key in sorted(base.keys() | latest.keys() | live):
        row, event = rows.get(key), latest.get(key)
        # Absence is only a geometry result. Even a missing deferred pair
        # needs a new decision. A visible regression also reopens a fix.
        if event is None:
            status = 'unreviewed' if key in live else 'recheck'
        elif row != event['observed'][key] or (event['decision'] == 'fixed' and key in live):
            status = 'recheck'
        else:
            status = event['decision']
        if key in base:
            groups[status].append(key)
        else:
            extras[key] = status

    def order(k):
        return (-rows[k][2], k)
    new = sorted(live - base.keys(), key=order)
    pending = groups['unreviewed'] + [k for k in new if extras[k] == 'unreviewed']
    priority = sorted(pending, key=order)[:limit]
    result = dict(baseline=len(base), active=len(live), activeBaseline=len(live & base.keys()),
                  counts={k: len(v) for k, v in groups.items()}, new=new,
                  priority={k: rows[k][2] for k in priority})
    if extras:
        result['outsideBaseline'] = extras
    if details:
        result['pairs'] = groups
    return result


def main():
    ap = argparse.ArgumentParser(description=__doc__, formatter_class=argparse.RawDescriptionHelpFormatter)
    sub = ap.add_subparsers(dest='cmd', required=True)
    for name in ('init', 'report', 'review'):
        p = sub.add_parser(name)
        p.add_argument('--csv', type=Path, default=HERE.parent / 'dist/audit/iksan.csv')
        p.add_argument('--ledger', type=Path, default=HERE / 'iksan-progress.json')
        if name == 'report':
            p.add_argument('--all', action='store_true', help='include every baseline ID by status')
            p.add_argument('--limit', type=int, default=10)
        if name == 'review':
            p.add_argument('decision', choices=DECISIONS)
            p.add_argument('pairs', nargs='+', metavar='B123:R456')
            p.add_argument('--note', required=True)
            p.add_argument('--version', required=True, type=int)
    args = ap.parse_args()
    path = args.ledger
    try:
        rows = snapshot(args.csv)
        if args.cmd == 'init':
            pairs = {k: v[2] for k, v in rows.items() if active(v)}
            data = validate(dict(version=8, baseline=pairs, reviews=[]))
            with path.open('x', encoding='utf-8') as f:
                json.dump(data, f, ensure_ascii=False, indent=2)
                f.write('\n')
        else:
            original = path.read_bytes()
            data = validate(json.loads(original))
            if args.cmd == 'review':
                record(data, rows, args)
                with NamedTemporaryFile('w', encoding='utf-8', dir=path.parent, delete=False) as f:
                    json.dump(data, f, ensure_ascii=False, indent=2)
                    f.write('\n')
                tmp = Path(f.name)
                if original != path.read_bytes():
                    tmp.unlink()
                    raise ValueError('Ledger has changed. Read the latest reviews first.')
                tmp.replace(path)
        print(json.dumps(report(data, rows, getattr(args, 'limit', 10), getattr(args, 'all', False)),
                         ensure_ascii=False, indent=2))
    except (OSError, KeyError, TypeError, ValueError, csv.Error) as exc:
        ap.error(str(exc))


if __name__ == '__main__':
    main()
