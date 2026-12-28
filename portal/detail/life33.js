// Metres. +x is forward, +y up, +z right. A complete stride includes two
// steps. Pose is a pure function of distance and simulation time, never fps.
const cloth33='282533 563a33 242024 9f9c98 cfd0c9 eeb28a c38565 f4c5a4 293849 4e6273 333741 1c2838 714752 29746f a95656 b47147 4e77a1 85729d f5eada ded6bc 6b8994 db8a59 b7dbdf 384457 ec6951 426d5e'.split(' ').map(paint)
const street33=i=>['casual','suit','phone','casual','dress','suit','senior','casual','phone','casual','jacket'][abs(i)%11]
const height33=(i,kind)=>(kind==='kid'?.68:kind==='senior'?.91:i%2?.951:1.018)+.036*sin(i*19)
function stride33(kind,jog){
 return jog?2.14:kind==='senior'?.97:kind==='phone'?1.18:kind==='kid'?1.28:kind==='family'?1.26:1.416
}
// Analytic two-link solve in the forward/up plane. Lateral separation is
// shared by the joints. Use the same end target for the hand and the grip.
function bend33(a,b,upper,lower,side){
 const x=b[0]-a[0],y=b[1]-a[1],z=(b[2]-a[2])*.5
 const d=max(.0001,hypot(x,y)),f=clamp((upper*upper-lower*lower+d*d)/(2*d),0,d)
 const r=side*sqrt(max(0,upper*upper-z*z-f*f))
 return [a[0]+(x*f-y*r)/d,a[1]+(y*f+x*r)/d,a[2]+z]
}
function foot33(phase,stride,run,rest){
 const duty=run?.36:.601,p=(phase%1+1)%1,s=clamp((p-duty)/(1-duty),0,1)
 // The rearward velocity is exactly -speed through support. Ease into
 // recovery with matching velocities at toe-off and heel strike.
 const drive=stride*(duty*.5-p+smooth(s))
 const arc=sin(PI*s),push=smooth(clamp((p-duty+.1)/.1,0,1))*(1-smooth(s))
 return [(1-rest)*(drive-(run?.116:.018)*arc*arc),(1-rest)*((run?.393:.123)*arc**2*(1+.54*cos(PI*s))+.056*push),
  (1-rest)*(.13*cos(PI*p/duty)*(p<.12?1-p/.12:0)-push*.49-(run?.69:.16)*arc)]
}
function pose33(distance,time,size,kind,id,run=false,rest=0){
 const bike=kind==='bike',aero=kind==='aero',old=kind==='senior',phone=kind==='phone'
 const stride=stride33(kind,run),phase=distance/(stride*size)+id*.374
 const swing=TAU*(phase-(run?.18:.30)),cycle=cos(swing)*(1-rest)
 const look=phone?.67+.17*sin(time*1.6+id):old?.145:0
 const beat=time*PI*.975-(id===0?0:.14+.116*(id%4)+.101*sin(time*1.2+id)),lift=sin(beat)**2
 const crank=-TAU*distance/(3.85*size)+id
 const seated=kind==='seated'
 const hip=seated?.652:bike?1.015+.009*cos(crank*2):aero?.86+.046*lift:
  (run?.871-.064*cos(2*swing):.865+.035*cos(2*swing))*(1-rest)+.898*rest+.004*sin(2*time+id)
 const sway=bike?.026*sin(crank):aero?.146*sin(beat):.028*sin(swing)*(1-rest)+.013*rest*sin(time+id)
 const lean=bike?.327:run?.134:old?.124:aero?.035:phone?.067:.035
 const spine=[lean,hip+(bike?.397:.492)+.006*sin(2.3*time+id),sway],arms=[],legs=[]
 const roll=aero?.065*sin(beat):run?.037*sin(swing):.016*sin(swing)*(1-rest)
 for(const side of [-1,1]){
  const q=side*cycle,offset=side<0?.5:0,origin=[-.043*(bike?1:-q),hip-side*roll*.36,sway+side*.091]
  let [u,h,tilt]=foot33(phase+offset,stride,run,rest)
  let foot=[u,.085+h,side*.112]
  if(bike){
   foot=[.102+.172*side*cos(crank),.394+.172*side*sin(crank),side*.156]
   tilt=-.09+.13*cos(crank)*side
  }else if(aero){
   const k=max(0,side*sin(beat)),knee=.5+.5*sin(beat*.25)
   foot=[.21*k*knee,.085+k*(.074+.219*knee),side*(.178+k*.11)]
   tilt=-.22*k
  }
  if(seated){
   foot=[.508+.044*side,.085,side*.113]
   tilt=0
  }
  const knee=bend33(origin,foot,.437,.431,1)
  legs.push({side,origin,knee,foot,tilt})
  const shoulder=[lean-(bike||aero?0:.056*q),spine[1]-.026+side*roll,side*(id%2?.178:.2)+sway]
  let elbow,hand
  if(seated)hand=[.31+.013*sin(time+id),.756,side*.09]
  else if(bike)hand=[.714,1.097,side*.24]
  else if(kind==='family')hand=[.477,1.044,side*.184]
  else if(phone)hand=[.344+.012*sin(time*2),1.206+.021*sin(time*2.3+id)-.025*side,.054*side-.015]
  else if(old&&side===1)hand=[.256-.178*q,.875+.05*sin(swing),.297]
  else if(aero){
   const th=.46+.14*sin(id*2)+(1.22+.914*cos(beat*.25))*(.5-.5*cos(2*beat))*(.94+.085*cos(id*7))
   elbow=[.074,shoulder[1]-.284*cos(th),shoulder[2]+side*.28*sin(th)]
   hand=[.154,elbow[1]-.263*cos(th+.69),elbow[2]+side*.26*sin(th+.69)]
  }else{
   const pitch=(run?-1.02:-.469)*q-(run?.24:.108)+.043*sin(swing*2)
   elbow=[shoulder[0]+.304*sin(pitch),shoulder[1]-.302*cos(pitch),shoulder[2]+side*.048]
   const reach=pitch+(run?1.46:.365+.166*abs(q)+.101*sin(swing)*side)
   hand=[elbow[0]+.297*sin(reach),elbow[1]-.292*cos(reach),elbow[2]-side*(run?.113:.039)]
  }
  elbow??=bend33(shoulder,hand,.306,.306,-1)
  arms.push({side,shoulder,elbow,hand})
 }
 return {hip,sway,spine,cycle,look,crank,roll,arms,legs}
}

// Render tapered cross-sections and swept, jointed limbs. Share the engine's
// colour table, camera, depth test, lighting and terrain with every other mesh.
function figure33(x,y,z,a,size,pixels,slope=0,cross=0){
 const ca=cos(a)*size,sa=sin(a)*size
 const fine=pixels>44,n=fine?12:pixels>=20?7:5
 const pt=([u,h,v])=>[x+ca*u-sa*v,y+size*(h+(slope*u+cross*v)*(1-smooth(clamp((h-.406)/.57,0,1)))),z+sa*u+ca*v]
 function skinOf(rows,m,N=n){
  let lower
  for(let index=0;index<rows.length;index++){
   const [u,h,v,w,d]=rows[index]
   const row=[]
   for(let j=0;j<N;j++){const t=TAU*j/N;row.push(pt([u+w*cos(t),h,v+d*sin(t)]))}
   if(gl&&fine){
    const top=rows[min(index+1,rows.length-1)],bottom=rows[max(0,index-1)]
    for(let j=0;j<N;j++){
     const c=cos(TAU*j/N),s=sin(TAU*j/N),dh=top[1]-bottom[1]
     const u1=d*c,v1=w*s,h1=-(u1*(top[0]-bottom[0]+c*(top[3]-bottom[3]))+v1*(top[2]-bottom[2]+s*(top[4]-bottom[4])))/max(.001,dh)
     const scale=1/hypot(u1,h1,v1)
     row[j].push((u1*ca-v1*sa)*scale/size,h1*scale,(v1*ca+u1*sa)*scale/size)
    }
   }
   if(lower&&gl&&fine){
    reserveTriangles(N*54)
    const put=p=>putVertex(p[0],p[1],p[2],p[3],p[4],p[5],m,tint)
    for(let j=0;j<N;j++){
     const k=(j+1)%N
     put(lower[j]);put(row[j]);put(row[k]);put(row[k]);put(lower[k]);put(lower[j])
    }
   }else if(lower)join(lower,row,m)
   lower=row
  }
  hull(lower.map(p=>p.slice(0,3)),m)
 }
 function oval(p,w,h,d,m,N=n){
  const [u,r,v]=p
  skinOf((fine?[-.995,-.806,-.414,0,.414,.806,.995]:[-.9,0,.9]).map(t=>{
   const c=sqrt(1-t*t)
   return [u,r+h*t,v,w*c,d*c]
  }),m,N)
 }
 function link(p,q,R,r,m,N=fine?7:5){
  const [dx,dy,dz]=q.map((v,k)=>v-p[k]),l=hypot(dx,dy,dz)
  if(l<.00001)return
  const d=hypot(dx,dy)
  const ux=d?dy/d:1,uy=d?-dx/d:0,wx=uy*dz/l,wy=-ux*dz/l,wz=d/l
  const row=(o,r)=>Array.from({length:N},(_,j)=>{
   const c=r*cos(j*TAU/N),s=r*sin(j*TAU/N)
   return pt([o[0]+ux*c+wx*s,o[1]+uy*c+wy*s,o[2]+wz*s])
  })
  const r1=row(p,R),r2=row(q,r)
  join(r1,r2,m);hull(r2,m)
 }
 function face(m,...p){const [a,b,c,d]=p.map(pt);if(d)quad(a,b,c,d,m);else tri(a,b,c,m)}
 function wheel(u,v,h,r,dist){
  const wheelN=fine?22:12
  const edge=(j,w,rad)=>[u+cos(j)*rad,h+sin(j)*rad,v+w]
  const sections=[[-.026,r-.029],[-.021,r],[.021,r],[.026,r-.029],[-.026,r-.029]]
  for(let i=0;i<wheelN;i++){
   const a=TAU*i/wheelN,b=TAU*(i+1)/wheelN
   for(let j=1;j<sections.length;j++){
    const p=sections[j-1],q=sections[j]
    face(j===4?steel:cloth33[2],edge(a,...p),edge(a,...q),edge(b,...q),edge(b,...p))
   }
   if(i%2===0&&(fine||i%4===0))link([u,h,v],edge(a-dist/r,0,r-.018),r>.2?.005:.012,.006,steel,3)
  }
  link([u,h,v-.042],[u,h,v+.042],.031,.031,slate)
 }
 return {fine,skinOf,oval,link,face,wheel,pt}
}
function cycle33(g,p,dist,tone){
 const {link,oval,wheel}=g,A=[-.469,.342,0],B=[.102,.342,0],C=[.603,.342,0],S=[-.035,.896,0],H=[.607,.889,0]
 wheel(A[0],0,.342,.342,dist);wheel(C[0],0,.342,.342,dist)
 for(const [a,b,r] of [[S,H,.024],[H,B,.029],[S,B,.026],[H,[.715,1.098,0],.016],[[.714,1.098,-.25],[.714,1.098,.25],.016]]){
  link(a,b,r,r*.84,tone)
 }
 oval([-.026,.915,0],.15,.036,.095,black)
 for(let s of [-1,1]){
  const axle=[A[0],A[1],.05*s],pedal=[.102+.172*s*cos(p.crank),.342+.172*s*sin(p.crank),.156*s]
  link(axle,S,.014,.015,tone);link(axle,B,.014,.014,slate)
  link([C[0],C[1],.05*s],H,.015,.022,slate)
  link(B,pedal,.018,.014,steel)
  link([pedal[0]-.071,pedal[1],pedal[2]],[pedal[0]+.071,pedal[1],pedal[2]],.018,.018,slate)
 }
}
function buggy33(g,dist,tone){
 const {link,skinOf,oval,wheel}=g
 for(const s of [-1,1]){
  const v=s*.235
  wheel(.69,v,.139,.139,dist);wheel(1.32,v,.106,.106,dist)
  link([.69,.14,v],[1.32,.106,v],.021,.021,steel)
  link([.69,.14,v],[1.22,.69,v],.018,.018,steel)
  link([1.32,.106,v],[.477,1.044,v],.023,.023,nightBlue)
 }
 link([.477,1.044,.25],[.477,1.044,-.25],.029,.029,nightBlue)
 skinOf([[1,.25,0,.21,.153],[1,.391,0,.309,.222],[1,.45,0,.307,.217]],slate)
 skinOf([[1,.395,0,.29,.204],[.974,.55,0,.35,.238],[.919,.66,0,.334,.215]],tone)
 oval([1.048,.658,0],.217,.112,.177,cream)
 oval([.919,.743,0],.094,.094,.09,cloth33[7])
 oval([.898,.801,0],.111,.064,.104,white)
 // Recessed, arched hood with a contrasting seam.
 for(let j=0;j<10;j++){
  const hood=(t,x)=>[x,.63+.36*sin(t),.238*cos(t)]
  const a=PI*j/10,b=PI*(j+1)/10
  g.face(tone,hood(a,.61),hood(a,1.019),hood(b,1.019),hood(b,.61))
  g.face(tone,[.61,.63,0],hood(a,.61),hood(b,.61))
  link(hood(a,1.019),hood(b,1.019),.008,.008,cream,4)
 }
}
function person(x,z,a,distance,col,size=1,jog=false,rest=0,kind=jog?'run':'casual',id=0,ground,time=simTime){
 const ratePx=eye?focal*dpr/max(1,hypot(x-eye.x,z-eye.z)):scale*dpr
 const y=ground??(altitude(x,z)+.022)
 const C=cloth33,active=kind==='aero'||jog||kind==='bike',sport=jog||active,old=kind==='senior'
 const dress=kind==='dress',suit=kind==='suit',kid=kind==='kid',female=dress||!!(id%2)
 const shade=C[5+id%3],hair=old?C[3+id%2]:C[id%3]
 const coat=kid?C[21]:kind==='family'?C[17]:kind==='phone'?C[12+id%5]:suit?C[8+id%4]:kind==='team'?col:sport?[C[24],C[13],C[16],C[17],C[21],C[8],C[25]][id%7]:dress?C[12+id%6]:C[8+(id*7)%16]
 const pants=suit?coat:sport?C[11]:old?C[9]:kid?C[9]:C[8+id%4],shoe=suit?C[2]:sport?white:C[18+id%3]
 const detail=ratePx*size
 if(gl&&detail<10&&movingPeople.length<2400*8&&!['bike','family','aero'].includes(kind)){
  const beat=cos(TAU*(distance/(stride33(kind,jog)*size)+id*.374-(jog?.18:.30)))
  movingPeople.push(x,y,z,size,a,beat*(1-rest),coat,jog?1:0)
  return null
 }
 const p=pose33(distance,time,size,kind,id,jog,rest)
 const shadow=(u,v,w,d,k)=>{
  if(detail>=12)shadow33(x+size*(u*cos(a)-v*sin(a)),z+size*(u*sin(a)+v*cos(a)),a,size*w,size*d,k,y)
 }
 shadow(0,0,.435,.297,.228)
 if(kind==='bike'){shadow(-.469,0,.267,.115,.38);shadow(.603,0,.267,.115,.38)}
 if(kind==='family'){
  shadow(1,0,.608,.365,.295)
  for(const side of [-1,1])for(const u of [.69,1.32])shadow(u,.235*side,.16,.108,.29)
 }
 const {hip,sway,spine,arms,legs,cycle,look}=p,[lx,ly]=spine
 // Sample both axes once per close figure, not once per vertex. On the
 // promenade the wheel axles follow the grade while the grips stay fixed.
 let slope=0,cross=0
 if(detail>21&&ground===undefined){
  const d=kind==='family'?1.33:kind==='bike'?.60:.34,c=cos(a),s=sin(a)
  slope=clamp((altitude(x+d*c,z+d*s)-altitude(x-d*c,z-d*s))/(2*d),-.15,.15)
  if(kind==='family')slope=clamp((altitude(x+d*c,z+d*s)-altitude(x,z))/d,-.15,.15)
  cross=clamp((altitude(x-.3*s,z+.3*c)-altitude(x+.3*s,z-.3*c))/.6,-.12,.12)
 }
 const g=figure33(x,y,z,a,size,detail,slope,cross),{skinOf,oval,face,link,fine,pt}=g
 const bike=kind==='bike',mini=detail<17,medium=detail>=26
 if(bike)cycle33(g,p,distance/size,C[21+id%5])
 if(kind==='family')buggy33(g,distance/size,C[13])
 for(const {origin,knee,foot,tilt} of legs){
  if(!bike&&foot[1]<.23)shadow(foot[0]+.035,foot[2],.229,.103,.469*(1-(foot[1]-.085)/.145))
  const width=old?.095:female?.083:.093
  if(dress){
   // Only the calf below the moving hem is exposed. Keep both knee caps
   // behind the skirt on long steps and during support.
   const opening=[clamp(knee[0],-.122,.187),hip-.41,knee[2]]
   link(opening,foot,.055,.036,shade)
  }else{
   link(origin,knee,width,.067,pants)
   link(knee,foot,.072,.043,kind==='team'||(jog&&id%3===0)?shade:pants)
   if(medium)oval(knee,.069,.071,.068,pants,7)
  }
  const [u,h,v]=foot
  const toe=[u+.149*cos(tilt),max(.042,h-.044+.14*sin(tilt)),v],heel=[u-.047,h-.028-.056*sin(tilt),v]
  link(heel,toe,.06,.04,shoe)
  if(fine){
   oval(toe,.056,.039,.055,shoe,7)
   link([heel[0],max(.013,heel[1]-.044),v],[toe[0]+.014,max(.013,toe[1]-.029),v],.023,.02,suit?black:steel,6)
   link([u,h,v],[u+.106,h-.011,v],.055,.036,shoe)
  }
 }
 const w=female?.169:.19
 skinOf([[0,hip-.047,sway,.124,w],[lx*.34,hip+.138,sway,.114,w*.86],
  [lx*.87,ly-.119,sway,.139,w*1.036],[lx,ly+.026,sway,.105,w],[lx,ly+.068,sway,.074,.089]],coat)
 if(medium&&!suit){
  // Ribbed waist cuff, contrast collar and centre zip.
  if(!dress){
   skinOf([[0,hip-.05,sway,.127,w+.003],[lx*.08,hip-.012,sway,.126,w]],sport?C[20]:C[8])
   if(kind==='family'||kind==='jacket'||old){
    link([lx+.115,ly+.037,sway],[lx*.39+.116,hip+.108,sway],.008,.006,C[19])
    for(const k of [-1,1])link([lx*.25+.109,hip+.126,sway+.057*k],[lx*.29+.088,hip+.05,sway+.111*k],.009,.007,C[8])
   }
  }
  skinOf([[lx,ly+.027,sway,.11,.12],[lx,ly+.056,sway,.099,.103]],sport?white:coat)
 }
 if(dress){
  const drift=.026+.024*sin(time*4.2+id),swirl=abs(cycle)
  skinOf([[drift,hip-.449,sway*.21,.291+.063*swirl,.253],[drift*.52,hip-.188,sway*.62,.197,.199],
   [0,hip,sway,.15,.174],[lx*.34,hip+.14,sway,.12,.15]],coat)
  skinOf([[lx*.32,hip+.117,sway,.127,.156],[lx*.36,hip+.147,sway,.123,.154]],C[19])
 }
 if(suit||kind==='jacket'){
  const shirt=(h,v)=>[lx+.132-.15*(ly-h),h,sway+v]
  face(white,shirt(ly+.027,-.085),shirt(ly+.027,.085),shirt(ly-.219,0))
  link(shirt(ly+.014,0),shirt(ly-.18,0),.014,.024,C[12])
  for(const s of [-1,1])link(shirt(ly,.094*s),shirt(ly-.235,0),.012,.008,C[9])
 }else if(medium&&sport){
  for(const s of [-1,1])link([lx-.01,ly,sway+w*s],[.03,hip+.055,sway+s*(w-.016)],.015,.01,C[18])
 }
 for(const {hand,elbow,shoulder,side} of arms){
  const sleeve=suit||old||kind==='jacket'||kind==='family'||(season===3&&!active)
  link(shoulder,elbow,.081,.057,coat)
  link(elbow,hand,.061,.035,sleeve?coat:shade)
  if(medium){
   oval(shoulder,.081,.076,.079,coat,8)
   oval(elbow,.06,.06,.06,sleeve?coat:shade,6)
   oval(hand,.043,.06,.039,shade,7)
  }
  if(old&&side===1){
   const ground=[hand[0]-.027,.016+.054*max(0,sin(distance*TAU/(size*.97)+id*.374*TAU-1.88)),hand[2]+.04]
   link(hand,ground,.016,.01,nut);link(hand,[hand[0]+.08,hand[1],hand[2]],.024,.022,nut)
  }
 }
 if(kind==='phone'){
  const [u,h,v]=arms[0].hand
  const screen=(h1,v1,b=0)=>[u+.034+.48*h1+b,h+.05+h1,v+.05+v1]
  const corners=[[-.087,-.046],[.087,-.046],[.087,.046],[-.087,.046]]
  const front=corners.map(v=>screen(...v)),back=corners.map(v=>screen(...v,.015))
  face(black,...front);face(C[22],...back)
  for(let i=0;i<4;i++){const j=(i+1)%4;face(C[9],front[i],front[j],back[j],back[i])}
  if(fine)for(const v of [.055,.071])oval(screen(v,.029,.018),.006,.008,.008,black,5)
  face(C[22],screen(-.068,-.04,-.004),screen(-.068,.04,-.004),screen(.068,.04,-.004),screen(.068,-.04,-.004))
  if(fine)link(arms[1].hand,screen(.01+.021*sin(time*4),.012,-.01),.017,.01,shade)
 }
 // Head pitch is independent of the thorax. Children have a proportionally
 // larger cranium. Hair, helmet and facial features turn with the gaze.
 const hx=lx+(bike?.098:.018)+.091*sin(look),hy=ly+.191-.061*look
 const turn=kind==='seated'?-.44*(.5+.5*sin(time*.88+id)):(kind==='family'?-.32:kind==='kid'?.31:.089)*sin(1.31*time+id*.05)
 const at=(u,h,v)=>{const d=u*cos(look)+h*sin(look)
  return [hx+d*cos(turn)-v*sin(turn),hy+h*cos(look)-u*sin(look),sway+v*cos(turn)+d*sin(turn)]}
 const r=kid?1.159:1
 link([lx,ly,sway],at(0,-.085,0),.067,.061,shade)
 oval(at(0,0,0),.108*r,.144*r,.098*r,shade)
 oval(at(-.027,.065,0),.107*r,.103*r,.11*r,hair)
 if(!mini)oval(at(-.083,.008,0),.057,.115,.092,hair,7)
 if(bike||jog&&id%3===2){
  oval(at(-.004,.1,0),.149,.089,.123,bike?C[21]:white)
  if(medium)oval(at(.133,.077,0),.084,.013,.107,bike?C[8]:white)
 }else if(female&&!old){
  const end=at(-.172,-.13+.056*sin(time*7.9+id),.055*sin(time*5.1+id))
  if(active||id%3===0){link(at(-.11,.056,0),end,.059,.034,hair);oval(at(-.135,.044,0),.059,.06,.061,hair)}
  else oval(at(-.093,-.086,0),.071,.151,.13,hair)
 }
 if(fine){
  for(const s of [-1,1]){
   oval(at(.094*r,.009,s*.042),.009,.01,.015,C[2],5)
   oval(at(-.003,-.011,s*.095*r),.024,.033,.015,shade,6)
   link(at(.096*r,.031,s*.026),at(.084*r,.033,s*.06),.004,.003,hair,4)
  }
  oval(at(.106*r,-.013,0),.018,.021,.014,shade,6)
  link(at(.098*r,-.051,-.025),at(.098*r,-.051,.025),.005,.004,C[12],5)
  if(old){
   for(const s of [-1,1]){
    const around=q=>at(.103,.007+.023*sin(q),s*.042+.034*cos(q))
    for(let n=0;n<8;n++)link(around(TAU*n/8),around(TAU*(n+1)/8),.0028,.0028,slate,4)
   }
   link(at(.103,.01,-.012),at(.103,.01,.012),.0028,.0028,slate,4)
  }
  if(kid||kind==='jacket'){
   oval([lx-.161,ly-.139,sway],.087,.178,.139,C[21])
   for(const s of [-1,1])link([lx+.071,ly+.019,sway+s*.119],[lx+.106,ly-.186,sway+s*.105],.017,.013,C[10])
  }
 }
 return pt(arms[0].hand)
}
