"""Photographically identified frontage details on both sides of Jungang-ro."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralTenant30(" in engine:
        return engine

    def before(anchor, patch):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Jungang-ro 30 marker " + anchor[:58])
        engine = engine.replace(anchor, patch + "\n" + anchor)

    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text())
    before("   if(centralTenant29(meta,face,j))return", "   if(centralTenant30(meta,face,j))return")
    before("  if(p.central29)continue", "  if(p.central30)continue")
    # No random commercial belt around the education building. Preserve the
    # generator sequence for all of the buildings that follow.
    before("   if(i===12851){rand();continue}", "   if(i===12905){rand();continue}")
    before(" if(p.civic24){", " if(p.blade30){paintBlade30(p,g,R);return}")
    return engine
