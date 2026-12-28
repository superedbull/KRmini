"""Use one shared simulation clock for boarding, motion, following and drawing."""
from pathlib import Path

def markup(src):
    for before,after in [('약 5분 간격','약 25분 간격'),('번호별로 5분마다','번호별로 25분마다'),('구간을 5분 간격','구간을 25분 간격')]:
        src=src.replace(before,after)
    if '25분' not in src:raise ValueError('Check map bus notes')
    return src

def transform(engine):
    def put(mark,code):
        nonlocal engine
        if engine.count(mark)!=1:raise ValueError(mark[:90])
        engine=engine.replace(mark,code)
    put('const gap25=300,','const gap25=1500,')
    a=engine.index('function buses25(){')
    b=engine.index('function startLine25(',a)
    put(engine[a:b],Path(__file__).with_suffix('.js').read_text()+'\n')
    put('for(const v of r.pool)if(busPose25(v,simTime)', 'for(const v of r.pool)if(busPose25(v,simTime-(v.delay26||0))')
    put('playback25:true};busPose25(t,simTime)', 'delay26:0,playback25:true};busPose25(t,simTime)')
    put('if(!busPose25(v,simTime)||v.elapsed+.01<prevTime)', 'if(!busPose25(v,simTime-(v.delay26||0))||v.elapsed+.01<prevTime)')
    put(' if(motion){simTime+=dt*rate;cityFlow(dt*rate)}', ' if(motion){simTime+=dt*rate;cityFlow(dt*rate)}\n if(ready25)planTraffic26()')
    put(' routesInView()\n',' routesInView()\n beginTraffic26()\n')
    put('  carMesh(t)\n  if(!t.walk)registerVehicle25(t,2.17,.89)',
        '  if(!t.walk&&!joinTraffic26(t))'+('return' if 'const groundsS25=' in engine else 'continue')+'\n  carMesh(t)\n  if(!t.walk)registerVehicle25(t,2.17,.89)')
    if 'const groundsS25=' not in engine:
        put('  carMesh(t);registerVehicle25(t,2.17,.89)','  if(joinTraffic26(t)){carMesh(t);registerVehicle25(t,2.17,.89)}')
        put(" if(key==='buses'){openBus25();return}", """ if(key==='pyeonghwa-bridge'){
  prepareLines25()
  const r=byNumber25.get('2-4')?.find(r=>r.id==='ISB308090427')
  if(r){
   const bus={...r.pool[0],delay26:0,playback25:true,path:{name:'2-4번'},r:{...r,phase:190-simTime}}
   if(busPose25(bus,simTime)){enterMode('ride',bus);return}
  }
 }
 if(key==='buses'){openBus25();return}""")
    return engine
