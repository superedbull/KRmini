"""Iksan common bus terminal, at the existing Iksan-daero 52 footprint."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function terminalShop26(" in engine:
        return engine

    def before(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError("Check terminal anchor " + mark[:49])
        engine = engine.replace(mark, code + mark)

    # Preserve the footprint, floor registry, lot and tenant keys. The previous
    # generic 5.92 m shell buried the doors in the exaggerated hillside.
    before("const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])", """
{
 const terminal=D.buildings[13947]
 if(terminal[14]!=='평화동 247-6'||terminal[15]!=='운수시설'||terminal[13]!==6)throw Error('익산대로 52 확인')
 terminal[4]=18.8
 terminal[1]='익산시외고속버스터미널'
}
""")
    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text() + "\n")
    before("   surface(e,u,base+.015,w,h,storeGlass,.075)",
           "   if(i===13947&&j===1)return terminalShop26(meta,e,k,base)\n")
    before("  if(p.apt||p.fl!==1)continue", "  if(p.terminal26)continue\n")
    return engine
