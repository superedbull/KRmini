"""Small synthetic fixture. Never writes to web/data."""
import json
import tempfile
import unittest
from pathlib import Path

import numpy as np
import rasterio
from rasterio.transform import from_origin
from rasterio.warp import transform
from terrain import export, layout, rasterize, NODATA


class TerrainTest(unittest.TestCase):
    def setUp(self):
        self.core=tempfile.TemporaryDirectory()
        self.addCleanup(self.core.cleanup)
        self.path=Path(self.core.name)
        p=dict(lon=126.98575,lat=35.962,dx=90206.89,dy=110958.27,w=120,h=120)
        self.x,self.y=(t[0] for t in transform('EPSG:4326','EPSG:5179',[p['lon']],[p['lat']]))
        for file,data in [('district',p),('south',dict(west=-240,east=-40,south=240,upper=-40)),
                          ('west',dict(west=-320,upper=-80))]:
            (self.path/(file+'.json')).write_text(json.dumps(data))
        self.target = self.path/'result.json'

    def tile(self,name='a',step=5,h=12.34,shift=0,gap=False):
        p=self.path/(name+'.tif')
        z=np.full((160,160),h,'float32')
        if gap:
            z[:,80:]=-9999
        with rasterio.open(p,'w',height=160,width=160,count=1,driver='GTiff',
                           crs='EPSG:5179',dtype='float32',nodata=-9999,
                           transform=from_origin(self.x-400+shift,self.y+400,step,step)) as f:
            f.write(z,1)
        return p

    def test_projected(self):
        m,c,b=rasterize([self.tile()],self.path,.25)
        self.assertTrue(m['scope']==m['valid']<c.size)
        self.assertTrue(np.all(c[b>0]==1259))
        self.assertTrue(np.all(b[c!=NODATA]==255))
        self.assertEqual(c[0,0],NODATA)
        self.assertEqual(c[-1,-1],NODATA)
        self.assertEqual(c[24,64],1259)

    def test_holes(self):
        m,c,b=rasterize([self.tile(gap=True)],self.path,0)
        self.assertLess(m['valid'],m['scope'])
        self.assertTrue(np.any((b>0)&(b<255)))
        self.assertTrue(np.all(b[c==NODATA]==0))

    def test_bad_inputs(self):
        for case in [[self.tile('coarse',30)], [self.tile('far',shift=2000)],
                     [self.tile('a'),self.tile('b',h=20)], [self.tile('range',h=400)]]:
            with self.assertRaises(ValueError):
                rasterize(case,self.path,0)

    def test_export(self):
        args=([self.tile()],self.path,self.target,0,'fixture','synthetic','metres')
        with self.assertRaises(ValueError):
            export(*args,False)
        self.assertFalse(self.target.exists())
        export(*args,True)
        self.assertTrue(json.loads(self.target.read_text())['approved'])

if __name__=='__main__':
    unittest.main()
