"""Match the GPU's local beach on the cached software rasterizer."""
def transform(engine):
    def swap(old, new):
        nonlocal engine
        if engine.count(old) != 1:
            raise ValueError('Sokcho CPU anchor changed: '+old)
        engine = engine.replace(old, new, 1)

    swap('  function mark(q,x,z,shadow){', '''  // Same shoreline as sokchoBeach in fsGround. Generate a small noise
  // tile once. Evaluate all shoreline samples when the terrain cache is
  // rebuilt, leaving only foam animation and glints for subsequent frames.
  const tile=new Float32Array(64*64)
  let seed=9417
  for(let k=0;k<tile.length;k++){
   seed^=seed<<13;seed^=seed>>>17;seed^=seed<<5;tile[k]=seed/2147483648
  }
  function chop(x,y){
   const a=floor(x),b=floor(y),r=(b&63)*64,s=((b+1)&63)*64
   const i=a&63,j=(a+1)&63,u=x-a,v=y-b
   return mix(mix(tile[r+i],tile[r+j],u),mix(tile[s+i],tile[s+j],u),v)
  }
  function beach(q,x,z,R,G,B,px){
   if(px>=7)return -1
   const edge=1650+.08*(z-350)+.16*max(z-375,0)+.1533333*max(z-400,0)
     +.0466667*max(z-550,0)+.1066667*max(z-575,0)+.1733333*max(z-800,0)
     -.16*max(z-875,0)-.14*max(z-900,0)+.18*max(z-950,0)
     -.16*max(z-1025,0)+.12*max(z-1050,0)+.08*max(z-1100,0)+.12*max(z-1125,0)
   const d=.886*(x-edge)
   if(d<=-84||d>=328)return -1
   let k=ramp(z,345,389)*(1-ramp(z,1110,1170))*(1-ramp(px,2.5,7))
      *ramp(d,-84,-59)*(1-ramp(d,136,328))
   if(d< -8)k*=max(ramp(d,-13,-8),ramp(R-B,33,58)*ramp(R,190,224))
   if(k<.001)return -1
   const u=x*.46+z*.888
   const broad=chop(d*.067,u*.033),ripple=chop(d*.52,u*.18)
   const grain=px<1.6?chop(x*2.84,z*1.7)*(1-ramp(px,.28,1.6)):0
   let r,g,b
   if(d<8){
    const fleck=px<.5?chop(x*8.7,z*7.1)*(1-ramp(px,.11,.5)):0
    const noise=broad*4+ripple*8+grain*11+fleck*23
    const damp=ramp(d+1.1*broad+.65*ripple,-11,-3)
    r=235+noise-70*damp;g=215+noise-57*damp;b=180+noise-38*damp
   }
   if(d> -4){
    const depth=d+min(11,abs(d)*.42)*(broad+.23*ripple)
    const bed=ramp(depth,1,30),deep=ramp(depth,22,110),far=ramp(depth,120,279)
    const luma=10*broad+9*ripple+8*grain
    const red=176-146*bed-13*deep,green=209-26*bed-56*deep-29*far,blue=192-11*bed-17*deep-13*far
    const film=ramp(d+.86*ripple+.41*grain,-2.7,3.3)
    if(d<8){r=mix(r,red,film);g=mix(g,green,film);b=mix(b,blue,film)}
    else{r=red;g=green;b=blue}
    r+=luma*.53*film;g+=luma*film;b+=luma*film
   }
   // Old marks never exceed 0xc100 (distance < 90 m). Reuse the top
   // bands for the crest phase and wash line without another pixel buffer.
   if(d> -6&&d<100){
    const v=d+.79*ripple+.4*grain
    if(d<5){
     const strength=k*(.66+.27*grain+.16*ripple)*(1-ramp(d,1.2,5))
     const phase=clamp(round((v+8)*16),0,255)
     marks[q]=0xe000|((floor(u*.031)&1)<<12)|(phase<<4)|clamp(round(strength*15),0,15)
    }else{
     const phase=v+2.57*sin(.064*u+.14*d)+2.47*broad
     const power=ramp(sin(.117*u+.109*d)+broad*1.35+.46*ripple,-1.18,.62)
     const strength=(.35+.65*power)*(.89+.4*grain+.23*ripple)
       *ramp(d,5,10)*(1-ramp(d,19,100))*k
     const amp=clamp(round(15*strength),0,15)
     marks[q]=amp?0xd000|((round(phase*256/23.6)&255)<<4)|amp:0
    }
   }
   return clamp(mix(R,r,k),0,255)|(clamp(mix(G,g,k),0,255)<<8)|(clamp(mix(B,b,k),0,255)<<16)
  }
  function mark(q,x,z,shadow){''')

    swap('   const a=round(65*t),b=round(91*t),retreat=7.2-4.24*sin(t*.958)', '''   const a=round(65*t),b=round(91*t),retreat=7.2-4.24*sin(t*.958)
   const wave=round(t*(256*3.6/23.6)),swash=.82+2.38*sin(t*.958),drift=.19*sin(t*.8)''')

    swap('    if(v){\n     const d=(v>>4)/32-4,phase=', '''    if(v>=0xe000){
     const d=((v>>4)&255)/16-8+swash+((v>>12)===15?drift:-drift)
     f=(v&15)*strength/15*max(0,1-abs(d)*.78,.42-max(0,d)*.075-max(0,-d)*.44)
    }else if(v>=0xd000){
     const p=(((v>>4)+wave+128)&255)-128,j=v&15
     const crest=max(0,1-abs(p)*.071)
     const trail=p>0?max(0,.62-p*.008)*max(0,j/7-.8):0
     f=min(.96,(crest+trail)*j*strength/15)
    }else if(v){
     const d=(v>>4)/32-4,phase=''')

    swap('return {reset,mark,finish,draw,clear,get active()', 'return {reset,mark,beach,finish,draw,clear,get active()')
    anchor='B=mix(B,151+37*near,weight)\n         }\n        }'
    swap(anchor,anchor+'''
        if(marking&&X>1550&&X<2480&&Z>345&&Z<1170){
         const tint=surf.beach(q,X,Z,R,G,B,eye?1/max(.01,z):1/max(.01,s))
         if(tint>=0){R=tint&255;G=(tint>>>8)&255;B=tint>>>16}
        }''')
    return engine
