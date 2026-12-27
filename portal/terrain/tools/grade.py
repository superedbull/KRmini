"""Offline adjustments to the road surface and building foundations."""
import ctypes as ct
from pathlib import Path
import json, subprocess
import numpy as np
from graded import grade

def main():
    scene=json.loads(Path('scene13.json').read_text())
    with np.load('fit.npz') as f:
        raw,weight,area,x,z=(f[k] for k in ('fit','weight','area','X','Z'))
    height=raw.copy()
    rows=[]
    for r in scene['roads']:
        if r['trail'] or r['bridge'] or r['k'] in ('stream','proposed','construction','track'): continue
        p=r['a']
        for i in range(2,len(p),2):
            rows.append([2,0,r['w'],0,0,*p[i-2:i+2]])
    for r in scene['supplement']:
        if not r.get('a') or not r.get('w') or r.get('trail') or r['k'] not in ('repaint','upper_deck','under_rail'):continue
        p=r['a']
        for i in range(2,len(p),2):
            rows.append([2,0,r['w'],0,0,*p[i-2:i+2]])
    hidden=set(scene['hidden'])
    for i,b in enumerate(scene['buildings']):
        if i in hidden or not b[13]:continue
        rows.append([b[13],2 if b[0]=='apartments' else 1,0,b[2],b[3],*b[8][:2*b[13]]])
    data=np.asarray([v for r in rows for v in r],np.float64)
    lib=Path('grade.so').resolve()
    subprocess.run(['g++','-std=c++17','-O3','-shared','-fPIC',str(Path(__file__).with_suffix('.cpp')),'-o',str(lib)],check=True)
    fn=ct.CDLL(str(lib)).fit_axes
    arr=np.ctypeslib.ndpointer(dtype=np.float64,flags='C_CONTIGUOUS')
    fn.argtypes=[ct.c_int,ct.c_int,arr,arr,arr,arr,ct.c_int]
    fn.restype=None
    fn(len(x),len(z),x,z,height,data,len(rows))
    height[:,1665:]=raw[:,1665:]
    height[314:418,1664:]=grade(height,x,z)
    assert np.isfinite(height).all()
    print('Terrain adjustment, m:',np.quantile(abs(height-raw)[area],[.5,.90,.99,1]))
    np.savez('graded.npz',fit=height,weight=weight,area=area)
if __name__=='__main__':
    main()
