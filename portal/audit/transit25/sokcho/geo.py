import gzip,json
ids=json.load(gzip.open("input.json.gz","rt",encoding="utf-8"))
import numpy as np,math,collections,csv
data=json.load(open('roads.json'));cat=json.load(open('catalog.json'))
L0,A0,Mx,Mz=data['base']
def inside(x,z):return abs(x)<=3241.18 and abs(z)<=4107.01
def load():
 m={};l={};v={};st=[];seen=set()
 for num,r in ids.items():
  z=r
  no=('마을' if '마을'in z['SNAME'] else '')+z['SNAME'].split('(')[0]
  if num=='12564':no='66-1'
  if no not in cat['sheets']:continue
  row=[]
  for i,o in enumerate(z["ROUTE_DATAS"]):
   lat,lon=float(o['POS_X']),float(o['POS_Y'])
   nid=o['STOP_CODE']or ('PTI'+o['DS_ID'])
   x,y=(lon-L0)*Mx,(A0-lat)*Mz
   v[nid]=(x,y)
   name=o['DS_NAME'].replace('속초여자중학교','속초해랑중학교')
   row.append((i+1,nid,name,x,y))
  code='PTI'+num;trip=tuple(w[1]for w in row)
  if (no,trip) in seen:continue
  seen.add((no,trip))
  m[code]=(no,row,[],None);l[code]=row
  st.append(dict(no=no,id=code,stops=[[s,n]for i,s,n,x,y in row],sourceId=z['ROUTE_CODE'],variant=z['SNAME'],company=z['COMPANY']))
 # BIS 43105013 stops are key waypoints only. No implicit stops or return trips.
 key='BIS43105013'
 refs=[(16806,[1]),(16805,[2,4,6,7,8,9,10,11,12]),(12540,[6,7,8,10,12,13,15]),(16805,[23,25,28])]
 chosen=[l['PTI'+str(p)][i-1]for p,selected in refs for i in selected]
 row=[(i+1,*q[1:])for i,q in enumerate(chosen)]
 m[key]=('마을5',row,[],None);l[key]=row
 st.append(dict(no='마을5',id=key,stops=[[s,n]for i,s,n,x,y in row],sourceId='43105013',variant='마을5 주요 경유지',company='시설관리공단',partial=True))
 json.dump(st,open('stops25.json','w'),ensure_ascii=False,separators=(',',':'))
 return m,l,v
if __name__=='__main__':
 m,l,v=load()
 print('trip',len(m),len(set(z[0]for z in m.values())),len(v),sum(inside(*p) for p in v.values()))
 print('missing',set(cat['sheets'])-set(z[0]for z in m.values()))
 print('coords',[(sid,p)for sid,p in v.items()if max(abs(x)for x in p)>100000][:4])
