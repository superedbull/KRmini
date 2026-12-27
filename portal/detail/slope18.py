"""Adjust isolated grade breaks in the imported Iksan model after mesh subdivision."""

_APPROACHES = r"""
 // Locally damp the change of grade between fitted road and ground.
 // These are model corrections, not new survey heights. Keep the existing
 // triangulation, bridge decks, levee junctions and cross-road profiles.
 // Each node carries [x, z, original model height cm, adjustment cm].
 if(!source&&heights13.count>0&&riverArea){
  const approaches18=[
   // 35604029 A002 #564C. Below the upper turn, north of Dongcheon-ro.
   [1603,680070002,[
    [-1277.65,3587.09,749,-8],[-1282.56,3592.08,713,-6],[-1277.65,3592.08,715,-19]
   ]],
   // #538B. Only the approach shoulder, outside the fitted R1376 profile.
   [1566,4115623748,[
    [-1484.23,3612.06,766,13]
   ]],
   // #5300. Smooth the outer transition of the bank, south of the levee.
   [2073,2432928646,[
    [-1621.96,3686.97,672,-6],[-1617.04,3686.97,698,-10],
    [-1621.96,3691.97,587,8],[-1617.04,3691.97,629,-5],
    [-1621.96,3696.96,535,2],[-1617.04,3696.96,550,6]
   ]],
   // #54D5. Remove part of the extra rise from the adjoining wide road.
   [212,746968678,[
    [-2025.29,1889.94,1831,-14]
   ]]
  ]
  for(const [id,signature,fit] of approaches18){
   const road=D.roads[id]
   if(!road||road[5]||CLEAR.roads[id]||CLEAR.widths[id]||alignment8.paths[id]||
      widthOf(...road.slice(0,5))!==5.68)continue
   let hash=7
   for(const c of JSON.stringify(road[2]))hash=(31*hash+c.charCodeAt(0))>>>0
   if(hash!==signature)continue
   const nodes=fit.map(([x,z])=>Math.round(az.at(z))*n+Math.round(ax.at(x)))
   if(nodes.some((k,j)=>abs(X[k%n]-fit[j][0])>.01||abs(Z[floor(k/n)]-fit[j][1])>.01||
                        Math.round(Y[k]*100)!==fit[j][2]))continue
   for(let j=0;j<nodes.length;j++)Y[nodes[j]]+=fit[j][3]*.01
  }
 }
"""

def transform(engine):
    anchor = ' // Each group has [building, footprint check, adjustments].'
    if engine.count(anchor)!=1 or 'const approaches18=' in engine:
        raise ValueError('Iksan post-subdivision height hook missing or duplicate')
    return engine.replace(anchor, _APPROACHES + anchor)
