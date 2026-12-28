"""Reconcile public route IDs, stop sequences and municipal workbook cells."""
import argparse
import csv
import gzip
import json
import re
from collections import Counter, defaultdict
from pathlib import Path

HERE = Path(__file__).resolve().parent
NUM = r"[0-9]+(?:-[0-9]+)?"
CELL = re.compile(rf"{NUM}(?:(?:/{NUM})+|\({NUM}\))?")
HEAD = ["익산시 번호", "대장 탭", "실제 노선 탭", "A열 행 번호", "첫 셀 값", "TAGO 번호", "TAGO ID",
        "공개 경유 순번", "지도 내 순번", "표시 구간", "구분", "TAGO 상세"]


def check(ok, detail):
    if not ok:
        raise ValueError(str(detail))


def read(path):
    with path.open(encoding="utf-8-sig", newline="") as src:
        return list(csv.DictReader(src))


def evidence(book, catalog):
    import openpyxl
    w = openpyxl.load_workbook(book, read_only=True, data_only=True)
    hits = defaultdict(list)
    unlisted = []
    sheets = set()
    for sheet in w:
        if sheet.title.startswith("행복콜"):
            continue
        sheets.add(sheet.title)
        table = False
        for row, (value,) in enumerate(sheet.iter_rows(min_col=1, max_col=1, values_only=True), 1):
            raw = str(value).strip()
            s = re.sub(r"\s+", "", raw)
            if s == "노선":
                table = True
            if not table or not CELL.fullmatch(s):
                continue
            for no in set(re.findall(NUM, s)):
                if no not in catalog:
                    unlisted.append((sheet.title, row, no))
                else:
                    hits[no, sheet.title].append((row, raw))
    w.close()
    check(sheets == set(catalog.values()), "시트 목록 변경")
    check(unlisted == [("104,106", 44, "106-104")], ("미대조 셀", unlisted))
    result = {}
    for no, title in catalog.items():
        actual = "55,56,56-1~5" if no == "20-3" else title
        cells = hits.get((no, actual))
        check(cells, (no, actual, "행 없음"))
        if no == "20-3":
            check(not hits.get((no, title)), "20-3 대장 탭의 행 변경")
        result[no] = [actual, " ".join(str(row) for row, _ in cells), cells[0][1]]
    return result


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument("--root", type=Path, default=HERE.parent)
    ap.add_argument("--xlsx", type=Path)
    ap.add_argument("--all-csv", type=Path)
    ap.add_argument("--write", action="store_true")
    args = ap.parse_args()
    root = args.root
    folder = root / "audit/transit25/iksan"
    catalog = json.loads((folder / "catalog.json").read_text(encoding="utf-8"))["sheets"]
    with gzip.open(folder / "input.json.gz", "rt", encoding="utf-8") as f:
        public = json.load(f)
    if args.all_csv:
        with args.all_csv.open(encoding="utf-8-sig", newline="") as f:
            check(list(csv.reader(f)) == public["city"], "공개 목록 불일치")
    ids = {no: rid for no, rid, _ in public["city"]}
    check(len(ids) == len(public["city"]) == len(set(ids.values())) == 224, "공개 번호 및 ID")
    check(set(ids) == set(public["rows"]), "공개 정류장 자료")
    check(len(catalog) == 213 and len(set(catalog.values())) == 50, "시간표")
    ledger = read(root / "dist/audit/bus30.csv")
    check(len(ledger) == 224 and set(ids) == {r["TAGO 번호"] for r in ledger}, "운행 대장")
    stops = read(root / "audit/stops30.csv")
    stopids = {r["정류소ID"] for r in stops}
    check(len(stopids) == len(stops) == 403, "정류장 ID")
    file = HERE / "roster30.csv"
    if args.xlsx:
        src = evidence(args.xlsx, catalog)
    else:
        check(not args.write, "--write requires --xlsx")
        src = {r[HEAD[0]]: [r[k] for k in HEAD[2:5]] for r in read(file)}
    lines = []
    counts = Counter()
    seen = set()
    pairs = set()
    for r in ledger:
        tag, rid = r["TAGO 번호"], r["TAGO ID"]
        check(ids[tag] == rid and re.fullmatch("ISB308[0-9]{6}", rid), (tag, rid))
        points = public["rows"][tag]
        check(len(points) == int(r["공개 경유 순번 수"]), tag)
        check(all(re.fullmatch("ISB[0-9]{9}", row[0]) and row[1] for row in points), tag)
        normal = tag.removesuffix("D")
        no = normal if normal in catalog else ""
        tab = catalog.get(no, "")
        check((no, tab) == (r["익산시 시간표"], r["시간표 탭"]), tag)
        segments = int(r["표시 구간 수"])
        if no:
            pairs.add(no)
            actual, numbers, first = src[no]
            check(actual == ("55,56,56-1~5" if no == "20-3" else tab), no)
            rows = list(map(int, numbers.split()))
            check(rows and rows == sorted(set(rows)) and min(rows) > 0, no)
            check(CELL.fullmatch(first.replace(" ", "")) and no in re.findall(NUM, first), no)
            within = [row[0] for row in points if row[0] in stopids]
            seen.update(within)
            inside = len(within)
            check(inside == int(r["지도 내 순번 수"]) and bool(inside) == (segments > 0), tag)
            status = "지도 표시" if segments else "지도 밖"
            counts["경유"] += len(points)
            counts["지도 내"] += inside
        else:
            actual = numbers = first = inside = ""
            check(segments == 0, tag)
            status = "시간표 외"
        counts[status] += 1
        counts["D"] += int(tag.endswith("D"))
        line = [no, tab, actual, numbers, first, tag, rid, len(points), inside, segments,
                status, "https://tagobus.com/route/35030/" + rid]
        lines.append(dict(zip(HEAD, map(str, line))))
    check(pairs == set(catalog) and seen == stopids, "번호 또는 정류장 누락")
    check(counts == Counter({"지도 표시": 158, "지도 밖": 55, "시간표 외": 11,
                             "경유": 11529, "지도 내": 4528, "D": 7}), counts)
    if args.write:
        with file.open("w", encoding="utf-8-sig", newline="") as f:
            out = csv.DictWriter(f, fieldnames=HEAD)
            out.writeheader()
            out.writerows(lines)
    check(read(file) == lines, "roster30.csv 불일치")
    print("공개 224, 시간표 213, 지도 표시 158, 지도 밖 55, 시간표 외 11, 정류소 403",
          "XLSX 행 대조 완료" if args.xlsx else "저장 대장 대조 완료")


if __name__ == "__main__":
    main()
