// Illustrative traffic on the East Sea. The tracks do not represent an
// observed timetable, navigation channel or specific vessel. Local metres.
// type, centre X/Z, ellipse radii, signed seconds per lap, phase, length.
const seaFleet=[
 ['cruise',2480,570,322,215,-310,2.51,25],
 ['sail',2390,1010,220,120,360,1.8,12],
 ['trawler',1840,-80,320,146,-335,3.6,15],
 ['sail',1790,222,112,74,-243,3.1,11],
 ['trawler',1910,-649,254,124,312,2.65,14],
 ['cruise',2150,-1090,418,236,397,2.7,21],
 ['sail',2833,-163,155,286,-460,.6,14],
 ['trawler',2810,1900,300,227,435,4.2,16],
 ['sail',1950,-1940,238,224,475,.8,13],
 ['trawler',2340,35,140,129,242,.1,12]
]
const boatPaint={
 keel:swatch('173755'),teal:swatch('11747e'),trim:swatch('eb5734'),glass:swatch('19455c'),
 deck:swatch('cfb590'),sail:swatch('fff9dc'),ice:swatch('dbfffc'),wash:swatch('78cfda')
}
function seaPose(track,t){
 const [,cx,cz,u,v,period,phase]=track,a=phase+t*TAU/period
 const x=cx+u*cos(a),z=cz+v*sin(a),dx=-u*sin(a)*TAU/period,dz=v*cos(a)*TAU/period
 const speed=hypot(dx,dz)
 return {x,z,c:dx/speed,s:dz/speed,speed}
}
function boatCenter(t){
 const {x,z}=seaPose(seaFleet[0],t)
 return [x,z]
}
// Check a disc around a hull or a point of the wake, including the corners
// of every DEM cell it touches. A new shoreline must not strand a boat.
function boatWater(x,z,r){
 const [dx,dz]=D.step,u=x-D.start[0],v=z-D.start[1]
 const left=floor((u-r)/dx),right=ceil((u+r)/dx),top=floor((v-r)/dz),bottom=ceil((v+r)/dz)
 if(left<0||top<0||right>=D.n||bottom>=D.m)return false
 for(let j=top;j<=bottom;j++)for(let i=left;i<=right;i++){
  const k=i+D.n*j
  if(!wetCells[k]||D.dem[k]!==0)return false
 }
 return true
}
function boatWake(track,t,pose,size,near){
 // Sample the route backwards so the wake follows the curved stern track.
 const m=boatPaint,steps=near?11:4
 for(const side of [-1,1]){
  let a,b
  for(let j=0;j<=steps;j++){
   const k=j/steps,d=size*(.39+k*1.72),q=seaPose(track,t-d/pose.speed)
   const spread=side*size*(.10+k*.36),w=side*size*(.018+.045*sin(k*PI))*(near?.76:1)
   const x=q.x-q.s*spread,z=q.z+q.c*spread
   if(!boatWater(x,z,abs(w)+2))break
   const h=.084+.032*sin(t*3+side+j)
   const p=[x,h,z],r=[x-q.s*w,h,z+q.c*w]
   if(a)quad(a,b,r,p,(k<.53||near&&(j+side)%3===0)?m.ice:m.wash,.95-.26*k)
   a=p;b=r
  }
 }
}
function drawBoats(t){
 const m=boatPaint,previousGlow=glow
 glow=0
 for(const track of seaFleet){
  const [kind,,,,,,phase,L]=track,p=seaPose(track,t),{x,z,c,s}=p
  const px=eye?focal/max(1,hypot(x-eye.x,z-eye.z,eye.y)):scale
  const [u,v]=project(x,1,z),pad=px*L*2.4+6
  if(u< -pad||v< -pad||u>width+pad||v>heightPx+pad||!boatWater(x,z,L*.66))continue
  const near=px*L>28,sail=kind==='sail',cruise=kind==='cruise'
  const W=L*(sail?.143:cruise?.174:.19),deck=L*(cruise?.106:.093)
  const wave=phase+t*(.92+L*.019),heave=.11*sin(wave)
  const pitch=.021*sin(wave*.83),roll=(sail?.10:.036)*cos(wave*1.15)
  // All fittings use the hull's local axes, including roll and pitch.
  const point=(f,h,r=0)=>{
   const B=f-pitch*h,R=r-roll*h
   return [x+B*c-R*s,heave+h+pitch*f+roll*r,z+B*s+R*c]
  }
  const rod=(a,b,w,col)=>stroke3(point(...a),point(...b),w,col,4)
  const cabin=(f,h,length,height,r,col,cap=col)=>{
   const ringAt=y=>[point(f+length/2,y,r),point(f-length/2,y,r),point(f-length/2,y,-r),point(f+length/2,y,-r)]
   const roof=ringAt(h+height)
   join(ringAt(h),roof,col);quad(...roof,cap)
  }
  // Raked bow, square transom, coloured waterline and pale gunwale.
  const section=(y,k)=>[[.54,0],[.35,.77],[.13,1],[-.39,1],[-.47,.75],[-.47,-.75],[-.39,-1],[.13,-1],[.35,-.77]]
    .map(([f,r])=>point(f*L*k,y,r*W*k))
  const foot=section(-.66,.84),line=section(deck*.74,.97),edge=section(deck,1)
  join(foot,line,cruise?m.keel:sail?white:m.teal)
  join(line,edge,sail?m.keel:cruise?white:m.trim)
  hull(edge,cruise?white:m.deck)
  if(sail){
   cabin(-L*.08,deck,L*.37,.59,W*.55,white)
   const H=deck+L*1.14
   rod([0,deck],[0,H],.074,steel)
   // Two-sided, cambered cloth remains visible while the boat turns.
   for(const side of [-1,1]){
    const foot=point(side*L*.41,deck+.93,.48),base=point(side*.19,deck+1.12)
    const tip=point(side*.13,H-(side>0?L*.22:.21)),belly=point(side*L*.14,deck+L*.39,.70+.08*sin(2*wave))
    for(const sign of [-1,1]){
     tri(base,foot,belly,m.sail,.94,sign)
     tri(foot,tip,belly,side>0?white:m.sail,1,sign)
     tri(tip,base,belly,m.sail,.88,sign)
    }
   }
   if(near)rod([0,deck+1.08],[-L*.41,deck+.93,.48],.066,steel)
  }else{
   const f=cruise?0:L*.105,len=L*(cruise?.68:.31),r=W*.8
   cabin(f,deck,len,1.07,r,white)
   cabin(f,deck+1.07,len,1.22,r,m.glass)
   cabin(f,deck+2.29,len+.53,.26,r+.19,white)
   if(cruise){
    cabin(L*.105,deck+2.55,L*.32,1.46,r*.77,m.glass)
    cabin(L*.105,deck+4.01,L*.35,.21,r*.83,white)
    cabin(-L*.20,deck+2.55,L*.079,1.67,r*.41,m.trim,m.keel)
    if(near)for(let j=-3;j<=3;j++)for(const side of [-1,1]){
     const a=j*len/8
     rod([a,deck+1.07,side*r],[a,deck+2.29,side*r],.081,white)
    }
   }else{
    cabin(-L*.26,deck,L*.20,.67,W*.63,m.deck,m.teal)
    for(const side of [-1,1])rod([-L*.24,deck,side*W*.9],[-L*.32,deck+3.27,side*W*.77],.093,steel)
    rod([-L*.32,deck+3.27,-W*.77],[-L*.32,deck+3.27,W*.77],.094,m.trim)
   }
   const mast=cruise?deck+4.22:deck+2.55
   rod([L*.09,mast],[L*.09,mast+2.36],.108,white)
   if(near){
    rod([L*.09,mast+1.52,-.75],[L*.09,mast+1.52,.75],.10,white)
    for(const side of [-1,1]){
     for(const a of [-.38,-.13,.12])rod([a*L,deck,side*W],[a*L,deck+.76,side*W],.048,white)
     rod([-.38*L,deck+.76,side*W],[.12*L,deck+.76,side*W],.054,white)
    }
   }
   glow=.92
   cabin(L*.09,mast+2.36,.33,.28,.17,lamp)
   glow=0
  }
  boatWake(track,t,p,L,near)
 }
 glow=previousGlow
}
