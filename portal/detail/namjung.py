"""Dongseo-ro 25-gil, southern shopfronts and Dongseo-ro median.

Observed features from the July 2026 street view FJG-eoMdVoe7jUB_Joo9NQ.
Widths, paint runs and dimensions are model estimates.
"""
import json
from pathlib import Path


def transform(engine):
    plan = json.loads(Path(__file__).with_name('iksan14.json').read_text())

    def once(key, value):
        nonlocal engine
        if engine.count(key) != 1:
            raise ValueError('Recheck Namjung hook ' + key)
        engine = engine.replace(key, value, 1)

    roads = 'for(const [id,p] of Object.entries(alignment8.paths)){'
    # Validate through the existing source and traffic guards.
    once(roads, SETUP.replace('__PLAN__', json.dumps(
        plan, ensure_ascii=False, separators=(',', ':'))) + roads)
    setup = 'function* streetPasses81(g,x,z,size,overview,density){'
    once(setup, SCENE + setup)
    line = "    if(density<3.3)line([0,0,lDraw,0],max(.365,hair),'#fbd063')"
    once(line, """    if(id===2126&&namjung14){
     for(const t of [-.32,.32])line([0,t,lDraw,t],min(.22,hair),'#f1bd49')
    }else """ + line.strip())
    hook = ' paintJunctions(g,x,z,size,density)'
    once(hook, ' if(namjung14&&near(namRoad14))namPaint14(g,line,density)\n' + hook)
    once('function streets(){', 'function streets(){\n if(namjung14)namMedian14()')
    # Preserve the tenant records and shop slots. Only the two verified
    # ground-floor shop signs move from the side to the south-facing wall.
    shop = '   let r=S[id],idx=hashText(r[0])%tones.length'
    once(shop, '   if(namjung14&&i===24767&&(id===5509||id===6702))return namShop14(face,b,i,id)\n' + shop)
    facades = '  if(F.shops[i])businessFronts(face,b,i,shop55&&i===25931)'
    once(facades, facades + '\n  if(namjung14&&(i===24768||i===24769))namShop14(face,b,i)')
    once(' cityTiers.propEnd=ptr', ' for(const args of namPanels14)board(...args)\n cityTiers.propEnd=ptr')
    return engine


SETUP = r"""
const namjung14=new URLSearchParams(location.search).get('namjung14')!=='0'
if(namjung14){
 const patch=__PLAN__
 for(const key of ['paths','routes','guides']){
  for(const [id,p] of Object.entries(patch[key])){
   if(alignment8[key][id])throw Error('Duplicate Namjung correction '+key+' '+id)
   alignment8[key][id]=p
  }
 }
}
"""


SCENE = r"""
const namRoad14=fineRoads.find(r=>r.id===2126)
if(namjung14){
 if(namRoad14.w!==13.2||namRoad14.profile||namRoad14.a.join()!=='-2621.57,880.93,-2562.41,903.19,-2525.48,915.69,-2470.86,935.22,-2458.14,939.87')
  throw Error('Recheck Dongseo-ro R2126')
 for(const [i,x,z] of [[24767,-2506.59,899.33],[24768,-2515.07,894.74],[24769,-2524.23,895.74]]){
  const b=D.buildings[i]
  if(b[2]!==x||b[3]!==z||b[14]!=='남중동 531-'+(i-24750))throw Error('Recheck Namjung B'+i)
 }
 for(const [id,label] of [[5509,'우먼앤크린'],[6702,'청소달인']]){
  if(S[id][0]!==label||!F.shops[24767].some(([j,f,k])=>j===3&&f===1&&k===id))
   throw Error('Recheck Namjung shop '+id)
 }
}
// Distances run east from the original intersection node. Both sections
// share the same marked centre and the north curb is on the negative side.
function namAt14(s,t=0){
 const a=namRoad14.a,x=a[4],z=a[5],i=s<0?2:4
 const dx=a[i+2]-a[i],dz=a[i+3]-a[i+1],d=hypot(dx,dz)
 return [x+(s*dx-t*dz)/d,z+(s*dz+t*dx)/d]
}
function namPaint14(g,line,density){
 const point=namAt14
 const edge=(a,b,t)=>[...point(a,t),...point(0,t),...point(b,t)]
 const strip=(a,b,t,w,c)=>line(edge(a,b,t),w,c)
 g.save();g.lineCap='butt';g.lineJoin='round'
 const fill=(a,b,u,v,c)=>line(a*b<0?[...edge(a,b,u),...edge(b,a,v)]:
  [...point(a,u),...point(b,u),...point(b,v),...point(a,v)],0,c,true)
 fill(-22,22,-11.74,-6.67,'#cfcdc6')
 fill(-6.16,6.16,-9.07,-6.67,'#737778')
 if(density>.65){
  const w=min(.18,max(.105,.40/density))
  for(const t of [-6.79,-8.95])strip(-6,6,t,w,'#f7f6ee')
  for(const s of [-6,0,6])line([...point(s,-6.79),...point(s,-8.95)],w,'#f7f6ee')
  strip(-22,22,-9.21,.12,'#adaca6')
  for(const s of [-8.28,8.86]){
   fill(s-.78,s+.78,-8.98,-7.54,'#99988c')
   fill(s-.64,s+.64,-8.85,-7.67,'#796d56')
  }
 }
 g.restore()
}
function namMedian14(){
 const black=paint('29292a'),bar=paint('443831'),yellow=paint('e7ac37')
 for(let i=-10;i<=10;i++){
  const s=i*2.4
  const [x,z]=namAt14(s),y=altitude(x,z)
  let low=-.04
  for(const [top,m] of [[.45,black],[.54,yellow],[.65,black],[.74,yellow],[.88,black]]){
   box(x,y+low,z,.13,top-low,.13,m);low=top
  }
  if(i===-10)continue
  const [u,v]=namAt14(s-2.4),h=altitude(u,v),dx=x-u,dz=z-v,f=.034/hypot(dx,dz)
  const row=t=>[[u+dz*f,h+t,v-dx*f],[x+dz*f,y+t,z-dx*f],
   [x-dz*f,y+t,z+dx*f],[u-dz*f,h+t,v+dx*f]]
  for(const lift of [.29,.58]){
   const hi=row(lift+.064)
   join(row(lift),hi,bar);quad(...hi,bar)
  }
 }
}
const namPanels14=[]
function namShop14(face,b,i,owner){
 const e=sectionOf(face,2),base=roofs[i]-b[4],w=e.l-.18
 if(e.dx>-.8)throw Error('Recheck shop frontage B'+i)
 const trim=paint('47433e'),glass=paint('526268'),brown=paint('48332e')
 const rail=(u,y,l,h,c,out=.16)=>normalStrip(e,u,base+y,l,h,.065,c,out)
 const row=(u,span,label,bg,ink,band,id)=>{
  const H=i===24767?2.27:2.58
  const pane=span-.19
  segmentPanel(e,u,base+.08,pane,H-.1,glass,.12)
  for(const t of [-.5,-.25,0,.25,.5])rail(u+t*pane,.08,.065,H-.08,trim)
  rail(u,.1,pane,.11,trim)
  rail(u,H-.26,pane,.06,trim)
  const height=i===24767 ? .83:1.13
  rail(u,H,span,height,paint(bg),.21)
  rail(u,H,span,.145,paint(band),.283)
  const sign=[e,u,base+H+.17,span-.17,height-.20,.305,{
   index:i,siteText:label,bg:'#'+bg,ink:'#'+ink,
   ...(id?{idStore:id,txt:label,fl:1}:{})
  }]
  if(id)board(...sign);else namPanels14.push(sign)
 }
 if(i===24769)row(0,w,'대성캐슬인도어','f3f2ed','202222','173553')
 if(i===24768)row(0,w,'신일공업사','f3f3f0','777d81','212225')
 if(i===24767){
  if(owner===6702)return row(-w*.25,w*.5-.03,S[6702][0],'1e365c','ffffff','192c4a',6702)
  row(w*.25,w*.5-.03,S[5509][0],'9b3156','ffffff','822348',5509)
  for(const h of [3.11,6.27])rail(0,h,w,.37,brown,.24)
  for(const sign of [-1,1])rail(sign*(w*.5-.18),3.46,.36,2.82,brown,.24)
 }
}
"""
