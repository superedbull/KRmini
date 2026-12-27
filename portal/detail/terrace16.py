"""Fit six local Iksan foundation edges on the existing relief triangles.

Run after terrain13, optionally after slope15. See terrace16.md for elevation
evidence, unresolved steep sites and assumptions. No building or road moves.
"""
PATCH = """
 // Each group has [building, footprint check, adjustments]. Adjustments are
 // [east m, south m, original node height cm, delta cm] from that centre.
 // Post-split placement keeps the conforming mesh and roads identical.
 if(heights13.count&&!source){
  const terraces16=[
   [4131,3482050436,[ // 동북초등학교 5동
    [40.3,13.2,2078,-69],[50.1,13.2,2120,-59],[55.1,18.2,2142,-5],
    [50.1,23.2,2140,-45],[55.1,23.2,2146,-3],[25.5,28.2,2056,-2],
    [20.6,33.1,1996,-2],[25.5,33.1,2100,-4],[30.5,33.1,2110,-10],
    [40.3,33.1,2152,-63],[50.1,33.1,2184,-5],[25.5,38.1,2108,-3],
    [45.2,38.1,2172,-19],[30.5,43.1,2122,-4],[40.3,43.1,2166,-12],
    [50.1,43.1,2249,-4],
   ]],
   [25149,3304035057,[ // 교육원
    [-22.3,-5.6,1898,34],
   ]],
   [36286,99095891,[ // 동산동 제일오투그란데 101동
    [-37.0,-16.5,1907,14],[-32.1,-11.5,1947,2],[-37.0,-6.5,1874,5],
   ]],
   [36288,1722575146,[ // 동산동 제일오투그란데 103동
    [16.8,-28.1,1865,-14],[16.8,-23.1,1684,-13],[16.8,-18.1,1637,-23],
    [21.7,-18.1,1680,-3],[21.7,-13.1,1655,-42],[26.6,-13.1,1729,-3],
   ]],
   [231,1826974249,[ // 전원 APT 다동
    [-49.7,14.5,1616,30],
   ]],
   [5561,821852581,[ // 영등 신일APT 105동
    [-34.9,-11.6,1675,4],[-39.8,-6.6,1705,21],[-39.8,-1.6,1726,11],
    [-39.8,3.4,1704,21],
   ]],

  ]
  for(const [id,signature,fit] of terraces16){
   const b=D.buildings[id]
   if(!b||retiredParts.has(id))continue
   let check=7
   for(const c of JSON.stringify(b.slice(2,15)))check=(check*31+c.codePointAt(0))>>>0
   if(check!==signature)continue
   const nodes=fit.map(([dx,dz])=>Math.round(az.at(b[3]+dz))*n+Math.round(ax.at(b[2]+dx)))
   if(nodes.some((k,j)=>Math.round(Y[k]*100)!==fit[j][2]))continue
   for(let j=0;j<nodes.length;j++)Y[nodes[j]]+=fit[j][3]*.01
  }
 }
"""

def transform(engine):
    hook=' for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){\n  const tile=i+cols*j'
    if engine.count(hook)!=1 or 'const terraces16=' in engine or 'importSurface13(Y,X,Z)' not in engine:
        raise ValueError('Review Iksan terrain triangle layout')
    return engine.replace(hook, PATCH+hook)
