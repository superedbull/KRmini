"""Observed elevations in the lanes off Seodong-ro and Jungang-ro."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function eastSign36(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check East 36 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(eastSign35(meta,face,j))return",
           "   if(eastSign36(meta,face,j))return")
    insert("  if(f&&+arg===435&&i===21410){a-=.92;e=.67;span=27;lift=5.4}",
           """  if(f&&+arg===203&&(i===21372||i===21388)){
   const s=sectionOf(pts,i===21372?3:2)
   x=s.x;z=s.z;a=Math.atan2(-s.dz,-s.dx)+(i===21372?.43:.981)
   span=i===21372?20:15;lift=i===21372?3.3:2.05;e=i===21372?.48:.599
  }
  if(f&&+arg===222&&[21479,21482,21484,21486].includes(i)){
   span=26;lift=3.77;a-=.54;e=.655
   if(i===21484){span=22;lift=5.3;a+=.72;e=.71}
  }
  if(f&&+arg===199&&(i===21432||i===21433)){
   span=21;lift=i===21433?1.94:3.42;e=i===21433?.742:.854;a+=i===21433?-.96:-1.074
  }
  if(f&&+arg===435&&[20429,20430,20431,21443,21445,21447].includes(i)){
   span=21;lift=i===21443?2.25:3.82;e=.695;a-=.41
   if(i>21000){e=.896;a+=.772;span=i===21443?17:19}
  }""")
    insert("function* frontageDetail(",Path(__file__).with_suffix(".js").read_text(),True)
    return engine
