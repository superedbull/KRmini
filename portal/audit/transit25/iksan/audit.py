from match import *
s=json.load(open('sm.json'));r=json.load(open('r0.json'));m=json.load(open('model.json'));a=json.load(open('bad.json'));cat=json.load(open('catalog.json'))['sheets']
marks={t['no']:t for t in json.load(open('stops25.json'))}
p=json.load(open('place.json'));tot=readstops();allids=set()
for b in r:
 assert len(b['width'])==len(b['roads'])==len(b['a'])//2-1
 pts=list(zip(b['a'][::2],b['a'][1::2]))
 assert all(inside(x,z) for x,z in pts)
 assert all(i in roads for i in b['roads'])
 assert all(x!=y for x,y in zip(pts,pts[1:]))
 assert all(x!=y for x,y in zip(pts,pts[2:]))
 assert all(t[3]+1==u[3] for t,u in zip(b['stops'],b['stops'][1:]))
 assert abs(sum(dist(k,l)for k,l in zip(pts,pts[1:]))-b['stops'][-1][0])<.01
 for d,name,i,o in b['stops']:
  assert marks[b['no']]['stops'][o-1]==[i,name]
  assert tuple(p[i])in pts
  allids.add(i)
print('inside exact',len(allids),len(allids-set(tot)),allids-set(tot))
f=csv.writer(open('bus25.csv','w',encoding='utf-8-sig'))
g=csv.writer(open('gaps25.csv','w',encoding='utf-8-sig'))
why=['경계','정류장 도로 이격','연결 없음','우회','노선 이격','짧은 조각']
f.writerow(['익산시 시간표','시간표 탭','TAGO 번호','TAGO ID','공개 경유 순번 수','지도 내 순번 수','연결 순번 수','표시 구간 수','거리(m)','처리 결과',*why])
g.writerow(['노선','ID','순번','출발','도착','제외 사유'])
for n in cat:
 k=n if n in marks else n+'D'
 if k not in marks:f.writerow([n,cat[n],'','','','','',0,0,'TAGO 미확인']);continue
 no,total,insideN,nm,nr,length,w=next(e for e in s if e[0]==k)
 rid=marks[k]['id']
 f.writerow([n,cat[n],k,rid,total,insideN,nm,nr,length,'지도 외' if not insideN else '지도 내 전 정류장 경유' if nm==insideN else '일부 경유',*[w.get(r,0)for r in why]])
 for i,na,nb,reason in a[k]:g.writerow([k,rid,i,na,nb,reason])
for k,b in marks.items():
 if k.rstrip('D')in cat:continue
 f.writerow(['','',k,b['id'],len(b['stops']),'','',0,0,'시 시간표 목록 외'])
print('all',len(s),len(set(b['no']for b in r)),len(r),sum(e[1]for e in s),sum(e[2]for e in s),sum(e[3]for e in s),sum(e[5]for e in s),sum(1 for e in s if e[2]==e[3]>0))
print(collections.Counter({k:sum(e[-1].get(k,0)for e in s)for k in why}))
print('inside points',sum(not inside(x,z)for b in r for x,z in zip(b['a'][::2],b['a'][1::2])))
print('links',sum(len(b['stops'])-1 for b in r))

import shutil
shutil.copyfile("r0.json","routes25.json")
