"""Local road grades for seven Iksan hills. Apply after the terrain13 transform.

DXF elevations are ground constraints, not surveyed longitudinal road profiles.
See slope15.md for the field references, exclusions, and model-space coordinates.
"""
PATCH = r"""
 // Smooth isolated grade breaks without flattening the hillside. The fitted
 // planes are local to the source alignment. A supplied survey has priority.
 // [road, alignment check, centre x/z, direction x/z, half length, level, grade]
 if(!source&&heights13.count>0){
  const slopes15=[
   [2162,3947300136,-3816.22177,320.00252,.13974,.99019,16,40.18888,-.13348],
   [2162,3947300136,-3808.51080,343.04278,.56297,.82648,14,37.09254,-.11466],
   [2153,532745985,-3473.21909,250.33047,-.97994,-.19930,19,16.49340,.08104],
   [1614,2523782614,-1199.63195,3403.51247,.14654,.98920,42,24.39303,-.13064],
   [1625,966039550,-1121.44026,3146.18364,.74129,-.67119,19,28.14772,-.10917],
   [1743,1173293886,-2090.97980,3591.50346,.83791,.54580,19,16.24956,.09199],
   [1583,700773113,-1978.39137,3478.54905,-.65598,-.75478,19,18.51266,-.10510],
   [560,944496693,676.94224,-127.89063,.09616,.99537,19,17.41895,-.07581]
  ]
  for(const [id,signature,cx,cz,dx,dz,r,h,g] of slopes15){
   const path=D.roads[id]?.[2]
   if(!path||CLEAR.roads[id]||alignment8.paths[id])continue
   let check=7
   for(const c of JSON.stringify(path))check=(check*31+c.charCodeAt(0))>>>0
   if(check!==signature)continue
   const R=r+12,width=id===1614?12:9
   for(let j=ceil(az.at(cz-R));j<=az.at(cz+R);j++){
    // Stop north of the separate Dongcheon-ro 1-gil junction.
    if(id===1614&&Z[j]>3444)continue
    for(let i=ceil(ax.at(cx-R));i<=ax.at(cx+R);i++){
     const x=X[i]-cx,z=Z[j]-cz,s=x*dx+z*dz,d=abs(z*dx-x*dz)
     const f=smooth(clamp((r+5-abs(s))/12,0,1))*smooth(clamp((width-d)/5,0,1))
     if(!f)continue
     const k=j*n+i
     Y[k]+=f*clamp(h+g*s-Y[k],-.36,.36)
     if(f>.10)split[k]=1
    }
   }
  }
 }
"""

def transform(engine):
    hook=' // A supplied DTM takes precedence over model assumptions, also on roads.'
    if engine.count(hook)!=1 or 'const slopes15=' in engine or 'importSurface13(Y,X,Z)' not in engine:
        raise ValueError('Review Iksan road grading and terrain source order')
    return engine.replace(hook,PATCH+hook)
