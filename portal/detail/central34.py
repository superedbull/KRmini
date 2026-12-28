"""Ma-dong. Limit changes to the elevations in audit/central34.md."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralSign34(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Central 34 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(centralCorner33(meta,face,j))return",
           "   if(centralSign34(meta,face,j))return")
    insert("  if(f&&+arg===9&&i===21045){span=70;e=.57;a-=.115}",
           """  if(f&&+arg===419&&[21135,21356,21364,21371,21394].includes(i)){
   a-=.15;e=.54;span=31;lift=3.1
   if(i===21135||i===21356||i===21371){
    a+=i===21135?.52:i===21356?-.52:.23;e=.76;span=25
   }
  }
  if(f&&+arg===9&&i===21150){a-=.08;e=.54;span=23;lift=3.1}
  if(f&&+arg===434&&[21413,21464,21465,21466,21468].includes(i)){
   a-=.14;e=.785;span=30;lift=4.25
   if(i===21464){a+=.52;e=.99;span=17;lift=2.3}
  }
  if(f&&+arg===435&&i===21410){a-=.92;e=.67;span=27;lift=5.4}""")
    insert("function* frontageDetail(", Path(__file__).with_suffix(".js").read_text(), True)
    return engine
