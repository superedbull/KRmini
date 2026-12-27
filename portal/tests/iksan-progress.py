"""Run from the portal directory with python3 -B tests/iksan-progress.py.

Accept a temporary v8 ledger path for tests before the ledger is committed.
"""
import csv
import json
from pathlib import Path
import subprocess
import sys
import tempfile
import unittest

AUDIT = Path(__file__).resolve().parents[1] / 'audit'
SOURCE = Path(sys.argv.pop(1)) if len(sys.argv) > 1 and sys.argv[1].endswith('.json') else AUDIT / 'iksan-progress.json'
FIRST = 'B32592:R2905'


class Progress(unittest.TestCase):
    def setUp(self):
        work = tempfile.TemporaryDirectory()
        self.addCleanup(work.cleanup)
        self.ledger = Path(work.name) / 'test.json'
        self.csv = Path(work.name) / 'test.csv'
        self.rows = {k: ['차도', '확인 필요', v] for k, v in json.loads(SOURCE.read_bytes())['baseline'].items()}
        self.rows['B1:R1'] = ['차도', '표시 보류', 31]
        self.rows['B2:R2'] = ['차도', '확인 필요', 0]
        self.rows['B3:R3'] = ['보행로', '확인 필요', 11]
        self.initial = self.cli('init')

    def cli(self, *args, fail=False):
        with self.csv.open('w', encoding='utf-8-sig', newline='') as f:
            w = csv.writer(f)
            w.writerow(['건물ID', '도로ID', '분류', '처리', '중심선관통m'])
            for k, row in self.rows.items():
                w.writerow(k.split(':') + row)
        cmd = [sys.executable, '-B', AUDIT/'iksan_progress.py', *args, '--csv', self.csv, '--ledger', self.ledger]
        result = subprocess.run(cmd, capture_output=True, text=True)
        self.assertEqual(result.returncode, 2 if fail else 0, result.stderr)
        return None if fail else json.loads(result.stdout)

    def review(self, status, fail=False):
        return self.cli('review', status, FIRST, '--version', '9', '--note', '검토 근거', fail=fail)

    def test_baseline(self):
        self.assertEqual(self.initial['counts']['unreviewed'], 450)
        self.assertEqual(next(iter(self.initial['priority'])), FIRST)
        self.cli('init', fail=True)
        self.ledger.unlink()
        self.rows[FIRST][2] += 1
        self.cli('init', fail=True)
        self.assertFalse(self.ledger.exists())

    def test_deferred_is_not_a_fix(self):
        self.review('fixed', fail=True)
        self.assertEqual(self.review('defer')['counts']['defer'], 1)
        self.rows[FIRST][1] = '표시 보류'
        self.review('fixed', fail=True)
        self.assertEqual(self.cli('report', '--all')['pairs']['recheck'], [FIRST])
        del self.rows[FIRST]
        self.assertEqual(self.cli('report')['counts']['recheck'], 1)
        self.assertEqual(self.review('fixed')['counts']['fixed'], 1)
        self.rows[FIRST] = ['차도', '확인 필요', 2]
        self.assertEqual(self.cli('report')['counts']['recheck'], 1)
        events = json.loads(self.ledger.read_bytes())['reviews']
        self.assertEqual([e['decision'] for e in events], ['defer', 'fixed'])

    def test_outside_baseline(self):
        self.rows[FIRST][2] = 0
        self.rows['B1:R1'][1] = '확인 필요'
        report = self.cli('report')
        self.assertEqual(report['active'], 450)
        self.assertEqual(report['activeBaseline'], 449)
        self.assertEqual(report['new'], ['B1:R1'])
        self.assertEqual(report['counts']['recheck'], 1)
        self.assertEqual(next(iter(report['priority'])), 'B1:R1')
        self.assertEqual(sum(report['counts'].values()), 450)


if __name__ == '__main__':
    unittest.main()
