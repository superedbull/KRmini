"""Autonomous and manual control handoff for the single branded car."""
from pathlib import Path

def transform(engine):
    def patch(key,value):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check passing car '+key[:90])
        engine=engine.replace(key,value)
    anchor='function trafficSetup(){'
    patch(anchor,Path(__file__).with_suffix('.js').read_text()+'\n'+anchor)
    patch('\n}\nfunction placeCar(t,defer=false){','\n setupRock34()\n}\nfunction placeCar(t,defer=false){\n if(t.rock34){if(!t.manual34)poseRock34(t);return}')
    patch(' if(!roadRules.size)for(let t of traffic)if(!t.walk){',' if(!roadRules.size)for(let t of traffic)if(!t.walk&&!t.rock34){')
    patch(' for(let t of traffic){\n  let target=t.speed,walk=t.walk',' for(let t of traffic){\n  if(t.rock34)continue\n  let target=t.speed,walk=t.walk')
    patch('  if(t.walk||!t.near26||simTime-t.near26>.65)continue','  if(t.walk||t.rock34||!t.near26||simTime-t.near26>.65)continue')
    patch(' respectQueue()\n}', ' respectQueue()\n if(rockCar34&&!rockCar34.manual34)advanceRock34(rockCar34,dt)\n}')
    return engine
