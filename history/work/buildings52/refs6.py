from pathlib import Path
import concurrent.futures as cf,sys,json,urllib.request as u
base=Path('../../photos6');base.mkdir(exist_ok=True)
def get(row):
 n,url=row
 f=base/(n+'.jpg')
 if f.exists():return
 try:
  with u.urlopen(u.Request(url,headers={'User-Agent':'Mozilla/5.0'}),timeout=15) as r:
   if r.headers.get_content_type().startswith('image/'):f.write_bytes(r.read(12000000))
 except Exception as ex:print(n,str(ex)[:45],flush=True)
with cf.ThreadPoolExecutor(6) as e:list(e.map(get,json.loads(Path('../../'+sys.argv[1]).read_text('utf8'))))

