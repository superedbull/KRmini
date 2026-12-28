"""Rebuild the edge of the fixed Iksan map using the same NGII 1:5000 survey."""
from pathlib import Path
import argparse, base64, json, os, subprocess, sys, zlib
import numpy as np
from osgeo import ogr, osr
from scipy import ndimage as ndi
from scipy.spatial import cKDTree
from scan import extract
from sheets import reference
from packgrid import pack
import surface, grade

TOOLS=Path(__file__).resolve().parent
ROOT=TOOLS.parents[1]

def support():
    # Buffer provides neighbours for interpolation. The displayed perimeter,
    # including the existing Palbong strip, is still the original inIksan().
    a=json.loads(Path('axis.json').read_text())
    x,y,mx,mz=a['base']
    w,h,p,s,b,l,t=(a[k] for k in ('w','h','palWing84','southRight','southEdge','westEdge','westTop'))
    e,u,v=p['east'],p['north'],p['south']
    corners=[(-w,-h),(w,-h),(w,u),(e,u),(e,v),(w,v),(w,h),(s,h),(s,b),(l,b),(l,t),(-w,t),(-w,-h)]
    g=ogr.CreateGeometryFromJson(json.dumps(dict(type='Polygon',coordinates=[[[x+i/mx,y-j/mz] for i,j in corners]])))
    g.Segmentize(.001)
    g.Transform(osr.CoordinateTransformation(reference(4326),reference(5186)))
    return g.Buffer(550)

def survey(archive):
    extract(archive,ROOT/'audit/iksan-dongs.geojson',support=support())
    if len(np.load('points.npy'))!=6132 or len(json.loads(Path('contours.json').read_text()))!=1041:
        raise ValueError('Check NGII source edition before fitting')
    surface.main()


def previous():
    """Decode the reference values, in 2 cm steps and 8-bit blend fractions."""
    raw=zlib.decompress(base64.b64decode((ROOT/'terrain/iksan13.b64').read_bytes()))
    height=np.zeros((1529,1806))
    alpha=np.zeros(height.shape, dtype=np.uint8)
    pos=skip=0
    for view in (np.s_[:,:1665],np.s_[314:418,1664:]):
        buf=height[view]
        for i,(row,mask) in enumerate(zip(buf,alpha[view])):
            north_west=west=0
            for j in range(len(row)):
                if not skip:
                    code,opacity=raw[pos],255
                    pos+=1
                    if code==254:
                        skip=int.from_bytes(raw[pos:pos+2],'little')
                        pos+=2
                    elif code==255:
                        code=int.from_bytes(raw[pos:pos+2],'little')
                        opacity=raw[pos+2]
                        pos+=3
                north=int(buf[i-1,j]) if i else 0
                if skip:
                    skip-=1
                    west=0
                else:
                    west+=north-north_west+((code>>1)^-(code&1))
                    mask[j]=opacity
                north_west=north
                row[j]=west
    assert pos==len(raw) and not skip
    return height*.02,alpha


def road_spots(fit, data, alpha):
    # On sheet 35604028 the two surface road points lie next to A0023210
    # centre lines. Reduce the grading bias without sharpening a single node.
    x,z=data['X'],data['Z']
    points=data['spots'][~data['held']]
    for cx,cz,h,limit in [(-5432.530,2353.873,8.21,33),(-4943.850,1542.654,13.83,45)]:
        row=points[np.hypot(points[:,0]-cx,points[:,1]-cz)<.01]
        if len(row)!=1 or abs(row[0,2]-h)>.01:
            raise ValueError('Check road spot against the original DXF')
        cx,cz,h=row[0]
        u,v=np.interp(cx,x,np.arange(len(x))),np.interp(cz,z,np.arange(len(z)))
        delta=h-ndi.map_coordinates(fit,[[v],[u]],order=1)[0]
        if not .5<delta<2:
            raise ValueError('Recheck road grade and local spot-height fit')
        radial=np.minimum(1,np.hypot(x[None,:]-cx,z[:,None]-cz)/limit)
        # Cap additional slope at about 3.5 percentage points.
        lift=min(.75*delta,.035*limit*2/np.pi)
        fit += lift*.5*(1+np.cos(np.pi*radial))*(1-alpha/255.)
        print('Surface-road spot, correction (m):',cx,cz,h,lift)


def combine():
    old,alpha=previous()
    with np.load('graded.npz') as inp, np.load('fit.npz') as survey_data:
        area=inp['area']
        assert area.sum()==2064705
        assert np.all(inp['weight'][area]==1)
        assert (area & (alpha==255)).sum()==1947142
        assert (area & (alpha==0)).sum()==95035
        assert not (alpha[314:418,1664:]<255).any()
        i,j=np.nonzero(area & (alpha<255))
        observations=np.vstack((survey_data['spots'][~survey_data['held']],survey_data['lines']))
        xy=np.c_[survey_data['X'][j],survey_data['Z'][i]]
        dist=cKDTree(observations[:,:2]).query(xy)[0]
        print('Nearest retained spot or contour sample (m), median / max',np.median(dist),dist.max())
        if not np.isfinite(dist).all() or dist.max()>120:
            raise ValueError('Check surveyed support at the edge')
        # Previously blended ground: use the existing cubic transition
        # between the clipped and buffered NGII fits, not a DSM fallback.
        a=alpha.astype(float)/255
        fit=old*a+inp['fit']*(1-a)
        road_spots(fit,survey_data,alpha)
        weight=np.maximum(a,inp['weight'])
        assert np.isfinite(fit).all()
        assert np.all(fit[area & (alpha==255)]==old[area & (alpha==255)])
        np.savez('joined21.npz',fit=fit,weight=weight,area=area)
        print('Nonzero weights including halo and seam:',
              np.count_nonzero(ndi.maximum_filter(area,size=13)[:,:1665])+104*142)
    pack('.', 'joined21.npz', name='iksan21.b64')


def main():
    parser=argparse.ArgumentParser(description=__doc__)
    parser.add_argument('zip',type=Path)
    parser.add_argument('--work',type=Path,required=True)
    args=parser.parse_args()
    archive=args.zip.resolve(strict=True)
    work=args.work.resolve()
    if work.is_relative_to(ROOT):
        parser.error('Keep the DXF working files outside the published checkout')
    work.mkdir(mode=0o700,parents=True,exist_ok=True)
    os.chdir(work)
    ogr.UseExceptions()
    osr.UseExceptions()
    subprocess.run(['node',TOOLS/'axes.cjs',ROOT/'dist/maps/iksan.js'],check=True)
    subprocess.run(['node',ROOT/'audit/geometry.cjs','iksan','scene13.json'],check=True)
    survey(archive)
    grade.main()
    combine()


if __name__=='__main__':
    main()
