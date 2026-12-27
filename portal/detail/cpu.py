"""CPU rendering for browsers with no WebGL. Keep the two local high-res masks."""
from .materials import GROUND_BAKE

def transform(engine):
    def before(anchor,addition):
        nonlocal engine
        if engine.count(anchor)!=1: raise ValueError('CPU shader anchor '+anchor)
        engine=engine.replace(anchor,local(addition)+anchor)
    mart='martGlazing96' in engine
    x,z,size=(-1045,342,426) if mart else (1612,516,598)
    def local(s):
        return s.replace('STUDY_X',str(x)).replace('STUDY_Z',str(z)).replace('STUDY_SIZE',str(size))
    layer=GROUND_BAKE.split('  const target=G.TEXTURE_2D')[0].replace('of treeInstances','of facadeTrees').replace('if(!near(x,z,8)||r<=0)','if(!near(x,z,8)||r<=1.1)')
    before(' let ctx=canvas.getContext(\'2d\'),baseMesh=', ' function studyMap()'+layer+'''
  return dst.getImageData(0,0,n,n).data
 }
 let contact
 const field=districtField(1024)
''')
    before('  let [u,v,w]=L.sun,t=L.day',CPU)
    pos='       zbuf[q]=z;pixels[q]=clr' if mart else '       pixels[q]=clr'
    before(pos,'       if(useStudy)clr=paintSurface(clr,style,X,Y,Z,occl,data[p+4],data[p+3],data[p+5])\n')
    k='depth.set(work);cache.set(pixels)' if mart else 'depth.set(zbuf);cache.set(pixels)'
    engine=engine.replace(k,'if(useStudy&&!eye)contactLight();'+k,1)
    return engine

CPU=r"""
  const useStudy=true
  const closeSite=scale>.35&&abs(centerX-(STUDY_X))<STUDY_SIZE*.92&&abs(centerZ-STUDY_Z)<STUDY_SIZE*.92
  if(closeSite&&!contact)contact=studyMap()
  const zoomWeight=eye?1:smooth(clamp((scale-.35)/.99,0,1))
  const geo=field.data,N=field.n
  const lightWarm=.055*L.dusk
  function paintSurface(c,type,X,Y,Z,occl,up,nx,nz){
   if(type< -2000||t<=.01)return c
   const a=(.54+.46*zoomWeight)*t
   let red=c&255,green=(c>>>8)&255,blue=(c>>>16)&255
   const base=type< -990
   const k=(((floor(X*3.6)*7907)^(floor(Z*3.6)*105619))+(floor(Y*3.6)*3019))|0
   const grain=zoomWeight>0?(hashUnit(k)-.5)*min(1,s*.32):0
   let level=1,spec=0
   if(base){
    const water=blue-red>24&&green-red>11
    const plant=green>red+2&&green-blue>18&&green-red<93
    if(!water){
     const px=(X-field.x0)*field.dx-.5,py=(Z-field.z0)*field.dz-.5
     const i=2*((py|0)*N+(px|0))+1
     const fx=px-(px|0),fy=py-(py|0)
     let shade=(i>0&&i+2*N+2<geo.length)?1.-.305*mix(mix(geo[i],geo[i+2],fx),mix(geo[i+2*N],geo[i+2*N+2],fx),fy)/255:1
     if(closeSite){
      const dx=(X-(STUDY_X))/STUDY_SIZE,dz=(Z-STUDY_Z)/STUDY_SIZE,r2=dx*dx+dz*dz
      if(r2<.245){
       const ix=(dx+.5)*1024,iz=(dz+.5)*1024,q=((iz|0)*1024+(ix|0))*4
       const ao=mix(mix(contact[q],contact[q+4],ix%1),mix(contact[q+4096],contact[q+4100],ix%1),iz%1)
       shade=mix(shade,.21+.79*ao/255,smooth(clamp((.245-r2)*9.1,0,1)))
      }
     }
     const soil=zoomWeight>0?sin(X*.53+Z*.47)*sin(Z*.23-X*.18)*.026+grain*.096:0
     level=shade*(1+soil*(plant?1.93:.88))
     if(plant){red*=1.-.139*a;green*=1.-.049*a;blue*=1.-.17*a}
    }
   }else if(type< -690&&type>=-780){
    level=.98+up*.11+grain*.13
   }else{
    const pane=(type< -780||(blue-red>12&&green-red>8))&&abs(up)<.76
    level+=grain*.07
    if(pane&&zoomWeight>.04){
     const vx=eye?eye.x-X:-si*cp,vz=eye?eye.z-Z:co*cp,vy=eye?eye.y-Y:sp
     const inv=1/sqrt(vx*vx+vy*vy+vz*vz+.0001),dot=(vx*nx+vy*up+vz*nz)*inv
     const rx=2*dot*nx-vx*inv,rz=2*dot*nz-vz*inv
     const q=2*(floor((Z+rz*21-field.z0)*field.dz)*N+floor((X+rx*21-field.x0)*field.dx))
     const wall=q>=0&&q+1<geo.length&&geo[q+1]>180&&geo[q]-12>Y-vy*inv*21
     spec=(wall?2:13)+15*(1-min(1,abs(dot)))**2
     spec*=zoomWeight
    }
   }
   const behind=eye?0:(X-centerX)*si-(Z-centerZ)*co
   const air=.107*smooth(clamp((behind*min(1,scale)-120)/320,0,1))
   const sun=1-occl
   const R=(red*level*(.868+.34*sun+lightWarm)+spec*.77-14)*(1-air)+202*air
   const G=(green*level*(.936+.23*sun)+spec-12)*(1-air)+220*air
   const B=(blue*level*(1.013+.073*sun-lightWarm)+spec*1.24-9)*(1-air)+229*air
   return (mix(red,tone(R),a)|0)|(mix(green,tone(G),a)<<8)|(mix(blue,tone(B),a)<<16)|0xff000000
  }
  function tone(x){return x<210?max(6,x):210+(x-210)/(1+(x-210)*.019)}
  // Neighbour depth pairs cancel slopes. Shade recessed corners, without dark
  // outlines on building silhouettes. Apply only to stationary static geometry.
  function contactLight(){
   const strength=zoomWeight*clamp(1.84-hypot(centerX-(STUDY_X),centerZ-STUDY_Z)*3.3/STUDY_SIZE,0,1)
   if(!closeSite||strength<=0)return
   const n=clamp(round(s*1.29),2,13),step=W*n
   const attenuation=(q,d,v)=>{
     const da=zbuf[q-d]-v,db=zbuf[q+d]-v
     return clamp((da+db)*.38,0,1)*clamp(1-(abs(da)+abs(db))*.056,0,1)
   }
   const soft=pitch<1.13&&W*H<3200000
   const lens=soft&&cache
   if(lens)lens.set(pixels)
   for(let y=n;y<H-n;y++){
    for(let q=y*W+n,end=q+W-2*n;q<end;q++){
     const h=zbuf[q]
     if(h< -4000)continue
     const occ=attenuation(q,n,h)+attenuation(q,step,h)+.61*(attenuation(q,step+n,h)+attenuation(q,step-n,h))
     let c=pixels[q],r=c&255,g=(c>>>8)&255,b=(c>>>16)&255
     if(lens&&h< -90){
      const m=smooth(clamp((-h-90)/110,0,1))*strength*(1.-smooth(clamp((pitch-.64)/.49,0,1)))
      const o=max(1,min(2,round(m*dpr))),p=o*W
      const A=lens[q-o],B=lens[q+o],C=lens[q-p],D=lens[q+p]
      const E=lens[q-o-p],F=lens[q+o+p],J=lens[q+o-p],K=lens[q-o+p]
      const ring=i=>(((A>>>i)&255)+((B>>>i)&255)+((C>>>i)&255)+((D>>>i)&255)+((E>>>i)&255)+((F>>>i)&255)+((J>>>i)&255)+((K>>>i)&255))*.125
      r=mix(r,ring(0),m*.32);g=mix(g,ring(8),m*.32);b=mix(b,ring(16),m*.32)
     }
     const shade=occ*.164*strength
     pixels[q]=((r*(1-shade))|0)|((g*(1-shade*.91))<<8)|((b*(1-shade*.73))<<16)|0xff000000
    }
   }
  }
"""
