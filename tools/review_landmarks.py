"""Export one record per current building plus v26 parcels recently superseded.
Only review notes are hand-authored. Coordinates provide navigation, never evidence.
"""
from pathlib import Path
import csv, json, math, collections
from shapely.geometry import Point, Polygon, LineString
from shapely.strtree import STRtree

root=Path(__file__).resolve().parents[1]
def load(f):
    return json.loads((root/'web'/f).read_text(encoding='utf8'))

scene=load('yard-check.json')
data=load('data/district.json')
rail=load('data/rail.json')
blocks=scene['b']
hidden=set(scene['hidden'])
baesan=load('data/baesan.json')
retired=set(baesan['retired'])
new=set(range(35607,len(blocks)))
replaced={19244:19247,19245:19247,19246:19247,25011:35609,25012:35609,26145:35608,26146:35608,26147:35608}
rail_removed={34551,34552,34553}
assert replaced.keys()<=hidden and rail_removed<=hidden
base=(set(range(len(blocks)))-hidden-new)|replaced.keys()|rail_removed|retired
assert len(base)==35474 and max(base)<min(new)
active=set(range(len(blocks)))-hidden
assert len(active)==35466-len(retired)+len(baesan["buildings"])
# i, address, capture, panorama, pan, observed, inferred or unconfirmed
seen=[
 (31213,'동산동 1139','2024-05',1179956154,315,'209동 남동쪽 회청색 기단, 흰 난간, 석재 기둥','단지 내 다른 동 적용과 서체'),
 (27089,'모현동2가 289','2024-05',1179912144,340,'도로 쪽 정문, 상단 문자, 청사 창띠','가려진 저층과 후면'),
 (19438,'동산동','2024-05',1179934038,50,'곡면 모서리, 적갈색 벽, 수평 차양, 유리 입구','주차층 구성과 차량'),
 (12357,'창인동2가 1','2024-05',1180606773,286,'동측 청색 유리와 역명, 지하차도 입구','후면, 통로 높이, 정차 연출'),
 (19247,'동산동 604-9','2024-05',1179857118,150,'아치 지붕, 통유리, 목재색 패널','출차로 폭과 건물 치수'),
 (29444,'신동 762-16','2024-05',1179778020,200,'상층 띠창과 옆의 세로창. 당시 1층 맥도날드','2025년 입점 스타벅스 간판 배치와 762-17 필지 경계'),
 (29440,'신동 762-10','2024-05',1179778020,227,'원광유도관, 의원, 세로형 계단실','후면, 현재 입점 현황'),
 (29439,'신동 762-9','2024-05',1179778020,243,'PC와 운전면허 간판, 층별 창띠','1층 상가 배치와 후면'),
 (29445,'신동 762-18','2024-05',1179778020,170,'짙은 2층 전면과 1층 점포 구획','점포 교체와 로고 크기'),
 (35608,'모현동1가 876','2024-05',1179805906,358,'선화로 곡면, 사선 금속 격자, 간판, 모서리 1180796986','격자 간격과 옥상 구조'),
 (35609,'모현동1가 20-11','2024-05',1180795560,204,'동서로 필로티, 회색 하단과 측면 단창, 상단 로고','지붕 위치 보정, 높이, 후면과 로고 세부')
]
notes={i:(date,pano,pan,obs,est) for i,lot,date,pano,pan,obs,est in seen}
for i,lot,*_ in seen:
    assert i in active and blocks[i][14].startswith(lot), (i,blocks[i][14])
def points(flat):
    return list(zip(flat[::2],flat[1::2]))
def verify_trains():
    assert len(rail['platforms'])==5 and len(rail['trains'])==2
    platforms=[Polygon(points(v)) for _,v in rail['platforms']]
    ids=sorted(active)
    tree=STRtree([Polygon(points(blocks[i][8])[:blocks[i][13]]).buffer(0) for i in ids])
    for path in rail['trains']:
        route=LineString(points(path))
        assert route.is_simple and route.length>6800
        gap=min(route.distance(g) for g in platforms)
        assert gap>1.5, gap
        hits=tree.query(route,predicate='intersects')
        assert not len(hits), [ids[j] for j in hits]
        near=[ids[j] for j in tree.query(route,predicate='dwithin',distance=1.5)]
        assert not near, near
        print('KTX',round(route.length,2),'m, platform edge',round(gap,2),'m, check envelope',near)

def view(x,z,flat):
    best=None
    pts=points(flat)
    for (u,v),(a,b) in zip(pts,pts[1:]):
        dx,dz=a-u,b-v
        t=max(0,min(1,((x-u)*dx+(z-v)*dz)/max(dx*dx+dz*dz,1e-8)))
        X,Z=u+t*dx,v+t*dz
        best=min(best or (math.inf,0,0),(math.hypot(X-x,Z-z),X,Z))
    _,X,Z=best
    pan=round(math.degrees(math.atan2(x-X,Z-z)))%360
    lat,lon=data['lat']-Z/data['dy'],data['lon']+X/data['dx']
    return f'https://map.kakao.com/link/roadview/{lat:.7f},{lon:.7f}',pan

verify_trains()
link='https://iksan-seasons.nearbyclove128.chatgpt.site/#'
stops={}
for group in load('frontage-check.json'):
    for n,(i,r,side,src,gap,_,review,edges) in enumerate(group['stops']):
        if i<0:continue
        score=(review,src!='address',gap)
        if i not in stops or score<stops[i][0]:
            stops[i]=(score,group['name'],group['id'],n,r,side,gap)
assert stops.keys()==active
streets=STRtree([LineString(points(line[2])) for line in scene['r']])
out=root/'build'
out.mkdir(exist_ok=True)
status=collections.Counter()
with (out/'building-review.csv').open('w',encoding='utf-8-sig',newline='') as fp:
    w=csv.writer(fp)
    w.writerow('ID,기준,필지,도로,방향,개별화면,도로화면,확인상태,촬영월,로드뷰,권장방위,관측,추정또는남은작업,원거리연결'.split(','))
    for i in sorted(retired):
        status['기존 형상 제외']+=1
        w.writerow([i,'v26',blocks[i][14],'','','','','기존 형상 제외','','','','정비 부지 또는 도로 경계','원본 보존 후 재확인',''])
    for i in sorted(rail_removed):
        x,z=blocks[i][2:4]
        url=f"https://map.kakao.com/link/map/{data['lat']-z/data['dy']:.7f},{data['lon']+x/data['dx']:.7f}"
        status['기존 형상 제외']+=1
        w.writerow([i,'v26',blocks[i][14],'철도부지','',link+'ktx-ride','','기존 형상 제외','',url,'','철도부지 항공 대조','2010년 형상. 원본 보존',''])
    for i in sorted((base|new)-rail_removed-retired,key=lambda i:stops[replaced.get(i,i)][2:4]):
        b=blocks[i]
        j=replaced.get(i,i)
        score,name,road,step,r,side,gap=stops[j]
        date,obs,est='','',''
        # Negative IDs are synthetic drives or footpaths. Use the nearest mapped
        # centreline for navigation only, never use a negative Python index.
        if r<0:
            r=int(streets.nearest(Point(*blocks[j][2:4])))
        url,pan=view(*blocks[j][2:4],scene['r'][r][2])
        check='미확인'
        if i in replaced:
            check='기존 형상 제외'
            est=f'대체 화면 ID {j}'
        elif i in notes:
            date,pano,pan,obs,est=notes[i]
            url=f'https://map.kakao.com/?panoid={pano}&pan={pan}&zoom=0&map_attribute=ROADVIEW'
            check='일부 대조'
        elif i==35586:
            check='일부 대조'
            date='2024-05'
            url='https://map.kakao.com/link/map/8012072'
            obs='영만초등학교 정문, 기둥 통로, 팔각창, 유리창과 노란 벽, 스카이뷰 건물 배치·태양광·회차부'
            est='연결부와 지붕 치수, 남쪽 외벽, 교내 주차면, 운동장 라인'
        elif i>=35610:
            check='자료 대조'
            obs='지도 동 번호와 최고층' if b[0]=='apartments' else '지도 시설 위치'
            est='정확한 윤곽, 외벽과 기계실' if b[0]=='apartments' else '층수, 상가별 간판과 출입구'
        elif i==35607:
            check='자료 대조'
            est='선화로 106, 주차통로와 점포 치수 재확인'
        status[check]+=1
        w.writerow([i,'v26' if i in base else '추가',b[14],name,side,link+f'building-{j}',link+f'road-{road}-{step}',check,date,url,pan,obs,est,score[0]])
assert sum(status.values())==len(base|new)
print('v26',len(base),'added',len(new),'active',len(active),dict(status))
