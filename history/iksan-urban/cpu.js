// The same triangles are also projected in software on browsers with no WebGL2.
function software(){
 let tc=document.createElement('canvas');tc.width=tc.height=4096
 const rasterCtx=tc.getContext('2d');rasterCtx.drawImage(groundImg,0,0)
 const groundPixels=rasterCtx.getImageData(0,0,4096,4096).data
 tc.width=tc.height=1
 let canvas=world
 if(gl){
  canvas=document.createElement('canvas');canvas.width=world.width;canvas.height=world.height;canvas.id='alternate';world.after(canvas);world.style.visibility='hidden'
 }
 let ctx=canvas.getContext('2d'),mesh=buf.subarray(0,ptr),cache,depth,key=''
 let lightKey='',shadows,shadeSize=3072
 function drawCPU(L){
  let W=canvas.width=world.width,H=canvas.height=world.height
  let image=ctx.createImageData(W,H),pixels=new Uint32Array(image.data.buffer),zbuf,colors=palettes.map(a=>colorRGB(a[season])),s=scale*dpr
  let [u,v,w]=L.sun,t=L.day
  const len=hypot(u,w),lx=w/len,lz=-u/len,ly=len,ux=-u*v/len,uz=-w*v/len,sz=shadeSize/6840
  function computeDepth(){
   let depth=new Float32Array(shadeSize**2).fill(-5000)
   for(let p=0;p<mesh.length;p+=27){
    let X=mesh[p],Y=mesh[p+1],Z=mesh[p+2]
    let ax=(X*lx+Z*lz+3420)*sz,ay=(X*ux+Y*ly+Z*uz+3420)*sz,at=X*u+Y*v+Z*w
    X=mesh[p+9];Y=mesh[p+10];Z=mesh[p+11]
    let bx=(X*lx+Z*lz+3420)*sz,by=(X*ux+Y*ly+Z*uz+3420)*sz,bt=X*u+Y*v+Z*w-at
    X=mesh[p+18];Y=mesh[p+19];Z=mesh[p+20]
    let cx=(X*lx+Z*lz+3420)*sz,cy=(X*ux+Y*ly+Z*uz+3420)*sz,ct=X*u+Y*v+Z*w-at
    let f=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if(abs(f)<.0001)continue
    let A=(cy-ay)/f,B=(ax-cx)/f,C=(ay-by)/f,dd=(bx-ax)/f
    let top=Math.ceil(min(ay,by,cy)),bottom=floor(max(ay,by,cy)),left=Math.ceil(min(ax,bx,cx)),right=floor(max(ax,bx,cx))
    for(let y=top;y<=bottom;y++){
     let l=(left-ax)*A+(y-ay)*B,r=(left-ax)*C+(y-ay)*dd
     for(let x=left;x<=right;x++,l+=A,r+=C)if(l>=0&&r>=0&&l+r<=1){
      let q=y*shadeSize+x;depth[q]=max(depth[q],at+bt*l+ct*r)
     }
    }
   }
   return depth
  }
  let skey=round(minutes/6)+','+season
  if(lightKey!==skey){shadows=computeDepth();lightKey=skey}
  function raster(data){
   for(let p=0;p<data.length;p+=27){
    let x0=data[p]-centerX,z0=data[p+2]-centerZ,x1=data[p+9]-centerX,z1=data[p+11]-centerZ,x2=data[p+18]-centerX,z2=data[p+20]-centerZ
    let ax=sx*dpr+(x0*co+z0*si)*s,bx=sx*dpr+(x1*co+z1*si)*s,cx=sx*dpr+(x2*co+z2*si)*s
    let left=max(0,Math.ceil(min(ax,bx,cx))),right=min(W-1,floor(max(ax,bx,cx)))
    if(left>right)continue
    let a=z0*co-x0*si,b=z1*co-x1*si,c=z2*co-x2*si
    let ay=sy*dpr+(a*sp-data[p+1]*cp)*s,by=sy*dpr+(b*sp-data[p+10]*cp)*s,cy=sy*dpr+(c*sp-data[p+19]*cp)*s
    let top=max(0,Math.ceil(min(ay,by,cy))),bottom=min(H-1,floor(max(ay,by,cy)))
    if(top>bottom)continue
    let f=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax)
    if(abs(f)<.0001)continue
    let A=(cy-ay)/f,B=(ax-cx)/f,C=(ay-by)/f,dd=(bx-ax)/f
    let shade=(.57+max(0,u*data[p+3]+v*data[p+4]+w*data[p+5])*.595)*data[p+7]
    let cc=colors[data[p+6]],style=data[p+8],lamp=max(0,style)*(1-t)
    let rgb=min(255,cc[0]*shade*(.23+.77*t)+lamp*203)|min(255,cc[1]*shade*(.34+.66*t)*(.99-L.dusk*.21)+lamp*153)<<8|min(255,cc[2]*shade*(.55+.45*t)*(.99-L.dusk*.45)+lamp*75)<<16|0xff000000
    let za=a*cp+data[p+1]*sp,zb=b*cp+data[p+10]*sp-za,zc=c*cp+data[p+19]*sp-za
    let shadowRGB=((rgb&255)*.64)|(((rgb>>>8)&255)*.71)<<8|(((rgb>>>16)&255)*.82)<<16|0xff000000
    for(let y=top;y<=bottom;y++){
     let l=(left-ax)*A+(y-ay)*B,r=(left-ax)*C+(y-ay)*dd
     for(let x=left;x<=right;x++,l+=A,r+=C){
      if(l<-.00001||r<-.00001||l+r>1.00001)continue
      let q=y*W+x,z=za+l*zb+r*zc
      if(z>=zbuf[q]){
       zbuf[q]=z
       let X=data[p]+l*(data[p+9]-data[p])+r*(data[p+18]-data[p])
       let Y=data[p+1]+l*(data[p+10]-data[p+1])+r*(data[p+19]-data[p+1])
       let Z=data[p+2]+l*(data[p+11]-data[p+2])+r*(data[p+20]-data[p+2])
       let idx=round((X*ux+Y*ly+Z*uz+3420)*sz)*shadeSize+round((X*lx+Z*lz+3420)*sz)
       let shaded=(Y>=0&&t>.3&&shadows[idx]>X*u+Y*v+Z*w+2.4),clr=shaded?shadowRGB:rgb
       if(style<-990){
        let a=4*(4096*clamp(floor((Z/D.h+1)*2048),0,4095)+clamp(floor((X/D.w+1)*2048),0,4095))
        clr=(groundPixels[a]*(clr&255)/255)|((groundPixels[a+1]*((clr>>>8)&255)/255)<<8)|((groundPixels[a+2]*((clr>>>16)&255)/255)<<16)|0xff000000
       }else if(style<-.5){
        let xx=(-X*data[p+5]+Z*data[p+3])*.32,yy=(-style-Y)/3.2
        let bx=xx-floor(xx),by=yy-floor(yy)
        if(scale<.6)clr=((clr&255)*.8)|(((clr>>>8)&255)*.86)<<8|(((clr>>>16)&255)*.91)<<16|0xff000000
        else if(bx>.16&&bx<.83&&by>.27&&by<.81)
         clr=t<.4&&sin(floor(xx)*12.13+floor(yy)*74.791)>.2?0xff76cdff:((clr&255)*.42)|(((clr>>>8)&255)*.58+10)<<8|(((clr>>>16)&255)*.68+15)<<16|0xff000000
       }
       pixels[q]=clr
      }
     }
    }
   }
  }
  let next=skyKey+season
  if(key!==next){
   zbuf=new Float32Array(W*H).fill(-10000);raster(mesh);depth=zbuf.slice();cache=pixels.slice();key=next
  }else{pixels.set(cache);zbuf=depth.slice()}
  raster(buf.subarray(0,ptr));ctx.putImageData(image,0,0)
 }
 return drawCPU
}
