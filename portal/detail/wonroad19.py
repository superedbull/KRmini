"""Replace only the southern approach of the existing Iksan-daero 31-gil split."""
from pathlib import Path

def transform(engine):
    def once(anchor,value):
        nonlocal engine
        if engine.count(anchor)!=1:raise ValueError('Check R2658 anchor '+anchor)
        engine=engine.replace(anchor,value)
    data=Path(__file__).with_suffix('.json').read_text().strip()
    once(' return {main,branch,guide}\n})()',""" const approach19=sindong19&&sindongQuery18.get('wonroad19')!=='0'?"""+data+""":null
 if(approach19){
  const {before,car,south,north}=approach19
  if(!same(D.roads[2658][2].slice(0,16),before)||!same(ST.routes[720][4],car)||CLEAR.traffic[720])throw Error('Check Iksan-daero 31-gil')
  guide[720]=[south,Array(south.length/2-1).fill(.2)]
  const through=north.concat(main.slice(2,8))
  guide[721]=[through,Array(through.length/2-1).fill(.22)]
 }
 return {main,branch,guide,approach19}
})()""")
    once('if(b.id===2658)return [piece(b.a.slice(0,16)),piece(sinGate74.main,true),piece(b.a.slice(28))]',"""if(b.id===2658){
  const p=sinGate74.approach19
  const south=p?{...piece(p.after,true),w:3.65,profile:p.profile,approach19:true}:piece(b.a.slice(0,16))
  return [south,piece(sinGate74.main,true),piece(b.a.slice(28))]
 }""")
    once('sinPaint74&&near({x:-3290,z:-1265,u:-3100,v:-1010})?',"""sinPaint74&&(near({x:-3290,z:-1265,u:-3100,v:-1010})||
   sinGate74.approach19&&near({x:-3180,z:-1030,u:-3050,v:-610}))?""")
    key='  if((b.id===2272||b.id===2274)&&b.profile){'
    once(key,"""  if(b.approach19){street(b.a,b.w,b.profile,0,'#949992');continue}
"""+key)
    # Offset locally at both ends so the other driver may wait clear.
    key='  let cap=max(0,min(a.bound,a.start+(s-a.s)*.24,a.end+(a.s+a.l-s)*.24))'
    once(key,key+"""
  if(route.id===720&&sinGate74?.approach19)cap=.2+.77*smooth(clamp((13-min(s,route.len-s))/7,0,1))""")
    key='sindong19?.guides[route.id]||'
    once(key,key+'sinGate74?.approach19&&(route.id===720||route.id===721)||')
    key=' let [x,z,a,blocked]=along(t.path,s,t.shift,true);'
    once(key,""" if(t.path.id===720&&sinGate74?.approach19){
  const clock=(simTime*t.speed+61)%(2*d)
  const phase=clock%d,h=min(phase,d-phase)
  const tween=h>6?h:h*(h/6)*(2-h/6)
  const progress=phase<=d*.5?tween:d-tween
  s=t.sign>0?(clock<d?progress:0):(clock<d?d:d-progress)
 }
"""+key)
    return engine
