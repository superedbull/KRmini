"""Local-only TAGO 15098533 probe. Never install in dist or run as part of a build."""
import http.client
import json
import os
from pathlib import Path
import re
import sys
from urllib.parse import unquote, urlencode

INDEX = Path(__file__).resolve().parents[1] / "detail" / "transit25"
CITY = "getCtyCodeList"
ROUTE = "getRouteAcctoBusLcList"
HOST = "apis.data.go.kr"
ROOT = "/1613000/BusLcInfoInqireService/"
MAX_BYTES = 2 * 1024 * 1024


class Failed(Exception):
    """Only internal status codes, never remote text."""


def request(operation, params):
    key = os.environ.get("TAGO_SERVICE_KEY", "").strip()
    if not key:
        raise Failed("key_missing")
    if operation not in (CITY, ROUTE):
        raise Failed("operation_invalid")
    # HTTPSConnection does not follow redirects or consult proxy variables.
    conn = http.client.HTTPSConnection(HOST, timeout=10)
    try:
        conn.set_debuglevel(0)
        query = urlencode(dict(params, serviceKey=unquote(key), _type="json"))
        conn.request("GET", ROOT + operation + "?" + query, headers={"Accept": "application/json"})
        response = conn.getresponse()
        if response.status != 200:
            raise Failed("http_error")
        raw = response.read(MAX_BYTES + 1)
        if len(raw) > MAX_BYTES:
            raise Failed("oversize")
        try:
            return json.loads(raw)
        except (ValueError, UnicodeError):
            raise Failed("non_json") from None
    finally:
        conn.close()


def unpack(payload):
    response = payload["response"]
    if str(response["header"]["resultCode"]) not in ("00", "0"):
        raise Failed("api_error")
    body = response["body"]
    rows = (body.get("items") or {}).get("item") or []
    if isinstance(rows, dict):
        rows = [rows]
    if not isinstance(rows, list) or not all(isinstance(v, dict) for v in rows):
        raise Failed("malformed")
    return body, rows


def local_routes():
    # Retain only static identifiers. Some routes have several drawn fragments.
    table = {}
    for line in json.loads((INDEX / "stops25.json").read_text(encoding="utf-8")):
        no, route_id = str(line["no"]), line["id"]
        if not re.fullmatch(r"ISB[0-9]{1,27}", route_id) or no in table:
            raise Failed("local_index_error")
        table[no] = (route_id, {s[0] for s in line["stops"]}, set())
    for line in json.loads((INDEX / "routes25.json").read_text(encoding="utf-8")):
        entry = table[str(line["no"])]
        if entry[0] != line["id"]:
            raise Failed("local_index_error")
        entry[2].update(s[2] for s in line["stops"])
    return table


def coordinate_valid(row):
    try:
        # Coarse domestic sanity check only. Reject nulls, zeroes, swapped
        # axes, NaN and infinity without claiming a route-level map match.
        return 33 <= float(row["gpslati"]) <= 39 and 124 <= float(row["gpslong"]) <= 132
    except (KeyError, ValueError, TypeError, OverflowError):
        return False


def route_counts(city, no, entry):
    route_id, nodes, mapped = entry
    counts = dict(route=no, in_map=bool(mapped), rows=0, valid_gps=0,
                  number_matches=0, node_matches=0, drawn_node_matches=0,
                  route_id_returned=0, route_id_matches=0, consistent_gps=0)
    for page in range(1, 11):
        data = request(ROUTE, dict(cityCode=city, routeId=route_id, pageNo=page, numOfRows=100))
        body, rows = unpack(data)
        total = int(body["totalCount"])
        if total < 0 or int(body["pageNo"]) != page:
            raise Failed("pagination_error")
        if page == 1:
            expected = total
        if expected != total or counts["rows"] + len(rows) > total:
            raise Failed("snapshot_changed")
        for row in rows:
            valid = coordinate_valid(row)
            number = str(row.get("routenm", "")).strip() == no
            node = str(row.get("nodeid", "")).strip()
            returned = str(row.get("routeid") or row.get("routeId") or "").strip()
            counts["rows"] += 1
            counts["valid_gps"] += valid
            counts["number_matches"] += number
            counts["node_matches"] += node in nodes
            counts["drawn_node_matches"] += node in mapped
            counts["route_id_returned"] += bool(returned)
            counts["route_id_matches"] += returned == route_id
            counts["consistent_gps"] += valid and number and node in nodes and returned in ("", route_id)
        if counts["rows"] == total:
            counts["status"] = ("empty" if not total else
                                "matched" if counts["consistent_gps"] else "no_match")
            return counts
        if not rows:
            break
    raise Failed("incomplete_pages")


def probe(numbers):
    if not os.environ.get("TAGO_SERVICE_KEY", "").strip():
        return {"status": "key_missing"}
    table = local_routes()
    if any(no not in table for no in numbers):
        return {"status": "unknown_local_route"}
    body, cities = unpack(request(CITY, {}))
    if not cities or int(body.get("totalCount", len(cities))) != len(cities):
        raise Failed("incomplete_city_list")
    codes = set()
    for city in cities:
        name, code = str(city.get("cityname") or "").strip(), str(city.get("citycode") or "").strip()
        if not name or not re.fullmatch(r"[0-9]{1,5}", code):
            raise Failed("malformed_city")
        if name.endswith(("익산시", "익산")):
            codes.add(code)
    if not codes:
        return {"status": "iksan_not_listed", "city_count": len(cities)}
    if len(codes) != 1:
        return {"status": "ambiguous_city"}
    code = codes.pop()
    result = {"status": "checked", "city_code": code, "routes": []}
    for no in dict.fromkeys(numbers):
        try:
            result["routes"].append(route_counts(code, no, table[no]))
        except Failed as exc:
            result["status"] = exc.args[0]
            break
        except Exception:
            result["status"] = "request_or_format_error"
            break
    return result


def main(args):
    if args == ["--help"]:
        print("python3 -B audit/tago29.py [39-5 108]  (TAGO_SERVICE_KEY)")
        return 0
    try:
        result = probe(args or ["39-5", "108"])
    except Failed as exc:
        result = {"status": exc.args[0]}
    except (Exception, KeyboardInterrupt):
        # HTTP exceptions can contain a full request URL or response excerpt.
        result = {"status": "request_or_format_error"}
    print(json.dumps(result, ensure_ascii=False))
    return 0 if result["status"] in ("checked", "iksan_not_listed") else 2


if __name__ == "__main__":
    sys.exit(main(sys.argv[1:]))
