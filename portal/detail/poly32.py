"""Remove a duplicate pass on Seonhwa-ro before the lane and timer tables are built."""
import json
from itertools import accumulate, pairwise
from math import dist, atan2

STOP = "ISB308000767"
LINES = {"67", "67-1", "67-4", "2400"}
A, B = (606.02, 1278.81), (712.28, 1133.63)
LOOP = [A, B, (734.37, 1103.47), (741.11, 1086.27), (726.66, 1098.44),
        (686.07, 1151.74), (613.882, 1250.891), (598.31, 1272.28), A, B]
def project():
    # Keep the published coordinates. Project the stop and the pole onto the
    # forward R1047 carriageway and its right verge, respectively.
    dx, dz = B[0]-A[0], B[1]-A[1]
    length = dist(A,B)
    t = ((617.92-A[0])*dx + (1253.83-A[1])*dz)/length**2
    assert .04 < t < .96
    x,z = round(A[0]+dx*t,3), round(A[1]+dz*t,3)
    return (x,z), [round(x-6.8*dz/length,3), round(z+6.8*dx/length,3), round(atan2(dz,dx),5)]

def chain(points):
    return list(accumulate((dist(a,b) for a,b in pairwise(points)), initial=0))

def remove_pass(r,k):
    p = list(zip(r['a'][::2], r['a'][1::2]))
    i, = [i for i,q in enumerate(p) if q==A and p[i:i+10]==LOOP]
    old = chain(p)
    assert r['roads'][i:i+9] == [1047]*3+[1065]*4+[1051,1047]
    assert r['width'][i] == r['width'][i+8] == 10.8
    assert [s[2] for s in r['stops'][k-1:k+2]] == ['ISB308000732',STOP,'ISB308000814']
    assert abs(old[i+6]-r['stops'][k][0]) < .006
    pts = p[:i+1]+[project()[0]]+p[i+9:]
    now = chain(pts)
    assert 480.86 < old[-1]-now[-1] < 480.87
    for j,stop in enumerate(r['stops']):
        before, = [n for n,d in enumerate(old) if abs(stop[0]-d)<.006]
        after = i+1 if j==k else before if before<=i else before-7
        assert j==k or p[before]==pts[after]
        stop[0]=round(now[after],2)
    assert all(a[0]<b[0] for a,b in pairwise(r['stops']))
    r['a'] = [v for q in pts for v in q]
    for field in ('roads','width'):
        del r[field][i+1:i+8]
        assert len(r[field])==len(pts)-1

def markup(src):
    for name in ('bus','stops','roster','gaps'):
        src=src.replace('audit/'+name+'31.csv','audit/'+name+'32.csv')
    src=src.replace('audit/road-sides25.csv','audit/front-sides32.csv')
    return src.replace('송학사거리 구간</a>', '송학사거리 구간</a> · <a href="../audit/sections32.csv" download>선화로·군익로 구간</a>')

def transform(engine):
    if 'const groundsS25=' in engine or '/* Seonhwa 32 */' in engine:
        return engine
    start=engine.index('const lines25=')+len('const lines25=')
    end=engine.index('\n',start)
    runs=json.loads(engine[start:end])
    fixed=[]
    for r in runs:
        for k,s in enumerate(r['stops']):
            if s[2]==STOP:
                remove_pass(r,k)
                fixed.append(r['no'])
    assert len(fixed)==4 and set(fixed)==LINES
    engine=engine[:start]+json.dumps(runs,ensure_ascii=False,separators=(',',':'))+engine[end:]
    src='"폴리텍대학",609.65,1246.68,2.1615,"pole",617.92,1253.83,0'
    assert engine.count(src)==1
    return engine.replace(src,'"폴리텍대학",'+','.join(map(str,project()[1]))+',"pole",617.92,1253.83,0/* Seonhwa 32 */')
