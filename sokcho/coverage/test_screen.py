import copy
import json
from pathlib import Path
import tempfile
import unittest

from shapely.geometry import box
from screen import city_lots, screen


def road(i, *coords, width=4):
    return dict(id=i, a=list(coords), w=width)


def fixture(*roads):
    return dict(network=roads, paths=[dict(road=r['id'], width=r['w'], cap='round',
                                          coords=r['a'], useInMask=True) for r in roads], areas=[])


def pair(a=1, b=2):
    return dict(출발원선=a, 상대원선=b, 시작X=0., 시작Z=0., 도착X=10., 도착Z=0., 차로수=1)


class ScreenTest(unittest.TestCase):
    def test_penetration_vs_tangency_and_flat_caps(self):
        data = fixture(road(1, -4, 0, 0, 0), road(2, 10, 0, 18, 0, width=7))
        before = copy.deepcopy(data)
        lots = [(7, box(3, -.3, 4, .3)), (5, box(2, 0, 3, .3)),
                (17, box(6, 2, 7, 4)), (1, box(10, -1, 11, 1))]
        row = screen(data, lots, [pair()])[0]
        self.assertEqual(row['관통B'], '7')
        self.assertEqual(row['폭저촉B'], '5 7')
        self.assertEqual(row['가정폭m'], 4)
        self.assertAlmostEqual(row['직선미도색m'], 4.5)
        self.assertEqual(data, before)

    def test_explicit_connection_and_crossing_without_vertex(self):
        start, end = road(1, -1, 0, 0, 0), road(2, 10, 0, 14, 0)
        data = fixture(start, end, road(3, 0, 0, 10, 0))
        row = screen(data, [], [pair()])[0]
        self.assertEqual(row['접속판정'], '직선 접속')
        self.assertEqual(row['현재경유원선'], '3')
        data = fixture(start, end, road(3, 0, 0, 5, 2, 10, 0))
        self.assertEqual(screen(data, [], [pair()])[0]['접속판정'], '굴곡 경로')
        data = fixture(start, road(2, 10, -3, 10, 3), road(3, 0, 0, 10, 0))
        self.assertEqual(screen(data, [], [pair()])[0]['접속판정'], '원선 내부 투영점')

    def test_shared_vertex_elsewhere_does_not_resolve_the_chord(self):
        data = fixture(road(1, 5, 20, 0, 0), road(2, 5, 20, 10, 0))
        row = screen(data, [], [pair()])[0]
        self.assertEqual(row['두원선공유정점수'], 1)
        self.assertEqual(row['접속판정'], '근거리 경로 미확인')

    def test_moved_or_missing_sources_keep_old_points(self):
        data = fixture(road(1, -4, 8, 0, 8), road(2, 10, 0, 18, 0))
        rows = screen(data, [(777, box(4, -1, 6, 1))], [pair(), pair(1, 3)])
        self.assertEqual({r['접속판정'] for r in rows}, {'원선 위치 변경', '원선 없음'})
        self.assertTrue(all(r['관통B'] == '777' for r in rows))
        self.assertEqual(next(r for r in rows if r['상대원선'] == 3)['폭저촉동수'], '')

    def test_full_district_and_retired_lots(self):
        b = [0]*14
        b[8], b[13] = [0, 0, 1, 0, 1, 1, 0, 1], 4
        with tempfile.TemporaryDirectory() as tmp:
            page = Path(tmp)/'sample.html'
            data = dict(lon=128, buildings=[b, b], retiredBuildings=[0])
            page.write_text('var config={},D='+json.dumps(data)+';', encoding='utf-8')
            hits = list(city_lots(page))
        self.assertEqual(len(hits), 1)
        self.assertEqual(hits[0][0], 1)
        self.assertAlmostEqual(hits[0][1].area, 1)


if __name__ == '__main__':
    unittest.main()
