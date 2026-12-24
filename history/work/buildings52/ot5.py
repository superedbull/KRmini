import json,sys,os
from pathlib import Path
from urllib.request import Request,urlopen
from concurrent.futures import ThreadPoolExecutor
base=Path('../../stac5');base.mkdir(exist_ok=True)
g=json.load(open('../../geo5.json',encoding='utf8'))
links=[q['href'] for q in g['links'] if q['rel']=='item']
def load(i):
 f=base/f'{i}.json'
 if not f.is_file():
  with urlopen(links[i],timeout=15) as r:b=r.read()
  f.write_bytes(b)
 return json.loads(f.read_bytes())
def look(i):
 try:
  j=load(i)
  x,y,X,Y=j['bbox']
  if x<=127.013 and X>=126.958 and y<=35.982 and Y>=35.942:print('match',i,j['bbox'],flush=True)
  elif i%32==0:print(i,j['bbox'],flush=True)
 except Exception as e:print(i,e)
if __name__=='__main__':
 with ThreadPoolExecutor(6) as pool:list(pool.map(look,range(*map(int,sys.argv[1:]))))

