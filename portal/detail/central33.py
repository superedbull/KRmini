"""Ma-dong. Keep the registry keys, signs and random colour sequence stable."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralCorner33(" in engine:
        return engine

    def swap(anchor, text):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check central33 marker " + anchor[:64])
        engine = engine.replace(anchor, text)

    a = "   if(centralTenant31(meta,face,j))return"
    swap(a, a+"\n   if(centralCorner33(meta,face,j))return")
    a = "   if(i===21046){rand();continue}"
    swap(a, a+"\n   if(i===21045){rand();continue}")
    a = "  if(F.roofs[i]>=0)cap=roofColors[F.roofs[i]]"
    swap(a, a+"\n  if(i===20566)cap=swatch('407bab')\n  if(i===21045)cap=swatch('8998a1')\n  if(i===21145)cap=swatch('829882')\n  if(i===21073)cap=swatch('d4cfbf')")
    a = "const f=(i===21046&&+arg===419?[18]:"
    swap(a, "const f=(i===21045&&+arg===9?[6]:"+a.split("(",1)[1])
    a = "  if(f&&+arg===419&&(i===21130||i===21390)){a+=.14;e=.94}"
    swap(a, a+"\n  if(f&&+arg===9&&i===21045){span=70;e=.57;a-=.115}")
    a = "function* frontageDetail("
    swap(a, Path(__file__).with_suffix(".js").read_text()+"\n"+a)
    return engine
