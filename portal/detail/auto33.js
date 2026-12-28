 // Body paint and glass share normals where two adjacent facets meet at
 // less than 54 degrees. Keep window seams and hard sill edges separate.
 function soften33(a){
  const bins=new Map()
  for(let i=0;i<a.length;i+=8){
   const m=a[i+6]
   if(m!==-1&&m!==autoGlass&&m!==windscreen&&m!==sky)continue
   const key=a[i]+' '+a[i+1]+' '+a[i+2]+' '+m
   if(!bins.has(key))bins.set(key,[])
   bins.get(key).push(i)
  }
  const src=a.slice()
  for(const row of bins.values())for(const i of row){
   const X=src[i+3],Y=src[i+4],Z=src[i+5]
   let x=X,y=Y,z=Z
   for(const j of row)if(i!==j&&X*src[j+3]+Y*src[j+4]+Z*src[j+5]>.59){
    x+=src[j+3];y+=src[j+4];z+=src[j+5]
   }
   const scale=1/hypot(x,y,z)
   a[i+3]=x*scale;a[i+4]=y*scale;a[i+5]=z*scale
  }
  return a
 }
 const close33=[],roll33=new WeakMap()
 function coachwork33(suv){
  const k=Number(suv)
  if(close33[k])return close33[k]
  const M=mesh(),wheel=mesh(),{quad,tri,cap,link,side,end,part}=M
  const o=[0,.49,0],body=-1,r=suv?.347:.322,axle=1.373,cy=r+.004
  const sill=suv?.982:.908,top=suv?1.724:1.505
  // Longitudinal stations cut the wheel openings directly into the shell.
  // Width and height taper independently over the boot and the bonnet.
  const stations=[[-2.207,.241],[-2.156,.218],[-2.065,.195],[-1.902,.17]]
  for(const x of [-axle,axle]){
   for(let j=0;j<=10;j++){
    const a=Math.PI+.424-j*(Math.PI+.848)/10
    stations.push([x+(r+.049)*cos(a),cy+(r+.049)*sin(a)])
   }
   if(x<0)for(const u of [-.89,-.31,.51,.88])stations.push([u,.164])
  }
  stations.push([1.906,.178],[2.052,.19],[2.159,.22],[2.198,.25])
  const shoulder=x=>sill-.052*((x+.12)/2.2)**2-.096*max(0,x-1.26)**2-.036*max(0,-x-1.86)
  for(const s of [-1,1]){
   let prev
   for(const [x,y] of stations){
    const t=max(0,(Math.abs(x)-1.829)/.38),w=.914-.232*t**3
    const h=shoulder(x),low=y+.029
    const p=(u,v)=>[x,u,s*v]
    const row=[p(y,w-.181),p(y,w-.015),p(low,w-.002),
     p(low+.45*(h-low),w+.004),p(h-.021,w-.031),p(h,w-.087),p(h+.047,0)]
    if(prev&&y>.18&&abs(x)<1.825)quad([x,.137,s*.711],[prev[0][0],.137,s*.711],prev[0],row[0],o,rubber)
    if(prev)for(let j=0;j<6;j++)
     quad(prev[j],prev[j+1],row[j+1],row[j],j?o:[x,1.07,0],!j?rubber:body,[0,-.79,-.907,0,-1.07,0][j])
    prev=row
   }
   // Thin eye-level character line. Do not bridge across an arch.
   for(let j=1;j<stations.length;j++){
    const a=stations[j-1][0],b=stations[j][0]
    if(a< -1.91||b>1.91)continue
    const pt=(x,y)=>[x,shoulder(x)+y,s*.906]
    quad(pt(a,-.065),pt(b,-.065),pt(b,-.043),pt(a,-.043),o,body,-1.11)
   }
   side(s,.921,-.973,.969,.176,.247,suv?rubber:shadow)
   side(s,.924,-.931,.943,.229,.252,alloy)
   for(const x of [-.31,.918]){
    side(s,.924,x,x+.009,.243,shoulder(x)-.073,edge)
    const u=x<0?-.829:-.122
    side(s,.927,u,u+.192,sill-.111,sill-.064,shadow)
    side(s,.93,u+.009,u+.178,sill-.103,sill-.078,chrome)
   }
   // Rounded tread shoulder, recessed wheel well, polished rim and disc.
   for(const x of [-axle,axle]){
    const center=[x,cy,s*.81]
    const ring=(R,z,n=16)=>Array.from({length:n},(_,i)=>[x+R*cos(i*TAU/n),cy+R*sin(i*TAU/n),s*z])
    const inner=ring(r*.982,.707),tread=ring(r,.882),lip=ring(r*.942,.927),rim=ring(r*.644,.931)
    link(inner,tread,center,rubber);link(tread,lip,center,tire)
    link(lip,rim,center,rubber);cap(rim,center,alloy)
    cap(ring(r*.579,.934),center,shadow)
    cap(ring(r*.415,.936,12),center,spoke)
    cap(ring(r*.165,.947,10),center,chrome)
    cap(inner.filter((_,n)=>!(n%2)),center,rubber)
    for(let n=0;n<5;n++){
     const a=n*TAU/5
     const point=(v,b,z)=>[x+v*r*cos(a+b),cy+v*r*sin(a+b),z*s]
     for(const sign of [-1,1]){
      const b=sign*.145
      wheel.quad(point(.121,b-.194,.941),point(.603,b+.037,.943),
       point(.603,b+.155,.943),point(.121,b+.165,.941),center,sign<0?alloy:chrome)
     }
     wheel.tri(point(.13,-.12,.951),point(.13,.12,.951),point(.093,0,.951),center,shadow)
    }
   }
  }
  // Tapered window frames follow the same curved sections as the roof.
  const cabin=[0,1.09,0],A=suv?-1.929:-1.785,B=suv?-1.659:-.994
  const frames=[
   [A,1.265,.823,sill-.093],[A+.033,1.235,.836,sill+.012],
   [A+.107,1.183,.822,sill+.061],
   [A*.45+B*.55,.863,.757,top-.289],
   [B-.096,.597,.708,top-.142],
   [B,.488,.671,top-.087],[B+.105,.372,.588,top-.031]
  ]
  const outline=([l,h,w,y])=>[
   [l+.162,y,-w],[h-.143,y,-w],[h-.044,y,-w+.054],[h,y+.018,-w+.162],
   [h+.043,y+.037,0],[h,y+.018,w-.162],[h-.044,y,w-.054],
   [h-.143,y,w],[l+.162,y,w],[l+.044,y,w-.055],
   [l,y+.018,w-.162],[l-.043,y+.037,0],[l,y+.018,-w+.162],[l+.044,y,-w+.055]]
  const profile=frames.map(outline)
  for(let i=0;i<profile.length-1;i++){
   const p=profile[i],q=profile[i+1]
   for(let j=0;j<p.length;j++){
    const n=(j+1)%p.length
    const m=i===0||i===5?body:i===1?rubber:[1,5,8,12].includes(j)?body:i===4?sky:j===0||j===7?autoGlass:windscreen
    quad(p[j],p[n],q[n],q[j],cabin,m)
   }
  }
  // Seat headrests behind the tinted rear pane. This renderer is opaque,
  // so the silhouette and heater filaments follow the glass surface.
  const rear=(t,z,d)=>{
   const i=t>=1?3:2,f=t>=1?t-1:t
   const at=j=>{
    const [l,,w,y]=frames[j],k=1-abs(z)/(w-.162)
    return [l-.043*k-d,y+.018+.019*k,z]
   }
   const p=at(i),q=at(i+1)
   return p.map((x,n)=>x+(q[n]-x)*f)
  }
  for(const c of [-.344,.344]){
   const u=(h,v)=>rear(h,c+v,.019)
   cap([u(.041,-.118),u(.041,.118),u(.392,.112),u(.451,.081),u(.451,-.081),u(.392,-.112)],cabin,window)
  }
  for(const s of [-1,1]){
   for(const t of [.244,.496,.748,1.04,1.29,1.54,1.79]){
    const p=(a,u)=>rear(a,u*s,.026)
    quad(p(t,0),p(t,.49),p(t+.013,.49),p(t+.013,0),cabin,edge)
   }
  }
  const crest=profile[6],peak=[(B+.482)/2,top,0]
  for(let j=0;j<crest.length;j++)tri(crest[j],crest[(j+1)%crest.length],peak,cabin,body)
  if(suv){
   const hatch=[[-1.195,top+.009,-.458],[.12,top+.009,-.458],[.12,top+.009,.458],[-1.195,top+.009,.458]]
   cap(hatch,cabin,sunroof)
   part(-1.677,top-.095,0,.332,.062,1.375,body)
   end(-1.847,-.276,.276,top-.089,top-.058,brake,.58)
  }
  for(const s of [-1,1]){
   const sideAt=(i,x,d=.013)=>[x,frames[i][3],s*(frames[i][2]+d)]
   for(let i=2;i<5;i++){
    const strip=(L,H,m)=>quad(sideAt(i,L(i)),sideAt(i,H(i)),sideAt(i+1,H(i+1)),sideAt(i+1,L(i+1)),cabin,m)
    strip(j=>-.304-.035*(j-2),j=>-.183-.035*(j-2),rubber)
    strip(j=>frames[j][1]-.226,j=>frames[j][1]-.108,body)
    strip(j=>frames[j][0]+.115,j=>frames[j][0]+.282,body)
    if(suv)strip(()=>-1.225,()=>-1.154,rubber)
   }
   quad(sideAt(1,A+.225),sideAt(1,1.075),sideAt(2,1.042),sideAt(2,A+.251),cabin,chrome)
   // Wing mirror housings, stalks, indicator and the view-facing glass.
   part(.856,sill+.054,.884*s,.123,.047,.206,rubber)
   const low=M.shell(.744,.966,.127,sill+.097,.065,true)
   for(const p of low)p[2]+=.966*s
   const lid=low.map(([x,y,z])=>[.85+(x-.85)*.83,y+.089,.966*s+(z-.966*s)*.87])
   const c=[.855,sill+.13,s*.966]
   link(low,lid,c,body);cap(lid,c,body)
   end(.738,.887*s,1.046*s,sill+.102,sill+.173,sky)
   side(s,1.097,.792,.913,sill+.117,sill+.135,amber,.41)
   if(suv)part(-.626,top-.054,s*.553,1.698,.058,.048,alloy)
  }
  // The opening is narrower at the bumper than at the shoulders.
  for(const s of [-1,1]){
   const X=s<0?-2.207:2.198,H=shoulder(X),Y=s<0?.241:.25
   const w=.914-.232*((Math.abs(X)-1.829)/.38)**3
   cap([[X,Y,-w+.016],[X,Y,w-.016],[X,H-.021,w-.031],[X,H,w-.087],
     [X,H+.047,0],[X,H,-w+.087],[X,H-.021,-w+.031]],o,body)
   for(const side of [-1,1]){
    const light=(x,y,z)=>[s*x,y,side*z]
    for(const [y,h,m,g] of (s<0?[[.568,.13,tailLamp,0],[.655,.037,brake,.76],[.58,.021,brake,.59],[.621,.022,ice,.1]]:[[.522,.121,rubber,0],[.569,.071,ice,.51],[.636,.023,white,.81]])){
     const d=g?.014:0
     const stripe=[[2.216+d,.362],[2.216+d,.701],[2.149+d,.827],[2.038+d,.911],[1.79,.932+d]]
     for(let n=1;n<stripe.length;n++){
      const p=(j,a)=>light(stripe[j][0],y+a*(1-.027*j*j)+.0053*j*j,stripe[j][1])
      quad(p(n-1,0),p(n,0),p(n,h),p(n-1,h),o,m,g)
     }
    }
   }
  }
  end(2.204,-.45,.45,.281,.608,shadow)
  end(2.213,-.084,.084,.515,.595,alloy)
  end(2.221,-.051,.051,.533,.576,shadow)
  end(-2.216,-.595,.595,.729,.743,alloy)
  end(-2.218,-.12,.12,.521,.533,shadow)
  for(const s of [-1,1]){
   end(2.209,.492*s,.668*s,.326,.471,rubber)
   end(2.218,.501*s,.639*s,.372,.413,ice,.38)
   end(2.237,.413*s,.425*s,.557,.649,edge)
   end(2.239,.604*s,.623*s,.551,.647,edge)
   end(2.239,.655*s,.694*s,.555,.627,amber,.45)
   end(-2.236,.573*s,.587*s,.57,.693,shadow)
   end(-2.237,.442*s,.449*s,.581,.684,tailLamp)
  }
  for(let i=0;i<7;i++)end(2.212,-.432,.432,.305+i*.044,.32+i*.044,spoke)
  end(2.217,-.243,.243,.346,.445,creamSilver)
  end(-2.217,-.694,.694,.252,.327,rubber)
  end(-2.216,-.29,.29,.359,.513,shadow)
  end(-2.221,-.24,.24,.381,.481,ice)
  end(-2.217,-.394,.394,.635,.667,tailLamp)
  end(-2.223,-.06,.06,.667,.718,chrome)
  for(const s of [-1,1]){
   end(-2.224,.436*s,.63*s,.329,.353,brake,.27)
   end(-2.224,.409*s,.613*s,.274,.308,alloy)
   end(-2.229,.426*s,.594*s,.279,.301,rubber)
  }
  const spokes=wheel.finish()
  return close33[k]={base:soften33(M.finish()),spokes,temp:new Float32Array(spokes.length),cy,axle,r}
 }
 // Distance travelled by this very object, not wall-clock time. A queue
 // adjustment, a pause, a route wrap and a new selection do not wind it up.
 function follow33(t,suv){
  const {base,spokes:p,temp:a,cy,axle,r}=coachwork33(suv)
  let last=roll33.get(t)
  if(!last){last={x:t.x,z:t.z,angle:0};roll33.set(t,last)}
  const dx=t.x-last.x,dz=t.z-last.z
  if(dx*dx+dz*dz<64)last.angle=(last.angle-max(0,dx*cos(t.a)+dz*sin(t.a))/r)%TAU
  last.x=t.x;last.z=t.z
  const C=cos(last.angle),S=sin(last.angle)
  for(let i=0;i<p.length;i+=8){
   const u=p[i]<0?-axle:axle,x=p[i]-u,y=p[i+1]-cy
   a[i]=u+C*x-S*y;a[i+1]=cy+S*x+C*y;a[i+2]=p[i+2]
   a[i+3]=C*p[i+3]-S*p[i+4];a[i+4]=S*p[i+3]+C*p[i+4]
   a[i+5]=p[i+5];a[i+6]=p[i+6];a[i+7]=p[i+7]
  }
  emit(base,t.x,t.y,t.z,t.a,t.col)
  emit(a,t.x,t.y,t.z,t.a,t.col)
 }
