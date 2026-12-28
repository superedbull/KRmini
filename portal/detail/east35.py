"""Seodong-ro and the walls seen from the junction near 161."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function eastSign35(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check East 35 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(centralSign35(meta,face,j))return",
           "   if(eastSign35(meta,face,j))return")
    insert("  if(f&&+arg===435&&i===21410){a-=.92;e=.67;span=27;lift=5.4}",
           """  if(f&&+arg===199&&(i===20261||i===20264)){
   e=.45;lift=3.12;a-=.1;span=i===20264?29:28
   if(i===20264){x+=f.dx*11;z+=f.dz*11}
  }
  if(f&&+arg===199&&(i===30673||i===30676)){a-=.24;e=.44;span=25;lift=2.6}
  if(f&&+arg===433&&i===21463){e=.72;lift=3;a+=.23;span=20}
  if(f&&+arg===434&&i===21462){e=.51;span=28;lift=9.7;a-=.55}
  if(f&&+arg===222&&(i===20432||i===20282)){
   e=i===20282?.415:.609;span=i===20282?29:18;lift=i===20282?4.62:2.57;a-=.32
  }""")
    insert("function* frontageDetail(",Path(__file__).with_suffix(".js").read_text(),True)
    return engine
