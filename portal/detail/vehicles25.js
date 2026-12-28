// Front +X, kerb +Z, in metres. Every mesh is built once in this frame.
// The instanced shader and the software renderer consume identical surfaces.
// A negative material denotes the individual passenger car's paint.
const fleet25=(()=>{
 const [rubber,chrome,shadow,window,sky,ice,brake,amber,creamSilver,orange,leaves,blue,navy,
  pale,cyan,yellowLED,redLED,spoke,windscreen,edge]=
  '151a1e d9e1e4 222b33 162b35 466372 edfaff ef3543 ffab36 d9dcd7 ff7b21 01835c 2866ac 182b44 c8dce8 49ebe2 ffb542 ff564e 697884 2b4754 56636d'.split(' ').map(paint)
 const variants=new Map(),digits=new Map()
 function mesh(){
  const raw=[]
  // Winding and vertex normals are computed from an interior point per
  // feature so the same model works with back-face culling on and off.
  function tri(a,b,c,o,m,q=0){
   const x=b[0]-a[0],y=b[1]-a[1],z=b[2]-a[2]
   const u=c[0]-a[0],v=c[1]-a[1],w=c[2]-a[2]
   let nx=y*w-z*v,ny=z*u-x*w,nz=x*v-y*u
   const mag=Math.hypot(nx,ny,nz)
   if(mag<1e-8)return
   if(nx*(a[0]-o[0])+ny*(a[1]-o[1])+nz*(a[2]-o[2])<0){
    const t=b;b=c;c=t;nx=-nx;ny=-ny;nz=-nz
   }
   for(const p of [a,b,c])raw.push(...p,nx/mag,ny/mag,nz/mag,m,q)
  }
  const quad=(a,b,c,d,o,m,q)=>{tri(a,b,c,o,m,q);tri(a,c,d,o,m,q)}
  function cap(p,o,m,q){
   for(let i=2;i<p.length;i++)tri(p[0],p[i-1],p[i],o,m,q)
  }
  function link(a,b,o,m,q){
   for(let i=0;i<a.length;i++){const j=(i+1)%a.length;quad(a[i],a[j],b[j],b[i],o,m,q)}
  }
  // Asymmetric nose and tail radii. An intermediate corner vertex keeps
  // the shoulder highlights curved without rounding every flat surface.
  function shell(l,r,w,y,h=.18,fine=false){
   const z=h*.78
   const row=[ [l+h,y,-w],[r-h,y,-w] ]
   if(fine)row.push([r-h*.29,y,-w+z*.29])
   row.push([r,y,-w+z],[r,y,w-z])
   if(fine)row.push([r-h*.29,y,w-z*.29])
   row.push([r-h,y,w],[l+h,y,w])
   if(fine)row.push([l+h*.29,y,w-z*.29])
   row.push([l,y,w-z],[l,y,-w+z])
   if(fine)row.push([l+h*.29,y,-w+z*.29])
   return row
  }
  function part(x,y,z,w,h,d,m,q){
   const o=[x,y+h*.5,z],r=t=>[[x-w/2,t,z-d/2],[x+w/2,t,z-d/2],[x+w/2,t,z+d/2],[x-w/2,t,z+d/2]]
   const a=r(y),b=r(y+h)
   link(a,b,o,m,q);cap(b,o,m,q)
  }
  function side(s,d,x,X,y,Y,m,q){
   quad([x,y,d*s],[X,y,d*s],[X,Y,d*s],[x,Y,d*s],[x,y,0],m,q)
  }
  function end(x,z,Z,y,Y,m,q){
   quad([x,y,z],[x,y,Z],[x,Y,Z],[x,Y,z],[0,y,z],m,q)
  }
  function wheel(s,x,r,w,n,detail){
   const ring=(d,z)=>Array.from({length:n},(_,i)=>{
    const a=i*TAU/n
    return [x+d*cos(a),r+.004+d*sin(a),z*s]
   })
   const center=[x,r+.004,s*(w-.115)]
   const outer=ring(r,w),hub=ring(r*.616,w+.008)
   if(detail>=2)link(ring(r,w-r*.6),outer,center,rubber)
   cap(outer,center,rubber)
   cap(hub,center,alloy)
   if(detail>2){
    cap(ring(r*.50,w+.011),center,shadow)
    cap(ring(r*.184,w+.022),center,chrome)
    for(let i=0;i<5;i++){
     const at=(d,b)=>[x+d*r*cos(b),r+.004+d*r*sin(b),s*(w+.017)]
     const a=TAU*i/5
     quad(at(.14,a-.43),at(.57,a-.05),at(.57,a+.16),at(.14,a+.32),center,chrome)
    }
   }
  }
  return {tri,quad,cap,link,shell,part,side,end,wheel,finish:()=>new Float32Array(raw)}
 }
 function car(level,suv){
  const key=2*level+Number(suv)
  if(variants.has(key))return variants.get(key)
  const M=mesh(),{shell,part,side,end,link,cap,quad,wheel}=M
  const close=level===3,rich=level>=2,body=-1
  const sill=suv?.97:.873,top=suv?1.651:1.422
  const cabin=suv?-1.955:-1.74,pillar=suv?-1.703:-1.036
  const base=shell(-2.129,2.13,.857,level?.195:.1,.216,close)
  const belt=shell(-2.211,2.194,.91,.601,.205,close)
  const hip=shell(-2.121,2.055,.862,sill,.275,close)
  // The headlight brow sits lower than the door sill. Add an extra
  // longitudinal section at the foot of each A-pillar so that the shoulder
  // stays level below the glass, and slopes only over the nose.
  for(const p of hip)if(p[0]>1.63)p[1]-=suv?.095:.134
  if(level)for(const ring of [belt,hip]){
   const [x,y,z]=ring[0],height=ring===hip?sill:.601
   const last=ring.findIndex(p=>p[0]<0&&p[2]>0)
   ring.splice(last,0,[1.177,height,-z])
   ring.splice(1,0,[1.177,height,z])
  }
  const shoulder=[0,.53,0]
  if(level){
   base.splice(base.findIndex(p=>p[0]<0&&p[2]>0),0,[1.177,.195,.857])
   base.splice(1,0,[1.177,.195,-.857])
   link(base,belt,shoulder,body,-.847);link(belt,hip,shoulder,body)
  }else link(base,hip,shoulder,body)
  const skyDown=[-.26,.63,0]
  if(!level)cap(hip,skyDown,body)
  else{
   // Crown the bonnet and boot separately, avoiding coplanar roof faces.
   const nose=hip.filter(p=>p[0]>1.5),trunk=hip.filter(p=>p[0]<0)
   cap([[1.175,sill,-.861],...nose,[1.175,sill,.861]],skyDown,body)
   cap([[-1.47,sill,.861],...trunk,[-1.47,sill,-.861]],skyDown,body)
   for(const s of [-1,1])quad([hip[0][0],sill,s*.862],[1.177,sill,s*.862],[1.177,sill,s*.772],[hip[0][0],sill,s*.772],skyDown,body)
  }
  const low=shell(cabin,1.307,.839,sill-.002,.131,close)
  const high=shell(pillar,.515,.707,top,.115,close)
  const roof=shell(pillar+.077,.432,.649,top+.081,.118,close)
  const mid=[-.254,(top+sill)*.5,0]
  if(rich){
   const bar=low.map((p,i)=>p.map((u,j)=>u+(high[i][j]-u)*.694))
   link(low,bar,mid,autoGlass);link(bar,high,mid,sky)
   link(high,roof,[0,top-.3,0],body)
  }else link(low,high,mid,autoGlass)
  cap(rich?roof:high,mid,body)
  if(level){
   const pane=(s,x,t)=>[x,sill+t*(top-sill),s*(.851-.132*t)]
   for(const s of [-1,1]){
    const trim=(l,h,t,b,m)=>quad(pane(s,l,0),pane(s,h,0),pane(s,b,1),pane(s,t,1),mid,m)
    trim(-.31,-.178,-.32,-.19,rubber)
    trim(.983,1.178,.292,.436,body)
    trim(cabin+.119,cabin+.294,pillar+.102,pillar+.234,body)
    if(suv)trim(-1.246,-1.102,-1.195,-1.054,rubber)
    // Recessed lower spoiler, bumper and tapered LED clusters.
    for(const b of [-1,1])wheel(s,b*1.373,suv?.342:.325,.929,close?15:rich?8:7,level)
    end(2.198,.36*s,.764*s,.519,.67,rubber)
    end(2.202,.39*s,.747*s,.561,.635,ice,.72)
    end(-2.222,.411*s,.775*s,.565,.701,brake,.52)
    if(!rich)continue
    side(s,.913,-1.115,1.116,.212,.283,shadow)
    for(const x of [-.972,.026])side(s,.902,x,x+.172,sill-.146,sill-.111,chrome)
    part(.868,sill+.071,.916*s,.192,.102,.194,body)
    side(s,.896,-2.026,-1.732,.63,.739,brake,.45)
    side(s,.911,1.726,2.007,.564,.641,ice,.58)
    if(suv&&close)part(-.553,top+.081,s*.55,1.802,.041,.05,alloy)
    if(close){
     const seam=(x,b)=>{
      const m=x+(b-x)*.54
      quad([x,.287,.892*s],[x+.013,.287,.892*s],[m+.013,.601,.918*s],[m,.601,.918*s],shoulder,spoke)
      quad([m,.601,.918*s],[m+.013,.601,.918*s],[b+.013,sill-.009,.871*s],[b,sill-.009,.871*s],shoulder,spoke)
     }
     seam(-.355,-.256);seam(.98,1.023);seam(-1.081,-1.39)
     side(s,.919,-1.184,1.118,.309,.348,alloy)
     side(s,.919,-1.184,1.118,.359,.386,body,-1.09)
     side(s,.912,-1.75,1.748,.64,.664,body,-1.116)
     end(2.212,.394*s,.755*s,.631,.648,white,.85)
     end(2.211,.571*s,.589*s,.551,.64,rubber)
     end(2.212,.694*s,.747*s,.56,.623,amber,.39)
     end(2.211,.563*s,.815*s,.254,.372,shadow)
     end(2.209,.392*s,.786*s,.494,.511,alloy)
     end(-2.223,.391*s,.772*s,.577,.593,tailLamp)
     end(-2.223,.395*s,.785*s,.652,.682,brake,.51)
     end(-2.218,.391*s,.777*s,.702,.723,chrome)
     // Lower edge of the side glazing and separate reflective mirror.
     quad([.765,sill+.088,.968*s],[.77,sill+.168,.968*s],[.77,sill+.168,.85*s],[.765,sill+.088,.85*s],mid,sky)
     quad([2.203,.554,.76*s],[2.202,.661,.76*s],[2.012,.668,.914*s],[2.019,.552,.914*s],shoulder,shadow)
     quad([2.207,.567,.761*s],[2.205,.646,.761*s],[2.014,.658,.916*s],[2.018,.625,.916*s],shoulder,ice,.34)
     quad([-2.223,.556,.768*s],[-2.224,.704,.768*s],[-2.01,.73,.917*s],[-2.019,.607,.917*s],shoulder,brake,.47)
     end(2.216,.57*s,.782*s,.296,.346,warm,.59)
     end(-2.214,.37*s,.788*s,.257,.283,tailLamp)
     end(-2.219,.408*s,.794*s,.635,.655,tailLamp)
     part(.876,sill+.023,s*.84,.12,.062,.174,tire)
     quad(pane(s,cabin+.29,0),pane(s,1.09,0),pane(s,1.057,.045),pane(s,cabin+.32,.045),mid,chrome)
    }
   }
   end(2.201,-.437,.437,.338,.60,shadow)
   end(-2.219,-.271,.271,.373,.491,leafWhite)
   if(rich){
    end(2.209,-.464,.464,.586,.611,chrome)
    end(2.208,-.567,.567,.233,.317,rubber)
    end(2.214,-.237,.237,.384,.482,leafWhite)
    end(-2.212,-.648,.648,.224,.288,shadow)
    end(-2.219,-.419,.419,.632,.657,tailLamp)
    end(-2.223,-.053,.053,.679,.723,chrome)
    if(suv)quad([-1.024,top+.086,-.502],[.112,top+.086,-.502],[.112,top+.086,.502],[-1.024,top+.086,.502],mid,sunroof)
    if(close)for(const y of [.357,.478,.517,.56])end(2.21,-.42,.42,y,y+.011,spoke)
   }
  }
  const a=M.finish();variants.set(key,a);return a
 }
 function coach(level,electric){
  const key=10+2*level+Number(electric)
  if(variants.has(key))return variants.get(key)
  const M=mesh(),{shell,part,side,end,link,cap,quad,wheel}=M
  const rich=level===2,body=electric?blue:orange,lower=electric?blue:creamSilver
  const roof=electric?navy:creamSilver,trim=electric?cyan:chrome
  const o=[0,1.49,0]
  const deck=(rear,front,w,y,h)=>shell(rear,front,w,y,h,rich)
  const a=deck(-5.068,5.012,1.154,.193,.304)
  const b=deck(-5.124,5.132,1.211,.526,.238)
  const c=deck(-5.124,5.128,1.211,1.087,.216)
  const d=deck(-5.121,5.1,1.212,1.474,.196)
  const e=deck(-5.093,4.995,1.173,2.711,.23)
  const f=deck(-5.012,4.929,1.14,2.857,.262)
  const h=deck(-4.972,4.849,1.066,2.927,.308)
  if(level){
   link(a,b,[0,.46,0],lower,-.791)
   link(b,c,[0,.91,0],lower)
   link(e,f,[0,2.625,0],body)
   link(f,h,[0,2.799,0],roof)
   cap(h,o,roof)
  }else{
   link(a,c,o,lower);link(e,h,o,roof);cap(h,o,roof)
  }
  link(c,d,o,body)
  link(d,e,o,window)
  if(!level){const a=M.finish();variants.set(key,a);return a}
  // Raked windscreen with two short lower curves and a dark destination band.
  const screen=(z,y,x=0)=>[5.146-(y-1.12)*.078+x,y,z]
  function face(z,Z,y,Y,m,q=0,k=0){
   quad(screen(z,y,k),screen(Z,y,k),screen(Z,Y,k),screen(z,Y,k),o,m,q)
  }
  face(-.984,.984,1.109,2.704,rubber)
  face(-.945,.945,1.19,2.29,windscreen,0,.009)
  face(-.939,.939,2.309,2.675,black,0,.02)
  face(-.93,.93,2.05,2.262,sky,0,.015)
  face(-.938,.938,1.977,2.013,shadow,0,.015)
  face(-.919,.918,1.219,1.368,window,0,.015)
  // A separate number is composited on all three black display panels.
  end(-5.132,-.947,.947,1.603,2.663,rubber)
  end(-5.138,-.881,.881,1.627,2.271,window)
  end(-5.142,-.88,.88,2.304,2.68,black)
  side(1,1.232,1.671,2.88,2.271,2.665,black)
  end(5.14,-.653,.653,.572,.738,rubber)
  end(5.156,-.641,.641,.649,.68,chrome)
  end(5.169,-.079,.079,.591,.717,alloy)
  end(5.136,-.268,.268,.235,.428,yellow)
  end(-5.139,-.298,.298,.314,.491,yellow)
  end(-5.137,-.914,.914,1.117,1.171,chrome)
  for(const s of [-1,1]){
   const p=(x,y,d=0)=>[x,y,(1.22-.031*(y-1.474)+d)*s]
   const band=(x,X,y,Y,m,k=0)=>quad(p(x,y,k),p(X,y,k),p(X,Y,k),p(x,Y,k),o,m)
   band(-4.91,4.777,1.492,2.649,rubber)
   const divs=s===1?[-4.923,-3.831,-2.516,-1.529,-.219,1.222,2.888,3.61,4.787]:
                        [-4.923,-3.831,-2.516,-1.155,.236,1.558,2.875,4.021,4.787]
   for(let i=1;i<divs.length;i++){
    const l=divs[i-1]+.036,r=divs[i]-.036
    band(l,r,1.536,2.599,window,.009)
    if(rich){
     band(l,r,2.271,2.565,windscreen,.019)
     band(l,r,1.934,1.958,rubber,.015)
     band(l,r,2.548,2.569,sky,.023)
     if(i%2)band(l+.037,l+.056,1.626,2.223,sky,.012)
    }
   }
   side(s,1.218,-4.899,4.78,1.399,1.475,electric?navy:orange)
   side(s,1.214,-4.887,4.759,.2,.275,electric?navy:spoke)
   side(s,1.222,-4.906,4.721,.285,.312,alloy)
   if(!electric){
    // Rounded green tree silhouettes at staggered heights on the skirt.
    for(const [u,ht,w] of [[-2.103,.694,.129],[-1.799,.457,.086],[.067,.497,.118],[.444,.806,.156],[.858,.596,.098],[1.556,.954,.163],[1.861,.815,.208]]){
     const edge=[]
     for(let i=0;i<10;i++){
      const a=TAU*i/10
      edge.push([u+w*sin(a)*(.89-.19*cos(a)),.317+ht*(.55+.45*cos(a)),1.224*s])
     }
     cap(edge,o,leaves)
     side(s,1.224,u-.016,u+.016,.292,.511,leaves)
    }
    side(s,1.218,-4.822,-4.283,.799,1.417,leaves)
   }else{
    side(s,1.22,-4.85,4.74,.978,1.118,navy)
    side(s,1.222,-4.85,4.74,1.081,1.111,cyan)
    for(let j=0;j<3;j++){
     const x=.198+j*.38
     quad([x,.391,1.225*s],[x+.196,.391,1.225*s],[x+.5,1.006,1.225*s],[x+.315,1.006,1.225*s],o,j===0?navy:pale)
    }
   }
   for(const x of [-3.267,3.193]){
    wheel(s,x,.482,1.246,rich?15:9,rich?3:1)
    if(rich)for(let j=0;j<12;j++){
     const arc=(n,r)=>[x+r*cos(n*PI/12),.475+r*sin(n*PI/12),s*1.237]
     quad(arc(j,.491),arc(j,.552),arc(j+1,.552),arc(j+1,.491),o,shadow)
    }
   }
   // The silver nose dips beneath the windshield; blue buses carry a thin LED arc.
   const lamp=(x,z,y)=>[x,y,s*z]
   quad(lamp(5.151,.761,.353),lamp(5.153,1.052,.359),lamp(5.151,1.047,.975),lamp(5.155,.86,.764),o,shadow)
   if(electric){
    end(5.162,.26*s,1.043*s,.803,.835,ice,.86)
    end(5.159,.34*s,1.043*s,.845,.88,cyan,.2)
   }
   end(5.171,.866*s,.994*s,.556,.672,ice,.84)
   end(5.168,.844*s,.997*s,.396,.48,headlamp,.7)
   end(5.165,.942*s,1.017*s,.739,.813,amber,.54)
   end(-5.144,.913*s,1.067*s,.537,1.261,rubber)
   end(-5.151,.929*s,1.061*s,.61,.812,brake,.5)
   end(-5.15,.929*s,1.061*s,.834,.903,ice)
   end(-5.15,.929*s,1.061*s,.928,1.177,brake,.59)
   if(!rich)continue
   for(const x of [-4.721,-2.078,.223,2.314,4.719])
    side(s,1.233,x,x+.135,.368,.424,amber,.37)
   for(let n=0;n<7;n++)side(s,1.227,-4.842,-3.962,.515+n*.056,.541+n*.056,edge)
   for(const u of [-.781,.082,.732]){
    side(s,1.218,u,u+.018,.324,1.08,alloy)
    side(s,1.237,u+.065,u+.176,.954,.984,edge)
   }
   // Door mirrors, bracket, rubber and reflective reverse.
   part(4.78,2.37,s*1.262,.088,.088,.362,shadow)
   part(4.801,1.913,s*1.399,.135,.493,.171,rubber)
   end(4.728,1.331*s,1.463*s,1.981,2.369,sky)
   end(5.094,.678*s,.798*s,2.75,2.789,amber,.43)
   const wiper=(z,y)=>screen(s*z,y,.025)
   quad(wiper(.307,1.18),wiper(.366,1.18),wiper(.828,1.727),wiper(.806,1.769),o,rubber)
  }
  for(const u of [-.886,4.218]){
   side(1,1.239,u-.603,u+.603,.259,2.657,tire)
   for(const s of [-1,1]){
    const x=u+s*.276
    side(1,1.248,x-.228,x+.228,.507,2.563,windscreen)
    side(1,1.253,x-.226,x+.226,.573,1.921,window)
    if(rich)side(1,1.258,x-.216,x+.216,.635,.674,amber)
   }
  }
  for(let j=0;j<6;j++)end(-5.146,-.801,.801,.566+j*.076,.598+j*.076,spoke)
  // Distinct rooftop housings and recessed fan grilles.
  const pack=(x,X,w,m,t)=>{
   const A=shell(x,X,w,2.924,.17),B=shell(x+.114,X-.137,w-.07,t,.204)
   const center=[(x+X)*.5,2.967,0]
   link(A,B,center,m);cap(B,center,m)
  }
  pack(electric?-4.64:-3.43,electric?4.432:.716,.867,roof,3.154)
  if(!electric)pack(1.052,4.684,.914,orange,3.244)
  if(rich){
   for(let j=0;j<9;j++)part(-3.015+j*.116,3.154,0,.06,.014,1.253,edge)
   for(const s of [-1,1]){
    const fan=(r,y)=>Array.from({length:14},(_,i)=>[-.838+r*cos(i*TAU/14),y,s*.393+r*sin(i*TAU/14)])
    cap(fan(.348,3.16),o,tire)
    cap(fan(.306,3.167),o,edge)
    cap(fan(.134,3.172),o,shadow)
   }
  }
  const out=M.finish();variants.set(key,out);return out
 }
 // The caller supplies a verified service number and independent livery.
 // The display is never inferred from a vehicle ID or a road index.
 function led(route,electric){
  if(route==null)return
  const text=String(route).trim()
  if(!/^[0-9-]{1,7}$/.test(text))return
  const key=text+Number(electric)
  if(digits.has(key))return digits.get(key)
  const {quad,finish}=mesh()
  const light=electric?ice:yellowLED
  const seg=[ [0,8,5,9],[4,4,5,9],[4,0,5,5],[0,0,5,1],[0,0,1,5],[0,4,1,9],[0,4,5,5] ]
  const masks=[63,6,91,79,102,109,125,7,127,111]
  const size=min(.034,1.09/(text.length*6))
  for(let i=0;i<text.length;i++){
   const bits=text[i]==='-'?64:masks[Number(text[i])]
   const one=text[i]==='1'
   for(let j=0;j<(one?9:7);j++)if(j>=7||(bits&(1<<j))){
    let [x,y,X,Y]=j===7?[1.1,7,2.4,8]:j===8?[.65,0,4.35,1]:seg[j]
    if(one&&j<7){x-=2;X-=2}
    for(let k=0;k<3;k++){
     const pos=(u,v)=>{
      const l=(u+i*6-text.length*3+.5)*size,h=2.493+(v-4.5)*size
      return k===0?[5.193-(h-1.12)*.078,h,-l]:k===1?[-5.158,h,l]:[2.274+l,h,1.249]
     }
     const m=k===0?light:k===1?redLED:ice
     quad(pos(x,y),pos(X,y),pos(X,Y),pos(x,Y),[0,1.25,0],m,.73)
    }
   }
  }
  const out=finish()
  if(digits.size>=192)digits.delete(digits.keys().next().value)
  digits.set(key,out);return out
 }
 // No vertex or colour allocations per frame. carMesh applies any pitch and
 // crossfall to the resulting position and normal together in one operation.
 function emit(a,x,y,z,angle,m){
  if(!a)return
  reserveTriangles(a.length/8*9)
  const c=cos(angle),s=sin(angle),saved=glow
  for(let j=0;j<a.length;j+=8){
   const u=a[j],v=a[j+2],p=a[j+3],q=a[j+5],h=a[j+7]
   glow=h>0?h:0
   putVertex(x+c*u-s*v,y+a[j+1],z+s*u+c*v,c*p-s*q,a[j+4],s*p+c*q,
     a[j+6]<0?m:a[j+6],h<0?-h:1)
  }
  glow=saved
 }
 return {car,coach,led,emit}
})()
function carBody(t,parkedDetail=false){
 const {x,y,z,a,bus,col,walk}=t
 if(walk){
  person(x,z,a,simTime*t.speed*4+t.id,col,1,false,1-(t.actual??t.speed)/t.speed);return
 }
 const dist=eye?hypot(x-eye.x,z-eye.z):0
 if(bus){
  const electric=!!t.blue25,level=t===focusCar?2:eye?(dist<105?2:dist<360?1:0):scale>=4.2?2:scale>=1.38?1:0
  fleet25.emit(fleet25.coach(level,electric),x,y,z,a,col)
  if(level)fleet25.emit(fleet25.led(t.routeNo25,electric),x,y,z,a,col)
  return
 }
 const level=parkedDetail?2:eye?(dist<115?3:dist<340?1:0):scale>=5.3?3:scale>=1.85?1:0
 const suv=level>=2&&hashUnit(t.id??floor(x*831+z*17))<.37
 fleet25.emit(fleet25.car(level,suv),x,y,z,a,col)
}
