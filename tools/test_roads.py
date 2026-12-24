from pathlib import Path
import tempfile
from unittest import TestCase,main

from inspect_roads import inspect_layer,CENTER,CRS,shapefile,transform

class Coverage(TestCase):
    def test_clip(self):
        for epsg in (4326,5186,5179):
            with self.subTest(epsg=epsg),tempfile.TemporaryDirectory() as folder:
                src=Path(folder)/'test.shp'
                lon,lat=CENTER
                with shapefile.Writer(str(src),shapeType=shapefile.POLYLINE) as w:
                    w.field('KIND','C',size=6)
                    for off in [0,.04]:
                        x,y=transform(4326,epsg,[lon-.002,lon+.002],[lat+off]*2)
                        w.line([list(zip(x,y))]);w.record('101')
                self.assertEqual(inspect_layer(src)['status'],'missing_projection_or_sidecars')
                src.with_suffix('.prj').write_text(CRS.from_epsg(epsg).to_wkt())
                result=inspect_layer(src)
                self.assertEqual(result['features'],1)
                self.assertAlmostEqual(result['clipped_line_m'],180,delta=.5)
if __name__=='__main__':main()
