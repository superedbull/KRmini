"""Observation-based campus reconstruction. Dimensions are in model metres.
The July 2026 entrance, public panorama and roof runs inform the materials.
"""
import json
import math
from . import koat_labs

# Center, length, depth, clockwise angle, height, storeys, roof detail.
BLOCKS = {
    'main': [232,259,59.0,18.8,-.19,13.6,3,'glass'],
    'north': [430,224,74.5,19.3,-.18,14.8,3,'solar'],
    'south': [496,326,69.8,20.7,.282,14.8,3,'solar'],
    'lobby': [437,271,20.2,28.9,-.169,10.2,2,'glass'],
    'gate': [322,574,9.0,5.4,.28,3.9,1,'gate'],
}
def campus_plan():
    return {k:[round(-4911+(x-327)*.483,4),round(2679.3+(z-349)*.483,4),*a]
            for k,(x,z,*a) in BLOCKS.items()}

def footprints():
    out=koat_labs.footprints()
    for k,(x,z,w,d,a,*_) in campus_plan().items():
        c,s=math.cos(a),math.sin(a)
        out[k]=[round(t,5) for u,v in ((-w,-d),(w,-d),(w,d),(-w,d))
                for t in (x+(c*u-s*v)/2,z+(s*u+c*v)/2)]
    return out

def transform(engine):
    def before(anchor,addition):
        nonlocal engine
        if engine.count(anchor)!=1: raise ValueError(anchor)
        engine=engine.replace(anchor,addition+'\n'+anchor)
    before('function city(){',SCRIPT.replace('__BLOCKS__',json.dumps(campus_plan()))
           .replace('__WALLS__',json.dumps(footprints())))
    before(' cityTiers.propEnd=ptr',' if(!restoreKoat9)koatCampus9()')
    # Also include the new walls in clearance checks for pedestrians and cars.
    before('function indexLots(){','''function indexCampus9(){
 if(restoreKoat9)return
 for(const [key,v] of Object.entries(koatWalls9)){
  if(key.startsWith('link'))continue
  const X=v.filter((_,i)=>!(i%2)),Z=v.filter((_,i)=>i%2)
  const lot={x:min(...X)-2,z:min(...Z)-2,u:max(...X)+2,w:max(...Z)+2,v,n:v.length}
  for(let a=floor(lot.x/32);a<=floor(lot.u/32);a++)for(let c=floor(lot.z/32);c<=floor(lot.w/32);c++){
   const k=a*1024+c
   if(!occupiedLots.has(k))occupiedLots.set(k,[])
   occupiedLots.get(k).push(lot)
  }
 }
}''')
    engine=engine.replace('function indexLots(){','function indexLots(){\n indexCampus9()')
    return engine

SCRIPT="""
const restoreKoat9=new URLSearchParams(location.search).get('footprints')==='1'
const koatWalls9=__WALLS__
const koatBlocks9=__BLOCKS__
function koatCampus9(){
 const [ivory,alum,glass,sky,trim,roof,pv,edge,dark]=[
  'e0ddd2','a3adb1','395669','86a4b5','934c43','537d6b 477968 627561 dee8e9','32485c','cad1cc','435257'
 ].map(swatch)
 for(const [key,[x,z,w,d,a,h,n,style]] of Object.entries(koatBlocks9)){
  const c=cos(a),s=sin(a)
  const v=koatWalls9[key],base=max(...[0,2,4,6].map(i=>altitude(v[i],v[i+1])))
  const at=(u,t)=>[x+u*c-t*s,z+u*s+t*c]
  function slab(u,t,Y,W,H,D,m,cap=m){
   const [X,Z]=at(u,t)
   box(X,base+Y,Z,W,H,D,m,a,W,D,cap)
  }
  slab(0,0,-2.5,w,h+2.5,d,ivory,roof)
  const face=rect(x,base,z,w,d,a)
  for(let j=0;j<4;j++){
   const e=sectionOf(face,j),l=e.l
   const front=j===2&&style==='glass'
   const count=max(2,round((l-1.2)/(front?2.12:3.21)))
   for(let f=0;f<n;f++){
    const y=base+f*(h-.5)/n,ph=(h-.5)/n
    if(front)segmentPanel(e,0,y+.12,l-.6,ph-.13,glass,.045)
    for(let b=0;b<count;b++){
     const u=(b+.5-count/2)*(l-1.16)/count
     if(front){
      segmentPanel(e,u,y+.2,(l-1.16)/count-.13,ph-.48,(b+f)%4===0?sky:glass,.082)
      segmentPanel(e,u-(l-1.16)/count*.5,y,.098,ph,alum,.11)
     }else{
      const ww=style==='gate'?1.77:1.33
      segmentPanel(e,u,y+.86,ww+.24,ph-1.35,alum,.044)
      segmentPanel(e,u,y+.98,ww,ph-1.58,(b+f)%5===1?sky:glass,.079)
      segmentPanel(e,u,y+ph*.58,ww,.075,edge,.111)
     }
    }
   }
   segmentPanel(e,0,base+h-.59,l,.53,trim,.094)
   segmentPanel(e,0,base+.04,l,.32,dark,.105)
  }
  for(const sign of [-1,1]){
   slab(0,sign*(d/2-.14),h,w,.49,.28,edge)
   slab(sign*(w/2-.14),0,h,.28,.49,d-.56,edge)
  }
  if(style==='solar'){
   for(const sign of [-1,1])for(let b=-9;b<=9;b++){
    slab(b*3.48,sign*5.9,h+.22,3.39,.24,5.18,alum,pv)
    slab(b*3.48,sign*5.9,h+.46,3.4,.025,.064,edge)
   }
   for(let b=-2;b<=2;b++){
    slab(b*4.2,0,h+.02,3.6,1.04,3.92,alum,edge)
    slab(b*4.2,0,h+1.07,2.23,.1,2.12,dark)
   }
  }else if(style!=='gate'){
   slab(-w*.18,-3,h+.02,7.4,1.45,4.7,ivory,alum)
   slab(0,d*.5+1,3.24,min(w*.62,16),.35,2.44,dark,edge)
  }
 }
 // Rows from the field margins, garden, forecourt and rear parking verge.
 // Keep each trunk and most of the crown outside circulation areas.
 const drives=fineRoads.filter(r=>r.u> -5050&&r.x< -4700&&r.v>2555&&r.z<2848)
 function garden(u,v,r){
  const x=-4911+(u-327)*.483,z=2679.3+(v-349)*.483
  if(hitsLot(x,z,r+.57))return
  for(const {a,w} of drives)for(let i=2;i<a.length;i+=2){
   const dx=a[i]-a[i-2],dz=a[i+1]-a[i-1],X=x-a[i-2],Z=z-a[i-1]
   const k=clamp((X*dx+Z*dz)/(dx*dx+dz*dz||1),0,1)
   if((X-k*dx)**2+(Z-k*dz)**2<(w/2+r+.2)**2)return
  }
  TREES.push([x,z,r])
 }
 for(const [a,b,c,d,count,r] of [
   [110,437,93,514,7,2.08],[126,532,291,578,12,2.48],[343,493,322,563,6,1.91],
   [173,309,242,294,6,2.83],[180,337,237,325,5,2.15],[196,209,313,181,8,2.65],
   [378,399,338,547,10,1.87],[413,396,663,466,15,2.16],[568,349,556,395,4,2.21],
   [541,213,589,230,5,2.27],[492,248,577,277,7,2.12],[500,371,546,384,5,2.22],
   [746,314,725,394,7,2.06],[608,394,698,417,7,2.39],[337,599,319,656,5,1.92]
 ])for(let j=0;j<count;j++){
  const t=j/(count-1),k=a+j*23
  garden(mix(a,c,t)+sin(k)*1.2,mix(b,d,t)+cos(k)*1.4,r+.41*sin(3.605*k))
 }
 // Young trees on the central island. Keep the outer carriageway clear.
 for(const [u,v,r] of [[-9,-9,2.14],[1,-13,1.99],[11,-5,2.02],[-12,3,2.45],[-3,10,2.16],[8,10,1.82]]){
  TREES.push([-4911+u,2679.3+v,r])
 }
 const x=-4911,z=2679.3,y=altitude(x,z)
 box(x,y-.22,z,2.75,1.03,2.75,dark,0,2.34,2.34,alum)
 for(const a of [0,2.094,4.189]){
  const u=cos(a),v=sin(a)
  const bot=ring(x+u*.24,y+.8,z+v*.24,.23,.25,7,a)
  const top=ring(x+u*.93,y+3.25,z+v*.93,.12,.2,7,a)
  join(bot,top,alum);hull(top,edge)
 }
}
"""
