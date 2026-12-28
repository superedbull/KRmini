"""Ma-dong, across the junction from Jungang-ro into Seodong-ro."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralSign35(" in engine:
        return engine

    def insert(anchor, text, before=False):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Check Central 35 anchor " + anchor[:72])
        engine = engine.replace(anchor, text+"\n"+anchor if before else anchor+"\n"+text)

    insert("   if(centralSign34(meta,face,j))return",
           "   if(centralSign35(meta,face,j))return")
    insert("  if(f&&+arg===435&&i===21410){a-=.92;e=.67;span=27;lift=5.4}",
           """  if(f&&+arg===199&&[21387,21453,21454,21469,21477,21478,20266].includes(i)){
   const side=sectionOf(pts,i===21453?3:i===20266?2:i===21477?3:[...plan[1].edges][0])
   x=side.x;z=side.z;a=Math.atan2(-side.dz,-side.dx)+.1;span=30;lift=3.9;e=.53
   if(i===21477){a+=.39;span=24;lift=3.4}
   if(i===21453){a-=.59;span=25;e=.55}
   if(i===20266){a+=.42;e=.41}
   if(i===21387||i===20266){span=22;lift=3.1}
   if(i===21454){x+=side.dx*4;z+=side.dz*4}
  }
  if(f&&+arg===435&&(i===21398||i===21399)){
   const n=D.buildings[21399][8]
   const c=sectionOf([[n[0],0,n[1]],[n[2],0,n[3]]],0)
   x=c.x;z=c.z;a=Math.atan2(-c.dz,-c.dx)-(i===21398?.071:0);span=24;lift=2.3;e=.58
  }""")
    insert("function* frontageDetail(",Path(__file__).with_suffix(".js").read_text(),True)
    return engine
