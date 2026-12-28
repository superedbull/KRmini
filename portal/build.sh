#!/bin/sh
# Public build from the KRmini repository. Run as sh portal/build.sh.
set -eu
here=$(CDPATH='' cd "$(dirname "$0")" && pwd)
cd "$here/.."
tmp=$(mktemp -d)
trap 'rm -rf "$tmp"' EXIT
unset VWORLD_API_KEY
mkdir -p "$tmp/iksan" "$tmp/gangwon"
for name in ground.webp cityhall-front.html cityhall-council.html iksan-32.png iksan.svg iksan-touch.png favicon.ico; do
  cp "$here/inputs/$name" "$tmp/iksan/"
done
gzip -dc "$here/inputs/iksan95.html.gz" > "$tmp/iksan/index.html"
for region in sokcho yangyang hajodae ganseong geojin inje yongdae; do
  node sokcho/build.cjs "$region" "$tmp/gangwon/$region.html"
done
cd "$here"
python3 -B assemble.py "$tmp/iksan" "$tmp/gangwon"
for js in dist/assets/*.js dist/maps/*.js; do node --check "$js"; done
node tests/journey.cjs
node tests/district.cjs
node tests/terrain13.cjs
node tests/grade22.cjs
node tests/grade22.cjs --cpu
node tests/relief22.cjs
node tests/north23.cjs
node tests/north23.cjs --cpu
node tests/south23.cjs
node tests/south23.cjs dist/maps/iksan.js 1.5
node tests/south23.cjs dist/maps/iksan.js 2
python3 -B tests/coverage21.py
node tests/slope15.cjs
node tests/slope15.cjs --cpu
node tests/pyeong15.cjs
node tests/pyeong15.cjs --cpu
node tests/pavers15.cjs
python3 -B tests/hakgon15.py
node tests/shop15.cjs
node tests/madong16.cjs
node tests/madong16.cjs --cpu
node tests/terrace16.cjs
node tests/terrace16.cjs --cpu
node tests/busong16.cjs
node tests/busong16.cjs --cpu
node tests/library16.cjs
node tests/library16.cjs --cpu
node tests/madong_grade16.cjs
node tests/madong_grade16.cjs --cpu
python3 -B tests/songman16.py
python3 -B tests/gyemun17.py
node tests/hanaro17.cjs
node tests/hanaro17.cjs --cpu
node tests/hanaro17.cjs --original
node tests/east17.cjs
node tests/east17.cjs --cpu
python3 -B tests/east17.py
node tests/extra18.cjs
node tests/extra18.cjs --cpu
python3 -B tests/extra18.py
node tests/slope18.cjs
node tests/slope18.cjs --cpu
node tests/integration17.cjs
node tests/integration17.cjs --cpu
python3 -B tests/sindong18.py
node tests/mohyeon18.cjs
node tests/mohyeon18.cjs --cpu
python3 -B tests/mohyeon18.py
node tests/hanaro_paint18.cjs
node tests/hanaro_paint18.cjs --cpu
node tests/hanaro_paint18.cjs --original
python3 -B tests/sindong19.py
python3 -B tests/wonroad19.py
node tests/mohyeon19.cjs
node tests/mohyeon19.cjs --cpu
python3 -B tests/mohyeon19.py
python3 -B tests/rail18.py
python3 -B tests/namjung20.py
node tests/songhak20.cjs
node tests/songhak20.cjs --cpu
python3 -B tests/songhak20.py
python3 -B tests/central20.py
node tests/memory14.cjs
node tests/dongsan.cjs
node tests/dongsan.cjs --cpu
node tests/paint14.cjs
node tests/gate14.cjs
python3 -B tests/sinyong.py
node tests/namjung.cjs
node tests/namjung.cjs --cpu
node tests/namjung.cjs --original
node tests/namjung.cjs --original --cpu
node tests/bridge13.cjs
node tests/bridge13.cjs --cpu
node tests/baesan.cjs
node tests/baesan.cjs --cpu
node tests/pal13.cjs --graded
node tests/pal13.cjs --graded --cpu
node tests/lens.cjs
node tests/iksan-holds.cjs
node tests/mohyeon-paint.cjs
node tests/seonhwa9.cjs
node tests/gunik15.cjs
node tests/gunik15.cjs --cpu
python3 -B tests/sindong.py
python3 -B tests/bukil.py
node tests/pyeongdong.cjs
python3 -B tests/muwang4.py
node tests/jungang.cjs
node tests/jungang.cjs --cpu
node tests/jungang.cjs --original
node tests/jungang.cjs --cpu --original
node tests/jungang_paint.cjs
node tests/jungang_paint.cjs --cpu
node tests/jungang_paint.cjs --original
python3 -B tests/wku.py
python3 -B tests/iksan-progress.py
sh audit/regenerate.sh
node tests/roads.cjs
node tests/crossings23.cjs
node tests/crossings23.cjs dist/maps/iksan.js 1.5
node tests/crossings23.cjs dist/maps/iksan.js 2
node tests/school24.cjs dist/maps/iksan.js 1
node tests/school24.cjs dist/maps/iksan.js 1.5
node tests/school24.cjs dist/maps/iksan.js 2
node tests/rail24.cjs dist/maps/iksan.js 1
node tests/rail24.cjs dist/maps/iksan.js 1.5
node tests/rail24.cjs dist/maps/iksan.js 2
node tests/baesan24.cjs
node tests/baesan24.cjs --cpu
node tests/places24.cjs
node tests/places24.cjs --cpu
node tests/train25.cjs dist/maps/iksan.js 2
node tests/train25.cjs dist/maps/iksan.js 1.5
node tests/train25.cjs dist/maps/iksan.js 1
node tests/vehicles25.cjs
node tests/vehicles25.cjs --cpu
node tests/rides25.cjs
node tests/rides25.cjs --cpu
node tests/terrainS25.cjs dist/maps/sokcho.js
node tests/terrainS25.cjs dist/maps/sokcho.js 1
node tests/terrainS25.cjs dist/maps/sokcho.js 1.5
node tests/terrainS25.cjs dist/maps/sokcho.js 2
node tests/sokride25.cjs
node tests/sokride25.cjs --cpu
node tests/streets25.cjs dist/maps/iksan.js
node tests/streets25.cjs dist/maps/sokcho.js
node tests/streets25.cjs dist/maps/iksan.js --cpu
node tests/streets25.cjs dist/maps/sokcho.js --cpu
node audit/clearI27.cjs dist/maps/iksan.js --check
node tests/clearI26.cjs dist/maps/iksan.js
node tests/clearS26.cjs dist/maps/sokcho.js
node tests/clearS26.cjs dist/maps/sokcho.js --dense
node tests/shopS26.cjs dist/maps/sokcho.js
node tests/shopS26.cjs dist/maps/sokcho.js --cpu
node tests/signs26.cjs dist/maps/iksan.js
node tests/signs26.cjs dist/maps/iksan.js --cpu
node tests/signs26.cjs dist/maps/sokcho.js
node tests/signs26.cjs dist/maps/sokcho.js --cpu
node tests/jointI26.cjs dist/maps/iksan.js
node tests/jointI26.cjs dist/maps/iksan.js --cpu
node tests/shopB26.cjs dist/maps/iksan.js
node tests/shopB26.cjs dist/maps/iksan.js --cpu
node tests/flow26.cjs dist/maps/iksan.js
node tests/flow26.cjs dist/maps/sokcho.js
node tests/shopM26.cjs dist/maps/iksan.js
node tests/shopM26.cjs dist/maps/iksan.js --cpu
node tests/floor26.cjs dist/maps/iksan.js
node tests/floor26.cjs dist/maps/iksan.js --cpu
node tests/cam26.cjs dist/maps/iksan.js
node tests/cam26.cjs dist/maps/sokcho.js
node tests/terminal26.cjs dist/maps/iksan.js
node tests/terminal26.cjs dist/maps/iksan.js --cpu
node tests/cam26.cjs dist/maps/iksan.js --cpu
node tests/cam26.cjs dist/maps/sokcho.js --cpu
node tests/cross27.cjs dist/maps/iksan.js
node tests/cross27.cjs dist/maps/sokcho.js
node tests/shop27.cjs dist/maps/iksan.js
node tests/shop27.cjs dist/maps/iksan.js --cpu
node tests/laneS27.cjs dist/maps/sokcho.js
node tests/laneS27.cjs dist/maps/sokcho.js --dense
node tests/laneS27.cjs dist/maps/sokcho.js --dense --footprints
node tests/laneS27.cjs dist/maps/sokcho.js --fine
node tests/laneI27.cjs dist/maps/iksan.js
node tests/laneI27.cjs dist/maps/iksan.js --cpu
node tests/coach27.cjs dist/maps/iksan.js 1
node tests/coach27.cjs dist/maps/iksan.js 1.5
node tests/coach27.cjs dist/maps/iksan.js 2
node tests/coach27.cjs dist/maps/iksan.js 2 --cpu
node tests/visible28.cjs dist/maps/iksan.js
node tests/visible28.cjs dist/maps/iksan.js --cpu
node tests/shop28.cjs dist/maps/iksan.js
node tests/shop28.cjs dist/maps/iksan.js --cpu
node tests/passage28.cjs dist/maps/iksan.js 1
node tests/passage28.cjs dist/maps/iksan.js 1.5
node tests/passage28.cjs dist/maps/iksan.js 2
node tests/passage28.cjs dist/maps/iksan.js 2 --cpu
node tests/central28.cjs dist/maps/iksan.js
node tests/central28.cjs dist/maps/iksan.js --cpu
node audit/clearI28.cjs dist/maps/iksan.js --check
node tests/lane28.cjs dist/maps/iksan.js
node tests/lane28.cjs dist/maps/iksan.js --cpu
node audit/clearI29.cjs dist/maps/iksan.js --check
node tests/lane29.cjs dist/maps/iksan.js
node tests/lane29.cjs dist/maps/iksan.js --cpu
node tests/shop29.cjs dist/maps/iksan.js
node tests/shop29.cjs dist/maps/iksan.js --cpu
node tests/central29.cjs dist/maps/iksan.js
node tests/central29.cjs dist/maps/iksan.js --cpu
node tests/stops29.cjs dist/maps/iksan.js
node tests/stops29.cjs dist/maps/iksan.js --cpu
python3 -B tests/tago29.py
node tests/central30.cjs dist/maps/iksan.js
node tests/central30.cjs dist/maps/iksan.js --cpu
node tests/shop30.cjs dist/maps/iksan.js
node tests/shop30.cjs dist/maps/iksan.js --cpu
node tests/school30.cjs dist/maps/iksan.js 1
node tests/school30.cjs dist/maps/iksan.js 1.5
node tests/school30.cjs dist/maps/iksan.js 2
node tests/roof30.cjs dist/maps/iksan.js
node tests/roof30.cjs dist/maps/iksan.js --cpu
node tests/gian30.cjs dist/maps/iksan.js
node tests/gian30.cjs dist/maps/iksan.js --cpu
python3 -B audit/roster30.py
node tests/surface31.cjs dist/maps/iksan.js
node tests/surface31.cjs dist/maps/iksan.js --cpu
node tests/song31.cjs dist/maps/iksan.js
node tests/song31.cjs dist/maps/iksan.js --cpu
node tests/goh31.cjs dist/maps/iksan.js
node tests/goh31.cjs dist/maps/iksan.js --cpu
node tests/central31.cjs dist/maps/iksan.js
node tests/central31.cjs dist/maps/iksan.js --cpu
node tests/shop31.cjs dist/maps/iksan.js
node tests/shop31.cjs dist/maps/iksan.js --cpu
node tests/shop32.cjs dist/maps/iksan.js
node tests/shop32.cjs dist/maps/iksan.js --cpu
node tests/central32.cjs dist/maps/iksan.js
node tests/central32.cjs dist/maps/iksan.js --cpu
node tests/corner32.cjs dist/maps/iksan.js
node tests/corner32.cjs dist/maps/iksan.js --cpu
node tests/poly32.cjs dist/maps/iksan.js
node tests/poly32.cjs dist/maps/iksan.js --cpu
node tests/gunik32.cjs dist/maps/iksan.js
node tests/gunik32.cjs dist/maps/iksan.js --cpu
node tests/sequence38.cjs dist/maps/iksan.js
python3 -B tests/ledger38.py
node tests/line33.cjs dist/maps/iksan.js
node tests/line33.cjs dist/maps/iksan.js --cpu
node tests/central33.cjs dist/maps/iksan.js
node tests/central33.cjs dist/maps/iksan.js --cpu
node tests/shop33.cjs dist/maps/iksan.js
node tests/shop33.cjs dist/maps/iksan.js --cpu
node tests/life33.cjs dist/maps/iksan.js
node tests/life33.cjs dist/maps/iksan.js --cpu
node tests/auto33.cjs dist/maps/iksan.js
node tests/auto33.cjs dist/maps/iksan.js --cpu
node tests/prom33.cjs dist/maps/iksan.js
node tests/prom33.cjs dist/maps/iksan.js --cpu
node tests/line34.cjs dist/maps/iksan.js
node tests/line34.cjs dist/maps/iksan.js --cpu
node tests/city34.cjs dist/maps/iksan.js
node tests/city34.cjs dist/maps/iksan.js --cpu
node tests/shop34.cjs dist/maps/iksan.js
node tests/shop34.cjs dist/maps/iksan.js --cpu
node tests/central34.cjs dist/maps/iksan.js
node tests/central34.cjs dist/maps/iksan.js --cpu
node tests/gait34.cjs dist/maps/iksan.js
node tests/gait34.cjs dist/maps/iksan.js --cpu
node tests/lod34.cjs dist/maps/iksan.js
node tests/lod34.cjs dist/maps/iksan.js --cpu
node tests/cars34.cjs dist/maps/iksan.js --city
node tests/cars34.cjs dist/maps/iksan.js --cpu --city
node tests/pass34.cjs dist/maps/iksan.js
node tests/pass34.cjs dist/maps/iksan.js --cpu
node tests/drive34.cjs dist/maps/iksan.js
node tests/drive34.cjs dist/maps/iksan.js --cpu
node tests/wait34.cjs dist/maps/iksan.js
node tests/wait34.cjs dist/maps/iksan.js --cpu
node tests/curbs34.cjs dist/maps/iksan.js
node tests/crowd34.cjs dist/maps/iksan.js
node tests/crowd34.cjs dist/maps/iksan.js --cpu
node tests/badge35.cjs dist/maps/iksan.js
node tests/badge35.cjs dist/maps/iksan.js --cpu
node tests/seon35.cjs dist/maps/iksan.js
node tests/seon35.cjs dist/maps/iksan.js --cpu
node tests/line35.cjs dist/maps/iksan.js
node tests/line35.cjs dist/maps/iksan.js --cpu
node tests/shop35.cjs dist/maps/iksan.js
node tests/shop35.cjs dist/maps/iksan.js --cpu
node tests/central35.cjs dist/maps/iksan.js
node tests/central35.cjs dist/maps/iksan.js --cpu
node tests/shopnorth35.cjs dist/maps/iksan.js
node tests/shopnorth35.cjs dist/maps/iksan.js --cpu
node tests/glass35.cjs dist/maps/iksan.js
node tests/glass35.cjs dist/maps/iksan.js --cpu
node audit/clearI29.cjs dist/maps/iksan.js --seon35 --check
node tests/east35.cjs dist/maps/iksan.js
node tests/east35.cjs dist/maps/iksan.js --cpu
node tests/eoyang35.cjs dist/maps/iksan.js
node tests/eoyang35.cjs dist/maps/iksan.js --cpu
node tests/madong36.cjs dist/maps/iksan.js
node tests/madong36.cjs dist/maps/iksan.js --cpu
node tests/madong36.cjs dist/maps/iksan.js --original
node tests/east36.cjs dist/maps/iksan.js
node tests/east36.cjs dist/maps/iksan.js --cpu
node tests/west36.cjs dist/maps/iksan.js
node tests/west36.cjs dist/maps/iksan.js --cpu
node tests/line36.cjs dist/maps/iksan.js
node tests/line36.cjs dist/maps/iksan.js --cpu
node tests/yard36.cjs dist/maps/iksan.js 1
node tests/yard36.cjs dist/maps/iksan.js 1.5
node tests/yard36.cjs dist/maps/iksan.js 2
node tests/yard36.cjs dist/maps/iksan.js 2 --cpu
node tests/walk36.cjs dist/maps/iksan.js --all
node tests/walk36.cjs dist/maps/iksan.js --cpu
node tests/roads37.cjs dist/maps/iksan.js 2
node tests/roads37.cjs dist/maps/iksan.js 2 --cpu
node tests/east37.cjs dist/maps/iksan.js
node tests/east37.cjs dist/maps/iksan.js --cpu
node tests/west37.cjs dist/maps/iksan.js
node tests/west37.cjs dist/maps/iksan.js --cpu
node tests/line37.cjs dist/maps/iksan.js
node tests/line37.cjs dist/maps/iksan.js --cpu
node tests/report37.cjs
node tests/line38.cjs dist/maps/iksan.js
node tests/line38.cjs dist/maps/iksan.js --cpu
node tests/roads38.cjs dist/maps/iksan.js 2
node tests/roads38.cjs dist/maps/iksan.js 2 --cpu
node tests/east38.cjs dist/maps/iksan.js
node tests/east38.cjs dist/maps/iksan.js --cpu
node tests/west38.cjs dist/maps/iksan.js
node tests/west38.cjs dist/maps/iksan.js --cpu
node tests/curves38.cjs dist/maps/iksan.js
node tests/curves38.cjs dist/maps/iksan.js --cpu
node tests/report38.cjs
