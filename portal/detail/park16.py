"""Mark the block-paved pedestrian entrance at the east end of Seonhwa 1-ro 3-gil.
Keep the full source alignment for grade and conflict checks. No traffic is
routed down the path. Pano BQbR1RUU3UoU63nemUJuUA looking northwest.
"""

def transform(engine):
    def before(token,code):
        nonlocal engine
        if engine.count(token)!=1:
            raise ValueError('Review the east park entrance hook')
        engine=engine.replace(token,code+'\n'+token)
    before('function city(){',DETAIL)
    before(' cityTiers.propEnd=ptr',' if(parkPath16)parkPath16.posts()')
    before(' if(library16&&near(library16.bounds))library16.paint(g,line,density)',
           ' if(parkPath16&&near(parkPath16.bounds))parkPath16.paint(g,line,density)')
    return engine

DETAIL="""
const parkPath16=(()=>{
 const r=madong16.paths[186]
 if(!r||alignment8.paths[186]!==r||r.w!==4||r.after.at(-1)!==2140.68)return null
 const a=r.after.slice(10),x=a.at(-2),z=a.at(-1)
 const angle=Math.atan2(z-a.at(-3),x-a.at(-4)),c=cos(angle),s=sin(angle)
 const at=(d,b)=>[x-d*c-b*s,z-d*s+b*c]
 const bounds={x:-1497,z:2125,u:-1440,v:2145}
 const path=a.slice(0,-2).concat(at(4.8,0))
 const caps=[at(5.68,-1.09),at(5.68,1.09)]
 function posts(){
  const pale=swatch('c0c2c2'),iron=swatch('50534f')
  for(const [X,Z]of caps){
   const y=altitude(X,Z)
   let base=ring(X,y-.12,Z,.162,.162,12)
   for(const [h,r]of [[.075,.171],[.153,.244],[.259,.283],[.343,.274],[.466,.198],[.536,.095]]){
    const top=ring(X,y+h,Z,r,r,12)
    join(base,top,h<.08?iron:pale)
    base=top
   }
   hull(base,pale)
  }
  for(const side of [-1,1]){
   const [X,Z]=at(6.13,2.23*side),y=altitude(X,Z)
   box(X,y-.24,Z,.157,.825,.157,iron,angle)
   box(X,y+.585,Z,.16,.153,.16,pale,angle)
  }
 }
 function paint(g,line,density){
  g.save()
  g.lineCap='butt'
  line(path,4.19,'#cbc7ba')
  line(path,3.94,'#9d9d98')
  if(density>.85){
   for(let i=2;i<path.length;i+=2){
    const X=path[i-2],Z=path[i-1],u=path[i]-X,v=path[i+1]-Z,len=hypot(u,v)
    g.save();g.translate(X,Z);g.rotate(Math.atan2(v,u))
    for(let j=0;j<len-.29;j+=1.36){
     g.fillStyle='#d9d5c3'
     for(let k=-1;k<=1;k++)g.fillRect(j,k*1.33-.14,.28,.28)
    }
    if(density>3.6){
     g.fillStyle='#68696646'
     for(let j=.34;j<len;j+=.34)g.fillRect(j,-1.9,.026,3.8)
     for(let k=-5;k<=5;k++)g.fillRect(0,k*.34,len,.026)
    }
    g.restore()
   }
  }
  g.restore()
 }
 return {path,caps,bounds,posts,paint}
})()
"""
