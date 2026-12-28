"""Extend both outside sections of Jinheung circular route 31."""
from pathlib import Path


def transform(engine):
    if 'function connectLine37(' in engine or 'const groundsS25=' in engine:
        return engine

    def patch(key, replacement):
        nonlocal engine
        if engine.count(key) != 1:
            raise ValueError('Check line37 ' + key[:70])
        engine = engine.replace(key, replacement)

    patch(' const limit13=(i,j)=>', ''' if(!source&&heights13.count&&n===1665&&m===1529)gradeLine37(Y,X,Z,n,ax,az)
 const limit13=(i,j)=>!source&&heights13.count&&X[i]>-3870&&X[i]<-3698&&Z[j]>3235&&Z[j]<3500&&
  abs(X[i]+3784.95+(Z[j]-3348.29)*.535)<26 ? .003:''')
    patch('const sections32={', """const sections32={
 termin:['ISB308000320','ISB308000159','평화동행정복지센터 → 시외 · 고속버스터미널'],
 termout:['ISB308000893','ISB308000322','시외 · 고속버스터미널 → 평화동행정복지센터'],""")
    patch('function linePoint25(r,s){', Path(__file__).with_suffix('.js').read_text()
          + '\nfunction linePoint25(r,s){\n if(r.line37)return pointLine33(r.line37,max(0,s))')
    patch(' connectLine34()\n ready25=true', ' connectLine34()\n connectLine37()\n ready25=true')
    return engine
