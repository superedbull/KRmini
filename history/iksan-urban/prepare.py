from pathlib import Path
import zipfile,io,csv,json,collections,statistics,math,re
z=zipfile.ZipFile(Path.home()/'Downloads'/'소상공인시장진흥공단_상가(상권)정보_20260930.zip')
with z.open(next(i for i in z.namelist() if '_전북_' in i)) as f:
 r=csv.DictReader(io.TextIOWrapper(f,encoding='utf-8-sig'))
 rows=[x for x in r if x['시군구명']=='익산시' and x['법정동명'] in ['영등동','어양동','부송동']]
out=Path('../work')
seen=set()
a=[]
for x in rows:
 assert x['상가업소번호'] not in seen
 seen.add(x['상가업소번호'])
 address=x['도로명주소'].split('익산시 ')[-1]
 parcel=x['지번주소'].split('익산시 ')[-1]
 y=[x['상호명'],x['지점명'],x['법정동명'],x['상권업종대분류명'],x['상권업종소분류명'],address,parcel,x['건물명'],x['층정보'],round(float(x['경도']),7),round(float(x['위도']),7),x['동정보'],x['호정보']]
 assert 126.95<y[9]<127.02 and 35.94<y[10]<35.99
 a.append(y)
a.sort(key=lambda i:(i[2],i[5],i[0]))
out.joinpath('stores.json').write_text(json.dumps(a,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c'),encoding='utf8')
print('stores',len(a),'unique coords',len(set(tuple(r[9:11]) for r in a)),'buildings',len(set(i['건물관리번호'] for i in rows)))
for dong in ['영등동','어양동','부송동']:
 b=[r for r in a if r[2]==dong]
 print(dong,len(b),[(min(v),statistics.median(v),max(v)) for v in zip(*(r[9:11] for r in b))])
 print(collections.Counter((r[5],r[7],r[9],r[10]) for r in b).most_common(6))
print('floors',collections.Counter(r[8] for r in a).most_common(17))
for r in a:
 if re.search('롯데마트|홈플러스|스타벅스|CGV|씨지브이|다이소|익산예술의전당|롯데시네마|올리브영|교보문고|영풍문고',r[0]+r[1]):print(r[0],r[1],r[2],r[5],r[7],r[9:11])
