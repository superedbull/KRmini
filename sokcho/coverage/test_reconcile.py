import unittest
from reconcile import Network, visible, carry


def fixture(*lines):
    roads = [dict(id=i, a=line) for i, line in enumerate(lines)]
    return Network(dict(network=roads, paths=[dict(road=None, width=3, cap='round', coords=line,
                        useInMask=True) for line in lines], areas=[]))


class ConnectionTest(unittest.TestCase):
    def test_carry_keeps_dropped_and_changed_terminals(self):
        row = dict(출발원선=1, 상대원선=2, 시작X=0., 시작Z=0., 도착X=10., 도착Z=0.)
        self.assertEqual(carry([row], []), [row])
        self.assertEqual(carry([row], [dict(row, 도착X=15.)]), [row])
        exact = dict(row, 도착X=10.00003)
        self.assertEqual(carry([row], [exact]), [exact])

    def test_missing_source_is_not_a_confirmed_route(self):
        model = fixture([0, 0, 4, 0])
        row = dict(출발원선=3, 상대원선=1, 시작X=0., 시작Z=0., 도착X=10., 도착Z=0.)
        self.assertIsNone(model.check(row, model))

    def test_reversed_bend(self):
        model = fixture([0, 0, 5, 1], [10, 0, 5, 1])
        match = model.trace((0, 0), (10, 0), 13)
        self.assertTrue(visible(match))
        self.assertEqual(match[2], '0 1')

    def test_crossing_without_node(self):
        model = fixture([0, 0, 10, 0], [5, -5, 5, 5])
        self.assertIsNone(model.trace((0, 0), (5, 5), 13))

    def test_detour_and_disconnected_end_caps(self):
        self.assertIsNone(fixture([0, 0, 5, 10, 10, 0]).trace((0, 0), (10, 0), 13))
        self.assertIsNone(fixture([0, 0, 4, 0], [5, 0, 10, 0]).trace((0, 0), (10, 0), 13))

    def test_topology_without_asphalt(self):
        model = Network(dict(network=[dict(id=0, a=[0, 0, 10, 0])], paths=[], areas=[]))
        self.assertFalse(visible(model.trace((0, 0), (10, 0), 13)))


if __name__ == '__main__':
    unittest.main()
