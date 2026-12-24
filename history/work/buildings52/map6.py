from pathlib import Path
s=Path('../../buildings52/surf4.py').read_text('utf8').split("exec(src[src.index('# A lawn tint')")[0]
exec(s.replace("src=Path('../../buildings52/ground3.py').read_text('utf8')","src=Path('../../buildings52/ground3.py').read_text('utf8').replace('dddfc9','bcc9ab').replace('99cc78','8caf73').replace('c3d697','a7bb83').replace('b5cc99','a5b783')"))
exec(src[src.index('# A lawn tint'):src.index('roads=sorted')])
for r in d['roads']:
 if r[1]=='선화로53길':r[2]=[-2118.35,1900.46,-2128.1,1881.5,-2142.55,1847.75,-2166,1804,-2222.31,1724.85,-2407.2,1660.18];r[3]=2
old=width
def width(r):
 k,n,a,l,o,_=r
 if n=='하나로' and k=='tertiary' and not o:return 26.4
 if n=='약촌로' and k=='residential' and a[-1]<395 or n=='부송1로' and k=='residential' and len(a)>16:return 12.8
 if n=='무왕로25길':return 7.2
 if k in ('path','footway','pedestrian','steps','cycleway'):return {'cycleway':2.55,'footway':1.86}.get(k,1.62)
 return l*3.3 if l else {'service':3.53,'living_street':4.02,'residential':5.68,'tertiary':7.8 if o else 13.2,'unclassified':5.45,'track':2.9}.get(k,old(r))
q=json.loads(Path('data/fronts.json').read_text('utf8'));obs=json.loads(Path('data/observations.json').read_text('utf8'))
p.setBrush(Qt.NoBrush)
for rods,ww,clr in [(d['paths5']+obs['paths']+[t[1]+t[1][:2] for t in q['parks']],3.2,'e6c296'),(q['lanes']+obs['lanes'],5.3,'868e90')]:
 pen(clr,ww)
 for a in rods:p.drawPolyline(obj(a))
for i,(x,z,r) in enumerate(json.loads(Path('data/trees.json').read_text('utf8'))):
 if i in obs['clearTrees']:continue
 p.setPen(Qt.NoPen);p.setBrush(QColor('#33213b13'));p.drawEllipse(QPointF(x,z),r*1.42,r*1.42)
for b in d['buildings']:poly(b[8][:b[13]*2],'a1aba3','969a88',2.05)
code=src[src.index('roads=sorted'):src.index('# Exclude buildings')].replace('818f94','606b71').replace('95a09f','747d7f').replace('a6b0ad','838883').replace('h+5.6','h+4.5').replace('else 1.8','else 1.24').replace('f4d393','e0c473')
exec(code)
p.end()
assert im.save('data/ground.webp','WEBP',96)
Path('../../surface6.rgba').write_bytes(im.constBits().tobytes())
