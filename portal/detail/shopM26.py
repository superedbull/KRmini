"""Storefronts at Mokcheon-ro 12 and Gunik-ro 454 in Iksan."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function tenantM26(" in engine:
        return engine

    def before(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError("Check street marker " + mark[:53])
        engine = engine.replace(mark, code + mark)

    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text() + "\n")
    before("   surface(e,u,base+.015,w,h,storeGlass,.075)",
           "   if(tenantM26(meta,e,j,base))return\n")
    before("  if(p.apt||p.fl!==1)continue", "  if(p.storeM26)continue\n")
    return engine
