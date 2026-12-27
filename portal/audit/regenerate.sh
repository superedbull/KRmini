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
