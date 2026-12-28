"""Soften one existing access road at Dongsan-dong without moving its joins."""

_ENTRY = r"""
 // Entry22 start. 35604029 A001 #49F6 and #4D98, F001 #5A28.
 // Only interior mesh nodes. Keep R2339 and R2338 at both ends intact.
 if(!source&&heights13.count&&n===1665&&m===1529){
  const entry22=[[2340,1654529157],[2339,3287140638],[2338,1320977851]]
  const fit=[[1908848,1883,-12],[1908850,1951,5],[1912180,1962,5]]
  if(entry22.every(([id,signature])=>{
   const r=D.roads[id]
   if(!r||r[5]||CLEAR.roads[id]||CLEAR.widths[id]||alignment8.paths[id]||
      widthOf(...r.slice(0,5))!==3.53)return false
   let hash=7
   for(const c of JSON.stringify(r[2]))hash=(31*hash+c.charCodeAt(0))>>>0
   return hash===signature
  })&&fit.every(([k,h])=>Math.round(Y[k]*100)===h)){
   for(const [k,,dh] of fit)Y[k]+=.01*dh
  }
 }
 // Entry22 end.
"""

def transform(engine):
    anchor = ' // Locally damp the change of grade between fitted road and ground.'
    if engine.count(anchor) != 1 or 'const entry22=' in engine or 'const grades22=' not in engine:
        raise ValueError('Iksan grade22 hook missing or already patched')
    return engine.replace(anchor, _ENTRY + anchor)
