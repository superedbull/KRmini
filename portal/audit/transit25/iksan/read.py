import gzip,json,csv,math
source=json.load(gzip.open("input.json.gz","rt",encoding="utf-8"))
def city():return source["city"]
def allrows():return source["rows"]
if __name__=="__main__":
 rows=allrows()
 obj=[dict(no=n,id=rid,stops=[[id,name]for id,name,x,z in rows.get(n,[])])for n,rid,e in city()]
 json.dump(obj,open("stops25.json","w"),ensure_ascii=False,separators=(",",":"))
