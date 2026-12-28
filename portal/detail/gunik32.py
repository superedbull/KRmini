"""Join the two Seonhwa approaches to the rebuilt Gun'ik-ro carriageways."""
from pathlib import Path


def transform(engine):
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Check Gun' + 'ik-ro connection: '+a)
        engine=engine.replace(a,b)
    patch(' if(gunik79&&gunikEntry79)connectPassage28()', ' if(gunik79&&gunikEntry79)connectGunik32()\n if(gunik79&&gunikEntry79)connectPassage28()')
    patch('function linePoint25(r,s){', Path(__file__).with_suffix('.js').read_text()+'\nfunction beforeGunik32(r,s){')
    patch('["ISB308001049","더샵아파트",-5005.12,1811.96,0.4586,','["ISB308001049","더샵아파트",-5009.4,1822.45,0.4586,')
    patch('["ISB308001052","더샵아파트",-4999.59,1801.44,-2.6626,','["ISB308001052","더샵아파트",-4995.4,1791.55,-2.681,')
    patch("  if(z<1826)return -8.2", """  // Constrain the approach between B31597 and B31598, on the A002 side.
  if(z>1729.99&&z<1777)return -3.72*smooth(clamp((z-1731)/2,0,1))*smooth(clamp(min((z-1729.99)/19.6,(1777-z)/25),0,1))-8.2*smooth(clamp((z-1761)/65,0,1))
  if(z<1826)return -8.2""")
    patch(" if(r.id===3178){", """ if(r.id===2903){
  // R2903 crosses R2745 at its tenth point. Interpolate on exactly
  // the same samples that paveLane28 emits for the 105.01 m Z span.
  const a=r.a.slice(),j=a.findIndex((v,i)=>i%2===1&&abs(v-1738.99)<.001)
  if(j<1||abs(a[j-1]+4694.556175)>.001)throw Error('군익로13길 접점')
  const step=(1835-1729.99)/47,f=(a[j]-1729.99)/step,k=floor(f),z=1729.99+step*k
  a[j-1]+=mix(laneShift28(2745,z),laneShift28(2745,z+step),f-k)
  return {...r,...extents(a)}
 }
 if(r.id===3178){""")
    # Use the same pass as the nine existing verge trees so base geometry,
    # shadows and eye-level leaves share their corrected coordinates.
    patch(" [-4631.59, 1575.71, -4626.59, 1575.71],", """ [-4707.75,1751.07,-4715.25,1751.07],
 [-4714.02,1766.88,-4720.02,1766.88],
 [-4720.29,1782.68,-4728.29,1782.68],
 [-4726.56,1798.48,-4739.06,1798.48],
 [-4732.83,1814.28,-4724.33,1814.28],
 [-4755.42,1865.41,-4761.92,1865.41],
 [-4761.24,1889.73,-4767.74,1889.73],
 [-4766.65,1905.85,-4771.15,1899.85],
 [-4631.59, 1575.71, -4626.59, 1575.71],""")
    return engine
