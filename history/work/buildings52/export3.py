import zipfile, csv, io
from shapely.geometry import mapping,shape
from shapely.geometry.polygon import orient
from pathlib import Path
exec(Path('../../buildings52/integrate.py').read_text(encoding='utf-8').split('tree=S.STRtree')[0])
D=json.loads(Path('data/district.json').read_text(encoding='utf-8'))
out=Path('../../../outputs')
assert len(polys)==len(D['buildings'])==11535
def xy(p):
 return [round(D['lon']+p[0]/D['dx'],8),round(D['lat']-p[1]/D['dy'],8)]
def rings(g):
 return [[xy(pt) for pt in ring.coords] for ring in [g.exterior,*g.interiors]]
def collection(entries,credit):
 return {'type':'FeatureCollection','attribution':credit,'features':entries}
def geo(obj):
 return json.dumps(obj,separators=(',',':'),ensure_ascii=False)
credit='국토교통부 GIS건물통합정보 전북특별자치도 AL_D010_52_20261209.zip · 익산 동부권 가공 · https://www.data.go.kr/data/15083092/fileData.do'
count=Counter(D['links'])
buildings=[]
for i,(g,b) in enumerate(zip(polys,D['buildings'])):
 assert abs(g.representative_point().x-b[2])<.011
 src=b[6]
 prop=dict(bldg_id=i+1,label=b[1],parcel=b[14],main_use=b[15],approved=b[16] or None,registry_height_m=b[4] if src in (6,8) else None,registry_levels=b[5] if src in (6,7) else None,model_height_m=b[4],model_levels=b[5],height_source={6:'등록 높이',8:'등록 높이',7:'등록 층수로 추정',2:'상가 층수 참고 추정',0:'유형·면적 참고 추정'}[src],linked_shops=count[i],area_clip_m2=round(g.area,2))
 geom={'type':'Polygon','coordinates':rings(orient(g,sign=-1.))}
 buildings.append({'type':'Feature','geometry':geom,'properties':prop})
assert sum(b['properties']['linked_shops'] for b in buildings)==3594
with zipfile.ZipFile(out/'Iksan-East-GIS.zip') as old,zipfile.ZipFile(out/'Mini-Iksan-GIS.zip','w',compression=zipfile.ZIP_DEFLATED,compresslevel=7) as dest:
 for name in ['Iksan-Surface.tif','roads.geojson']:dest.writestr(name,old.read(name))
 shops=json.loads(old.read('shops.geojson'))
 assert len(shops['features'])==len(data)==len(D['links'])==4191
 buf=io.StringIO(newline='')
 writer=csv.writer(buf)
 for idx,row in enumerate(csv.reader(io.StringIO(old.read('shops.csv').decode('utf-8-sig')))):
  if not idx:writer.writerow(row+['bldg_id']);continue
  i=idx-1;v=D['links'][i]+1 or None
  f=shops['features'][i]
  assert f['geometry']['coordinates']==data[i][9:11] and f['properties']['상호명']==data[i][0]
  f['properties']['bldg_id']=v
  writer.writerow(row+[v])
 assert idx==4191
 dest.writestr('shops.csv',buf.getvalue().encode('utf-8-sig'))
 dest.writestr('shops.geojson',geo(shops))
 dest.writestr('buildings.geojson',geo(collection(buildings,credit)))
 rd=old.read('README.txt').decode('utf-8-sig')
 rd=rd.split('[건물과 선형]')[0]+"""[건물]
"""+credit+"""
EPSG:5186에서 WGS 84로 변환 후 경계에 맞춰 자르고 4㎡ 미만 조각을 제외한 외곽선 11,535개입니다. 건축물대장의 동 수와 다를 수 있습니다.
건물과 상가의 bldg_id를 연결하면 각 상가의 위치에 겹치는 건물을 확인할 수 있습니다. 이 번호는 이번 파일에 한해 유효합니다.
3,594건을 연결했습니다. 나머지 597건의 bldg_id는 비워두었습니다. 겹침은 실제 입점 여부와 다를 수 있습니다.
registry_height_m은 채택한 등록 높이 3,114건, registry_levels는 채택한 등록 지상 층수 7,586건입니다. 둘 다 있는 경우는 3,108건입니다.
높이와 층수의 누락, 0 또는 일부 이상값은 빈값으로 처리했습니다. 건물과 대장 연결 오류나 오래된 값이 있을 수 있습니다.
model_height_m과 model_levels는 3D 표시에 사용한 값입니다. 등록치가 없는 경우 용도별 층고, 면적, 연결 상가의 층 정보를 참고하여 추정합니다.
height_source에 높이 산정 근거를 기재했습니다. area_clip_m2는 잘린 외곽선의 평면상 근사 면적입니다.
parcel은 지번, main_use는 용도, approved는 사용승인일, label은 건물·동 명칭 또는 상가에 등록된 건물명입니다.
linked_shops는 위치로 연결한 상가 수입니다. 등록 주소별 상가 수와 다를 수 있습니다.

[도로와 선형]
© OpenStreetMap contributors · ODbL 1.0 · https://www.openstreetmap.org/copyright
roads.geojson은 OpenStreetMap에서 추출한 파생 데이터베이스입니다. https://opendatacommons.org/licenses/odbl/1-0/
도로·보행로·하천은 """+rd.split('도로·보행로·하천은 ')[1]
 dest.writestr('README.txt',rd.encode('utf-8-sig'))
with zipfile.ZipFile(out/'Mini-Iksan-GIS.zip') as z:
 assert not z.testzip()
 bb=json.loads(z.read('buildings.geojson'))['features']
 print('geojson',len(bb),'invalid',sum(not shape(item['geometry']).is_valid for item in bb),'shops',len(shops['features']),'size',(out/'Mini-Iksan-GIS.zip').stat().st_size)
 print(bb[0]['properties'])
