"""Iksan Lotte Mart. Add detail to the existing surveyed shells and west car park."""

def transform(engine):
    def patch(anchor, replacement):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError("Unexpected Iksan source near " + anchor[:70])
        engine = engine.replace(anchor, replacement)

    start = "function mallModel(i,face,y,h){"
    patch(start, _DETAIL + start)
    curtain = "  const rail=tone===0?swatch('435658'):swatch('203439')"
    patch(curtain, """  if(i===6158)return martGlazing96(e,base,pane,bar,u,v,w,h,n,m,tone,d)
""" + curtain)
    solar = "  martSolar(E,y)"
    patch(solar, solar + "\n  martTrim96(face,E,sectionOf(main,0),front,side,B,h,offset)")
    # Paint after the generic opaque bay rectangles, so the wear is visible.
    boundary = " for(let [i,b] of gardenWalks.entries())if(near(b)){"
    patch(boundary, " if(density>=1&&near({x:-1112,z:299,u:-1077,v:347}))martPavement96(g,line)\n" + boundary)
    stop = "  box(u,altitude(u,v),v,1.51,.14,.19,inkStone,a)"
    patch(stop, stop + """
  if(x<-1000){
   const y=altitude(u,v)+.148
   for(const t of [-.48,.48])quad(...rect(u+cos(a)*t,y,v+sin(a)*t,.21,.18,a),ochre)
  }""")
    return engine


_DETAIL = r"""
// Existing lot 833-2 shell, graphic boards, solar rows and parking layout are
// unchanged. Secondary trim and plant are illustrative, in local metres.
function martGlazing96(e,B,p,b,u,v,w,h,n,m,tone,d){
 const shop=tone===2,rail=swatch(shop?'233239':'46595c'),rim=swatch('96aaac')
 const glass=shop?['354448','3a4b4e','324146']:['6f909b','7899a2','76949b']
 const dx=w/n,dy=h/m
 // Reflect a cool bright sky at the upper edge, a darker street below.
 function pane(x,y,base,top,m){
  const at=(l,k,s)=>[e.x+l*e.dx+d*e.dz,B+k,e.z+l*e.dz-d*e.dx,m,s*tint]
  quad(at(x,y,base),at(x,y+dy,top),at(x+dx,y+dy,top),at(x+dx,y,base),m,1,1)
 }
 for(let j=0;j<n;j++){
  const x=u-w/2+j*dx,light=.045*cos(j*.91)+.06*sin(j*.63)
  const mat=swatch(glass[(j*7+(j>>2))%3])
  for(let k=0;k<m;k++){
   const sky=light+.22*k/m
   pane(x,v+k*dy,.66+sky,1.015+sky,mat)
  }
  if(shop&&j%4!==2)p(x+dx/2,v+.75*h,.68*dx,.066,swatch('baab8e'),d+.018)
 }
 for(let j=0;j<=n;j++){
  const x=u+w*(j/n-.5)
  if(!shop&&j%3===0)b(x,v,.123,h,rail,.146,d-.025,rim)
  else p(x,v,.086,h,rail,d+.03)
  p(x-.034,v,.018,h,rim,d+(!shop&&j%3===0?.138:.048))
 }
 for(let k=0;k<=m;k++){
  const y=v+dy*k
  if(!shop&&k%2===0)b(u,y-.065,w,.132,rail,.128,d+.007,rim)
  else p(u,y-.049,w,.1,rail,d+.06)
  if(k<m){
   p(u,y+dy*.81,w,.036,rim,d+.083)
   if(!shop)p(u,y+dy-.196,w,.116,swatch('435a61'),d+.02)
  }
 }
}
function martTrim96(face,E,returnWall,front,side,B,h,offset){
 const joint=swatch('b0a897'),rust=swatch('c8bfae'),edge=swatch('8b8980')
 const dark=swatch('39464a'),rim=swatch('c1c6c2'),flashing=swatch('7d827d')
 const kit=e=>facadeKit(6158,e,B)
 // Use individually toned sheet joints on the solid areas only.
 function skin(e,u,y,w,v){
  const [p]=kit(e),n=Math.ceil(w/2.29),m=Math.ceil(v/1.46)
  for(let j=1;j<n;j++){
   const x=u+w*(j/n-.5)
   p(x,y,.033,v,joint,.036)
   if(j%3===1)p(x+.113,y+v*.74,.168,v*.26,rust,.023)
  }
  for(let k=0;k<=m;k++)p(u,y+k*v/m,w,.029,joint,.048)
 }
 const [p,b]=kit(E)
 skin(E,-3.58,4.4,11.58,h-4.6)
 skin(E,-34.87,4.4,3.89,h-4.6)
 skin(E,-21.1,28.2,23.4,h-28.4)
 for(let x of [-32.87,-9.33])b(x,4.4,.165,23.91,flashing,.33,0,rim)
 for(let y of [4.42,17.09,18.36,28.17])b(-21.1,y,23.66,.095,dark,.35,0,rim)
 // Physical depth behind the original projecting sign, rain lip and reveals.
 b(-2.41,3.78,11.13,.94,swatch('564d46'),.542,0,edge)
 const door=-1.06
 b(door,3.47,6.21,.215,dark,1.37,0,rim)
 b(door,3.615,6.26,.079,flashing,.11,1.31,rim)
 p(door,.055,5.72,3.416,dark,.231)
 for(let j=-2;j<2;j++){
  const x=door+(j+.5)*1.346
  p(x,.174,1.307,2.48,swatch(j===-1||j===0?'31515a':'496167'),.255)
  p(x,2.737,1.305,.612,swatch('637b80'),.255)
  p(x,1.17,1.302,.068,rim,.284)
  b(x,.084,1.321,.114,flashing,.049,.25,rim)
 }
 for(let j=-2;j<=2;j++)b(door+j*1.346,.08,.052,3.36,flashing,.09,.248,rim)
 for(let s of [-1,1]){
  b(door+s*2.915,.012,.24,3.46,edge,.82,0,rim)
  b(door+s*.133,.835,.042,.765,rim,.116,.276)
 }
 b(door,.003,5.6,.079,dark,.96,0,flashing)
 // Thin aluminium edge around the supplied Hi-Mart poster, below its lettering.
 const [,fb]=kit(front),fw=front.l
 for(const s of [-1,1])fb(fw*(.247+s*.215),6.48,.092,10.79,flashing,.364,0,rim)
 for(const y of [6.47,17.22])fb(fw*.247,y,fw*.433,.099,dark,.37,0,rim)
 skin(side,0,4.69,side.l-.14,15.22)
 const west=sectionOf(face,2),[wp,wb]=kit(west)
 skin(west,0,4.42,west.l-.17,h-4.64)
 for(let k=0;k<4;k++){
  const y=6.41+k*3.89,l=west.l*.68
  wb(west.l*.06,y-.069,l,.078,edge,.23,0,rim)
  wp(west.l*.06,y+.32,l,.044,flashing,.104)
  for(let j=1;j<16;j++)wp(west.l*.06+l*(j/16-.5),y,.092,.46,rim,.121)
 }
 // Exposed joint between lower and taller roofs. Keep the red pylon clear.
 skin(returnWall,7.7,20.35,14.84,h-20.64)
 const [,rb]=kit(returnWall)
 rb(7.72,20.11,14.88,.27,flashing,.17,0,rim)
 for(let x of [1.18,14.89])rb(x,20.15,.104,h-20.21,edge,.198,0,rim)
 // Local flat roofing, step flashing, seams and mechanical equipment stay
 // between the corner pylon and first existing PV bank. Heights approximate.
 function patch(e,u,d,w,l,y,cap){
  function panel(x,z,a,t,m,dy=.023){
   const [X,Z]=offset(e,u+x,-d-z)
   quad(...rect(X,B+y+dy,Z,a,t,e.a),m)
  }
  panel(0,0,w,l,cap)
  for(let x=1.44;x<w;x+=1.44)panel(x-w/2,0,.042,l,edge,.041)
  panel(0,.15,w,.067,flashing,.044)
  panel(0,-l/2+.18,w,.34,flashing,.05)
 }
 patch(front,0,14.98,fw-1.01,29.19,20.1,swatch('99a69e'))
 patch(E,-17.42,11.54,36.28,22.18,h,swatch('bebeb1'))
 // A restrained pair of roof ventilators. The fan shrouds use 12-sided caps.
 for(let k=0;k<2;k++){
  const u=-27.28+k*3.42,d=12.08,y=h+.056
  const [x,z]=offset(E,u,-d)
  quad(...rect(x,B+y,z,3.23,5.64,E.a),flashing)
  b(u,y,2.75,.31,dark,5.2,-d-2.6,flashing)
  b(u,y+.31,2.56,1.16,rim,4.87,-d-2.435)
  b(u,y+.48,2.17,.78,dark,.043,-d+2.433)
  for(let j=0;j<5;j++)b(u,y+.52+.15*j,2.18,.042,flashing,.057,-d+2.473,rim)
  for(const s of [-1,1]){
   const [X,Z]=offset(E,u,-d+s*1.18)
   disk(X,B+y+1.49,Z,.953,.953,edge,12)
   disk(X,B+y+1.525,Z,.814,.814,dark,12)
   disk(X,B+y+1.549,Z,.237,.237,flashing,8)
   for(let j=-2;j<=2;j++){
    const [U,V]=offset(E,u,-d+s*1.18+j*.26)
    quad(...rect(U,B+y+1.562,V,1.64-.084*j*j,.053,E.a),edge)
   }
  }
 }
}
function martPavement96(g,line){
 // Follow the existing west parking grid and continue its crossfall. Canvas
 // detail only, so no additional vehicles, kerb collisions or terrain offsets.
 g.save()
 g.lineCap='butt'
 for(const x of [-1101,-1088.4]){
  for(const d of [-.98,.98]){
   line([x+d-.33,300,x+d+1.04,342],.58,'#313b4115')
   line([x+d-.33,300,x+d+1.04,342],.23,'#393f4614')
  }
 }
 for(const [x,z,a] of westCourt){
  g.save();g.translate(x,z);g.rotate(a)
  g.fillStyle='#252e384a';g.fillRect(-.84,-2.36,1.68,.46)
  g.fillStyle='#393f4618';g.fillRect(-.74,-.56,1.48,1.15)
  g.restore()
 }
 // Narrow drainage run inside the existing pavement boundary.
 line([-1078.62,299,-1077.39,337],.53,'#929995')
 line([-1078.62,299,-1077.39,337],.132,'#565e60')
 for(let j=0;j<5;j++){
  g.save();g.translate(-1078.54+j*.26,301.6+j*8);g.rotate(-.0324)
  g.fillStyle='#394448';g.fillRect(-.216,-.42,.432,.84)
  g.fillStyle='#808b8b'
  for(let k=0;k<7;k++)g.fillRect(-.206,-.391+k*.118,.412,.05)
  g.restore()
 }
 g.restore()
}
"""
