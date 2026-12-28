"""Use a vehicle's actual deck for culling, including elevated and depressed roads."""
def transform(engine):
    changes=[
      ("if(key==='pyeonghwa-bridge'){\n  prepareLines25()","if(key==='pyeonghwa-bridge'||key==='pyeonghwa-crest'){\n  prepareLines25()"),
      ("phase:190-simTime","phase:(key==='pyeonghwa-crest'?217:190)-simTime"),
      ("function showObject(x,z,R=2){","function showObject(x,z,R=2,centerY){"),
      ("let [u,v]=project(x,altitude(x,z)+1,z)\n let b=eye?","let [u,v]=project(x,centerY??(altitude(x,z)+1),z)\n let b=eye?"),
      ("if(t.yield26||!showObject(t.x,t.z,7))continue",
       "if(t.yield26||(t!==focusCar&&!showObject(t.x,t.z,7,t.y+1.65)))continue")]
    for a,b in changes:
        assert engine.count(a)==1,a
        engine=engine.replace(a,b)
    return engine
