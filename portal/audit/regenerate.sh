#!/bin/sh
# Run from the portal root after assembling. The holds list must be reviewed
# against the current lots before any display changes are accepted.
set -eu
dir=$(mktemp -d)
trap 'rm -rf "$dir"' EXIT
mkdir -p dist/audit
for city in sokcho iksan; do
 node audit/geometry.cjs "$city" "$dir/scene.json"
 python3 -B audit/screen.py "$city" "$dir/scene.json" "$dir/$city.csv" audit/iksan-dongs.geojson
 cmp "$dir/$city.holds" "audit/$city.holds" || { echo "Review identifiers and centroids before rebuilding $city"; exit 1; }
 if [ "$city" = iksan ]; then python3 -B tests/koat.py "$dir/scene.json"; fi
done
cp "$dir"/iksan.csv "$dir"/iksan.json "$dir"/sokcho.csv "$dir"/sokcho.json dist/audit/
# The field sheet always references the physical-scale terrain in this build.
python3 -B audit/update24.py
cp audit/field24.csv audit/field24.geojson dist/audit/
cp audit/frontages25.cjs "$dir/"
node "$dir/frontages25.cjs" dist/maps/iksan.js --records
cp "$dir/road-sides25.csv" audit/
python3 -B audit/front31.py "$dir/road-records25.csv"
node audit/frontages25.cjs dist/maps/sokcho.js --sokcho
for name in road-sides25 sokcho-road-sides25; do cp "audit/$name.csv" dist/audit/; done
for name in bus25 gaps25; do
 cp "audit/transit25/iksan/$name.csv" "dist/audit/$name.csv"
 cp "audit/transit25/sokcho/$name.csv" "dist/audit/sokcho-$name.csv"
done
cp audit/iksan-clearance26.csv dist/audit/
python3 -B audit/terminal27.py
cp audit/iksan-clearance27.csv dist/audit/
python3 -B audit/passage28.py
cp audit/iksan-clearance28.csv dist/audit/
cp audit/iksan-clearance29.csv dist/audit/
cp audit/stops29.csv dist/audit/
cp audit/stops30.csv dist/audit/
python3 -B audit/gian30.py
python3 -B audit/roster30.py
cp audit/roster30.csv dist/audit/
cp audit/stops31.csv dist/audit/
python3 -B audit/song31.py
