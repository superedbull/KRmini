"""Iksan extensions to Bupyeong and turns at northern Gohyeon-ro."""
from pathlib import Path

def transform(engine):
    def patch(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check line33 '+old[:60])
        engine=engine.replace(old,new)
    patch('function linePoint25(r,s){',Path(__file__).with_suffix('.js').read_text()+'\nfunction linePoint25(r,s){\n if(r.line33)return pointLine33(r.line33,s)')
    patch(' if(palWing84)connectGian30()', ' if(gohAxis82)connectLine33(false)\n if(palWing84)connectGian30()')
    patch(' if(gunik79&&gunikEntry79)connectSong31()', ' if(gunik79&&gunikEntry79)connectSong31()\n if(gohAxis82&&gunik79&&gunikEntry79)connectLine33(true)')
    return engine
