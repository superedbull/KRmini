"""Local road and foundation grading on the existing Palbong terrain.

Only an offline fit. The model and the elevation archive remain intact.
The plan contains the 33 building outlines and the clipped yard and road
layers from the unmodified geometry, in model metres.
"""
from pathlib import Path
import json
import math
import numpy as np
from scipy.ndimage import distance_transform_edt, map_coordinates
from scipy.optimize import minimize
from scipy.sparse import coo_matrix


def _clip(poly, side):
    if not poly:
        return []
    a = poly[-1]
    u = side(a)
    out = []
    for b in poly:
        v = side(b)
        if (u < 0) != (v < 0):
            t = u / (u-v)
            out.append((a[0]+t*(b[0]-a[0]), a[1]+t*(b[1]-a[1])))
        if v >= 0:
            out.append(b)
        a,u = b,v
    return out


def _roads(layers, x, z):
    # Intersect each source face with both terrain triangles. Areas are
    # measured in the ground plane. Retain sidewalks, exclude green beds.
    dx,dz = x[1]-x[0],z[1]-z[0]
    areas = np.zeros((2, len(z)-1, len(x)-1))
    for color, patches in layers:
        if color == '8cab7d':
            continue
        for outline, indices in patches:
            pts = [((X-x[0])/dx,(Z-z[0])/dz) for X,Z in zip(outline[::2],outline[1::2])]
            for k in range(0,len(indices),3):
                tri = [pts[i] for i in indices[k:k+3]]
                lo,hi = min(p[1] for p in tri),max(p[1] for p in tri)
                for j in range(max(0,math.floor(lo)),min(len(z)-1,math.ceil(hi))):
                    row = _clip(_clip(tri, lambda p:p[1]-j), lambda p:j+1-p[1])
                    if len(row)<3:
                        continue
                    left,right = min(p[0] for p in row),max(p[0] for p in row)
                    for i in range(max(0,math.floor(left)),min(len(x)-1,math.ceil(right))):
                        cell = _clip(_clip(row,lambda p:p[0]-i),lambda p:i+1-p[0])
                        for q,sign in enumerate((1,-1)):
                            part = _clip(cell,lambda p:sign*(p[1]-j-p[0]+i))
                            if len(part)>2:
                                a,b = part[0]
                                areas[q,j,i] += abs(sum((u-a)*(t-b)-(v-b)*(s-a) for
                                    (u,v),(s,t) in zip(part[1:],part[2:]))) * (.5*dx*dz)
    return areas


def _pads(lots,x,z,terrain):
    # A common local median is robust to a sloping corner or one anomalous
    # contour. Feather only a short distance beyond each registered footprint.
    w = np.zeros_like(terrain)
    b = np.zeros_like(terrain)
    dx,dz = x[1]-x[0],z[1]-z[0]
    for _,cx,cz,outline in lots:
        poly = np.asarray(outline).reshape(-1,2)
        (X,Z),(U,V) = poly.min(0)-10,poly.max(0)+10
        sr = np.s_[np.searchsorted(z,Z):np.searchsorted(z,V),
                   np.searchsorted(x,X):np.searchsorted(x,U)]
        xx,zz = np.meshgrid(x[sr[1]],z[sr[0]])
        inside = np.zeros_like(xx,bool)
        gap2 = np.full_like(xx,100.)
        u,v=poly[-1]
        for a,c in poly:
            l,k = a-u,c-v
            t = np.clip(((xx-u)*l+(zz-v)*k)/(l*l+k*k or 1),0,1)
            gap2=np.minimum(gap2,(xx-u-t*l)**2+(zz-v-t*k)**2)
            if k:
                inside ^= ((v>zz)!=(c>zz))&(xx<u+(zz-v)*l/k)
            u,v = a,c
        heights=map_coordinates(terrain,[(poly[:,1]-z[0])/dz,(poly[:,0]-x[0])/dx],order=1)
        level=np.median(np.r_[heights,terrain[sr][inside]])
        weight = np.clip(1-np.sqrt(gap2)/9.,0,1)**2
        weight[inside] = 1
        w[sr] += weight
        b[sr] += level*weight
    return w,np.divide(b,w,out=np.zeros_like(b),where=w>0)


def _inputs(fit,X,Z):
    x,z = np.asarray(X[1664:]),np.asarray(Z[314:418])
    assert len(x)==142 and len(z)==104 and np.allclose(x,np.linspace(2458.14,3160,142))
    assert np.allclose(z,np.linspace(-613.66975,-101.00298611111111,104))
    terrain=np.array(fit[314:418,1664:],dtype=np.float64,copy=True)
    assert terrain.shape==(104,142) and np.isfinite(terrain).all()
    plan=json.loads(Path(__file__).with_name('pal13-plan.json').read_text())
    return x,z,terrain,plan


def grade(fit,X,Z):
    """Return a separate 104 by 142 grid, original first column included."""
    x,z,h,plan = _inputs(fit,X,Z)
    areas=_roads(plan['layers'],x,z)
    w,level=_pads(plan['lots'],x,z,h)
    dx,dz=x[1]-x[0],z[1]-z[0]
    # Gradients of the same two triangular faces as in palRelief13.
    n=h.shape[1]
    q,j,i=np.nonzero(areas>1e-7)
    anchor=j*n+i
    u=anchor+(1-q)*n
    v=anchor+q
    idx=np.arange(len(q))
    shape=(len(idx),h.size)
    def diff(index,step,scale):
        return coo_matrix((np.r_[np.full(len(idx),-scale),np.full(len(idx),scale)],
                           (np.r_[idx,idx],np.r_[index,index+step])),shape=shape).tocsr()
    ax=diff(u,1,1)
    az=diff(v,n,dx/dz)
    sel=np.zeros_like(h,bool)
    sel.flat[np.r_[u,u+1,v,v+n]]=True
    dist=distance_transform_edt(~sel,sampling=(dz,dx))
    # Limit the correction to the adjacent slopes and the foundation aprons.
    support=np.maximum(np.clip((23-dist)/13,0,1),np.sqrt(w))
    active=(support>0)
    active[:,0]=False
    # A constant source term and a bounded-curvature term keep nearby
    # unconstrained terrain close to its measured contour interpolation.
    c=np.flatnonzero(active[1:-1,1:-1])
    c=(c//(n-2)+1)*n+c%(n-2)+1
    cols=np.column_stack((c,c-1,c+1,c-n,c+n))
    lap=coo_matrix((np.tile([-4.,1.,1.,1.,1.],len(c)),(np.repeat(np.arange(len(c)),5),cols.ravel())),
                   shape=(len(c),h.size)).tocsr()
    ids=np.flatnonzero(active)
    raw=h.ravel()
    keep=1/np.maximum(.04,support.ravel())**2
    weight=27*w.ravel()
    tgt=level.ravel()
    scale=dx*.14
    def objective(update):
        a=raw.copy()
        a[ids]+=update
        base=a-raw
        pad=a-tgt
        l=lap@a
        du,dv=ax@a,az@a
        size=np.hypot(du,dv)
        # Quadratic outside the nominal road gradient. Keep moderate slopes.
        excess=np.maximum(0,size-scale)
        # A gentler term avoids shifting steep patches to long runs at 14%.
        shoulder=np.maximum(0,size-.08*dx)
        p=(360*excess+5*shoulder)/np.maximum(1e-6,size)
        loss=np.sum(keep*base**2+weight*pad**2)+.75*np.sum(l*l)+360*np.sum(excess**2)+5*np.sum(shoulder**2)
        grad=keep*base+weight*pad+.75*(lap.T@l)+ax.T@(p*du)+az.T@(p*dv)
        return .5*loss,grad[ids]
    opt=minimize(objective,np.zeros(len(ids)),method='L-BFGS-B',jac=True,
                 options=dict(ftol=1e-10,gtol=3e-5,maxiter=450))
    if not opt.success:
        raise ValueError('Palbong surface did not converge: '+opt.message)
    out=h.copy()
    out.flat[ids]+=opt.x
    assert np.array_equal(out[:,0],h[:,0]) and np.isfinite(out).all()
    return out
