"""Apply the Iksan topographic surface to the same mesh used for painting, picking and placement."""
from pathlib import Path
import base64
import zlib

DATA=Path(__file__).resolve().parents[1]/'terrain'/'iksan21.b64'
NOTE="""<p><a href="https://www.vworld.kr/dtmk/dtmk_ntads_s002.do?svcCde=MK&amp;dsId=30203" target="_blank" rel="noopener">국토지리정보원 · 브이월드 수치지형도 1:5,000</a> (CC BY, 2026년 3월 갱신본)의 등고선과 표고점으로 익산 동 지역의 지면을 보간했습니다. 현재 지도 테두리까지 약 5m 간격으로 지형을 만들고 도로와 수변, 건물 주변의 높이를 조정했습니다. 기존 지형 자료는 """

def attribution(src):
    old='의 약 30m 간격 지표면 모형에는 건물과 나무도 포함됩니다. 광역 기복을 완화한 뒤 도로와 아파트 기단에 맞춰 표면을 조정했습니다.'
    tag='<p><a href="https://registry.opendata.aws/copernicus-dem/"'
    if src.count(tag)!=1 or src.count(old)!=1:
        raise ValueError('Recheck elevation credits')
    return src.replace(tag,NOTE+tag[3:]).replace(old,'입니다.')

def transform(engine):
    def once(old,new):
        nonlocal engine
        if engine.count(old)!=1:
            raise ValueError('Terrain hook '+old[:70])
        engine=engine.replace(old,new)
    data=zlib.decompress(base64.b64decode(DATA.read_bytes()))
    block=BASE.replace('__BYTES__',base64.b64encode(data).decode())
    # Prepare the exact same plan before smoothing the new ground under each road.
    i=engine.index('const alignment8=')
    j=engine.index('for(const [id,p] of Object.entries(alignment8.paths)){',i)
    plan=engine[i:j]
    engine=engine[:i]+engine[j:]
    hook='function makeRelief(source){'
    once(hook,plan+block+hook)
    once(' const base=(x,z)=>sourceAltitude(x,z,grid)','')
    hook=' // Local plinths are estimated only under the apartment perimeter, with'
    once(hook,APPLY+hook)
    once('  shape(CLEAR.roads[id]||p,widthOf(k,name,p,lanes,one),id)',
         """  const revised=alignment8.paths[id]
  shape(CLEAR.roads[id]||revised?.after||p,revised?.w??widthOf(k,name,p,lanes,one),id)""")
    once('get triangles(){return triangles}', 'topographicSites:heights13.count,get triangles(){return triangles}')
    once(' const epsilon=.123 ', ' const epsilon=.236 ')
    # Feather the old waterfront rectangle at the outer approaches.
    once('x< -1902||x> -1360||z<3594||z>3940','x< -1948||x> -1314||z<3548||z>3986')
    once('return mix(bank,h,fade)','return mix(h,mix(bank,h,fade),smooth(clamp(min(x+1948,-1314-x,z-3548,3986-z)/46,0,1)))')
    once('Z[j]>=3594&&Z[j]<=3940','Z[j]>=3548&&Z[j]<=3986')
    once('ceil(ax.at(-1902));i<=ax.at(-1360)','ceil(ax.at(-1948));i<=ax.at(-1314)')
    # Preserve the bank, water planes and boardwalk transitions during mesh reduction.
    once(' const cols=(n-1)/8,rows=(m-1)/8',""" const limit13=(i,j)=>Z[j]>3500&&Z[j]<4000&&X[i]>-1940&&X[i]<-530 ? .079:epsilon
 const cols=(n-1)/8,rows=(m-1)/8""")
    once('Y[p+d])*.5)>epsilon', 'Y[p+d])*.5)>limit13(i,j)')
    once('Y[p+diagonal])*.5)>epsilon','Y[p+diagonal])*.5)>limit13(i,j)')
    return engine

BASE="""
// NGII / VWorld, 1:5,000 contour and spot-height interpolation, CC BY.
// No terrain texture, external service, or vertical exaggeration is required.
const heights13={wing:null,count:0}
function importSurface13(Y,X,Z){
 const n=X.length,m=Z.length
 if(n!==1665||m!==1529||X[0]!==-5810||X[n-1]!==2458.14||Z[0]!==-2163.69||Z[m-1]!==5440||
    D.lon!==126.98575||D.lat!==35.962||D.dx!==90206.89173438167||D.dy!==110958.27313606197)
   throw Error('익산 지형 좌표 확인 필요')
 const bytes=atob('__BYTES__')
 let offset=0,skip=0
 // Differential scan, signed 2 cm steps. Reset the predictor for the east wing.
 function decode(out,width){
  const column=new Int32Array(width)
  for(let i=0;i<out.length;i+=width){
   let west=0,northwest=0
   for(let j=0;j<width;j++){
    let code=0,alpha=255
    if(!skip){
     code=bytes.charCodeAt(offset++)
     if(code===254){
       skip=bytes.charCodeAt(offset)|(bytes.charCodeAt(offset+1)<<8)
       offset+=2
     }else if(code===255){
       code=bytes.charCodeAt(offset)|(bytes.charCodeAt(offset+1)<<8)
       alpha=bytes.charCodeAt(offset+2)
       offset+=3
     }
    }
    const north=column[j]
    if(skip){skip--;west=0}
    else{
     west=west+north-northwest+((code>>>1)^-(code&1))
     const k=i+j
     out[k]=alpha===255?west*.02:mix(out[k],west*.02,alpha/255)
     heights13.count++
    }
    column[j]=west;northwest=north
   }
  }
 }
 decode(Y,n)
 const wing=heights13.wing=new Float32Array(142*104)
 for(let j=0;j<104;j++)wing.fill(Y[(314+j)*n-1],j*142,(j+1)*142)
 decode(wing,142)
 if(skip||offset!==bytes.length||heights13.count<1800000)throw Error('익산 지형 자료 확인 필요')
}
"""

APPLY="""
 importSurface13(Y,X,Z)
 // The baseline stays fixed while neighbouring pads and roads are fitted.
 const input13=Y.slice()
 function base(x,z){
  const u=ax.at(x),v=az.at(z),i=min(n-2,floor(u)),j=min(m-2,floor(v)),q=j*n+i
  return mix(mix(input13[q],input13[q+1],u-i),mix(input13[q+n],input13[q+n+1],u-i),v-j)
 }
"""
