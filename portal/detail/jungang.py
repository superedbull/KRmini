"""Jungang-ro service alley. Register immediately after iksan_roads."""
import json
from pathlib import Path


def transform(engine):
    plan = json.loads(Path(__file__).with_name('jungang13.json').read_text())

    def once(key, updated):
        nonlocal engine
        if engine.count(key) != 1:
            raise ValueError('Recheck Jungang-ro correction hook ' + key)
        engine = engine.replace(key, updated, 1)

    roads = 'for(const [id,p] of Object.entries(alignment8.paths)){'
    # Inject before the shared original-coordinate and width guards.
    patch = json.dumps(plan['paths'], ensure_ascii=False, separators=(',', ':'))
    once(roads, """
const jungang13=new URLSearchParams(location.search).get('jungang13')!=='0'
if(jungang13)for(const [id,p] of Object.entries(""" + patch + """)){
 if(alignment8.paths[id])throw Error('Duplicate R'+id)
 alignment8.paths[id]=p
}
""" + roads)
    # Only the identified awning, planter and patron are close to the lane.
    hook = 'if(r>0&&p.index===26664&&id===7726)r=-.15'
    once(hook, hook+'\n     if(jungang13&&r>0&&p.index===12602&&id===5146)r=-.23')
    once('let [x,z]=at(p.w*.39,.53),y=altitude(x,z)',
         'let [x,z]=jungang13&&p.index===12603&&id===7983?at(p.w*.26,.31):at(p.w*.39,.53),y=altitude(x,z)')
    patron = '1.56+.13*sin(t)+.32*(index%3)-stop*.51'
    once(patron, 'patronOffset13(p,index,t,stop)')
    once('function errands(){', '''function patronOffset13(p,index,t,stop){
 if(jungang13&&p.index===12602&&index===5146)return .51+.045*sin(t)-stop*.12
 return 1.56+.13*sin(t)+.32*(index%3)-stop*.51
}
function errands(){''')
    # R1480 is a checked input to the portal. Follow the final R2241
    # segment in the same local frame without changing the host road.
    drive = "fill([-63.48,7.5,-63.25,12.6,-59.95,12.6,-60.18,7.5],'#969991')"
    once(drive, """let mouth13
  if(jungang13){
   const {after:a,oldWidth}=alignment8.paths[2241]
   const frame=gunikEntry79.east
   const [s,t]=frame.to(...a.slice(-4,-2)),[u,v]=frame.to(...a.slice(-2))
   const m=(u-s)/(v-t),half=oldWidth*.5*hypot(1,m)
   const low=s+(7.5-t)*m,high=s+(12.6-t)*m
   fill([low-half,7.5,high-half,12.6,high+half,12.6,low+half,7.5],'#969991')
   // Intersect the existing white edge stripe with the sides of the alley.
   const k=(11.29-8.44)/23,h=(low+m*(8.44-7.5+85*k))/(1-m*k)
   const margin=(half+hair)/(1-m*k)
   mouth13=[h-margin,h+margin].map(d=>[d,8.44+(d+85)*k])
  }else """ + drive)
    stripe = 'stroke([-85,8.44,-62,11.29,-15.4,11.29],white)'
    once(stripe, """if(mouth13){
   stroke([-85,8.44,...mouth13[0]],white)
   stroke([...mouth13[1],-62,11.29,-15.4,11.29],white)
  }else """ + stripe)
    return engine
