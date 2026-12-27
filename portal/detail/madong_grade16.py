"""Keep the two source-grid values west of the Boseok-ro intersection."""

_CAPTURE = r"""
 // Seonhwa 1-ro 3-gil, A002 #52BE. The overlapping road profiles
 // raise these points above the imported surface on the west approach.
 // Keep the two source values only, releasing the full grid as usual.
 const madongGround16=(()=>{
  const r=madong16.paths[186]
  if(source||!heights13.count||!r||alignment8.paths[186]!==r||r.w!==4||
     CLEAR.roads[186]||CLEAR.widths[186]||D.roads[186]?.[5])return null
  let hash=7
  for(const c of JSON.stringify(r.after))hash=(31*hash+c.charCodeAt(0))>>>0
  if(hash!==1969089788)return null
  const i=Math.round(ax.at(-1459.64)),j=Math.round(az.at(2133.83)),k=j*n+i
  if(abs(X[i]+1459.64)>.01||abs(Z[j]-2133.83)>.01||abs(Z[j+1]-2138.80)>.01||
     abs(input13[k]-21.78)>.001||abs(input13[k+n]-21.62)>.001||
     abs(Y[k]-21.892)>.001||abs(Y[k+n]-21.795)>.001)return null
  return [[k,input13[k]],[k+n,input13[k+n]]]
 })()
"""

_RESTORE = r"""
 // Retain the existing mesh and the Boseok-ro profile at the junction.
 if(madongGround16)for(const [k,h] of madongGround16)Y[k]=h
"""

def transform(engine):
    release = ' const limit13=(i,j)=>'
    after = ' // Each group has [building, footprint check, adjustments].'
    if 'const approaches18=' in engine:
        after = ' // Locally damp the change of grade'
    if (engine.count(release)!=1 or engine.count(after)!=1 or 'madongGround16' in engine
            or 'const madong16=' not in engine or engine.index(release)>=engine.index(after)):
        raise ValueError('Check Ma-dong source terrain and post-subdivision hooks')
    return engine.replace(release, _CAPTURE+release).replace(after, _RESTORE+after)
