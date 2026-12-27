"""Dongcheon-ro's southern approach. Merge plan paths into alignment8 before this pass."""
from pathlib import Path
import json

def transform(engine, plan=None):
    if plan is None:
        plan = json.loads(Path(__file__).with_name('dongsan14.json').read_text())
    edit = plan['paths']['1376']
    if (edit['before'][:24] != edit['after'][:24] or edit['after'][-2:] != edit['before'][-2:]
        or edit.get('w')!=9.08 or len(edit['after'])!=40):
        raise ValueError('Recheck Dongcheon-ro junctions and terrace stations')
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1: raise ValueError('Check Dongcheon-ro hook '+a)
        engine=engine.replace(a,b)
    marker='const jungang13=new URLSearchParams'
    once(marker,"""// Dongcheon-ro. The final three-lane section widens south of the driveway.
const dongAxis14=alignment8.paths[1376].after
const dongSpan14=[],dongProfile14=[]
for(let j=0;j<dongAxis14.length;j+=2){
 const x=dongAxis14[j],z=dongAxis14[j+1]
 dongSpan14.push(j?dongSpan14[j/2-1]+hypot(x-dongAxis14[j-2],z-dongAxis14[j-1]):0)
 dongProfile14.push(x,z,j<=24?5.68:9.08)
}
function dongTaper14(s){
 return clamp((s-dongSpan14[12])/(dongSpan14[13]-dongSpan14[12]),0,1)
}
// Shift the existing tree to the east verge clear of both approaches.
const dongTree14=TREES.find(([x,z,r])=>x===-1866.96&&z===3895.05&&r===2.41)
if(!dongTree14)throw Error('Recheck Dongcheon-ro tree')
dongTree14[0]=-1862.07;dongTree14[1]=3894.62
"""+marker)
    once(' const p=D.roads[1376][2]\n',' const p=dongAxis14\n')
    once('const tx=dx/L,tz=dz/L,b=w*.5+1.3,range=b+8',
         'const tx=dx/L,tz=dz/L,b=(id===1376?dongProfile14[1.5*a+2]:w)*.5+1.3,range=b+8')
    once('id,profile:CLEAR.widths[id],k,w,name,n,one,trail:',
         'id,profile:id===1376?dongProfile14:CLEAR.widths[id],k,w,name,n,one,trail:')
    once('const margin=w>=8?2.44:w>=5?1.26:.6\n  const curb=b.id===hanaroSouth',
         'const margin=b.id===1376?1.26:w>=8?2.44:w>=5?1.26:.6\n  const curb=b.id===1376||b.id===hanaroSouth')
    once('if(id===1701&&seonhwa10)continue','if(id===1376||id===1701&&seonhwa10)continue')
    once('  line(D.roads[1376][2].slice(10),max(.14,hair),\'#e3b449\')\n  const local=(s,d)=>{const [X,,Z]=dongcheon(s,d);return [X,Z]}',"""  const local=(s,d)=>{const [X,,Z]=dongcheon(s,d);return [X,Z]}
  // Southbound traffic is on the west (+d) side. Keep markings clear of Pyeongdong-ro.
  const white='#f4f1df',yellow='#e3b449',end=dongSpan14.at(-1)-11
  const lane=(start,offset,col)=>{
   const path=[]
   for(let s of dongSpan14.slice(start)){
    s=min(s,end)
    path.push(...local(s,offset(dongTaper14(s))))
    if(s===end)break
   }
   line(path,max(.14,hair),col)
  }
  g.save();g.lineCap='butt'
  lane(5,t=>-1.51*t,yellow)
  lane(12,t=>2.61+1.70*t,white)
  lane(12,t=>-2.61-1.70*t,yellow)
  g.setLineDash([3.2,4.8]);lane(13,()=>1.51,white)
  g.restore()""")
    once('terraceAxis(D.roads[1376][2])','terraceAxis(dongAxis14)')
    once('const lip=(s,k=0)=>{const p=dongcheon(s,3.62+k);p[1]=edgeLevel(s,3.62)+rise(s);return p}',
         'const lip=(s,k=0)=>{const d=3.62+1.7*dongTaper14(s),p=dongcheon(s,d+k);p[1]=edgeLevel(s,d)+rise(s);return p}')
    once(' // Tree-lined bank and dark timber rails on the water side. Breaks at',' // The east guardrail continues to the junction. Breaks at')
    once("const timber=swatch('544338')\n for(let [l,r]of [[236,354],[378,588]]){\n  const bank=s=>up(dongcheon(s,-6.74),.02)",
         """for(let [l,r]of [[236,354],[378,620]]){
  const bank=s=>up(dongcheon(s,-6.74+1.43*dongTaper14(s)),.02)""")
    once('   let a=bank(s),b=bank(s+2)','   let a=bank(s),b=bank(s+2),timber=s>=460?steel:swatch(\'544338\')')
    once('for(let s=l+3;s<r;s+=6.4){\n   const [x,y,z]=dongcheon(s,-5.15)',
         'for(let s=l+3;s<min(r,588);s+=6.4){\n   const [x,y,z]=dongcheon(s,-5.9-1.78*dongTaper14(s))')
    once(' // Blend the axis before applying the right/left offset.',""" // V176 follows the outside lane on either side of the widening.
 if(vehicle&&route.id===176&&lateral){
  const first=route.a[0],lead=hypot(first.x-dongAxis14[0],first.z-dongAxis14[1])
  lateral+=Math.sign(lateral)*1.78*smooth(dongTaper14(s+lead))
 }
 // Blend the axis before applying the right/left offset.""")
    return engine
