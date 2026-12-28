"""Pedestrian attention, head/torso separation and safe sidewalk paths."""
from pathlib import Path

def transform(engine):
    def patch(key,value):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Review crowd anchor '+key[:50])
        engine=engine.replace(key,value)
    here=Path(__file__).parent
    marker='function person(x,z,a,distance,col,size=1,jog=false,rest=0,kind=jog?\'run\':\'casual\',id=0,ground,time=simTime){'
    code='const curbs34='+(here/'curbs34.json').read_text()+'\n'
    code+=(here/'face34.js').read_text()+'\n'+(here/'crowd34.js').read_text()
    patch(marker,code+'\n'+marker)
    patch('commuters33();queuePeople34();lawn33();neighbours34()','commuters33();queuePeople34();crowds34();lawn33();neighbours34()')
    key=' const p=pose33(distance,time,size,kind,id,jog,rest)'
    patch(key,key+"""
 const reaction=detail>14&&interest34(x,y,z,a,kind,id,simTime)
 if(reaction)notice34(p,reaction,id)""")
    patch(' const g=figure33(x,y,z,a,size,detail,slope,cross),',' let g=figure33(x,y,z,a,size,detail,slope,cross),')
    key=' const w=female?.169:.19'
    patch(key,""" if(reaction){
  g=figure33(x,y,z,a+reaction.twist,size,detail,slope,cross)
  ;({skinOf,oval,face,link,pt}=g)
 }
"""+key)
    patch(" if(kind==='phone'){\n  const [u,h,v]=arms[0].hand",""" if(reaction?.mood==='photo'&&reaction.amount>.19)photo34(g,p,reaction)
 else if(kind==='phone'){
  const [u,h,v]=arms[0].hand""")
    patch(" const turn=kind==='chat'?p.turn"," const idleTurn=kind==='chat'?p.turn")
    key=' const at=(u,h,v)=>{const d=u*cos(look)+h*sin(look)'
    patch(key,' const turn=reaction?mix(idleTurn,reaction.gaze,reaction.amount):idleTurn\n'+key)
    patch('oval(at(-.027,.065,0),.107*r','oval(at(-.027*r,.065*r,0),.107*r')
    a=engine.index('  for(const s of [-1,1]){\n   oval(at(.094*r,.009,s*.042)')
    b=engine.index('  if(old){',a)
    patch(engine[a:b],'''  if(reaction)expression34(g,at,r,shade,hair,id,reaction.mood,reaction.amount,reaction.side)
  else{
'''+engine[a:b]+'  }\n')
    patch('female=dress||!!(id%2)','female=dress||(id>=180000?hashUnit(id+45)<.5:!!(id%2))')
    patch("*(1-rest)+.898*rest+.004*sin(2*time+id)","*(1-rest)+.942*rest+.004*sin(2*time+id)")
    return engine
