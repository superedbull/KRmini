from match import *
s=json.load(open('sm.json'));r=json.load(open('r0.json'));m=json.load(open('model.json'));a=json.load(open('bad.json'));cat=json.load(open('catalog.json'))
marks={t['id']:t for t in json.load(open('stops25.json'))}
p=json.load(open('place.json'));allids=set();out=[];seen=set();pairs=set()
def pair(q):return [(q['no'],a[2],b[2])for a,b in zip(q['stops'],q['stops'][1:])]
for b in sorted(r,key=lambda t:-len(t['stops'])):
 assert len(b['width'])==len(b['roads'])==len(b['a'])//2-1
 pts=list(zip(b['a'][::2],b['a'][1::2]))
 assert all(inside(x,z)for x,z in pts)
 assert all(i in roads for i in b['roads'])
 assert all(x!=y for x,y in zip(pts,pts[1:]))
 assert all(x!=y for x,y in zip(pts,pts[2:]))
 assert all(t[3]+1==u[3] for t,u in zip(b['stops'],b['stops'][1:]))
 assert abs(sum(dist(k,l)for k,l in zip(pts,pts[1:]))-b['stops'][-1][0])<.01
 for d,name,i,o in b['stops']:
  assert marks[b['id']]['stops'][o-1]==[i,name]
  assert tuple(p[i])in pts
  allids.add(i)
 ps=set(pair(b));pairs.update(ps)
 if not ps-seen:continue
 seen.update(ps)
 if b['id']=='BIS43105013':b['partial']=True
 out.append(b)
assert pairs==seen
assert set(b['no']for b in out)==set(cat['sheets'])
print('inside exact',len(allids))
f=csv.writer(open('bus25.csv','w',encoding='utf-8-sig'))
g=csv.writer(open('gaps25.csv','w',encoding='utf-8-sig'))
why=['경계','정류장 도로 이격','연결 없음','우회','짧은 조각']
f.writerow(['표시 번호','지도 자료 ID','등록 ID','노선명','회사','경유 순번 수','지도 내 순번 수','연결 순번 수','중복 제거 전 구간','처리 결과',*why])
g.writerow(['노선','ID','순번','출발','도착','제외 사유'])
for rid,total,insideN,nm,nr,length,w in s:
 d=marks[rid];n=d['no']
 f.writerow([n,rid,d['sourceId'],d['variant'],d['company'],total,insideN,nm,nr,'주요 경유지'if d.get('partial')else '지도 외' if not insideN else '지도 안 경유지 연결' if nm==insideN else '부분 연결',*[w.get(r,0)for r in why]])
 for i,na,nb,reason in a[rid]:g.writerow([n,rid,i,na,nb,reason])
print('all routes, ids, raw, total, inside, served, complete',len(s),len(set(b['no']for b in r)),len(r),sum(e[1]for e in s),sum(e[2]for e in s),sum(e[3]for e in s),sum(1 for e in s if e[2]==e[3]>0))
print(collections.Counter({k:sum(e[-1].get(k,0)for e in s)for k in why}))
print('links',sum(len(b['stops'])-1 for b in r),'unique',len(seen),'rendered models',len(out),'meters',round(sum(b['stops'][-1][0]for b in out)))
print(collections.Counter(b['no']for b in out))
json.dump(out,open('routes25.json','w'),ensure_ascii=False,separators=(',',':'))
