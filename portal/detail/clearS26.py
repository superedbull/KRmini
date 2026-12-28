"""Route-preserving local surface and deck corrections after lane25."""
from pathlib import Path

def transform(engine):
    def put(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Sokcho 26 hook changed at '+a[:70])
        engine=engine.replace(a,b)
    mark='const routes=ST.routes.map(([name,walk,w,one,coords],id)=>{'
    put(' return [a.x+a.dx*(s-a.s)-a.dz*lateral,a.z+a.dz*(s-a.s)+a.dx*lateral,Math.atan2(a.dz,a.dx),vehicle&&route.closed.some(([l,r])=>s>=l&&s<=r)]',
        ' return clearS26.traffic(route,a.x+a.dx*(s-a.s),a.z+a.dz*(s-a.s),a.dx,a.dz,lateral,vehicle&&route.closed.some(([l,r])=>s>=l&&s<=r))')
    put(mark,Path(__file__).with_suffix('.js').read_text()+'\n'+mark)
    term='inward25(r,s,l,k,dx,dz,len,mix(mix(a[j],a[j+2],k),x,taper),mix(mix(a[j+1],a[j+3],k),z,taper))'
    put(' return '+term,' return clearS26.at(r,s,l,k,dx,dz,len,'+term+')')
    put(' a=CLEAR.roads[id]||a\n if(!n&&w>=7)', ' a=clearS26.road(id,CLEAR.roads[id]||a)\n if(!n&&w>=7)')
    # The estimated north ramp must clear the 3-storey block at 중앙동
    # 468-190. Modelled slab thickness is 1.50 m. Preserve arch stations.
    put('function deckLevel(z){return deckTop*smooth(clamp((z+1420)/190,0,1))*smooth(clamp((-330-z)/190,0,1))}',"""function deckLevel(z){
 const north=15.85*smooth(clamp((z+1550)/248,0,1))
 const arch=15.85-(15.85-deckTop)*smooth(clamp((z+1280)/130,0,1))
 return min(north,arch)*smooth(clamp((-330-z)/190,0,1))
}""")
    return engine
