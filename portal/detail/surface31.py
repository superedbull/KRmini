"""Western surface access by the Jungang underpass, Iksan only."""
from pathlib import Path


def transform(engine):
    point = '["ISB308001233","송학사거리(송학동행정복지센터방면)",-4051.73,2289.07,0,"pin",-4051.73,2289.07,0]'
    pole = '["ISB308001233","송학사거리(송학동행정복지센터방면)",-4049.87,2283.82,.33983,"pole",-4051.73,2289.07,0]'
    anchor = "function busFloor26(x,z,id){"
    if engine.count(point) != 1 or engine.count(anchor) != 1 or "function songFloor31(" in engine:
        raise ValueError("Check Songhak surface and stop 1233 against the current Iksan source")
    source = Path(__file__).with_suffix(".js").read_text(encoding="utf-8")
    return engine.replace(point, pole).replace(anchor, source + "\n" + anchor)
