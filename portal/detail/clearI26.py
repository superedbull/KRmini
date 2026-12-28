"""Iksan road/corridor and bus lane corrections following lane25."""
from pathlib import Path

def transform(engine):
    def replace(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Iksan bus geometry changed: '+old[:50])
        engine=engine.replace(old,new)
    helper=Path(__file__).with_suffix('.js').read_text()
    incoming='function linePoint25(r,s){'
    replace(incoming,helper+'\nfunction originalBusI26(r,s){')
    marker='const paintedRoads52=typeof runs91!==\'undefined\'&&runs91?previous91.map(runs91.surface):previous91'
    replace(marker,marker.replace('paintedRoads52','sourcesI26')+'\nconst paintedRoads52=sourcesI26.map(roadI26)')
    replace('function along(route,s,lateral=0,vehicle=false){','''function along(route,s,lateral=0,vehicle=false){
 const p=sourceAlongI26(route,s,lateral,vehicle)
 if(!route.walk&&(((route.name==='익산대로'||route.name==='배산로')&&route.w>=12.8)||route.id===771||route.id===827)&&p[0]<-2880&&p[1]>260&&p[1]<2650){
  const d=westI26(p[0],p[1])
  if(d){const a=p[2],dx=cos(a),dz=sin(a)
   p[2]=Math.atan2(dz,dx+d-westI26(p[0]+dx,p[1]+dz))
   p[0]-=d
  }
 }
 return p
}
function sourceAlongI26(route,s,lateral=0,vehicle=false){''')
    return engine
