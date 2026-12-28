"""Connect both surface approaches of Songhak Junction without entering the cut."""
from pathlib import Path

def markup(src):
    for name in ('bus','gaps','stops','roster'):
        src=src.replace('audit/'+name+'30.csv','audit/'+name+'31.csv')
    return src.replace('기안아파트 구간</a>','기안아파트 구간</a> · <a href="../audit/song31.csv" download>송학사거리 구간</a>')

def transform(engine):
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a[:120])
        engine=engine.replace(a,b)
    if engine.count('4480000')!=2:raise ValueError('CPU budget')
    engine=engine.replace('4480000','4520000')
    patch(' ready25=true\n}', ' if(gunik79&&gunikEntry79)connectSong31()\n ready25=true\n}')
    patch('function busPose25(t,time){',Path(__file__).with_suffix('.js').read_text()+'\nfunction busPose25(t,time){')
    patch('function linePoint25(r,s){','''function linePoint25(r,s){
 if(r.song31)return songPoint31(r,s)''')
    patch('function placeBusFloor26(t,r,s,x,z,id){','''function placeBusFloor26(t,r,s,x,z,id){
 if(r.song31&&s>=r.song31.start&&s<=r.song31.end){
  t.y=songFloor31(x,z,id)+.034
  t.slope=(songFloor31(...linePoint25(r,s+3.2))-songFloor31(...linePoint25(r,s-3.2)))/6.4
  return
 }''')
    patch("    if(r.link28)add(more,'button',","""    if(r.song31)add(more,'button','송학사거리 지상 차로 · '+(r.song31.east?'고현로 방면':'군익로 방면')).onclick=()=>rideSong31(no,r.song31.east)
    if(r.link28)add(more,'button',""")
    key=" if(key==='coach-yard'){"
    patch(key,""" if(key.startsWith('songhak-')&&rideSong31(key.split('_')[1],key.startsWith('songhak-east_')))return
"""+key)
    patch(" if(near({x:-4135,z:2220,u:-3985,v:2315})){",""" if(near({x:-3989,z:2274,u:-3950,v:2323})){
  start(gunikEntry79.west)
  for(const ring of corners31)fill(ring,asphalt)
  g.restore()
 }
 if(near({x:-4135,z:2220,u:-3985,v:2315})){""")
    return engine
