"""Two opposing Baesan-ro elevations, for the Iksan 25 street engine."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function frontBaesan26(" in engine:
        return engine

    def before(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError("Check Baesan-ro engine marker " + mark[:53])
        engine = engine.replace(mark, code + mark)

    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text() + "\n")
    before("   surface(e,u,base+.015,w,h,storeGlass,.075)",
           "   if(tenantBaesan26(meta,e,j,base))return\n")
    before(" if(p.siteText){", " if(p.baesan26==='noodles'){paintNoodles26(g,fill,textFit);return}\n")
    before("  if(p.apt||p.fl!==1)continue", "  if(p.baesan26)continue\n")
    return engine
