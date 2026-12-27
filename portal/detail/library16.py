"""Busong Library, B11485. South elevation BMq5k9TEEldWEemyN5lO8g,356,4,80.
Use the registered outline and total height. The elevation split, secondary
windows and truss dimensions are estimates from the available views.
"""

def transform(engine):
    def before(token, code):
        nonlocal engine
        if engine.count(token)!=1:
            raise ValueError('Check Busong Library body hook '+token[:65])
        engine=engine.replace(token,code+'\n'+token)
    before('function city(){',MODEL)
    before('  const unit15=shopRow15.get(i)',"""
  if(i===11485&&library16){
   glow=storeyPitch=0
   busongLibrary16(face,y,h)
   continue
  }""")
    before('  if(shopRow15.has(i))continue','  if(i===11485&&library16)continue')
    before(' if(p.changin15){',"""
 if(p.busongLibrary16){
  fill(0,0,1,1,'#182f50')
  fill(.018,.84,.964,.035,'#93acc6')
  textFit(p.siteText,.5,.454,.94,.62,'#fffef8')
  return
 }""")
    return engine


MODEL="""
// Local coordinates run east along the registered south wall, then outward.
// All heights, including the inclined silver rim, fit below roofs[11485].
function busongLibrary16(face,peak,height){
 const e=sectionOf(face,0),L=e.l,U=x=>(x-215)*L/517
 const base=peak-height+.25,H=peak-base,roof=H-1.79
 const A=U(344),B=U(405),C=U(565),porch=5.44
 const [sand,pale,stone,grey,steel,edge,dark,red,redTrim,ink,blue,shadow,pv,navy]=
  ['dbcab0','f4e4c8','b5aa99','a1a5a4','808d92','dbe0df','252e35','862639','631e31',
   '17232b','457996','4d5862','264560','203958'].map(swatch)
 const sky=['71a6bc','86b4c5','7babc5','6496ac','9bc2d3'].map(swatch)
 const point=(u,y,v)=>[face[1][0]-u*e.dx+v*e.dz,base+y,face[1][2]-u*e.dz-v*e.dx]
 const pane=(u,y,w,h,m,out)=>surface(e,L/2-u,base+y,w,h,m,out)
 const block=(u,y,w,h,m,v,d,cap=m)=>normalStrip(e,L/2-u,base+y,w,h,d,m,v,cap)
 const wall=(p,q,y,h,m)=>quad(p(y),p(h),q(h),q(y),m,1,1)
 const corner=(u,v)=>y=>point(u,y,v)
 // Clip the front into a real recessed vestibule and a two-storey overhang.
 const low=face.map(([x,_,z])=>[x,altitude(x,z)-1.35,z])
 seatWalls13(low)
 const upper=face.map(([x,_,z])=>[x,base+roof,z])
 for(let j=1;j<8;j++){
  const k=(j+1)%8
  quad(low[j],upper[j],upper[k],low[k],sand,1,1)
  const side=sectionOf(face,j)
  normalStrip(side,0,base+roof-.23,side.l,.23,.08,edge)
  if(side.l<9)continue
  for(let n=0;n<3;n++){
   const y=base+.91+n*3.04,w=side.l*.78,count=ceil(w/2.35)
   surface(side,0,y-.08,w+.16,1.6,steel,.022)
   for(let k=0;k<count;k++)surface(side,(k+.5-count/2)*w/count,y,w/count-.12,1.45,
    sky[(j+k+2*n)%5],.055)
  }
 }
 const fronts=(a,b,y,h,m,v=0)=>wall(corner(b,v),corner(a,v),y,h,m)
 fronts(0,A,-1.7,roof,sand)
 fronts(A,C,-1.7,porch,grey,-2)
 fronts(A,B,porch,roof,stone,-2)
 fronts(B,L,porch,roof,sand)
 fronts(C,L,-1.7,porch,red)
 wall(corner(A,-2),corner(A,0),-1.7,roof,sand)
 wall(corner(B,0),corner(B,-2),porch,roof,sand)
 wall(corner(C,0),corner(C,-2),-1.7,porch,redTrim)
 quad(point(B,porch,0),point(B,porch,-2),point(C,porch,-2),point(C,porch,0),stone,1,1)
 upper.push(point(A,roof,0),point(A,roof,-2),point(B,roof,-2),point(B,roof,0))
 for(const [a,b,c] of [[0,7,6],[5,4,3],[5,3,2],[5,1,6],[5,2,1],
                        [1,8,9],[1,9,6],[9,10,6],[10,11,6],[11,0,6]])
  tri(upper[a],upper[b],upper[c],grey)
 // Tall glazed bays. Recessed glass, alternating reflection tones and stone fins.
 function windows(left,right,y,h,n,v,fin){
  const w=right-left
  pane((left+right)/2,y,w,h,shadow,v+.024)
  let l=left
  for(let j=0;j<n;j++){
   const r=left+w*(j+1)/n+(n===15&&j<n-1?[.17,-.1,.04][j%3]:0)
   const span=r-l-fin-.065,u=(l+r)/2
   pane(u,y+.061,span,h*.46-.09,fin>.2?sky[(j+3)%5]:blue,v+.05)
   pane(u,y+h*.46,span,h*.54-.069,sky[(j+1)%5],v+.05)
   pane(u,y+h*.75,span,.048,steel,v+.075)
   pane(u-span*.5+.045,y+h*.46,.062,h*.54-.07,edge,v+.076)
   if(fin>.2)block(l,y-.018,fin,h+.036,j%3?pale:sand,v+.01,.24)
   else pane(l,y,fin,h,edge,v+.09)
   l=r
  }
  if(fin>.2)block(right,y-.018,fin,h+.036,pale,v+.01,.24)
 }
 windows(U(234),U(334),.045,3.72,6,0,.078)
 windows(U(254),A-.19,6.91,roof-7.11,5,0,.32)
 windows(B+.23,U(708),5.64,roof-5.88,15,0,.38)
 block(A/2,5.91,A,1,sand,-.025,1.05,pale)
 block(A/2,5.84,A+.06,.11,stone,0,1.08)
 pane(U(285),6.06,5.4,.67,ink,1.066)
 pane(U(285),6.19,4.94,.041,shadow,1.084)
 for(let j=0;j<3;j++)windows(A+.43,B-.29,3.81+j*2.07,1.31,3,-2,.06)
 block((B+L)/2,porch,L-B,.19,stone,0,.28)
 block((B+L)/2,roof-.175,L-B,.175,edge,0,.31)
 for(const x of [410,475,546]){
  block(U(x),-.89,.58,porch+.89,sand,-.42,.59)
  block(U(x),-.87,.69,1.02,stone,-.475,.70)
 }
 // A sheltered entrance at the rear of the colonnade and a projecting fascia.
 const center=U(444),width=U(483)-B
 windows(B+.21,U(483)-.18,.02,2.56,6,-2,.092)
 for(const d of [-1,1])pane(center+d*.15,.78,.053,.71,edge,-1.87)
 block(center,2.44,width,1.22,navy,-2.03,2.81,steel)
 board(e,L/2-center,base+2.486,width-.14,1.13,.816,{index:11485,siteText:'부송도서관',busongLibrary16:true})
 block(center,-1.22,8.14,1.22,steel,-2.08,3.1,stone)
 for(let j=0;j<5;j++)block(center,-1.24,8.14,1.12-.116*j,grey,1.02+j*.4,.4,j%2?stone:grey)
 // Wine-coloured east wing.
 block((C+L)/2,.1,L-C,4.69,red,0,.35,redTrim)
 block((C+L)/2,4.79,L-C,.15,redTrim,0,.42)
 for(let j=0;j<4;j++){
  const u=C+2.18+3.29*j
  pane(u,1.02,2.25,2.35,redTrim,.375)
  pane(u,1.18,2.03,2.06,blue,.41)
  pane(u,2.56,2.04,.075,edge,.44)
  pane(u,1.18,.07,2.06,steel,.44)
 }
 // North roof array, 28 m by 6 m, clear of the open internal courtyard.
 block(16.1,roof,28.18,.28,steel,-34.6,6.18,edge)
 for(let i=0;i<14;i++)for(let j=0;j<5;j++){
  const u=3.1+2*i,v=-33.91+j*1.2
  quad(point(u-.96,roof+.299,v-.56),point(u+.96,roof+.299,v-.56),
       point(u+.96,roof+.299,v+.56),point(u-.96,roof+.299,v+.56),pv)
 }
 // A narrow sloped metal canopy with two rows of braced supports.
 const left=U(273),right=U(585),mid=(left+right)/2,span=right-left
 for(const [v,h]of [[-.41,H-.13],[-6.79,H-.83]]){
  block(mid,h,span,.13,edge,v-.09,.18)
  block(mid,roof+.075,span,.11,steel,v-.046,.092)
  for(let k=0;k<=12;k++){
   const x=left+k*span/12
   block(x,roof,.098,h-roof,steel,v-.05,.1)
   if(k===12)continue
   const q=x+span/12,y=k%2?h:roof+.13,t=k%2?roof+.13:h
   const a=point(x,y,v),b=point(q,t,v),c=point(q,t+.09,v),d=point(x,y+.09,v)
   quad(a,b,c,d,edge,1,1)
   quad(point(x,y,v-.04),point(q,t,v-.04),point(q,t+.09,v-.04),point(x,y+.09,v-.04),edge,1,-1)
  }
 }
 // Give the canopy a real thickness, including the two side faces.
 const sheet=d=>[point(left,H-.70-d,-6.69),point(right,H-.70-d,-6.69),
                  point(right,H-d,-.51),point(left,H-d,-.51)]
 const top=sheet(.01),bottom=sheet(.12)
 quad(...top,steel)
 quad(...bottom,shadow,1,1)
 join(bottom,top,edge)
}
"""
