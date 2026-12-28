"""Photo-checked Iksan-daero storefronts by the bus terminal."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function tenant27(" in engine:
        return engine

    def before(mark, code):
        nonlocal engine
        if engine.count(mark) != 1:
            raise ValueError("Check Iksan-daero marker " + mark[:55])
        engine = engine.replace(mark, code + mark)

    before("const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])", """
{
 // Two glazed storeys on the licensed 1st and 2nd floors, plus the
 // recessed high-level dark cladding seen above them.
 const cafe=D.buildings[13933]
 if(cafe[14]!=='평화동 236-2'||cafe[13]!==6)throw Error('익산대로 58-3 확인')
 cafe[4]=10.85
 cafe[5]=2
 const hotel=D.buildings[13903]
 if(hotel[14]!=='평화동 231-5'||hotel[13]!==8)throw Error('익산대로 57 확인')
 hotel[4]=23.05
 hotel[5]=7
}
""")
    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text() + "\n")
    before("   if(tenantM26(meta,e,j,base))return", "   if(tenant27(meta,e,j,base))return\n")
    before("  if(p.storeM26)continue", "  if(p.streetShop27)continue\n")
    before(" if(p.siteText){g.clearRect(0,0,1,1);", """
 if(p.ediya27||p.motel27){
  fill(0,0,1,1,p.bg)
  g.save()
  g.setTransform(1,0,0,1,0,0)
  g.translate(R*.5,R*.5)
  g.rotate(PI/2)
  g.fillStyle=p.ink
  g.font='bold '+Math.round(R*.495)+'px sans-serif'
  g.textAlign='center'
  g.textBaseline='middle'
  g.fillText(p.siteText,0,0,R*.896)
  g.restore()
  return
 }
""")
    # Consume the generic retail band's colour choice even on the former
    # terminal. This leaves every following building's seed unchanged.
    before("   let y1=y-h+2.7\n   let a=face.map", "   if(i===13935){rand();continue}\n")
    # The frontage registry links 13935 to the side street. Frame the
    # photographed west elevation while preserving its source road key.
    old = "const f=[...plan[1].edges].filter(j=>pts[j])"
    if engine.count(old) != 1:
        raise ValueError("Check street camera selector")
    engine = engine.replace(old, "const f=(i===13935?[4]:[...plan[1].edges]).filter(j=>pts[j])")
    return engine
