from pathlib import Path
import math,sys,urllib.request, json,concurrent.futures as cf
d=Path('../../ref6');d.mkdir(exist_ok=True)
def get(tile):
 z,x,y=tile; dest=d/f'{z}_{x}_{y}.jpg'
 if dest.exists():return
 try:
  with urllib.request.urlopen(f'https://server.arcgisonline.com/ArcGIS/rest/services/World_Imagery/MapServer/tile/{z}/{y}/{x}',timeout=14) as r:
   data=r.read()
   if data[:2]==b'\xff\xd8':dest.write_bytes(data)
 except Exception as e:print(tile,str(e)[:50])
pts={'mart':(-1130,395,324,182,19),'junction':(-357,379,233,191,19),'park':(-209,692,224,268,19),'sports':(14,1380,448,574,18),'jeil':(-1244,557,321,267,19),'church':(285,750,200,160,19),'school':(-842,-172,336,360,18),'central':(-104,902,300,324,19),'busong':(104,-3,185,209,19),'buyeong':(-439,550,250,243,19),'all':(-930,394,860,260,18),'stores':(-1361,612,192,162,19),'xi':(90,797,415,320,18),'dong':(-1007,884,260,377,18),'city':(348,217,235,182,19),'dongshim':(-1183,455,165,170,19)}
tiles=set();data={}
for name in sys.argv[1:]:
 x,z,w,h,lv=pts[name];lat=35.962-z/110958.273;lon=126.98575+x/90206.892
 r=2**lv*256;X=(lon+180)/360*r;Y=(1-math.asinh(math.tan(math.radians(lat)))/math.pi)/2*r
 m=40075016.686*math.cos(math.radians(lat))/r
 rows=[]
 for i in range(math.floor((X-w/2/m)/256),math.ceil((X+w/2/m)/256)):
  for j in range(math.floor((Y-h/2/m)/256),math.ceil((Y+h/2/m)/256)):
   tiles.add((lv,i,j));rows.append([f'{lv}_{i}_{j}.jpg',(i*256-X)*m,(j*256-Y)*m])
 data[name]=[x,z,w,h,256*m,rows]
(d/'panels.json').write_text(json.dumps(data))
with cf.ThreadPoolExecutor(5) as p:list(p.map(get,tiles))
print(len(tiles))

