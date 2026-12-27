"""KoAT southeast range. Model-space rectangles fitted to the three roof runs.

Naver map and aerial observation, plus the institute panorama for the metal
fascia and window rhythm (https://www.koat.or.kr/data/main/230112173240457628.png).
Building dimensions and vent placement are illustrative. No image is bundled.
"""
import json
import math

ORIGIN = (-4911, 2679.3, .296)
# Local west, north, east, south in metres. Head blocks step west of halls.
PLAN = {
    'wing1': [71.35,30.6,92.35,87.8], 'head1': [69.5,11.5,89.4,30.6],
    'wing2': [114,30.55,135.85,86.95], 'head2': [111,11.4,133,30.55],
    'wing3': [158.55,30.6,179.85,86.65], 'head3': [155.5,11.25,177.5,30.6],
    'link1': [89.4,19,111,23.12], 'link2': [133,19,155.5,23.12],
}

def footprints():
    """Flat x,z pairs for road and lot checks, including the elevated links."""
    x,z,a = ORIGIN
    c,s = math.cos(a),math.sin(a)
    return {k:[round(t,5) for u,v in [(l,n),(r,n),(r,b),(l,b)]
               for t in (x+c*u-s*v,z+s*u+c*v)] for k,(l,n,r,b) in PLAN.items()}

def transform(engine):
    anchor='function city(){'
    hook=' cityTiers.propEnd=ptr'
    if engine.count(anchor)!=1 or engine.count(hook)!=1:
        raise ValueError('KoAT laboratory anchor changed')
    code=LABS.replace('__PLAN__', json.dumps(PLAN)).replace('__ORIGIN__',json.dumps(ORIGIN))
    return engine.replace(anchor,code+anchor).replace(hook,' if(!restoreKoat9)koatLabs9()\n'+hook)

LABS="""
const koatFinish9=['c6c9c7','a64137','7d372e','57796a 467967 557569 d5e2e7','dce1dc','405466','7796aa','6f7779','394450'].map(paint)
function koatLabs9(){
 const [X,Z,a]=__ORIGIN__,plan=__PLAN__,c=cos(a),s=sin(a)
 const [clad,redBand,cherry,deck,ivory,smoke,blueGrey,sill,shadow]=koatFinish9
 const pos=(u,v)=>[X+c*u-s*v,Z+s*u+c*v]
 const grade=(u,v)=>altitude(...pos(u,v))
 const linkFloor=max(grade(89,21),grade(133,21),grade(156,21))+4.52
 for(const [key,[l,n,r,b]]of Object.entries(plan)){
  const x=(l+r)*.5,z=(n+b)*.5,w=r-l,d=b-n
  const ground=[grade(l,n),grade(l,b),grade(r,n),grade(r,b),grade(x,z)]
  const base=max(...ground)+.09,foot=min(...ground)-.38
  const part=(u,v,y,W,H,D,m,cap=m)=>{
   const [px,pz]=pos(u,v)
   box(px,y,pz,W,H,D,m,a,W,D,cap)
  }
  function pane(u,v,du,dv,y,W,H,m){
   const [px,pz]=pos(u,v)
   landmarkPane97({x:px,z:pz,dx:c*du-s*dv,dz:s*du+c*dv},0,y,W,H,m,.045)
  }
  if(key.startsWith('link')){
   // Raised enclosed walkways. Continuous sill, transoms and two piers.
   const Y=linkFloor
   part(x,z,Y,w,3.45,d,shadow,deck)
   part(x,z,Y-.28,w,.36,d+.18,clad)
   part(x,z,Y+3.43,w,.26,d+.18,cherry,deck)
   for(const f of [-1,1]){
    for(let j=0;j<10;j++)pane(l+(j+.5)*w/10,z+f*d*.5,-f,0,Y+.35,w/10-.11,2.8,blueGrey)
    part(x+f*w*.26,z,foot,.38,Y-foot,.66,clad)
   }
   continue
  }
  const head=key.startsWith('head'),H=head?13.05:10.45,Y=base+H
  part(x,z,foot,w,base-foot+.42,d,sill)
  part(x,z,base+.42,w,H-.42,d,head?ivory:clad,deck)
  part(x,z,Y-.62,w+.16,.62,d+.16,head?cherry:redBand,deck)
  for(const f of [-1,1]){
   part(x+f*(w-.16)/2,z,Y,.16,.28,d,cherry)
   part(x,z+f*(d-.16)/2,Y,w-.32,.28,.16,cherry)
  }
  if(head){
   // Cherry frame and dark glass wrapping the northwest stair corner.
   part(x,n-.10,base+.24,w,1.06,.24,cherry)
   part(x,n-.10,Y-1.3,w,1.26,.24,cherry)
   for(const u of [l+.34,l+4.52,r-.34])part(u,n-.10,base+.35,.63,H-.47,.24,cherry)
   for(let row=0;row<3;row++){
    const y=base+1.45+row*3.55
    for(let j=0;j<3;j++)pane(l+1.3+j*1.15,n-.03,1,0,y-.09,1.08,3.38,smoke)
    for(let j=0;j<6;j++)pane(l+5.95+j*(w-5.45)/6,n,1,0,y,.96,2.61,blueGrey)
    for(let j=0;j<4;j++)pane(l,n+1.08+j*1.34,0,-1,y-.09,1.24,3.38,smoke)
    for(const f of [-1,1])for(const v of [n+6.54,n+15.3,n+17.26])
     pane(x+f*w/2,v,0,f,y,.96,2.61,smoke)
   }
   part(x+1,z,Y+.02,6.1,1.1,4.2,sill,ivory)
   part(x+1,z,Y+1.12,6.34,.16,4.42,steel)
   continue
  }
  // Two high industrial storeys, broad access doors and paired clerestories.
  for(const f of [-1,1]){
   const u=x+f*w*.5
   for(let j=0;j<12;j++){
    const v=n+2.55+j*(d-5.1)/11
    for(const t of [-.57,.57])pane(u,v+t,0,f,Y-3.05,.92,1.39,smoke)
    if(j%3===0)part(u,v,base+.43,.15,H-3.7,.28,ivory)
    if(j===3||j===8)part(u,v,base+.42,.17,4.68,3.92,sill)
   }
   for(let j=0;j<3;j++)pane(x+f*(2.35+2.4*j),b,-1,0,Y-3.1,1.65,1.5,smoke)
   part(x+f*7.25,b,base+.41,.25,H-3.64,.22,ivory)
  }
  part(x,b+.05,base+.15,5.18,5.05,.19,shadow)
  part(x,b+.16,base+.15,4.84,4.87,.16,sill)
  for(let j=0;j<6;j++)part(x,b+.25,base+.8+j*.73,4.82,.055,.05,clad)
  part(x,b+.41,base+5.21,5.82,.17,1.05,redBand)
  for(const u of [x-4.1,x+4.1])for(let j=0;j<4;j++){
   const v=n+7.5+j*(d-15)/3
   part(u,v,Y+.015,2.42,.22,7.85,shadow)
   part(u,v,Y+.235,2.19,.53,7.46,sill,ivory)
   part(u,v,Y+.765,1.11,.09,7.02,grey)
  }
 }
}
"""
