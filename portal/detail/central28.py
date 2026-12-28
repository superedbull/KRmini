"""Photographed Jungang-ro frontages near Iksan Station."""
from pathlib import Path


def transform(engine):
    if "const groundsS25=" in engine or "function centralTenant28(" in engine:
        return engine

    def patch(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError("Check Jungang-ro marker " + old[:60])
        engine = engine.replace(old, new)

    anchor = "function* frontageDetail("
    patch(anchor, Path(__file__).with_suffix(".js").read_text() + "\n" + anchor)
    anchor = "   if(tenant27(meta,e,j,base))return"
    patch(anchor, "   if(centralTenant28(meta,face,j))return\n" + anchor)
    # Keep the customer paths from the R2241 clearance study, without
    # overwriting the observed awnings, grille and signage with generic props.
    anchor = "  if(p.w>=5.5&&id%3!==1){"
    patch(anchor, "  if(p.central28)continue\n" + anchor)
    # The shop faces the boulevard. Edge 2 is the glazed building's side alley.
    anchor = "const f=(i===13935?[4]:[...plan[1].edges])"
    patch(anchor, "const f=(i===12603?[1]:i===13935?[4]:[...plan[1].edges])")
    return engine
