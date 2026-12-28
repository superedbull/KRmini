from pathlib import Path

def transform(engine):
    def put(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a)
        engine=engine.replace(a,b)
    put('function brake26(t,q){',Path(__file__).with_suffix('.js').read_text()+'\nfunction brake26(t,q){')
    put('||cos(t.a-q.a)<.81)return false', ''')return false
 if(cos(t.a-q.a)<.81){
  const ratio=crossing27(t,q)
  t.rate26=min(t.rate26,ratio)
  return t.rate26===0
 }''')
    put('prev=t.elapsed\n  if(!busPose25','prev=t.elapsed,oldS=t.s\n  if(!busPose25')
    put('  busesNow26.push(t)','''  t.speed27=t.stopped?0:step&&oldS!=null&&t.s>=oldS?min(16,(t.s-oldS)/step):9.25
  busesNow26.push(t)''')
    return engine
