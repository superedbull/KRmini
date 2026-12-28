"""Check source handles and bridge footprints. python3 audit/south23.py <Iksan ZIP>"""
from pathlib import Path
import json, math, sys
from osgeo import gdal, ogr
from pyproj import Transformer


def check(archive, test):
    gdal.UseExceptions()
    gdal.SetConfigOption('DXF_INLINE_BLOCKS', 'FALSE')
    rows = json.loads(test.read_text().split('const targets23=', 1)[1].split('\n]', 1)[0]+']')
    tr = Transformer.from_crs(5186,4326,always_xy=True)
    assert len(rows)==20 and len({q[0] for q in rows})==20
    found={}
    requested={k for q in rows for k in q[5:8]}
    for suffix in sorted({k[:2] for k in requested}):
        ds=ogr.Open(f'/vsizip/{archive.resolve()}/356040{suffix}.dxf')
        layer=ds.GetLayerByName('entities')
        layer.SetAttributeFilter("Layer IN ('F0027217','A0151111','A0071211')")
        for row in layer:
            key=suffix+'-'+row['EntityHandle']
            if key in requested:
                found[key]=(row['Layer'],row.GetGeometryRef().Clone())
    assert set(found)==requested
    for i,x,z,h,line,spot,axis,edge,d,a in rows:
        assert [found[k][0] for k in [spot,axis,edge]]==['F0027217','A0151111','A0071211']
        point,track,outline=[found[k][1] for k in [spot,axis,edge]]
        lon,lat=tr.transform(point.GetX(),point.GetY())
        assert math.hypot((lon-126.98575)*90206.89173438167-x,(35.962-lat)*110958.27313606197-z)<.001
        assert abs(point.GetZ()-h)<.001 and abs(point.Distance(track)-d)<.08
        ring=ogr.Geometry(ogr.wkbLinearRing)
        for x,z,*_ in outline.GetPoints():
            ring.AddPoint_2D(x,z)
        ring.CloseRings()
        deck=ogr.Geometry(ogr.wkbPolygon)
        deck.AddGeometry(ring)
        assert deck.Contains(point) and abs(point.Distance(outline)-a)<.08
    print('PASS',len(rows),'spots within rail bridge polygons and near matched axes')


if __name__=='__main__':
    check(Path(sys.argv[1]),Path(sys.argv[2]) if len(sys.argv)>2 else Path(__file__).resolve().parents[1]/'tests/south23.cjs')
