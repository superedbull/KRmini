"""Street elevations around Jungang-ro in Ma-dong."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function eastSign37(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check East 37 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(eastSign36(meta,face,j))return",
           "   if(eastSign37(meta,face,j))return")
    insert("  if(f&&+arg===435&&i===21410){a-=.92;e=.67;span=27;lift=5.4}",
           """  if(f&&+arg===429&&[20897,20898,20899,20905,20906,20909,20910,20931,20932].includes(i)){
   span=i===20932?24:18;lift=i===20932?5:i===20910||i===20906?1.89:3.38;e=.437;a+=i===20932?.62:-.26
  }
  if(f&&+arg===430&&i===20934){span=18;lift=4.26;e=.5;a+=.36}
  if(f&&+arg===199&&[21347,21349,21373].includes(i)){
   span=i===21347?21:16;lift=3.14;a+=i===21347?.254:-.43;e=i===21349?.88:.52
  }
  if(f&&+arg===203&&i===21359){span=17;lift=3.12;e=1.01;a-=.682}
  if(f&&+arg===435&&(i===21414||i===21420)){
   span=i===21414?21:14;lift=i===21414?4.29:2.04;e=.52;a+=.31
  }""")
    insert("function* frontageDetail(",Path(__file__).with_suffix(".js").read_text(),True)
    return engine
