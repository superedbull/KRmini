"""Observed street facades off Seodong-ro in Juhyeon-dong and Dongsan-dong."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function eastSign38(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check east38 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(eastSign37(meta,face,j))return",
           "   if(eastSign38(meta,face,j))return")
    insert("  if(f&&+arg===203&&i===21359){span=17;lift=3.12;e=1.01;a-=.682}",
           """  if(f&&+arg===202&&i===15839){span=22;lift=4.1;e=.47;a+=.22}
  if(f&&+arg===201&&(i===15818||i===16035)){span=18;lift=3.6;e=.72;a-=.52}
  if(f&&+arg===203&&[16010,16011,16023,16036,16037,16038,16039,16042,16043,16044].includes(i)){
   span=i===16023?29:16;lift=D.buildings[i][4]*.43;e=i===16023?.84:.73;a+=.45
  }
  if(f&&+arg===206&&[19810,19813,19815,19821,19823,19825,19827].includes(i)){
   span=17;lift=3.15;e=.58;a+=.31
  }""")
    insert("function* frontageDetail(",Path(__file__).with_suffix(".js").read_text(),True)
    return engine
