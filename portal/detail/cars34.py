"""Vehicle identity and close-follow meshes, ahead of the v34 distance tiers."""
from pathlib import Path


def transform(engine):
    if 'function sportsShape34(' in engine or 'const fleet25=' not in engine:
        return engine

    def edit(marker,replacement):
        nonlocal engine
        if engine.count(marker)!=1:
            raise ValueError('Review cars34 '+marker[:65])
        engine=engine.replace(marker,replacement)

    identity,body=Path(__file__).with_suffix('.js').read_text().split('// Inside fleet25.\n')
    marker='const fleet25=(()=>{'
    edit(marker,identity+'\n'+marker)
    marker=' function coachwork33(suv){'
    edit(marker,body+'\n'+marker)
    marker='  if(close33[k])return close33[k]'
    edit(marker,marker+'\n  if(k>1&&k<=4)return close33[k]=sportsShape34(k)')
    marker=' function follow33(t,suv){'
    edit(marker,marker+'\n  suv=carKind34(t.id,t.x,t.z)')
    marker=' for(const t of traffic)if(t.bus){t.bus=false;t.col=cars[t.id%cars.length];t.speed=10.9}'
    edit(marker,marker+'\n for(const t of traffic)if(!t.walk&&!t.bus)t.col=carColor34(t.id,t.x,t.z,t.col)')
    # No new call to rand(), including inside the tunnel collector.
    marker='  if(joinTraffic26(t)){carMesh(t);registerVehicle25(t,2.17,.89)}'
    if marker in engine:edit(marker,'  t.col=carColor34(t.id,x,z,t.col)\n'+marker)
    return engine
