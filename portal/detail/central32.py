"""Central-ro, Ma-dong. Only the five geolocated fronts in audit/central32.md."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralWorks32(" in engine:
        return engine

    def after(anchor, text):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Jungang-ro 32 marker " + anchor[:60])
        engine = engine.replace(anchor, anchor + "\n" + text)

    # 4240 remains in the registry. This elevation shows a medical directory,
    # not a glass retail shop with the registered foundation's name.
    after("   if(centralTenant31(meta,face,j))return",
          "   if(i===20602&&j===3&&meta.idStore===4240)return")
    after("  if(F.roofs[i]>=0)cap=roofColors[F.roofs[i]]",
          "  if(i===20558||i===20559||i===20560||i===20514)cap=swatch('407bab')")
    anchor = "function* frontageDetail("
    if engine.count(anchor) != 1:
        raise ValueError("Check Jungang-ro 32 entry")
    return engine.replace(anchor, Path(__file__).with_suffix(".js").read_text()+"\n"+anchor)
