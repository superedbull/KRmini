#!/usr/bin/env python3
"""Measure street/building overlap in fixed Sokcho windows.

Only pass trusted, locally built HTML. Its embedded JavaScript runs in Node.
The raw audit CSV supplies lookup keys, never geometry or display widths.
"""
import argparse
import csv
import hashlib
import json
import subprocess
import tempfile
from pathlib import Path

import shapely
from shapely import STRtree, union_all
from shapely.geometry import LineString, Polygon, box
from shapely.ops import nearest_points

HERE = Path(__file__).resolve().parent
DIST = HERE.parent / "dist"
EPS = 0.0001  # m² per clipped building
GRID = 0.0001  # m, precision of the unions


def points(coords):
    return list(zip(coords[::2], coords[1::2]))


def union(shapes):
    return union_all(shapes, grid_size=GRID)


def body(b):
    xy = points(b["lot"])
    if not b.get("triangles"):
        return Polygon(xy[:b["n"]]).buffer(0)
    # Interior rings are represented by the original triangulation.
    tri = b["triangles"]
    return union([Polygon([xy[i] for i in tri[j:j+3]]) for j in range(0, len(tri), 3)])


def road_shapes(data):
    shapes, ids, mask = [], [], []
    caps = {"round": 1, "butt": 2, "square": 3}
    for j, p in enumerate(data["paths"]):
        line = LineString(points(p["coords"]))
        shapes.append(line.buffer(p["width"] / 2, quad_segs=64, cap_style=caps[p["cap"]]))
        ids.append("R" + str(p["road"]) if p["road"] is not None else "stroke-" + str(j))
        if p["useInMask"]:
            mask.append(shapes[-1])
        elif p["width"] >= 80:
            raise ValueError("Unexpected carriageway width outside the 40 m mask buffer")
    for j, coords in enumerate(data["areas"]):
        shapes.append(Polygon(points(coords)).buffer(0))
        ids.append("fill-" + str(j))
        mask.append(shapes[-1])
    return shapes, ids, mask


def csv_out(folder, name, rows, columns=None):
    with (folder / name).open("w", encoding="utf-8-sig", newline="") as f:
        writer = csv.DictWriter(f, fieldnames=columns or rows[0].keys())
        writer.writeheader()
        for row in rows:
            writer.writerow({k: round(v, 4) if isinstance(v, float) else v for k, v in row.items()})


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def snapshot(html):
    digest = sha(html)
    with tempfile.TemporaryDirectory() as tmp:
        path = Path(tmp) / "capture.json"
        subprocess.run(["node", str(HERE / "snapshot.cjs"), str(html.resolve()), str(path)], check=True)
        data = json.loads(path.read_text(encoding="utf-8"))
    if sha(html) != digest:
        raise RuntimeError("HTML changed during capture. Re-run on a stable build.")
    return data, digest


def measure(html, folder, keys):
    data, digest = snapshot(html)
    folder.mkdir(parents=True, exist_ok=True)
    surfaces, ids, painted = road_shapes(data)
    tree = STRtree(surfaces)
    lots = [(b, body(b)) for b in data["cases"]]
    summaries, details, gaps = [], [], []
    for zone, limits in data["windows"].items():
        window = box(*limits)
        # Unify asphalt before measuring, even for coincident service traces.
        nearby = window.buffer(200)
        unique = {s.normalize().wkb: s for s in painted if s.intersects(nearby)}
        mask = union(list(unique.values())).intersection(window)
        actual, retired, skipped = [], [], []
        drawn = unverified = 0
        for b, shape in lots:
            if not window.intersects(shape):
                continue
            i = b["i"]
            if not b["drawn"]:
                (retired if b["retired"] else skipped).append(i)
                continue
            drawn += 1
            clipped = shape.intersection(window)
            common = shape.intersection(mask)
            if common.area > EPS:
                actual.append(common)
                unverified += int(bool(b["bad"]))
            nearest = min(tree.query_nearest(clipped, all_matches=True))
            details.append(dict(zone=zone, building=i, key=keys.get(i, ""),
                                name=b.get("name", ""), address=b.get("address", ""),
                                body_m2=common.area if common.area > EPS else 0.,
                                closest_surface=ids[nearest],
                                clearance_m=clipped.distance(surfaces[nearest]),
                                wall_vertices_unverified=b["bad"]))
        # Different registered buildings may also overlap each other.
        total = union(actual).area
        larger = [g for g in actual if g.area > .02]
        if total > min(mask.area, sum(g.area for g in actual)) + .02:
            raise ValueError("Inconsistent area union")
        summaries.append(dict(zone=zone, west=limits[0], north=limits[1], east=limits[2], south=limits[3],
                              drawn=drawn, retired=len(retired), unclassified=len(skipped),
                              wall_unverified=unverified, n_positive=len(actual), m2_union=total,
                              n_gt_002=len(larger), m2_union_gt_002=union(larger).area,
                              retired_ids=" ".join(map(str, retired)), omitted_ids=" ".join(map(str, skipped))))
        print(f"{zone}: {len(actual)} buildings, {total:.4f} m², {unverified} unverified, {len(skipped)} skipped")
    for a, b, x, y in data["links"]:
        p, q = nearest_points(LineString(points(x)), LineString(points(y)))
        chord = LineString([p, q])
        covered = union([s for s in surfaces if chord.intersects(s)])
        gaps.append(dict(road_a=a, road_b=b, source_gap_m=chord.length,
                         unpainted_chord_m=chord.difference(covered).length))
    for name, coords in data.get("linkPaths", {}).items():
        line = LineString(points(coords))
        covered = union([s for s in surfaces if line.intersects(s)])
        gaps.append(dict(road_a=name, road_b="polyline", source_gap_m=line.length,
                         unpainted_chord_m=line.difference(covered).length))
    csv_out(folder, "areas.csv", summaries)
    csv_out(folder, "area-by-building.csv", details)
    csv_out(folder, "gaps.csv", gaps)
    (folder / "build.sha256").write_text(digest + "\n", encoding="utf-8")
    return summaries, details


def compare(folder, before, after):
    summary = []
    for left, right in zip(before[0], after[0], strict=True):
        if any(left[k] != right[k] for k in ("zone", "west", "north", "east", "south")):
            raise ValueError("Comparison windows do not match")
        n, m = left["n_positive"], right["n_positive"]
        a, b = left["m2_union"], right["m2_union"]
        summary.append(dict(zone=left["zone"], before_n=n, after_n=m, delta_n=m-n,
                            before_m2=a, after_m2=b, delta_m2=b-a,
                            percent_reduction=(1-b/a)*100 if a else ""))
    csv_out(folder, "comparison.csv", summary)
    old, new = ({(r["zone"], r["building"]): r["body_m2"] for r in rows}
                for rows in (before[1], after[1]))
    removed = {(r["zone"], int(i)) for r in after[0] for i in r["retired_ids"].split()}
    changes = []
    for key in sorted(old.keys() | new.keys()):
        a, b = old.get(key, 0.), new.get(key, 0.)
        if abs(a-b) <= EPS:
            continue
        status = ("retired" if key in removed else "cleared" if not b else
                  "new" if not a else "reduced" if b < a else "increased")
        changes.append(dict(zone=key[0], building=key[1], before_m2=a, after_m2=b,
                            delta_m2=b-a, change=status))
    csv_out(folder, "changed-buildings.csv", changes,
            ["zone", "building", "before_m2", "after_m2", "delta_m2", "change"])


def main():
    p = argparse.ArgumentParser(description=__doc__)
    p.add_argument("--html", "--after", type=Path, default=DIST / "index.html")
    p.add_argument("--before", type=Path, help="Optional trusted baseline HTML")
    p.add_argument("--out", type=Path, default=DIST / "coverage")
    p.add_argument("--audit", type=Path, default=DIST / "audit" / "building-review.csv")
    args = p.parse_args()
    for f in [args.html, args.before]:
        if f and not f.is_file():
            p.error(f"Missing HTML {f}. Run node sokcho/build.cjs first.")
    if not args.audit.is_file():
        p.error(f"Missing {args.audit}. Run node sokcho/audit.cjs first.")
    with args.audit.open(encoding="utf-8-sig") as f:
        keys = {int(row["건물번호"]): row["건물키"] for row in csv.DictReader(f)}
    print("Shapely", shapely.__version__, "GEOS", shapely.geos_version_string)
    if args.before:
        print("Before", args.before)
        before = measure(args.before, args.out / "before", keys)
    print("Target", args.html)
    after = measure(args.html, args.out, keys)
    if args.before:
        compare(args.out, before, after)
    print("Output", args.out.resolve())


if __name__ == "__main__":
    main()
