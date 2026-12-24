from pathlib import Path
import rasterio as rio, json
from rasterio.warp import transform_bounds
from rasterio.windows import from_bounds
import math
a=json.loads(Path('../../s2.json').read_text('utf8'))['features']
item=next(i for i in a if '20260531' in i['id'])
bbox=(126.9585,35.9425,127.013,35.9815)
with rio.Env(GDAL_DISABLE_READDIR_ON_OPEN='EMPTY_DIR',GDAL_HTTP_TIMEOUT='24',GDAL_HTTP_CONNECTTIMEOUT='11',GDAL_HTTP_MAX_RETRY='1',GDAL_HTTP_MULTIRANGE='SERIAL'):
 for k in ['visual','red','nir']:
  href=item['assets'][k]['href']
  path=Path('../../scene4-'+k+'.tif')
  if path.exists():continue
  print('fetch',k,flush=True)
  with rio.open(href) as src:
   win=from_bounds(*transform_bounds('EPSG:4326',src.crs,*bbox),transform=src.transform)
   win=rio.windows.Window(int(win.col_off)-4,int(win.row_off)-4,math.ceil(win.width)+9,math.ceil(win.height)+9)
   arr=src.read(window=win)
   print(win,arr.shape,arr.min(),arr.max(),flush=True)
   with rio.open(path,'w',driver='GTiff',width=win.width,height=win.height,count=src.count,crs=src.crs,transform=src.window_transform(win),dtype=arr.dtype) as dst:dst.write(arr)
