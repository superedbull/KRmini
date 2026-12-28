from pathlib import Path

def transform(engine):
    if 'function coachYard27(' in engine:
        return engine
    mark="  sign('승차장',0,beam"
    key=" if(key.startsWith('terminal-in-')"
    button="    add(more,'button','익산시외고속버스터미널 보기')"
    assert all(engine.count(s)==1 for s in (mark,key,button,'function terminal26('))
    return (engine.replace('function terminal26(',Path(__file__).with_suffix('.js').read_text()+'\nfunction terminal26(')
            .replace(mark,'  coachYard27(e)\n'+mark)
            .replace(key," if(key==='coach-yard'){focusScene([key,'익산 터미널 승차장과 주차장',-3745,3431,-1.36,.823,78,108,7,840],true);return}\n"+key)
            .replace(button,"    add(more,'button','고속버스 승차장과 주차장').onclick=()=>{$('busDialog25').close();if(location.hash==='#coach-yard')openingView();else location.hash='coach-yard'}\n"+button))
