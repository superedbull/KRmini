from pathlib import Path
from zipfile import ZipFile,ZIP_DEFLATED
from io import StringIO
import csv,json,shapely as geo,rasterio
from collections import Counter
w=Path('../work')
d=json.loads(w.joinpath('district.json').read_text(encoding='utf8'))
s=json.loads(w.joinpath('stores.json').read_text(encoding='utf8'))
out=Path('../outputs/Iksan-East-GIS.zip')
def xy(x,z):return [round(d['lon']+x/d['dx'],9),round(d['lat']-z/d['dy'],9)]
def pts(a):return [xy(x,z) for x,z in zip(a[::2],a[1::2])]
def f(geom,kw):return dict(type='Feature',geometry=geo.geometry.mapping(geom),properties=kw)
def collection(features,source):return json.dumps(dict(type='FeatureCollection',attribution=source,features=features),ensure_ascii=False,separators=(',',':'))
def safe(t):return "'"+t if isinstance(t,str) and t.startswith(('=','+','-','@','\t','\r')) else t
src='소상공인시장진흥공단 상가(상권)정보 2026.09.30 / 공공데이터포털 https://www.data.go.kr/data/15083033/fileData.do'
osm='© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright'
head=['상호명','지점명','법정동','업종대분류','업종소분류','도로명주소','지번주소','건물명','등록층','경도','위도','동정보','호정보']
rows=[]
buf=StringIO(newline='')
wr=csv.writer(buf)
wr.writerow(head)
for row in s:
 r=row[:]
 for j in [5,6]:
  if r[j]:r[j]='전북특별자치도 익산시 '+r[j]
 rows.append(f(geo.Point(*row[9:11]),dict(zip(head,r))))
 wr.writerow([safe(t) for t in r])
build=[]
for i,b in enumerate(d['buildings']):
 assert b[13]*2==len(b[8])
 locs=pts(b[8]);poly=geo.orient_polygons(geo.Polygon(locs))
 if not poly.is_valid:poly=geo.make_valid(poly)
 build.append(f(poly,dict(model_id=i+1,display_type=b[0],label=b[1],levels_osm=b[5] if b[6]==1 else None,model_levels=b[5],height_est_m=b[4],level_source=['유형·면적 추정','OSM 층수','상가 등록 층 하한','유형·면적 추정'][b[6]],shop_max_level=b[7] or None)))
roads=[f(geo.LineString(pts(a)),dict(kind=k,name=n,lanes=l or None,oneway_yes=bool(o),bridge=br)) for k,n,a,l,o,br in d['roads']]
notes="""미니 익산 | 동부권 지도 자료

QGIS에 압축을 푼 GeoJSON 3개와 GeoTIFF를 드래그하면 함께 볼 수 있습니다.
모든 좌표는 WGS 84, EPSG:4326입니다. GeoJSON의 좌표 순서는 경도, 위도입니다.
건물과 도로의 자르기 범위는 경도 126.95850~127.01300°, 위도 35.94250~35.98150°입니다.
법정동 구역 외의 주변 지형과 건물도 포함됩니다.

[상가]
"""+src+"""
영등동 2,303건 · 어양동 876건 · 부송동 1,012건
shops.geojson과 shops.csv는 같은 4,191건입니다. CSV는 UTF-8 BOM이고 수식으로 오인될 수 있는 첫 문자 앞에 작은따옴표를 붙입니다.
상가업소번호 단위이며 실제 영업, 폐업, 명칭 변경을 보증하지 않습니다.
원본 등록 좌표를 유지했습니다. 같은 주소에 여러 좌표가 있거나 여러 상호가 한 좌표를 쓸 수 있습니다.
건물과 연결할 때 0.15m 이내 또는 건물 안에 있는 경우만 일치로 잡았습니다. 이 숫자는 원자료의 위치 정확도를 뜻하지 않습니다.

[건물과 선형]
"""+osm+"""
https://opendatacommons.org/licenses/odbl/1-0/
buildings.geojson과 roads.geojson은 OpenStreetMap 공개 내보내기 자료를 자르고 가공한 파생 데이터베이스로 ODbL 1.0으로 제공합니다.
2026년 12월 22일 작업에 사용한 원본은 map.osm이며 포함된 way의 최종 편집일 중 가장 늦은 날짜는 2026년 11월 17일입니다.
지도에 누락된 구역이 있습니다. 건물 외곽선은 4㎡ 이상 닫힌 way를 기준으로 자른 뒤 필요한 도형을 보정했습니다.
4,139개 중 levels_osm이 있는 75개에만 OSM 층수가 있습니다. 실측 건물 높이 자료는 포함되지 않습니다.
model_levels는 표현에 사용한 층수입니다. 층수가 없으면 건물 유형, 단지, 면적에 따르고 연결된 상가의 최상층이 더 높으면 보정했습니다.
height_est_m은 건물 유형별로 층당 약 3.05~6m와 옥상 여유 0.65m를 적용한 시각화 추정치입니다.
display_type은 유형 추정값이 포함됩니다. label은 OSM 명칭이나 참조번호, 또는 연결된 상가의 건물명입니다.
도로·보행로·하천은 1,373개 선형입니다. oneway_yes는 원본 태그가 yes인 경우만 표시하며 통행 판정용이 아닙니다.

[지표면]
Iksan-Surface.tif는 Copernicus DEM GLO-30 N35E126 및 N35E127에서 잘라 이어 붙인 208×152 원본 부동소수점 격자입니다.
셀 간격은 1초각이며 대상 지역에서 동서 약 25m, 남북 약 31m입니다. 가장자리의 보간을 위해 지도보다 약간 넓습니다.
높이는 m 단위입니다. 수목과 건물을 포함하는 지표면 모형으로, 지면고와 다릅니다. 측량 및 비행 고도 결정에 사용할 수 없습니다.
HTML은 이 값을 0.1m 단위로 반올림하고 표시용 지형에 5×5 격자 가중 평균을 적용합니다.
https://registry.opendata.aws/copernicus-dem/
produced using Copernicus WorldDEM-30 © DLR e.V. 2010-2014 and © Airbus Defence and Space GmbH 2014-2018 provided under COPERNICUS by the European Union and ESA; all rights reserved.
"""
with ZipFile(out,'w',compression=ZIP_DEFLATED,compresslevel=8) as z:
 z.writestr('README.txt',notes.encode('utf-8-sig'))
 z.writestr('shops.csv',buf.getvalue().encode('utf-8-sig'))
 for name,data in [('shops',rows),('buildings',build),('roads',roads)]:z.writestr(name+'.geojson',collection(data,src if name=='shops' else osm))
 z.write(w/'Iksan-Surface.tif','Iksan-Surface.tif')
with ZipFile(out) as z:
 assert z.testzip()==None
 for name,count in [('shops',4191),('buildings',4139),('roads',1373)]:
  a=json.loads(z.read(name+'.geojson'))['features']
  assert len(a)==count
  assert all(geo.geometry.shape(i['geometry']).is_valid for i in a)
  print(name,len(a))
 with rasterio.io.MemoryFile(z.read('Iksan-Surface.tif')) as mem:
  with mem.open() as tif:
   assert tif.shape==(152,208) and tif.crs.to_epsg()==4326
   print('DSM',tif.shape,tif.bounds,tif.read(1).min(),tif.read(1).max())
print(out.stat().st_size)
