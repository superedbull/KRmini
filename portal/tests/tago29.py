"""Synthetic responses only. No credentials, external requests or private data."""
from contextlib import redirect_stdout, redirect_stderr
from importlib.util import module_from_spec, spec_from_file_location
import io
import json
import os
from pathlib import Path
import unittest
from unittest.mock import patch
from urllib.parse import parse_qs, urlsplit

spec = spec_from_file_location("probe_tago29", Path(__file__).resolve().parents[1] / "audit/tago29.py")
api = module_from_spec(spec)
spec.loader.exec_module(api)
MOCK = "test%2Bonly%2Fsecret%3D"
INDEX = {"108": ("ISB100", {"A", "B"}, {"A"}), "39-5": ("ISB200", {"C"}, set())}


def page(items, **meta):
    return {"response": {"header": {"resultCode": "00"}, "body": {"items": {"item": items}, **meta}}}


def locations(items, total=1, number=1):
    return page(items, totalCount=total, pageNo=number)


CITIES = page([{"cityname": "다른시", "citycode": 11}, {"cityname": "익산시", "citycode": "999"}])
ROW = dict(nodeid="A", routenm=108, gpslati=35.97231, gpslong=126.99321, vehicleno="TEST-SECRET-PLATE")


class Diagnostic(unittest.TestCase):
    def setUp(self):
        for guard in (patch.dict(os.environ, {"TAGO_SERVICE_KEY": MOCK}, clear=True),
                      patch.object(api, "local_routes", return_value=INDEX),
                      patch.object(api.http.client, "HTTPSConnection")):
            self.addCleanup(guard.stop)
            guard.start()
        self.transport = api.http.client.HTTPSConnection
        self.connection = self.transport.return_value
        self.reply = self.connection.getresponse.return_value
        self.reply.status = 200

    def run_probe(self, *responses, numbers=("108",)):
        self.reply.read.side_effect = [v if isinstance(v, bytes) else json.dumps(v).encode() for v in responses]
        out, err = io.StringIO(), io.StringIO()
        with redirect_stdout(out), redirect_stderr(err):
            code = api.main(list(numbers))
        self.assertFalse(err.getvalue())
        for private in (MOCK, "test+only/secret=", ROW["vehicleno"], str(ROW["gpslati"]), str(ROW["gpslong"])):
            self.assertNotIn(private, out.getvalue())
        result = json.loads(out.getvalue())
        self.assertEqual(code, 0 if result["status"] in ("checked", "iksan_not_listed") else 2)
        return result

    def test_missing_key_never_opens_network_or_index(self):
        os.environ.clear()
        self.assertEqual(self.run_probe(), {"status": "key_missing"})
        self.transport.assert_not_called()
        api.local_routes.assert_not_called()

    def test_unknown_route_is_local(self):
        self.assertEqual(self.run_probe(numbers=("12345",))["status"], "unknown_local_route")
        self.transport.assert_not_called()

    def test_other_city_skips_route(self):
        result = self.run_probe(page({"cityname": "다른시", "citycode": 21}))
        self.assertEqual(result["status"], "iksan_not_listed")
        self.assertEqual(self.transport.call_count, 1)

    def test_city_code_comes_from_tago_and_key_is_encoded_once(self):
        result = self.run_probe(CITIES, locations(ROW))
        self.assertEqual(result["city_code"], "999")
        first = result["routes"][0]
        self.assertEqual(first["consistent_gps"], 1)
        self.assertEqual(first["route_id_returned"], 0)
        self.assertEqual(first["route_id_matches"], 0)
        self.assertEqual(first["drawn_node_matches"], 1)
        for call in self.transport.call_args_list:
            self.assertEqual(call.args[0], "apis.data.go.kr")
        city, route = self.connection.request.call_args_list
        self.assertTrue(city.args[1].startswith("/1613000/BusLcInfoInqireService/getCtyCodeList?"))
        parts = urlsplit(route.args[1])
        self.assertEqual(parts.path, "/1613000/BusLcInfoInqireService/getRouteAcctoBusLcList")
        query = parse_qs(parts.query)
        self.assertEqual(query["serviceKey"], ["test+only/secret="])
        self.assertEqual(query["cityCode"], ["999"])
        self.assertEqual(query["routeId"], ["ISB100"])

    def test_mixed_gps_and_identity(self):
        rows = [dict(ROW, gpslati=None), dict(ROW, gpslong="NaN"), dict(ROW, gpslati=0),
                dict(ROW, routeid="OTHER"), dict(ROW, nodeid="OTHER"), dict(ROW, routenm="wrong"),
                dict(ROW, nodeid="B", routeId="ISB100")]
        result = self.run_probe(CITIES, locations(rows[:4], len(rows)), locations(rows[4:], len(rows), 2))
        counts = result["routes"][0]
        self.assertEqual([counts[k] for k in ("rows","valid_gps","number_matches","node_matches",
                                              "route_id_returned","route_id_matches","consistent_gps")],
                         [7,4,6,6,2,1,1])

    def test_no_data_and_static_only(self):
        blank = locations(None, 0)
        blank["response"]["body"]["items"] = ""
        result = self.run_probe(CITIES, blank, locations(dict(ROW, routenm="39-5", nodeid="C")),
                                numbers=("108","39-5"))
        a, b = result["routes"]
        self.assertEqual(a["status"], "empty")
        self.assertFalse(b["in_map"])
        self.assertEqual(b["consistent_gps"], 1)

    def test_incomplete_lists_are_not_evidence_of_absence(self):
        self.assertEqual(self.run_probe(page([{"cityname":"다른시","citycode":"11"}], totalCount=2))["status"],
                         "incomplete_city_list")
        self.assertEqual(self.run_probe(CITIES, locations(ROW, 2), locations(ROW, 3, 2))["status"],
                         "snapshot_changed")

    def test_api_and_transport_errors_are_scrubbed(self):
        self.assertEqual(self.run_probe({"response":{"header":{"resultCode":"30","resultMsg":MOCK}}})["status"],
                         "api_error")
        self.assertEqual(self.run_probe(b"<error>test+only/secret=</error>")["status"], "non_json")
        self.connection.request.side_effect = OSError(MOCK + ROW["vehicleno"])
        self.assertEqual(self.run_probe()["status"], "request_or_format_error")

    def test_no_redirect(self):
        self.reply.status = 302
        self.assertEqual(self.run_probe()["status"], "http_error")
        self.assertEqual(self.transport.call_count, 1)
        self.reply.read.assert_not_called()


if __name__ == "__main__":
    unittest.main()
