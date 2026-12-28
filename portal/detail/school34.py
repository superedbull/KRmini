"""Retain Palbong's narrow rim when the pitch centre moves."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "const schoolAdjust34=" in engine:
        return engine
    marker = "function schoolGround(g,near,line,density){"
    rim = "x===2420.2&&z===-542.63"
    assert engine.count(marker)==engine.count(rim)==1
    engine = engine.replace(rim,"field===campusViews[22]?.field")
    return engine.replace(marker,Path(__file__).with_suffix('.js').read_text()+'\n'+marker)
