"""Shared, bus-only chase camera. Run after bridge/profile processing."""
from pathlib import Path


def transform(engine):
    if "function chaseBus26(" in engine:
        return engine
    follow = "function followVehicle25(v,dt){"
    aim = " const target=v.a+PI/2+vehicleLook,delta=target-eye.a"
    view = "yaw=eye.a;pitch=eye.e;centerX=eye.x;centerZ=eye.z"
    for token in [follow, aim, view]:
        if engine.count(token) != 1:
            raise ValueError("Recheck chase camera integration " + token)
    # The two-dimensional Iksan lot test remains the default for all
    # existing callers. Bridge cameras also know the height of the ray.
    if "function hitsLot(x,z,r){" in engine:
        for before, after in [
            ("const lot={x:x-2,z:z-2,u:u+2,w:w+2,v,n}",
             "const lot={x:x-2,z:z-2,u:u+2,w:w+2,v,n,top26:roofs[i]+2.5}"),
            ("function hitsLot(x,z,r){", "function hitsLot(x,z,r,lensY=-Infinity){"),
            ("for(const b of bucket){\n  if(x<b.x||x>b.u||z<b.z||z>b.w)continue",
             "for(const b of bucket){\n  if(x<b.x||x>b.u||z<b.z||z>b.w||lensY>b.top26)continue")
        ]:
            if engine.count(before) != 1:
                raise ValueError("Recheck Iksan lot geometry " + before)
            engine = engine.replace(before, after)
    js = Path(__file__).with_suffix(".js").read_text()
    return (engine.replace(follow, js + "\n" + follow)
            .replace(aim, " if(v.bus)return chaseBus26(v,dt)\n" + aim)
            .replace(view, view.replace("pitch=eye.e", "pitch=eye.chasePitch26??eye.e")))
