"""Fit three existing street profiles to map-sheet 35604029, in real metres."""

_GRADE = r"""
 // Grade22 start. Residuals relative to the existing embedded surface only.
 // Per tie: x,z, tangent, two taper radii (m), nearest node height and shift (cm).
 if(!source&&heights13.count&&n===1665&&m===1529){
  const grades22=[
   [1493,4275360998,[ // A002 #5250, F001 #5A28 and #5A2A
    [-2054.985,3618.530,.810589,.585616,24,16,2007,-8.5],
    [-2003.196,3656.464,.849058,.528300,31,19,2451,40]
   ]],
   [1626,3735486419,[ // A002 #523A, F001 #3D5, #5A2D and #5A28
    [-1927.609,3331.048,.149914,.988699,35,24,1112,-56],
    [-1917.717,3395.153,.149914,.988699,27,20,1534,-14],
    [-1909.866,3450.313,.149914,.988699,39,25,1964,49]
   ]],
   [1903,3748925646,[ // A002 #5492, F002 #5FB2, #5FAC and #5FA3
    [-1363.64,3062.69,.822016,.569464,37,26,2500,49],
    [-1305.44,3100.09,.820769,.571261,64,39,2767,84],
    [-1258.71,3135.80,.778314,.627876,31,27,3238,35]
   ]]
  ]
  for(const [id,signature,ties] of grades22){
   const road=D.roads[id]
   if(!road||road[5]||CLEAR.roads[id]||CLEAR.widths[id]||alignment8.paths[id]||
      widthOf(...road.slice(0,5))!==5.68)continue
   let hash=7
   for(const c of JSON.stringify(road[2]))hash=(31*hash+c.charCodeAt(0))>>>0
   if(hash!==signature||ties.some(([x,z,,,,,cm])=>
    Math.round(100*Y[Math.round(az.at(z))*n+Math.round(ax.at(x))])!==cm))continue
   // Share the displacement with shoulders and foundations; flatten its edge.
   for(const [x,z,u,v,r,s,,delta] of ties){
    const i0=ceil(ax.at(x-r)),i1=floor(ax.at(x+r)),j0=ceil(az.at(z-r)),j1=floor(az.at(z+r))
    for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
     const a=X[i]-x,b=Z[j]-z,t=Math.hypot((a*u+b*v)/r,(b*u-a*v)/s)
     if(t<1)Y[j*n+i]+=.005*delta*(1+Math.cos(Math.PI*t))
    }
   }
  }
 }
 // Grade22 end.
"""

def transform(engine):
    anchor = ' // Locally damp the change of grade between fitted road and ground.'
    if engine.count(anchor) != 1 or 'const grades22=' in engine:
        raise ValueError('Iksan v21 grade hook missing or already applied')
    return engine.replace(anchor, _GRADE + anchor)
