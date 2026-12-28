"""Bind contiguous public stops using the existing Jungang underpass."""
from pathlib import Path

def transform(engine):
    def patch(before,after):
        nonlocal engine
        assert engine.count(before)==1,before
        engine=engine.replace(before,after)
    patch(' ready25=true\n}', ' if(gunik79&&gunikEntry79)connectPassage28()\n ready25=true\n}')
    patch('function busPose25(t,time){', Path(__file__).with_suffix('.js').read_text()+'\nfunction busPose25(t,time){')
    patch('function placeBusFloor26(t,r,s,x,z,id){','''function placeBusFloor26(t,r,s,x,z,id){
 if(r.link28&&onLink28(r,s)){
  t.y=surface28(r,s)+.034
  t.slope=(surface28(r,s+3.2)-surface28(r,s-3.2))/6.4
  return
 }''')
    patch('function chaseBus26(v,dt){','''function chaseBus26(v,dt){
 if(v.r.link28&&chasePortal28(v))return true''')
    patch('function linePoint25(r,s){','''function linePoint25(r,s){
 if(r.link28)return routePoint28(r,s)''')
    patch(" if(key==='coach-yard'){", """ if(key.startsWith('passage-')&&boardPassage28(...key.slice(8).split('_')))return
 if(key==='coach-yard'){""")
    patch('    const st=r.stops\n    add(more,', '''    const st=r.stops
    if(r.link28)add(more,'button','중앙지하차도 · '+(r.link28.east?'익산역 방면':'송학동 방면')).onclick=()=>boardPassage28(no,r.link28.east?'east':'west')
    add(more,''')
    return engine
