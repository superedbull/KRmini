from pathlib import Path
from urllib.request import Request,urlopen
import hashlib
f=Path('../../stac5/South_Korea.rar')
n=279141177
def get():
 for url in ['https://zenodo.org/api/records/12571131/files/South_Korea.rar/content','https://zenodo.org/records/12571131/files/South_Korea.rar?download=1']:
  try:
   with urlopen(url,timeout=65) as r:
    print(r.status,r.headers.get('Content-Length'),flush=True)
    with f.open('wb') as w:
     while (b:=r.read(1024*1024)): w.write(b)
    if f.stat().st_size==n:break
  except Exception as e:print(e,flush=True)
if not f.exists() or f.stat().st_size!=n:get()
assert hashlib.md5(f.read_bytes()).hexdigest()=='059b98dc7ac206632aa7a8b6e7d08739'
print('verified',flush=True)
