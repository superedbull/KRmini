import math,urllib.request as web,json
from pathlib import Path
from concurrent.futures import ThreadPoolExecutor
d=json.loads(Path('data/district.json').read_text('utf8'))
def peek(arg):
 name,u,v,z=arg
 n=2**z
 lon=d['lon']+u/d['dx'];lat=d['lat']-v/d['dy']
 x=(lon+180)/360*n;y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*n
 url=f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{int(y)}/{int(x)}'
 file=Path('../../ref4-'+name+'.jpg')
 if not file.exists():
  try:
   with web.urlopen(url,timeout=22) as f:
    b=f.read()
    if b[:2]!=b'\xff\xd8':print('invalid',b[:50]);return
    file.write_bytes(b)
  except Exception as e:print(e);return
 print(name,round((x%1)*256),round((y%1)*256),file.stat().st_size,url,flush=True)
with ThreadPoolExecutor(4) as p:list(p.map(peek,[('lot',-1284,524,18),('street',-804,389,17),('busong',694,-125,18),('eoyang',346,700,18),('walk',-1350,616,18)]))
