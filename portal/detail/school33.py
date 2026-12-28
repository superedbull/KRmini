"""Limit field paint, goals and activity to visible school grounds."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "const schoolAdjust33=" in engine:
        return engine
    marker = "function schoolGround(g,near,line,density){"
    stop = "function schoolWing(i,face,y,h,f){"
    player = "if(source!=='sky-layout'||!field||field[2]<62"
    if any(engine.count(x) != 1 for x in (marker, stop, player, "const schoolAdjust30=")):
        raise ValueError("Check school33 input")
    start, end = engine.index(marker), engine.index(stop)
    body = engine[start:end]
    if body.count("if(!field)continue") != 2:
        raise ValueError("Recheck school ground and goals")
    body = body.replace("if(!field)continue", "if(!field||field[5]==='courtyard')continue")
    engine = engine[:start] + Path(__file__).with_suffix(".js").read_text() + "\n" + body + engine[end:]
    return engine.replace(player, "if(source!=='sky-layout'||!field||field[5]==='courtyard'||field[2]<62")
