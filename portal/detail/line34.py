"""Add Iksan route sections on existing roads after the previous links."""
from pathlib import Path

def transform(engine):
    def patch(key,replacement):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check line34 '+key[:70])
        engine=engine.replace(key,replacement)
    patch('const sections32={',"""const sections32={
 stadium:['ISB308000493','ISB308000600','은기리입구 → 종합경기장'],
 gold:['ISB308000986','ISB308000231','쌍방울 → 골드리버파크아파트'],
 busong:['ISB308000879','ISB308001345','부송동아아파트 → 부송중학교'],""")
    patch('function linePoint25(r,s){',Path(__file__).with_suffix('.js').read_text()+'\nfunction linePoint25(r,s){\n if(r.line34)return pointLine33(r.line34,s)')
    patch('if(gohAxis82&&gunik79&&gunikEntry79)connectLine33(true)','if(gohAxis82&&gunik79&&gunikEntry79)connectLine33(true)\n connectLine34()')
    patch('.map(paveLane28).map(paveLane29)', '.map(paveLane28).map(paveLane29).map(mouthLine34)')
    return engine
