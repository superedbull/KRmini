"""Verified Sokcho street elevations, layered on the original footprints."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" not in engine:
        return engine

    def inject(marker, add):
        nonlocal engine
        if engine.count(marker) != 1:
            raise ValueError("Sokcho frontage anchor changed " + marker[:54])
        engine = engine.replace(marker, add + marker)

    inject(" box(x,y-.28,z,l,l*1.55,l,creamAsh,e.a)", " if(i!==11343){\n")
    inject(" let w=min(e.l*.8,16),h=min(2.22,b[4]*.26)", " }\n")
    inject("     const tenants=shops.filter(s=>s[0]===j&&s[1]===1)", "     if(i===7654&&j===5)continue\n")
    inject("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text() + "\n")
    inject("   surface(e,u,base+.015,w,h,storeGlass,.075)",
           "   if(sokShop26(meta,e,j,u,base,w,h))return\n")
    inject(" if(p.index===7654&&p.txt==='속초카츠')", """
 if(p.sok26==='vertical'){
  g.clearRect(0,0,1,1)
  Array.from(p.siteText).forEach((s,k)=>textFit(s,.5,(k+.5)/p.siteText.length,.94,.86/p.siteText.length,p.ink))
  return
 }
""")
    inject("  if(p.apt||p.fl!==1)continue", "  if(p.sok26)continue\n")
    return engine
