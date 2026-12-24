from pathlib import Path
import json, numpy as np, shapely as sh
read=lambda k:json.loads(Path('data/'+k+'.json').read_text('utf8'))
d=read('district');T=read('trees');ST=read('streets');obs=read('observations');F=read('fronts')
exec(Path('../../buildings52/map6.py').read_text('utf8').split("old=width")[1].split("q=json.loads")[0].replace("old(r)","5"))
paved=[]
for r in d['roads']:
 if r[1]=='선화로53길':r[2]=[-2118.35,1900.46,-2128.1,1881.5,-2142.55,1847.75,-2166,1804,-2222.31,1724.85,-2407.2,1660.18]
 if r[0] in ('path','footway','cycleway','steps','pedestrian','stream'):continue
 paved.append(sh.LineString(np.array(r[2]).reshape(-1,2)).buffer(width(r)*.5+.4))
roads=sh.STRtree(paved)
def inside(x,z):return len(roads.query(sh.Point(x,z),predicate='intersects'))>0
obs['clearTrees']=sorted(set(obs['clearTrees']+[j for j,(x,z,*_) in enumerate(T) if inside(x,z) or (-1161<x<-1135 and 401<z<408) or -2181<x<-2123 and 1844<z<1903]))
remove=[]
for j,(k,x,z,a,w) in enumerate(ST['points']):
 if k in ('avenue','lamp','tree') and inside(x,z):remove.append(j)
obs['clearPoints']=remove
for k,clr in [('parking','clearCars'),('bays','clearBays')]:
 obs[clr]=sorted(set(obs[clr]+[j for j,(x,z,*_) in enumerate(F[k]) if inside(x,z) or -1163<x<-1135 and 413<z<434]))
Path('data/observations.json').write_text(json.dumps(obs,separators=(',',':')))
print({k:len(v) for k,v in obs.items()})
