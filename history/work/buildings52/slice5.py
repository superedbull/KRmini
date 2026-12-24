from ot5 import *
import io
sys.path.insert(0,'../../buildings52/arrow5')
import pyarrow as pa,pyarrow.parquet as pq
item=load(497)['assets']['aws']
url=item['href'];size=item['file:size']
def fetch(span):
 p,q=span
 f=base/f'b{p}-{q}'
 if f.is_file() and f.stat().st_size==q-p:return f.read_bytes()
 for attempt in range(3):
  try:
   with urlopen(Request(url,headers={'Range':f'bytes={p}-{q-1}'}),timeout=35) as r:
    assert r.status==206
    b=r.read()
    assert len(b)==q-p
    f.write_bytes(b)
    return b
  except Exception as e:
   if attempt==2:raise
cache={}
class Remote(io.RawIOBase):
 def __init__(self):self.p=0
 def seekable(self):return True
 def readable(self):return True
 def seek(self,p,k=0):
  self.p=[0,self.p,size][k]+p;return self.p
 def tell(self):return self.p
 def read(self,n=-1):
  p=self.p;q=min(p+n,size) if n>=0 else size
  self.p=q
  for (a,b),data in cache.items():
   if p>=a and q<=b:return data[p-a:q-a]
  return fetch((p,q))
pf=pq.ParquetFile(Remote())
meta=pf.metadata
sel=[]
for j in range(meta.num_row_groups):
 g=meta.row_group(j);cols={g.column(k).path_in_schema:g.column(k) for k in range(g.num_columns)}
 if j==0:print(list(cols)[:26],flush=True)
 def edge(key,attr):return getattr(cols['bbox.'+key].statistics,attr)
 if edge('xmin','min')>127.013 or edge('xmax','max')<126.9585 or edge('ymin','min')>35.9815 or edge('ymax','max')<35.9425:continue
 sel.append(j)
print('groups',sel,flush=True)
assert 0<len(sel)<20
def interval(j):
 g=meta.row_group(j);cc=[g.column(i) for i in range(g.num_columns)]
 def off(c):return c.dictionary_page_offset or c.data_page_offset
 return min(map(off,cc)),max(off(c)+c.total_compressed_size for c in cc)
spans=list(map(interval,sel))
with ThreadPoolExecutor(4) as pool:
 for span,data in zip(spans,pool.map(fetch,spans)):cache[span]=data
t=pf.read_row_groups(sel,use_threads=False)
import numpy as np
xx=t['bbox'].combine_chunks()
col=lambda key:xx.field(key).to_numpy()
k=(col('xmax')>=126.9585)&(col('xmin')<=127.013)&(col('ymax')>=35.9425)&(col('ymin')<=35.9815)
t=t.filter(k)
print('rows',len(t),flush=True)
pq.write_table(t,base/'local.parquet')
print({k:v for k,v in t.slice(0,1).to_pylist()[0].items() if k not in ['geometry','id']})
