"""Use the existing rider and clock for both halves of the joined corridors."""
from pathlib import Path

def transform(engine):
    if 'function rideSection32(' in engine or 'const groundsS25=' in engine:
        return engine
    for key,addition in [
        ('function rideSong31(no,east){',Path(__file__).with_suffix('.js').read_text()+'\n'),
        (" if(key.startsWith('songhak-')", """ if(key.startsWith('section-')&&rideSection32(...key.slice(8).split('_')))return
"""),
        ("    if(r.song31)add(more,'button',", """    for(const [name,[from,to,label]] of Object.entries(sections32)){
     if(st.some((q,i)=>q[2]===from&&st[i+1]?.[2]===to))
      add(more,'button',label+' 탑승').onclick=()=>rideSection32(name,no)
    }
""")]:
        if engine.count(key)!=1:
            raise ValueError('Recheck Iksan ride buttons '+key)
        engine=engine.replace(key,addition+key)
    return engine
