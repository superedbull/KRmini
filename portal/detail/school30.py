"""Constrain pitch paint and shared goal coordinates to clear playing space."""
from pathlib import Path


def transform(engine):
    start = "function schoolGround(g,near,line,density){"
    north = "const field=[-1232,990.7,-1175,990.7,-1169,995"
    source = Path(__file__).with_suffix(".js").read_text(encoding="utf-8")
    if engine.count(start) != 1 or engine.count(north) != 1 or "const schoolAdjust30=" in engine:
        raise ValueError("Recheck school layout or duplicate school30")
    engine = engine.replace(start, source + "\n" + start)
    return engine.replace(north, "const field=[-1232,990.7,-1175,schoolAdjust30?991.05:990.7,-1169,995")
