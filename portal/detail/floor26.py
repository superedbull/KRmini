"""Use the rendered bridge triangles for Iksan buses, after clearI26."""
from pathlib import Path


def transform(engine):
    if "function busFloor26(" in engine or "const groundsS25=" in engine:
        return engine
    marker = "function linePoint25(r,s){"
    height = " t.y=altitude(x,z)+.034+(typeof overpassRise==='function'?overpassRise(x,z,id):0)"
    for text in [marker, height, "function originalBusI26(r,s){"]:
        if engine.count(text) != 1:
            raise ValueError("Iksan bridge alignment changed at " + text[:60])
    guide = Path(__file__).with_suffix(".js").read_text()
    return engine.replace(marker, guide + "\nfunction beforeDeck26(r,s){").replace(
        height, " placeBusFloor26(t,r,s,x,z,id)")
