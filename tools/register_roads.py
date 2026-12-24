"""Apply one rigid registration per surveyed road group, never per building.
Control points estimated from intersections in the Kakao aerial view. The
legacy alley grid lies east of both imagery and parcel gaps. Keep shared
junction nodes identical on all adjacent links. Distances in scene metres.
"""
def register(scene,align):
    roads=scene['r']
    controls={}
    def shift(i,dx,dz):
        v=roads[i][2]
        for x,z in zip(v[::2],v[1::2]):
            controls[x,z]=round(x+dx,2),round(z+dz,2)
    for i in [1450,1451,1452,1453,1454,1455,1456,1457,1458,1459,1460,1461,1623,1644,1704,2010,2011,2258,2293,2294,2295,2296,2297]:
        shift(i,-12.7,-4.1)
    # East of the three Jangsin estates, from the intersection by the
    # school to the bend by 204. Rejoin the main boulevard at both ends.
    v=roads[2901][2]
    for x,z in list(zip(v[::2],v[1::2]))[1:-1]:
        controls[x,z]=round(x-13.3,2),round(z-3.5,2)
    controls.pop(tuple(roads[2019][2][-2:]),None)
    v=roads[2903][2]
    for x,z in list(zip(v[::2],v[1::2]))[1:-1]:
        controls[x,z]=round(x-12.6,2),round(z-5.9,2)
    # Keep the junction on the unshifted Seonhwa-ro 6-gil reference.
    controls.pop(tuple(roads[2745][2][:2]),None)
    for i,r in enumerate(roads):
        v=align.get(i,r[2])
        revised=[value for p in zip(v[::2],v[1::2])for value in controls.get(p,p)]
        if revised!=v:align[i]=revised
