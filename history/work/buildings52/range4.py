from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
from rasterio.transform import Affine
from urllib.request import Request,urlopen
import struct
exec(Path('../../buildings52/lands4.py').read_text().split('with rio.Env')[0])
def load(t):
 k,href,p,q=t
 for n in range(3):
  try:
   with urlopen(Request(href,headers={'Range':f'bytes={p}-{q-1}'}),timeout=22) as r:
    assert r.status==206 and r.headers['Content-Range'].startswith(f'bytes {p}-{q-1}/'),str(r.headers)
    b=r.read()
    assert len(b)==q-p
    return b
  except Exception as e:
   if n==2:raise
def process(k):
 href=item['assets'][k]['href'];path=Path('../../scene4-'+k+'.tif')
 if path.exists():return
 head=load((k,href,0,65536))
 assert head[:4]==b'II*\0'
 get=lambda typ,o:struct.unpack_from('<'+typ,head,o)[0]
 di=get('I',4);tags={}
 for i in range(get('H',di)):
  s=di+2+12*i;key,typ,n,val=struct.unpack_from('<HHII',head,s)
  if typ in [3,4]:tags[key]=val if n==1 else struct.unpack_from('<'+str(n)+('I' if typ==4 else 'H'),head,val)
 w,h,tw,th,of,sz=[tags[i] for i in [256,257,322,323,324,325]]
 win=from_bounds(*transform_bounds('EPSG:4326','EPSG:32652',*bbox),transform=Affine(10,0,300000,0,-10,4000020))
 win=rio.windows.Window(int(win.col_off)-4,int(win.row_off)-4,math.ceil(win.width)+9,math.ceil(win.height)+9)
 ids=[i+j*math.ceil(w/tw) for j in range(int(win.row_off/th),math.ceil((win.row_off+win.height)/th)) for i in range(int(win.col_off/tw),math.ceil((win.col_off+win.width)/tw))]
 print(k,win,tw,th,ids,flush=True)
 runs=[(k,href,of[i],of[i]+sz[i]) for i in ids]
 temp=Path('../../part4-'+k+'.tif')
 with ThreadPoolExecutor(4) as pool,temp.open('wb') as f:
  f.write(head)
  for t,data in zip(runs,pool.map(load,runs)):
   f.seek(t[2]);f.write(data)
 with rio.open(temp) as src:
  arr=src.read(window=win)
  print(k,arr.shape,arr.min(),arr.max(),flush=True)
  assert arr.max()>0
  with rio.open(path,'w',driver='GTiff',width=win.width,height=win.height,count=src.count,crs=src.crs,transform=src.window_transform(win),dtype=arr.dtype) as dst:dst.write(arr)
 temp.unlink()
with ThreadPoolExecutor(3) as pool:list(pool.map(process,['visual','red','nir']))
