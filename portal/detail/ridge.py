"""Perspective relief beyond the Sokcho city tile.

Use the existing, attributed Copernicus GLO-30 derivative in RIDGE (about
146 by 185 m after downsampling). No extra downloads or extra WebGL context.
Only the heights and geographic registration are data. The vegetation,
exposed granite, snow cover and colours are illustrative.
"""


def transform(engine):
    if 'REGION={"id":"sokcho"' not in engine:
        return engine
    start = engine.index('const ridgeBands=')
    end = engine.index('function ridgeHeight(', start)
    engine = engine[:start] + engine[end:]
    start = engine.index('function drawRidges(L){')
    end = engine.index('function drawPeakNames(', start)
    engine = engine[:start] + RELIEF + engine[end:]
    anchor = 'function visitScene(i){'
    assert engine.count(anchor) == 1
    engine = engine.replace(anchor, PRESET + anchor)
    # Keep the far bank of Cheongcho and the first foothills distinct.
    # The original 85% sky tint at 2 km clipped the town to near-white.
    for before, after, count in [
        ('smoothstep(180.,2000.,', 'smoothstep(240.,5350.,', 5),
        ('mix(c,uFogEve.xyz,haze*.86)', 'mix(c,uFogEve.xyz*vec3(.73,.81,.88),haze*.43)', 5),
        ('clamp((dpr*focal/z-140)/1850,0,.85)', 'clamp((dpr*focal/z-210)/8200,0,.43)', 1),
        *((f'L.sky2[{i}],fog', f'L.sky2[{i}]*{scale},fog', 1)
          for i, scale in enumerate((.73, .81, .88)))
    ]:
        assert engine.count(before) == count, before
        engine = engine.replace(before, after)
    # Preserve the user's place label setting outside the dedicated shot.
    for before,after in [('if(showLand&&(eye||scale>.145)', 'if(showLand&&!eye?.scenicRidge&&(eye||scale>.145)'),
                         ('if(showLand)drawPeakNames(c)', 'if(showLand&&!eye.scenicRidge)drawPeakNames(c)')]:
        assert engine.count(before)==1
        engine=engine.replace(before,after)
    start = engine.index('function openingView(){')
    end = engine.index('const key=location.hash.slice(1)', start) + len('const key=location.hash.slice(1)')
    return engine[:end] + "\n if(key==='seorak'){visitSeorak();return}" + engine[end:]


PRESET = r"""
// The stored Cheongcho overlook is on the east side of the lake.
// Wider landscape screens include Ulsanbawi. Centre Daecheong and Dalma
// on narrower screens. The drone still uses the standard movement controls.
function visitSeorak(){
 leaveScene()
 closePanel();activeTown='';query.value=categoryEl.value=''
 showShops=false;sightFocus=estateFocus=-1;setSwitch('shopToggle',false)
 filter();window.cityUI.select('')
 sunPos=478;timeSet(sunPos)
 visitScene(0)
 const phone=width<heightPx
 eye.scenicRidge=true
 eye.a=phone?-2.045:-1.924
 eye.e=.022
 eye.agl=165
 eye.zoom=(phone?width*1.78:min(width*1.23,heightPx*2.35))/max(.57*width,.84*heightPx)
 tick(0);prepareCamera();layoutStamp='';dirty=true
}
"""

RELIEF = r"""
// Cache terrain derivatives independently of the camera. One signed normal
// pair and a curvature cue per original DEM node. No work on flat-map boot.
let ridgeCache
function makeRidgeCache(){
 const {n,m,dx,dz,h}=RIDGE,N=n*m
 const sx=new Float32Array(N),sz=new Float32Array(N),cr=new Float32Array(N)
 for(let j=1;j<m-1;j++)for(let i=1;i<n-1;i++){
  const k=i+j*n
  sx[k]=(h[k-1]-h[k+1])/(2*dx)
  sz[k]=(h[k-n]-h[k+n])/(2*dz)
  cr[k]=clamp((4*h[k]-h[k-1]-h[k+1]-h[k-n]-h[k+n])/182,-1,1)
 }
 // Reuse a small table of stationary tree/rock mottling. Only shade the
 // visible slope fragments, sampling in metres along the face.
 const texture=new Int8Array(256*256)
 let rng=73021
 for(let i=0;i<texture.length;i++){
  rng=Math.imul(rng,1664525)+1013904223|0;texture[i]=rng>>24
 }
 const surface=document.createElement('canvas')
 return {sx,sz,cr,texture,surface,ctx:surface.getContext('2d'),image:null}
}
function drawRidges(L){
 // Cast ascending profiles along the exact local axes. The city layer on
 // top clips these distant slopes against its full-resolution ground.
 const {n,m,x:west,z:north,dx,dz,h}=RIDGE
 const mobile=width<780||heightPx<540
 const s=min(dpr,1.8,(mobile?750:1100)/width,1440/heightPx,sqrt((mobile?480000:870000)/(width*heightPx)))
 const W=max(1,round(width*s)),H=max(1,round(heightPx*s))
 const F=focal*H/heightPx,inv=width/(W*focal),mid=H*.5
 const ex=eye.x,ey=eye.y,ez=eye.z
 const horizon=mid-F*sp/max(.0001,cp)
 if(ey>0&&horizon<0){
  // Even the closest point outside the city is below the frame.
  const nearest=min(D.w-abs(ex),D.h-abs(ez))
  const q=max(0,sp-cp*mid/F)/max(.001,cp+sp*mid/F+width*.5/focal)
  if(nearest*q>ey+6)return
 }
 if(!ridgeCache)ridgeCache=makeRidgeCache()
 const cache=ridgeCache,{surface,ctx,sx:gx,sz:gz,cr,texture}=cache
 const grain=(x,z)=>{
  const i=floor(x),j=floor(z),a=x-i,b=z-j,p=i&255,q=(i+1)&255,r=(j&255)<<8,u=((j+1)&255)<<8
  return ((texture[r+p]*(1-a)+texture[r+q]*a)*(1-b)+(texture[u+p]*(1-a)+texture[u+q]*a)*b)/128
 }
 if(surface.width!==W||surface.height!==H||!cache.image){
  surface.width=W;surface.height=H;cache.image=ctx.createImageData(W,H)
 }
 const rgba=cache.image.data
 rgba.fill(0)
 const [lx,ly,lz]=L.sun,day=L.day,twilight=L.dusk
 const tint=blend(L.sky1,L.sky2,.43)
 const airR=tint[0]*.75,airG=tint[1]*.851,airB=tint[2]*.994
 const [fr,fg,fb]=[[69,107,63],[38,87,58],[148,83,39],[83,98,106]][season]
 const snowline=[1510,2150,1770,390][season]
 const warm=1-ly,light=.13+day*.87
 let top=H,bottom=0
 for(let col=0;col<W;col++){
  const q=(col+.5-W*.5)*inv
  const vx=si+co*q*cp,vz=-co+si*q*cp
  // Horizontal distance t is along the camera's forward direction.
  // A short correction below accounts for the varying projected depth
  // of points in a screen column when the camera is pitched.
  const ox=co*q*sp,oz=si*q*sp
  const px=ex+ox*ey,pz=ez+oz*ey
  const exitX=abs(vx)<1e-6?Infinity:((vx>0?D.w:-D.w)-px)/vx
  const exitZ=abs(vz)<1e-6?Infinity:((vz>0?D.h:-D.h)-pz)/vz
  const start=max(12,min(exitX,exitZ))
  let prev=H,pr=0,pg=0,pb=0,prior=0,pt=0,end=H,has=false,cut=false
  const stretch=1/sqrt(vx*vx+vz*vz),far=23000*stretch
  for(let t=start;t<far;t+=min(119*stretch,max(29*stretch,.016*t))){
   let x=px+vx*t-ox*prior,z=pz+vz*t-oz*prior
   const u=(x-west)/dx,v=(z-north)/dz
   if(u<0||v<0||u>=n-1||v>=m-1)break
   const i=u|0,j=v|0,k=i+n*j,a=u-i,b=v-j
   const h00=h[k],h10=h[k+1],h01=h[k+n],h11=h[k+n+1]
   const hill=(h00+(h10-h00)*a)*(1-b)+(h01+(h11-h01)*a)*b
   prior=hill
   if(hill<1.5){
    // Water outside the tile must not create a curtain below the horizon.
    if(!has)cut=true
    prev=mid-F*((-ey)*cp+t*sp)/max(1,t*cp+ey*sp)
    continue
   }
   const d2=(x-ex)*(x-ex)+(z-ez)*(z-ez)
   const dh=hill-d2/14.6e6-ey
   const w=t*cp-dh*sp
   if(w<.35)continue
   const y=mid-F*(dh*cp+t*sp)/w
   if(!has&&!cut){
    // Underlap the visible edge by a few pixels to cover both DEM spacings.
    prev=min(H,max(y+4,mid-F*(min(t,6400)*sp-ey*cp)/max(1,min(6400,t)*cp+ey*sp)+5))
   }
   if(!has)end=clamp(ceil(prev),0,H)
   if(y>=end+2&&has){prev=y;pt=t;continue}
   const a0=(1-b)*(1-a),a1=(1-b)*a,a2=b*(1-a),a3=b*a
   let nx=gx[k]*a0+gx[k+1]*a1+gx[k+n]*a2+gx[k+n+1]*a3
   let nz=gz[k]*a0+gz[k+1]*a1+gz[k+n]*a2+gz[k+n+1]*a3
   const convex=cr[k]*a0+cr[k+1]*a1+cr[k+n]*a2+cr[k+n+1]*a3
   // Preserve cliff faces with part of the local bilinear derivative.
   nx=nx*.67+((h00-h10)*(1-b)+(h01-h11)*b)*.33/dx
   nz=nz*.67+((h00-h01)*(1-a)+(h10-h11)*a)*.33/dz
   const d=sqrt(d2),steep=sqrt(nx*nx+nz*nz)
   const sun=max(0,(nx*lx+ly+nz*lz)/sqrt(1+steep*steep))
   const warmth=sun*warm
   const fleck=grain(x*.011,z*.011)
   const granite=smooth(clamp((steep+.19*convex+.164*fleck-.41)*2.48,0,1))
   const snow=smooth(clamp((hill-snowline+fleck*61-182*steep+140*convex)/235,0,1))
   const moss=clamp((hill-370)*.00084,0,.75)
   const rock=mix(162,234,snow)
   const leaf=1-granite
   const shade=(.37+.963*sun+.256*convex+.091*fleck)*light
   const mist=clamp(1-exp(-d*.000041),0,.756)
   const level=shade*(1-mist)
   const R=airR*mist+level*(1+.27*warmth+.14*twilight)*(leaf*mix(fr*(1-.18*moss),208,snow)+granite*rock)
   const G=airG*mist+level*(1+.054*warmth)*(leaf*mix(fg*(1-.14*moss),220,snow)+granite*(rock-5))
   const B=airB*mist+level*(1.19-.24*sun)*(leaf*mix(fb+13*moss,230,snow)+granite*(rock-13))
   if(!has){pr=R;pg=G;pb=B;has=true;pt=t}
   const row=max(0,ceil(y-.5))
   if(row<end){
    bottom=max(bottom,end);top=min(top,row)
    const f=1/max(1,prev-y)
    // Fine texture is locked to the world rather than the camera.
    const amp=(1-mist)*day*(1-.49*snow)
    const vert=w/F,dxs=vx*(pt-t),dzs=vz*(pt-t)
    for(let r=row;r<end;r++){
     const o=(r*W+col)*4,mu=clamp((r+.5-y)*f,0,1)
     const X=x+dxs*mu,Z=z+dzs*mu,Y=hill-(r+.5-y)*vert
     // Fractured granite runs steeply through the forest. Texture never
     // displaces named summits or changes the DEM used for occlusion.
     const trees=grain(X*.115+Y*.05,Z*.115-Y*.053)
     const fault=grain((X*.48+Z*.82+Y*.17)*.058,(Y+.31*Z)*.017)
     const veins=grain(X*.032-Y*.019,Z*.036+Y*.013)
     const tex=amp*((19+granite*16)*trees+(17+granite*44)*fault+18*veins)
     rgba[o]=R+(pr-R)*mu+tex
     rgba[o+1]=G+(pg-G)*mu+tex
     rgba[o+2]=B+(pb-B)*mu+tex
     rgba[o+3]=255
    }
    end=row
    if(!end)break
   }
   prev=y;pt=t;pr=R;pg=G;pb=B
  }
 }
 if(bottom<=top)return
 ctx.putImageData(cache.image,0,0,0,top,W,bottom-top)
 bg.drawImage(surface,0,top,W,bottom-top,0,top*heightPx/H,width,(bottom-top)*heightPx/H)
}
"""
