// The same triangles are also projected in software on browsers with no WebGL2.
function software(){
 let tc=document.createElement('canvas');tc.width=tc.height=4096
 const rasterCtx=tc.getContext('2d');rasterCtx.drawImage(districtGround||groundImg,0,0)
 const groundPixels=rasterCtx.getImageData(0,0,4096,4096).data
 tc.width=tc.height=1
 let canvas=world
 if(gl){
  canvas=document.createElement('canvas');canvas.width=world.width;canvas.height=world.height;canvas.id='alternate';world.after(canvas);world.style.visibility='hidden'
 }
 let ctx=canvas.getContext('2d'),baseMesh=buf.subarray(0,ptr),cache,depth,key=''
 let lightKey='',shadows,shadeSize=3072
 function drawCPU(L){
  let W=canvas.width=world.width,H=canvas.height=world.height
  let image=ctx.createImageData(W,H),pixels=new Uint32Array(image.data.buffer),zbuf,colors=palettes.map(a=>colorRGB(a[season])),s=scale*dpr
  let [u,v,w]=L.sun,t=L.day
  const len=hypot(u,w),lx=w/len,lz=-u/len,ly=len,ux=-u*v/len,uz=-w*v/len,span=eye?450:min(3420,Math.ceil((max(width,heightPx)/scale*.94+150)/90)*90),ox=round(centerX/65)*65,oz=round(centerZ/65)*65,sz=shadeSize/(2*span),dx=span-ox*lx-oz*lz,dy=span-ox*ux-oz*uz
  function computeDepth(){
   let depth=new Float32Array(shadeSize**2).fill(-5000)
   for(let mesh of [baseMesh,architecturalMesh])for(let p=0;p<mesh.length;p+=27){
    let X=mesh[p],Y=mesh[p+1],Z=mesh[p+2]
    let ax=(X*lx+Z*lz+dx)*sz,ay=(X*ux+Y*ly+Z*uz+dy)*sz,at=X*u+Y*v+Z*w
    X=mesh[p+9];Y=mesh[p+10];Z=mesh[p+11]
    let bx=(X*lx+Z*lz+dx)*sz,by=(X*ux+Y*ly+Z*uz+dy)*sz,bt=X*u+Y*v+Z*w-at
    X=mesh[p+18];Y=mesh[p+19];Z=mesh[p+20]
    let cx=(X*lx+Z*lz+dx)*sz,cy=(X*ux+Y*ly+Z*uz+dy)*sz,ct=X*u+Y*v+Z*w-at
    let f=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if(abs(f)<.0001)continue
    let A=(cy-ay)/f,B=(ax-cx)/f,C=(ay-by)/f,dd=(bx-ax)/f
    let top=max(0,Math.ceil(min(ay,by,cy))),bottom=min(shadeSize-1,floor(max(ay,by,cy))),left=max(0,Math.ceil(min(ax,bx,cx))),right=min(shadeSize-1,floor(max(ax,bx,cx)))
    if(top>bottom||left>right)continue
    for(let y=top;y<=bottom;y++){
     let l=(left-ax)*A+(y-ay)*B,r=(left-ax)*C+(y-ay)*dd
     for(let x=left;x<=right;x++,l+=A,r+=C)if(l>=0&&r>=0&&l+r<=1){
      let q=y*shadeSize+x;depth[q]=max(depth[q],at+bt*l+ct*r)
     }
    }
   }
   return depth
  }
  let skey=[round(minutes/6),season,span,ox,oz,meshRevision].join()
  if(lightKey!==skey){shadows=computeDepth();lightKey=skey}
  for(let s of artSlots)if(s?.dirty){s.rgba=s.canvas.getContext('2d').getImageData(0,0,s.R,s.R).data;s.dirty=false}
  for(let p of patchMap.layers)if(p.dirty){
   p.pixels=p.canvas.getContext('2d').getImageData(0,0,p.W,p.H).data
   p.dirty=false
  }
  function linearByte(buf,j,step,fx,fy){
   return mix(mix(buf[j],buf[j+4],fx),mix(buf[j+step],buf[j+step+4],fx),fy)
  }
  function raster(data,clipped=false){
   const nearFaces=[]
   for(let p=0;p<data.length;p+=27){
    let x0=data[p]-centerX,z0=data[p+2]-centerZ,x1=data[p+9]-centerX,z1=data[p+11]-centerZ,x2=data[p+18]-centerX,z2=data[p+20]-centerZ
    let a=z0*co-x0*si,b=z1*co-x1*si,c=z2*co-x2*si
    let ha=data[p+1],hb=data[p+10],hc=data[p+19],f0=s,f1=s,f2=s
    if(eye){
     ha-=eye.y;hb-=eye.y;hc-=eye.y
     let w0=-a*cp-ha*sp,w1=-b*cp-hb*sp,w2=-c*cp-hc*sp
     if(max(w0,w1,w2)<.15||min(w0,w1,w2)>4400)continue
     if(min(w0,w1,w2)<.15&&!clipped){
      // Clip triangles across the camera plane before the perspective divide.
      let ds=[w0,w1,w2],poly=[]
      for(let i=0;i<3;i++){
       let j=(i+1)%3,m=p+i*9,n=p+j*9
       if(ds[i]>=.15)poly.push(data.subarray(m,m+9))
       if((ds[i]>=.15)!==(ds[j]>=.15)){
        let k=(.15-ds[i])/(ds[j]-ds[i]),pt=Array.from(data.subarray(m,m+9))
        for(let a=0;a<3;a++)pt[a]+=k*(data[n+a]-pt[a])
        poly.push(pt)
       }
      }
      for(let i=2;i<poly.length;i++)nearFaces.push(...poly[0],...poly[i-1],...poly[i])
      continue
     }
     f0=dpr*focal/w0;f1=dpr*focal/w1;f2=dpr*focal/w2
    }
    let ax=sx*dpr+(x0*co+z0*si)*f0,bx=sx*dpr+(x1*co+z1*si)*f1,cx=sx*dpr+(x2*co+z2*si)*f2
    let left=max(0,Math.ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)))
    if(left>right)continue
    let ay=sy*dpr+(a*sp-ha*cp)*f0,by=sy*dpr+(b*sp-hb*cp)*f1,cy=sy*dpr+(c*sp-hc*cp)*f2
    let top=max(0,Math.ceil(min(ay,by,cy))),bottom=min(H-1,floor(max(ay,by,cy)))
    if(top>bottom)continue
    let f=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if(abs(f)<.0001)continue
    let A=(cy-ay)/f,B=(ax-cx)/f,C=(ay-by)/f,dd=(bx-ax)/f
    let faceSun=max(0,u*data[p+3]+v*data[p+4]+w*data[p+5])
    let shade=(.654+faceSun*.421)*data[p+7],bias=(1.07+.6/max(.15,faceSun))/sz+.1
    let grade=data[p+8]>-990&&data[p+7]>.01&&(data[p+7]!==data[p+16]||data[p+7]!==data[p+25])
    let cc=colors[floor(data[p+6])],style=data[p+8],lamp=max(0,style)*(1-t),story=max(1.6,(data[p+6]%1)*32)
    let rgb=min(255,cc[0]*shade*(.23+.77*t)+lamp*203)|min(255,cc[1]*shade*(.34+.66*t)*(.99-L.dusk*.21)+lamp*153)<<8|min(255,cc[2]*shade*(.55+.45*t)*(.99-L.dusk*.45)+lamp*75)<<16|0xff000000
    let za=a*cp+data[p+1]*sp,zb=b*cp+data[p+10]*sp-za,zc=c*cp+data[p+19]*sp-za
    if(eye){za=f0;zb=f1-f0;zc=f2-f0}
    let shadowRGB=((rgb&255)*.64)|(((rgb>>>8)&255)*.71)<<8|(((rgb>>>16)&255)*.82)<<16|0xff000000
    for(let y=top;y<=bottom;y++){
     let l=(left-ax)*A+(y-ay)*B,r=(left-ax)*C+(y-ay)*dd
     for(let x=left;x<=right;x++,l+=A,r+=C){
      if(l<-.00001||r<-.00001||l+r>1.00001)continue
      let q=y*W+x,z=za+l*zb+r*zc
      if(z>=zbuf[q]){
       let oldZ=zbuf[q];zbuf[q]=z
       let u1=eye?l*f1/z:l,u2=eye?r*f2/z:r
       let X=data[p]+u1*(data[p+9]-data[p])+u2*(data[p+18]-data[p])
       let Y=data[p+1]+u1*(data[p+10]-data[p+1])+u2*(data[p+19]-data[p+1])
       let Z=data[p+2]+u1*(data[p+11]-data[p+2])+u2*(data[p+20]-data[p+2])
       let sxp=(X*lx+Z*lz+dx)*sz,syp=(X*ux+Y*ly+Z*uz+dy)*sz,qx=floor(sxp),qy=floor(syp),idx=qy*shadeSize+qx
       let occl=0
       if(qx>=0&&qx<shadeSize-1&&qy>=0&&qy<shadeSize-1&&Y>=0&&t>.3){
        let d=X*u+Y*v+Z*w+bias
        let a=shadows[idx]>d?1:0,b=shadows[idx+1]>d?1:0,c=shadows[idx+shadeSize]>d?1:0,e=shadows[idx+shadeSize+1]>d?1:0
        occl=mix(mix(a,b,sxp-qx),mix(c,e,sxp-qx),syp-qy)
       }
       let clr=occl===1?shadowRGB:rgb
       if(grade||occl>0&&occl<1){
        let k=grade?1+(u1*(data[p+16]-data[p+7])+u2*(data[p+25]-data[p+7]))/data[p+7]:1
        clr=min(255,(rgb&255)*(1-.36*occl)*k)|min(255,((rgb>>>8)&255)*(1-.29*occl)*k)<<8|min(255,((rgb>>>16)&255)*(1-.18*occl)*k)<<16|0xff000000
       }
       if(style<-2000){
        const art=artSlots[round(-style-(style<-3900?4000:style<-3199?3200:3000))]
        let tx=(data[p+6]+u1*(data[p+15]-data[p+6])+u2*(data[p+24]-data[p+6]))*4096-art.left
        let ty=(data[p+7]+u1*(data[p+16]-data[p+7])+u2*(data[p+25]-data[p+7]))*4096-art.top
        tx=clamp(tx-.5,0,art.R-1.00001);ty=clamp(ty-.5,0,art.R-1.00001)
        let a=4*(floor(ty)*art.R+floor(tx)),px=art.rgba,k=.98-occl*.12
        if(px[a+3]<105){zbuf[q]=oldZ;continue}
        if(style<-3900){
         k=(.36+.64*t)*(.99-.14*occl)
        }else if(style<-3199)k=(.33+.67*t)*(.97-.25*occl)
        let fx=tx-floor(tx),fy=ty-floor(ty),stride=art.R*4
        clr=(linearByte(px,a,stride,fx,fy)*k)|((linearByte(px,a+1,stride,fx,fy)*k)<<8)|((linearByte(px,a+2,stride,fx,fy)*k)<<16)|0xff000000
       }else if(style<-990){
        let a=4*(4096*clamp(floor((Z+D.h)*4096/(southEdge+D.h)),0,4095)+clamp(floor((X-westEdge)*4096/(D.w-westEdge)),0,4095))
        let R=groundPixels[a],G=groundPixels[a+1],B=groundPixels[a+2]
        for(let i=patchMap.count-1;i>=0;i--){
         let p=patchMap.layers[i],xx=X-p.x,zz=Z-p.z
         let u=(xx*p.co+zz*p.si)/p.w,v=(zz*p.co-xx*p.si)/p.h,q=max(abs(u),abs(v))
         if(q>=.484&&patchMap.count===4)continue
         let local=p.pixels,k=patchMap.count===1?1:smooth(clamp((.484-q)/.087,0,1))
         let ax=clamp((u+.5)*p.W-.5,0,p.W-1.001),ay=clamp((v+.5)*p.H-.5,0,p.H-1.001)
         let fx=ax-floor(ax),fy=ay-floor(ay),row=4*p.W,j=row*floor(ay)+floor(ax)*4
         R=mix(R,linearByte(local,j,row,fx,fy),k);G=mix(G,linearByte(local,j+1,row,fx,fy),k);B=mix(B,linearByte(local,j+2,row,fx,fy),k)
        }
        if(G-B>18&&G-R>0){if(season===3){R=227;G=237;B=244}else if(season===2){R=215;G=167;B=92}else if(season===1){R*=.81;G*=.95}}
        clr=(R*(clr&255)/255)|((G*((clr>>>8)&255)/255)<<8)|((B*((clr>>>16)&255)/255)<<16)|0xff000000
       }else if(style< -780){
        let fac=abs((eye?(eye.x-X)*data[p+3]+(eye.z-Z)*data[p+5]:-si*data[p+3]+co*data[p+5])/(eye?hypot(X-eye.x,Z-eye.z)||1:1))
        let shine=6+21*(1-min(1,fac))**2+5*sin(Y*.42+X*.04+Z*.041)
        clr=t<.44&&style< -800.5?0xff76cdff:((clr&255)+shine)|((((clr>>>8)&255)+shine*1.16)<<8)|((((clr>>>16)&255)+shine*1.33)<<16)|0xff000000
       }else if(style< -690){
        let l=.975+.195*sin(X*3.11+cos(Y*6.2))*sin(Z*3.2+sin(Y*4.5))+.195*hashUnit((floor(X*9.3)*9821+floor(Y*7.6)*1129+floor(Z*7.3))|0)
        clr=min(255,(clr&255)*l)|(min(255,((clr>>>8)&255)*l)<<8)|(min(255,((clr>>>16)&255)*l)<<16)|0xff000000
       }else if(style<-665){
        let v=Y*12.4,u=(-X*data[p+5]+Z*data[p+3])*4.52+.5*(floor(v)&1),hash=hashUnit(floor(v)*751+floor(u)*83)
        let k=.934+.16*hash,w=(abs(u-round(u))<.037||abs(v-round(v))<.056)?(eye?29:clamp(scale*1.23,3,29)):0
        clr=min(255,(clr&255)*k+w*.69+32*(1-t))|min(255,((clr>>>8)&255)*k+w+17*(1-t))<<8|min(255,((clr>>>16)&255)*k+w)<<16|0xff000000
       }else if(style<-.5){
        let xx=(-X*data[p+5]+Z*data[p+3])*.32,yy=(-style-Y)/story
        let bx=xx-floor(xx),by=yy-floor(yy)
        if(scale<.6)clr=((clr&255)*.8)|(((clr>>>8)&255)*.86)<<8|(((clr>>>16)&255)*.91)<<16|0xff000000
        else if(bx>.16&&bx<.83&&by>.27&&by<.81&&abs(bx-.5)>.013&&abs(by-.43)>.016&&abs(by-.68)>.012)
         clr=t<.4&&sin(floor(xx)*12.13+floor(yy)*74.791)>.2?0xff76cdff:((clr&255)*.42)|(((clr>>>8)&255)*.58+10)<<8|(((clr>>>16)&255)*.68+15)<<16|0xff000000
       }
       if(eye){
        let fog=clamp((dpr*focal/z-140)/1850,0,.85)
        if(fog>0)clr=(mix(clr&255,L.sky2[0],fog))|(mix((clr>>>8)&255,L.sky2[1],fog)<<8)|(mix((clr>>>16)&255,L.sky2[2],fog)<<16)|0xff000000
       }
       pixels[q]=clr
      }
     }
    }
   }
   if(nearFaces.length)raster(new Float32Array(nearFaces),true)
  }
  let next=skyKey+season+meshRevision+":"+patchMap.revision
  if(key!==next){
   zbuf=new Float32Array(W*H).fill(-10000);raster(baseMesh);raster(architecturalMesh);depth=zbuf.slice();cache=pixels.slice();key=next
  }else{pixels.set(cache);zbuf=depth.slice()}
  raster(buf.subarray(0,ptr));ctx.putImageData(image,0,0)
 }
 return drawCPU
}
