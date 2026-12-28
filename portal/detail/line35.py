"""Add two measured Iksan links. Build before attaching the westbound tunnel."""
from pathlib import Path

def transform(engine):
    def patch(key,replacement):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check line35 '+key[:70])
        engine=engine.replace(key,replacement)
    patch('const sections32={',"""const sections32={
 eoyang:['ISB308000887','ISB308001005','어양공원 → 부영아파트'],
 sindong:['ISB308000897','ISB308000393','원광대학교병원 → 신동주민센터'],""")
    patch('function linePoint25(r,s){',Path(__file__).with_suffix('.js').read_text()+'\nfunction linePoint25(r,s){\n if(r.line35)return pointLine33(r.line35,s)')
    patch(' if(gunik79&&gunikEntry79)connectPassage28()', ' connectLine35()\n if(gunik79&&gunikEntry79)connectPassage28()')
    patch('.map(mouthLine34)', '.map(mouthLine34).map(mouthLine35)')
    return engine
