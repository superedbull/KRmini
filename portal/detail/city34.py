"""Extend the existing jointed pedestrian rig in Iksan only."""
from pathlib import Path

def transform(engine):
    def patch(a,b):
        nonlocal engine
        assert engine.count(a)==1,a
        engine=engine.replace(a,b)
    marker='function stroll(w){'
    patch(marker,Path(__file__).with_suffix('.js').read_text()+'\n'+marker+"""
 if(w.path.n==='산책로'&&hypot(w.path.cx+905,w.path.cz+210)<1)return skater34(w)""")
    patch("const seated=kind==='seated'","const seated=kind==='seated'||kind==='chat'")
    patch('return {hip,sway,spine,cycle,look,crank,roll,arms,legs}',"""const pose={hip,sway,spine,cycle,look,crank,roll,arms,legs}
 return kind==='skate'?glide34(pose,distance,size,id):dailyPose34(pose,kind,id,time,rest)""")
    patch("active=kind==='aero'||jog","active=kind==='aero'||kind==='skate'||jog")
    patch("!['bike','family','aero'].includes(kind)","!['bike','family','aero','skate','chat','seated'].includes(kind)")
    key='const bike=kind===\'bike\',mini=detail<17,medium=detail>=26'
    patch(key,key+"""
 if(kind==='skate')pads34(g,p,distance/size)
 if(kind==='coffee'||kind==='shop')carry34(g,p,kind,id)""")
    patch("const turn=kind==='seated'?","const turn=kind==='chat'?p.turn:kind==='seated'?")
    patch("if(bike||jog&&id%3===2){","""if(kind==='skate'){
  oval(at(-.013,.093,0),.149,.106,.13,id%2?white:C[21])
  for(const s of [-1,1]){
   link(at(.01,.091,s*.106),at(.024,-.118,s*.067),.009,.007,nightBlue)
   if(fine)oval(at(.019,.179,s*.048),.064,.011,.014,slate,7)
  }
 }else if(bike||jog&&id%3===2){""")
    patch("\n clearLane33()","\n clearLane33();clearTrack34()")
    patch(" commuters33();lawn33()"," commuters33();lawn33();neighbours34()")
    patch('function visitLife33(key){',"""Object.assign(lifeLabels33,places34)
function visitLife33(key){""")
    patch('function lifeCamera33(dt){',"""function lifeCamera33(dt){
 if(Object.hasOwn(places34,eye.life33))return localCamera34(eye.life33,dt)""")
    patch('||!showObject(p.x,p.z,6))continue',')continue')
    patch("   person(u,v,angle-PI/2+.11*sin(t),","   if(showObject(u,v,2.4))person(u,v,angle-PI/2+.11*sin(t),")
    i=engine.index('  let t=(simTime+phase)%24,dir=t<12?1:-1',engine.index('function errands(){'))
    patch(engine[i:engine.index('  if(index%7===0)',i)],"""  const {x,z,a,distance,stop,kind,t,hold}=outing34(o,simTime)
  if(showObject(x,z,2.4))person(x,z,a,distance,col,size,false,stop,kind,index,undefined,kind==='coffee'?hold:t)
""")
    # Support the seated hips on the top slat and keep the backrest
    # behind the shoulders. Use the same seat origin as parkFurniture.
    patch('const hip=seated?.652:',"const hip=kind==='chat'?.661:seated?.652:")
    patch("if(kind==='family'||kind==='jacket'||old){","if(kind==='family'||kind==='jacket'||kind==='chat'||kind==='coffee'||old){")
    patch("kind==='jacket'||kind==='family'||(season","kind==='jacket'||kind==='family'||kind==='chat'||(season")
    patch("  box(x,y+.5,z,2.01,.12,.58,wood,angle)\n  box(x-.29*sin(angle),y+.61,z+.29*cos(angle),2.01,.44,.09,walnut,angle)", """  for(let k=-2;k<=2;k++){
   const v=k*.12
   box(x-v*sin(angle),y+.55,z+v*cos(angle),2.01,.07,.108,k%2?walnut:wood,angle)
  }
  for(let k=0;k<3;k++){
   const v=.286+.021*k
   box(x-v*sin(angle),y+.688+.141*k,z+v*cos(angle),2.01,.117,.061,k===1?wood:walnut,angle)
  }
  for(let j of [-.83,.83]){
   const u=x+cos(angle)*j,v=z+sin(angle)*j
   box(u-.344*sin(angle),y+.5,v+.344*cos(angle),.052,.55,.049,inkStone,angle)
   box(u,y+.496,v,.056,.064,.701,inkStone,angle)
  }""")
    # Upper-body sway can lag a step, but the leading hand must always
    # correspond to the opposite foot. Share the signed lead with the
    # instanced shader, which rotates arms opposite to its own legs.
    patch(" const swing=TAU*(phase-(run?.18:.30)),cycle=cos(swing)*(1-rest)", """ const swing=TAU*(phase-(run?.18:.30))
 const feet=[foot33(phase+.5,stride,run,rest),foot33(phase,stride,run,rest)]
 const cycle=lead34(feet[0][0],feet[1][0],stride)""")
    patch("let [u,h,tilt]=foot33(phase+offset,stride,run,rest)","let [u,h,tilt]=feet[side<0?0:1]")
    patch("const q=side*cycle,offset=side<0?.5:0,origin=","const q=side*cycle,origin=")
    patch("const beat=cos(TAU*(distance/(stride33(kind,jog)*size)+id*.374-(jog?.18:.30)))","""const stride=stride33(kind,jog),phase=distance/(stride*size)+id*.374
  const beat=lead34(foot33(phase+.5,stride,jog,0)[0],foot33(phase,stride,jog,0)[0],stride)""")
    patch("const pitch=(run?-1.02:-.469)*q-(run?.24:.108)+.043*sin(swing*2)", """const pitch=(run?-.91:old?-.32:-.413)*q-(run?.47:.151)+.031*sin(swing*2)*(1-rest)""")
    patch("const reach=pitch+(run?1.46:.365+.166*abs(q)+.101*sin(swing)*side)","const reach=pitch+(run?1.37:.324+.136*abs(q))")
    patch("else if(old&&side===1)hand=[.256-.178*q,.875+.05*sin(swing),.297]","else if(old)hand=[.174-.203*q,.866+(side===1?.038:.019)*abs(q),side*.297]")
    patch("const ground=[hand[0]-.027,.016+.054*max(0,sin(distance*TAU/(size*.97)+id*.374*TAU-1.88)),hand[2]+.04]","const ground=[.148+legs[0].foot[0],.016+.48*(legs[0].foot[1]-.085),hand[2]+.04]")
    patch("1.08+rand()*.38:bus?9:", "streetPace34(traffic.length,rand()):bus?9:")
    patch("kind==='senior'?.88:kind==='phone'?1.026:1.34","kind==='senior'?1.015:kind==='phone'?1.15:1.44")
    # Keep the family and senior on the same clock along the shared path.
    patch(" const [kind,id,r,v,start]=row,L=71,c=PI*r"," const [kind,id,r,speed,start]=row,L=71,c=PI*r,v=speed===1.16?1.31:speed")
    return engine
