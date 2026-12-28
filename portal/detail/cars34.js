// Shared stable ID for close, instanced, parked and selectable views.
// Coordinates seed only parked vehicles. A moving ID never depends on pose.
function fleetKey34(id,x,z){
 return id??(Math.imul(Math.round(x*10),73856093)^Math.imul(Math.round(z*10),19349663))
}
function carKind34(id,x,z){
 const u=hashUnit(fleetKey34(id,x,z))
 // 40% saloon, 35% SUV, 19% city car, 5% coupé and 1% low wedge.
 return u<.35?1:u<.70?0:u<.89?2:u<.94?3:u<.95?4:0
}
const superColours34=[paint('ffcb12'),paint('ff7a19'),paint('9edf14')]
function carColor34(id,x,z,col){
 if(carKind34(id,x,z)!==4)return col
 const u=hashUnit(fleetKey34(id,x,z)^0x394ae509)
 return u<.8?superColours34[Math.floor(u*3.75)]:col
}
// Inside fleet25.
 function sportsShape34(kind){
  const mini=kind===2,wedge=kind===4,coupe=kind===3
  const M=mesh(),wheel=mesh(),{tri,quad,cap,link,part,end,side}=M
  const body=-1,axle=mini?1.165:wedge?1.345:1.32
  const r=mini?.279:wedge?.335:.329,cy=r+.004
  const L=mini?1.757:wedge?2.246:2.182,W=mini?.781:wedge?.962:.919
  const top=mini?1.531:wedge?1.16:1.32,o=[0,.39,0]
  // Independent sections for the deck, belt and wheel cut-outs. The wedge
  // dives below its wheel crowns between the headlights, unlike the coupé.
  const width=x=>W-(mini?.172:wedge?.129:.186)*Math.max(0,(abs(x)-L+.32)/.32)**2
  const deck=x=>mini?.897-.093*max(0,x-.69)**2-.058*max(0,-x-1.308):
   wedge?(x>1.84?.5165-.49*(x-2.05):.837-.071*max(0,x-.108)**2-.041*max(0,-x-1.72)):
   .816-.144*max(0,x-.671)**1.52-.046*max(0,-x-1.62)
  const arch=x=>max(0,1-((abs(x)-axle)/.564)**2)
  const belt=x=>mini?deck(x)-.043:wedge?deck(x)-.058+.154*arch(x):deck(x)-.049+.131*arch(x)
  const floorY=mini?.166:wedge?.109:.126
  const stations=[[-L,floorY+.041],[-L+.065,floorY+.022],[-L+.182,floorY]]
  for(const x of [-axle,axle]){
   const a0=Math.asin((cy-floorY)/(r+.041))
   const slices=mini?12:10
   for(let j=0;j<=slices;j++){
    const a=Math.PI+a0-j*(Math.PI+2*a0)/slices
    stations.push([x+(r+.041)*cos(a),cy+(r+.041)*sin(a)])
   }
   if(x<0)for(let u of [-.71,-.26,.21,.74])stations.push([u,floorY])
  }
  if(wedge)stations.push([1.84,floorY],[1.95,floorY],[2.05,floorY])
  else stations.push([L-.179,floorY])
  stations.push([L-.059,floorY+.021],[L,floorY+.041])
  for(const s of [-1,1]){
   const rows=[]
   for(const [x,b] of stations){
    const w=width(x),B=belt(x),D=deck(x),n=wedge?.993:.976
    const p=(h,v)=>[x,h,s*v]
    const row=[p(b,w-.19),p(b,w-.041),p(b+.034,w-.004),p(.58*B+.42*b,w),
     p(B,w*n),p((D+B)*.5+.021,w*.847),p(D,w*.284),p(D,0)]
    const prev=rows.at(-1)
    if(prev){
     if(b>floorY||prev[0][1]>floorY)quad([x,floorY,s*(W-.24)],
      [prev[0][0],floorY,s*(W-.24)],prev[0],row[0],o,rubber)
     for(let j=0;j<7;j++){
      const paint=j===0?rubber:body
      quad(prev[j],prev[j+1],row[j+1],row[j],j===0?[x,1,0]:o,paint,
       [0,-.815,-.937,0,-1.077,-1.028,0][j])
     }
    }
    rows.push(row)
   }
   for(const row of [rows[0],rows.at(-1)]){
    const bottom=[row[0][0],row[0][1],0]
    for(let n=1;n<7;n++)tri(bottom,row[n],row[n+1],o,body)
   }
   const pt=(x,y,d=.009)=>[x,y,s*(W+d)]
   const sill=mini?.78:wedge?.671:.694
   const left=mini?-.83:-.948,right=mini?.83:.936
   quad(pt(left,floorY),pt(right,floorY),pt(right-.036,floorY+.058),pt(left+.044,floorY+.081),o,mini?body:rubber,-.8)
   if(!mini)quad(pt(-.927,floorY+.068,.012),pt(.918,floorY+.053,.012),pt(.757,floorY+.091,.012),pt(-.722,floorY+.106,.012),o,body,-1.144)
   for(const x of (mini?[-.772,-.136,.77]:[-.639,.806])){
    const mid=x*.967
    quad(pt(x,floorY+.08),pt(x+.009,floorY+.08),pt(mid+.009,sill),pt(mid,sill),o,shadow)
   }
   for(const x of (mini?[-.682,-.022]:[-.404])){
    side(s,W+.014,x,x+.148,sill-.075,sill-.04,shadow)
    side(s,W+.018,x+.008,x+.135,sill-.066,sill-.047,alloy)
   }
   if(wedge){
    // Swept side-blade feeding the rear engine.
    quad(pt(-1.019,.312,.013),pt(-.764,.235,.013),pt(.342,.562,.013),pt(-.837,.711,.013),o,shadow)
    tri(pt(-.83,.339,.019),pt(-.51,.456,.019),pt(-.825,.679,.019),o,rubber)
    tri(pt(-.833,.712,.018),pt(.382,.56,.018),pt(-.667,.597,.018),o,body,-1.16)
    tri(pt(-.854,.27,.022),pt(.488,.516,.021),pt(-.828,.356,.022),o,body,-.95)
   }else if(coupe){
    for(let j=0;j<3;j++){
     const y=.571-j*.048
     quad(pt(.74,y),pt(.947,y+.019),pt(.957,y+.038),pt(.767,y+.021),o,rubber)
    }
   }else side(s,W+.011,-.734,.743,.323,.364,alloy)
   for(const x of [-axle,axle]){
    const center=[x,cy,s*(W-.118)],n=16
    const ring=(v,d,N=n)=>Array.from({length:N},(_,i)=>[x+v*r*cos(i*TAU/N),cy+v*r*sin(i*TAU/N),s*(W+d)])
    const inner=ring(.978,-.187),tread=ring(1,-.049),lip=ring(.934,.001)
    const rim=ring(mini?.612:wedge?.791:.735,.008)
    link(inner,tread,center,rubber);link(tread,lip,center,tire);link(lip,rim,center,rubber)
    cap(inner.filter((_,i)=>!(i%2)),center,rubber)
    cap(rim,center,wedge?edge:alloy);cap(ring(mini?.548:wedge?.749:.683,.011),center,shadow)
    cap(ring(mini?.421:.562,.013,12),center,spoke)
    cap(ring(.145,.024,10),center,chrome)
    if(!mini)side(s,W+.015,x-.159,x-.092,cy-.083,cy+.091,wedge?amber:brake)
    const spokes=mini?6:wedge?5:9
    for(let j=0;j<spokes;j++){
     const a=j*TAU/spokes
     const p=(v,b,d)=>[x+v*r*cos(a+b),cy+v*r*sin(a+b),s*(W+d)]
     for(const h of (wedge?[-1,1]:[0])){
      const b=.195*h,R=mini?.565:wedge?.767:.70
      wheel.quad(p(.113,b-.267,.019),p(R,b-(mini?.213:.031),.022),p(R,b+(mini?.191:.094),.022),p(.123,b+.168,.019),center,h<0?alloy:chrome)
     }
     wheel.tri(p(.125,-.128,.027),p(.125,.128,.027),p(.085,0,.027),center,shadow)
    }
   }
  }
  // Panoramic front glass, roof and rear hatch are separate curves. The
  // city car's rear glass is nearly upright. The GT has a longer bonnet.
  const frames=mini?
   [[-1.67,1.087,.728,.762],[-1.62,1.061,.73,.91],[-1.583,1.002,.718,.953],[-1.503,.772,.685,1.237],[-1.452,.507,.636,1.409],[-1.365,.385,.596,1.477],[-1.241,.279,.519,1.508]]:
   wedge?
   [[-1.739,1.522,.819,.622],[-1.62,1.431,.82,.787],[-1.483,1.307,.799,.819],[-1.208,.688,.733,.976],[-.91,.273,.684,1.079],[-.787,.145,.63,1.12],[-.664,.056,.54,1.144]]:
   [[-1.888,1.076,.814,.689],[-1.779,.985,.823,.806],[-1.713,.936,.813,.845],[-1.332,.585,.758,1.019],[-1.009,.282,.687,1.199],[-.887,.156,.624,1.27],[-.748,.007,.548,1.302]]
  const inside=[-.34,mini?1.15:.903,0]
  const outline=([a,b,d,y])=>{
   const crown=y<top-.068?.026:.009
   return [[a+.162,y,-d],[b-.154,y,-d],[b-.045,y,-d+.056],[b,y,-d+.184],[b+.042,y+crown,0],
    [b,y,d-.184],[b-.045,y,d-.056],[b-.154,y,d],[a+.162,y,d],[a+.046,y,d-.061],
    [a,y,d-.184],[a-.046,y+crown,0],[a,y,-d+.184],[a+.046,y,-d+.061]]
  }
  const profile=frames.map(outline)
  for(let j=0;j<6;j++)for(let i=0;i<14;i++){
   const n=(i+1)%14
   const m=j===0||j===5?body:j===1?rubber:i===1||i===5||i===8||i===12?body:
    j===4?sky:i===0||i===7?autoGlass:windscreen
   quad(profile[j][i],profile[j][n],profile[j+1][n],profile[j+1][i],inside,m)
  }
  const roofTop=[-.327,top,0]
  for(let j=0;j<14;j++)tri(profile[6][j],profile[6][(j+1)%14],roofTop,inside,body)
  for(const s of [-1,1]){
   const at=(i,x,d=.009)=>[x,frames[i][3],s*(frames[i][2]+d)]
   for(let j=2;j<5;j++){
    const strip=(a,b,m)=>quad(at(j,a(j)),at(j,b(j)),at(j+1,b(j+1)),at(j+1,a(j+1)),inside,m)
    strip(i=>frames[i][0]+.106,i=>frames[i][0]+(mini?.371:.285),body)
    strip(i=>frames[i][1]-.203,i=>frames[i][1]-.121,body)
    if(mini)strip(i=>-.184-.024*(i-2),i=>-.066-.024*(i-2),rubber)
    if(coupe)strip(i=>-.978+.169*(i-2),i=>-.91+.169*(i-2),rubber)
   }
   const x=mini?.656:wedge?.612:.501,y=mini?.977:wedge?.863:.898
   part(x,y,s*(W-.025),.106,.044,.256,rubber)
   const row=M.shell(x-.136,x+.079,.114,y+.036,.077,true)
   for(const q of row)q[2]+=s*(W+.082)
   const c=[x,y+.062,s*(W+.082)]
   const cover=row.map(([a,h,z])=>[x+.774*(a-x),h+.078,c[2]+.857*(z-c[2])])
   link(row,cover,c,body);cap(cover,c,body)
   end(x-.14,(W+.011)*s,(W+.155)*s,y+.045,y+.108,sky)
   side(s,W+.202,x-.09,x+.04,y+.053,y+.069,amber,.39)
  }
  const roundLens=(x,y,z,ry,rz,m,g=0,n=12)=>cap(Array.from({length:n},(_,i)=>
   [x,y+ry*cos(i*TAU/n),z+rz*sin(i*TAU/n)]),o,m,g)
  // Reproject appliqués onto the bonnet sections rather than suspending
  // rectangular headlamps across the tapered corners.
  function hood(x,z,dy=.01){
   let i=1
   while(i<stations.length-1&&stations[i][0]<x)i++
   const height=X=>{
    const D=deck(X),B=belt(X),v=abs(z)/width(X),f=(D+B)*.5+.021
    if(v<.284)return D
    if(v<.847)return D+(f-D)*(v-.284)/.563
    return f+(B-f)*(v-.847)/((wedge?.993:.976)-.847)
   }
   const a=stations[i-1][0],b=stations[i][0],u=(x-a)/(b-a)
   return [x,height(a)*(1-u)+height(b)*u+dy,z]
  }
  function stripe(points,w,m,q=0){
   for(let i=1;i<points.length;i++){
    const a=points[i-1],b=points[i]
    quad(a,b,[b[0],b[1]+w,b[2]],[a[0],a[1]+w,a[2]],o,m,q)
   }
  }
  if(mini){
   end(L+.004,-.38,.38,.413,.577,window)
   for(const y of [.439,.487,.533])end(L+.009,-.345,.345,y,y+.013,spoke)
   end(L+.004,-.421,.421,.241,.315,shadow)
   end(-L-.004,-.426,.426,.344,.787,shadow)
   end(-L-.008,-.397,.397,.381,.634,body)
   end(-L-.013,-.237,.237,.422,.522,creamSilver)
   end(-L-.016,-.054,.054,.667,.718,alloy)
   for(const s of [-1,1]){
    roundLens(L+.007,.62,s*.469,.122,.11,rubber)
    roundLens(L+.012,.62,s*.469,.098,.091,ice,.68)
    roundLens(L+.016,.62,s*.469,.07,.062,sky)
    roundLens(L+.019,.633,s*.469,.043,.049,white,.66)
    end(-L-.013,s*.456,s*.573,.392,.796,rubber)
    end(-L-.016,s*.474,s*.558,.433,.772,brake,.5)
    end(-L-.021,s*.474,s*.558,.524,.558,amber,.4)
    quad([-L-.012,.796,s*.453],[-L+.074,1.133,s*.502],[-L+.078,1.111,s*.571],[-L-.017,.792,s*.573],inside,tailLamp)
    side(s,.775,-1.541,-1.38,.643,.789,brake,.31)
   }
   part(-1.418,1.411,0,.284,.067,1.302,body)
   end(-1.564,-.213,.213,1.419,1.452,brake,.61)
   // Rear wiper and the bright lower lip on the liftgate.
   stripe([[-1.631,.925,-.368],[-1.578,1.074,.19]],.021,rubber)
   end(-L-.014,-.437,.437,.298,.327,alloy)
  }else if(coupe){
   end(L+.005,-.462,.462,.202,.413,rubber)
   for(let k=0;k<4;k++)end(L+.013,-.418,.418,.22+k*.045,.238+k*.045,spoke)
   end(-L-.008,-.706,.706,.151,.312,shadow)
   end(-L-.008,-.677,.677,.469,.718,window)
   end(-L-.015,-.235,.235,.328,.431,creamSilver)
   for(const s of [-1,1]){
    const h=(x,z,d)=>hood(x,s*z,d)
    quad(h(1.727,.782),h(1.935,.509),h(2.143,.398),h(2.118,.674),o,shadow)
    quad(h(1.744,.771,.027),h(1.933,.611,.027),h(2.127,.449,.027),h(2.12,.577,.027),o,ice,.73)
    quad(h(1.748,.78,.03),h(1.961,.74,.03),h(2.126,.605,.03),h(2.107,.684,.03),o,ice,.69)
    for(const z of [.404,.592]){
     roundLens(-L-.012,.589,s*z,.091,.086,brake,.68)
     roundLens(-L-.016,.589,s*z,.057,.051,tailLamp)
     roundLens(-L-.018,.589,s*z,.024,.022,amber,.21)
    }
    end(L+.012,.529*s,.674*s,.242,.448,window)
    end(L+.015,.547*s,.666*s,.34,.382,ice,.56)
    roundLens(-L-.014,.226,.543*s,.06,.099,chrome)
    roundLens(-L-.018,.226,.543*s,.041,.081,rubber)
    side(s,.912,-1.988,-1.732,.574,.634,brake,.49)
    for(let j=0;j<3;j++){
     const x=1.184+.16*j
     quad(h(x,.284),h(x+.08,.332),h(x+.078,.471),h(x+.013,.423),o,edge)
    }
   }
   part(-2.101,.787,0,.141,.051,1.449,body)
   end(-2.178,-.291,.291,.791,.813,brake,.43)
  }else{
   // Wedge. Deep tail grille, sharply folded LED lights, twin raised
   // exhausts, vertical diffuser fins, high rear wing and louvred cover.
   end(-L-.004,-.776,.776,.341,.731,rubber)
   for(let k=0;k<7;k++)end(-L-.009,-.697,.697,.361+k*.047,.376+k*.047,shadow)
   for(let n=-8;n<=8;n++){
    const z=n*.074
    quad([-L-.011,.362,z],[-L-.011,.362,z+.009],[-L-.011,.641,z+.078],[-L-.011,.641,z+.068],o,edge)
   }
   end(-L-.014,-.23,.23,.226,.315,creamSilver)
   end(-L-.023,-.086,.086,.664,.688,chrome)
   end(-L-.008,-.677,.677,.149,.21,shadow)
   for(const z of [-.569,-.404,-.26,.26,.404,.569])part(-2.192,.118,z,.143,.138,.025,rubber)
   for(const s of [-1,1]){
    const p=(y,z)=>[-L-.018,y,s*z]
    stripe([p(.622,.19),p(.622,.477),p(.712,.742)],.031,brake,.8)
    stripe([p(.622,.477),p(.525,.728)],.031,brake,.73)
    side(s,.958,-1.954,-1.682,.657,.709,brake,.45)
    roundLens(-L-.019,.441,s*.274,.077,.107,alloy)
    roundLens(-L-.024,.441,s*.274,.059,.084,rubber)
    part(-1.984,.795,s*.478,.073,.172,.064,shadow)
    part(-2.021,.902,s*.859,.312,.111,.024,rubber)
    // Slender, branched lamps follow the changing bonnet height.
    const h=(x,z,d=.015)=>hood(x,s*z,d)
    quad(h(2.167,.408),h(1.817,.731),h(1.79,.875),h(2.156,.732),o,rubber)
    quad(h(2.126,.515,.03),h(1.975,.69,.03),h(1.993,.724,.03),h(2.155,.558,.03),o,ice,.84)
    tri(h(1.974,.692,.031),h(1.844,.76,.031),h(1.994,.723,.031),o,ice,.89)
    tri(h(1.988,.696,.032),h(1.943,.805,.032),h(2.016,.691,.032),o,ice,.81)
    quad(h(1.557,.334),h(1.472,.363),h(1.981,.454),h(2.062,.425),o,body,-.764)
    const q=(z,y)=>[L+.012,y,s*z]
    quad(q(.348,.178),q(.761,.178),q(.72,.352),q(.531,.332),o,rubber)
    tri(q(.366,.161),q(.502,.31),q(.41,.311),o,body,-.879)
    end(L+.021,.424*s,.68*s,.203,.224,spoke)
   }
   part(-2.037,.961,0,.235,.049,1.731,shadow)
   end(-2.159,-.794,.794,.978,1.003,body)
   part(2.153,.122,0,.183,.034,1.691,rubber)
   end(L+.012,-.326,.326,.168,.306,shadow)
   for(let i=0;i<5;i++){
    const z=.558-i*.034,x=-1.515+i*.122,h=[.899,.96,1.016,1.06,1.102][i]
    quad([x-.064,h,-z],[x-.064,h,z],[x+.05,h+.011,z],[x+.05,h+.011,-z],o,shadow)
    end(x-.065,-z,z,h-.014,h+.004,edge)
   }
  }
  end(L+.023,-.227,.227,mini?.317:wedge?.237:.281,mini?.407:wedge?.323:.38,creamSilver)
  const spokes=wheel.finish()
  return {base:soften33(M.finish()),spokes,temp:new Float32Array(spokes.length),cy,axle,r}
 }
