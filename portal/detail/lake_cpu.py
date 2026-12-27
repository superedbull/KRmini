"""Sokcho's sheltered water in the cached software rasterizer."""

def transform(engine):
    def swap(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Sokcho CPU water anchor changed: ' + old[:64])
        engine = engine.replace(old, new, 1)

    # Supersede the single-camera lagoon effect added by coast_city.
    begin = engine.index('  function lagoon(x,z,px){')
    end = engine.index('  function mark(q,x,z,shadow){', begin)
    swap(engine[begin:end], LAGOON)
    begin = engine.index('        if(marking&&Y<.36&&B-R>23&&G-R>12&&B>=G){')
    end = engine.index('         if(d>=0){', begin)
    swap(engine[begin:end], WATER)
    swap('   for(let i=0;i<count;i++){\n    const q=list[i],v=marks[q],g=lit?glints[q]:0', ANIMATE)
    return engine


WATER = """        if(marking&&B-R>23&&G-R>12&&B>=G){
         // Yeongnang is elevated above the sea-level wave mesh.
         const d=Y<.36?surf.mark(q,X,Z,occl):-1
         if(d<0||surf.weight<.999){
          const bay=surf.lagoon(q,X,Z,1/max(.01,eye?z:s),occl,Y<.36?surf.weight:-1,R,G,B)
          if(bay>=0){R=bay&255;G=(bay>>>8)&255;B=bay>>>16}
         }
"""

LAGOON = """  function lagoon(q,x,z,px,shadow,sea,R,G,B){
   const a=(x-ox)/dx,b=(z-oz)/dz,i=floor(a),j=floor(b),k=j*n+i,l=k+n
   const u=a-i,v=b-j,p=k*4,h=l*4
   const wet=mix(mix(wetCells[k],wetCells[k+1],u),mix(wetCells[l],wetCells[l+1],u),v)
   if(sea<0)sea=mix(mix(mask[p],mask[p+4],u),mix(mask[h],mask[h+4],u),v)/255
   // The exposed-sea mask already includes fractional shoreline coverage.
   // Remove that contribution before blending the ocean over this layer.
   const cover=ramp((wet-sea)/max(.001,1-sea),.12,.64)
   if(!(cover>0))return -1
   const shore=mix(mix(mask[p+1],mask[p+5],u),mix(mask[h+1],mask[h+5],u),v)-16
   const north=(1-ramp(z,-2140,-1830))*(1-ramp(x,490,810))
   const lake=ramp(z,-1190,-620)*(1-ramp(z,490,1080))*(1-ramp(x,815,1180))
   const vx=x-X,vz=z-Z,range=max(.01,sqrt(vx*vx+vz*vz+Y*Y))
   const slope=min(1,Y/range),sky=(1-slope)*(1-slope)
   // Narrow the frequency band for foreshortened and distant ripples.
   // All phases stay in local metres as the user pans and rotates.
   px/=sqrt(max(.08,slope))
   const along=.91*z-.41*x,across=.91*x+.41*z
   const basin=chop(.007*x+.002*z,.008*z-.003*x)
   const fan=chop(.041*across+basin*2.3,.014*along)
   const mid=1-ramp(px,2.6,8),fine=1-ramp(px,.65,2.5),micro=1-ramp(px,.12,.55)
   const swell=mid?chop(.143*across+1.6*fan,.042*along-.018*across):0
   const chopA=fine?chop(.54*across+1.35*swell,.13*along+.11*across):0
   const chopB=micro?chop(2.75*across+1.6*chopA,.64*along-.23*across):0
   const crest=mix(mix(mix(fan,swell,mid),chopA,fine),chopB,micro)
   const cross=chop(.088*across-.043*along,.036*along+.71*fan)
   const wind=13*basin+14*fan+9*mid*swell+7*fine*chopA+19*crest+8*cross
   const bed=(1-ramp(shore+basin*9,1,97))*(.88+.18*fan)
   const r=39-11*north-15*lake+35*bed+62*sky+.73*wind
   const g=87+41*north+11*lake+43*bed+72*sky+wind
   const blue=126+8*north-2*lake+26*bed+77*sky+1.03*wind

   // Foam always has a nonzero low nibble. Use the remaining codes for
   // two independent wave phases (5+4 bits) and a 3-bit reflection gain.
   // Buildings erase these records via clear() like other surf candidates.
   if(!marks[q]&&(!lit||!glints[q])){
    const alignment=(vx*sun[0]+Y*sun[1]+vz*sun[2])/range
    const light=.48+.36*ramp(alignment,.46,.97)+.16*ramp(alignment,.93,1)
    const resolved=1-.71*ramp(px,6,20)
    const gain=clamp(round(7*resolved*cover*(1-sea)*(1-.91*shadow)*light*(1+.34*fan)),0,7)
    if(gain){
     const phase=round(.69*across+10*fan+16*crest+4*cross)&31
     const side=mix(mix(cross,swell,fine),chopA,micro)
     const drift=round(.23*across-.13*along+11*side-3.1*crest+4*basin)&15
     marks[q]=(phase<<11)|(drift<<7)|(gain<<4)
    }
   }
   return clamp(mix(R,r,cover),0,255)|(clamp(mix(G,g,cover),0,255)<<8)|(clamp(mix(B,blue,cover),0,255)<<16)
  }
"""

ANIMATE = """   const driftA=round(t*42),driftB=round(t*59)
   for(let i=0;i<count;i++){
    const q=list[i],v=marks[q],g=lit?glints[q]:0
    if(v&&!(v&15)){
     const first=sine[((v>>>11)*8-driftA)&255]
     const second=sine[(((v>>>7)&15)*16+driftB)&255]
     const gain=(v>>>4)&7
     const crest=max(0,.91*first+.74*second-.65)
     const tip=crest*crest*crest
     const sparkle=tip*tip*gain*sunlight
     const wave=(6.9*first+5.3*second)*strength*min(1,.3*gain)
     const c=pixels[q]
     pixels[q]=clamp((c&255)+.76*wave+sparkle*26,0,255)|
      (clamp((c>>8&255)+wave+sparkle*(23-6*L.dusk),0,255)<<8)|
      (clamp((c>>16&255)+wave+sparkle*(20-9*L.dusk),0,255)<<16)|0xff000000
     continue
    }"""
