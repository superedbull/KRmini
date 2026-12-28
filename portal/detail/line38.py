"""Buyeong 3 to Hanaro intersection. Leave the inbound turn unconnected."""
from pathlib import Path

def transform(engine):
    if 'function connectLine38(' in engine or 'const groundsS25=' in engine:
        return engine

    def patch(key, replacement):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check line38 '+key[:70])
        engine=engine.replace(key,replacement)

    patch(' formation24=null\n // Retain', ''' formation24=null
 if(!source&&heights13.count&&n===1665&&m===1529)gradeLine38(Y,X,Z,n,ax,az)
 // Retain''')
    patch(" const limit13=(i,j)=>", """ const limit13=(i,j)=>!source&&heights13.count&&X[i]>-725&&X[i]<-476&&Z[j]>-325&&Z[j]<-115&&(abs(X[i]+682.94-(Z[j]+134.23)*.1457)<10||abs(Z[j]+134.23+(X[i]+682.94)*.154)<10)?.003:""")
    patch('const sections32={',"""const sections32={
 buyongsouth:['ISB308000223','ISB308000103','부영3차아파트 → 하나로사거리'],""")
    patch('function linePoint25(r,s){',Path(__file__).with_suffix('.js').read_text()+"""
function linePoint25(r,s){
 if(r.line38){
  const q=r.line38
  return s>q.stop?linePoint25(q.b,s-q.stop+q.trim):pointLine33(q,max(0,s))
 }""")
    patch(' connectLine37()\n ready25=true', ' connectLine37()\n connectLine38()\n ready25=true')
    patch('.map(paveLine36)', '.map(paveLine36).map(paveLine38)')
    return engine
