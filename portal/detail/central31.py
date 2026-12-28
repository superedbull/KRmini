"""Photographically identified frontage details on both sides of Jungang-ro."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralTenant31(" in engine:
        return engine

    def before(anchor, patch):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Jungang-ro 31 marker " + anchor[:58])
        engine = engine.replace(anchor, patch + "\n" + anchor)

    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text())
    before("   if(centralTenant30(meta,face,j))return", "   if(centralTenant31(meta,face,j))return")
    before("  if(p.central30)continue", "  if(p.central31)continue")
    before("   if(i===12905){rand();continue}", "   if(i===21046){rand();continue}")
    marker = "const f=(i===12879?[0]:"
    if engine.count(marker) != 1:
        raise ValueError("Check Jungang-ro 31 tour")
    anchor = "  if(f){x=f.x;z=f.z;a=Math.atan2(-f.dz,-f.dx)+.24}"
    if engine.count(anchor) != 1:
        raise ValueError("Check Jungang-ro 31 angle")
    engine = engine.replace(anchor, anchor + "\n  if(f&&+arg===419&&(i===21130||i===21390)){a+=.14;e=.94}")
    return engine.replace(marker, "const f=(i===21046&&+arg===419?[18]:i===12879?[0]:")
