"""Iksan road users. Shared local surfaces for the GL and CPU paths."""
from pathlib import Path


def transform(engine):
    def replace(old,new):
        nonlocal engine
        if engine.count(old)!=1:
            raise ValueError('Iksan vehicle integration changed at '+old[:70])
        engine=engine.replace(old,new)
    # Retain the previous buildCarUnitMesh helper for the instanced pedestrians.
    i=engine.index(' const carUnitVerts=buildCarUnitMesh([')
    j=engine.index(' const carVertCount=carUnitVerts',i)
    engine=engine[:i]+""" const carUnitVerts=fleet25.car(0,false)
 const movingFarVerts=carUnitVerts,movingMedVerts=fleet25.car(1,false)
 const movingNearSedanVerts=fleet25.car(3,false),movingNearSuvVerts=fleet25.car(3,true)
"""+engine[j:]
    i=engine.index('function carBody(t,parkedDetail=false){')
    j=engine.index('function moving(){',i)
    engine=engine[:i]+Path(__file__).with_suffix('.js').read_text()+'\n'+engine[j:]
    replace("   box(x,y+.06,z,4.37,.8,1.86,m,a)\n   box(x,y+.86,z,2.95,.61,1.77,nightBlue,a,1.98,1.62,m)",
            "   fleet25.emit(fleet25.car(0,false),x,y,z,a,m)")
    # All four near wheel contact patches see the same pitch and bank used
    # by the earlier road correction. Never crown a wheel individually.
    return engine
