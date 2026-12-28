"""Iksan's five platform islands. See audit/train25.md for operation limits."""
from pathlib import Path


def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('passenger rail hook '+a[:90])
        engine=engine.replace(a,b)

    # Western islands taper at their southern switches. The straight
    # full-width slab used by v24 would project onto the running rails.
    a=engine.index('   const t=min(L,s+6),W=3.92')
    b=engine.index('  for(let s=start;s<stop;s+=9)',a)
    original=engine[a:b]
    updated=original.replace('W=3.92','W=platformWidth25(num,L,s),V=platformWidth25(num,L,t)')
    updated=updated.replace('const d=W*side','const d=W*side,e=V*side')
    updated=updated.replace('pts(t,d','pts(t,e').replace('pts(t,W','pts(t,V').replace('pts(t,-W','pts(t,-V')
    once(original,updated)
    once(' // The five platform ends and widths follow their individual OSM polygons.',
         ' linkRail25()\n // The five platform ends and widths follow their individual OSM polygons.')
    once('const h0=railHeight(a,b),h1=railHeight(c,d)',
         'const h0=railHeight(a,b,railId25(r,s-7.2)),h1=railHeight(c,d,railId25(r,s+7.2))')
    # Preserve RAIL.trains, railRuns and the classic up KTX camera.
    # Position emitted by the shared iterator is the same one used by drawing.
    once('function ktxCar(r,s,num){\n const [x,y,z,a,grade]=ktxPose(r,s),end=num===0||num===9',
         'function ktxCar(r,s,num,pose=ktxPose(r,s)){\n const [x,y,z,a,grade]=pose,end=num===0||num===9')
    a=engine.index('function ktxTraffic(time){')
    b=engine.index('// Jungang underpass.',a)
    payload=Path(__file__).with_suffix('.js').read_text()
    paths=Path(__file__).with_suffix('.routes').read_text()
    once(engine[a:b],payload.replace('ROUTES_HERE',paths))
    return engine
