"""Eastward extension of the Iksan Jungang-ro storefront survey."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralTenant29(" in engine:
        return engine

    def before(anchor, patch):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Jungang-ro 29 marker " + anchor[:60])
        engine = engine.replace(anchor, patch + "\n" + anchor)

    before("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text())
    before("   if(centralTenant28(meta,face,j))return", "   if(centralTenant29(meta,face,j))return")
    before("  if(p.streetShop27)continue", "  if(p.central29)continue")
    # Preserve the old PRNG sequence, removing a random ribbon at the bank.
    before("   if(i===13935){rand();continue}", "   if(i===12851){rand();continue}")
    # The pavement, bank and neighbouring sign identify the opposite wall.
    marker = "const f=(i===12603?[1]:"
    if engine.count(marker) != 1:
        raise ValueError("Check Jungang-ro 29 tour key")
    return engine.replace(marker, "const f=(i===12879?[0]:i===12603?[1]:")
