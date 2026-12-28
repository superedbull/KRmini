// Local +x is forward. Positive lead means the right foot is ahead.
// Both wrists use the opposite sign, even on the recovery part of a run.
function lead34(left,right,stride){
 const d=clamp(2*(right-left)/stride,-1,1)
 return d*(1.14-.14*d*d)
}
function streetPace34(id,variation,kind=street33(id)){
 return kind==='senior'?.98+.16*variation:kind==='phone'?1.1+.19*variation:
  kind==='suit'?1.46+.19*variation:1.32+.25*variation
}
// The civic park's inner loop is the inline track, not the dog path.
// Travel on two separate ovals. A little continuous variation in pace
// changes the spacing without allowing overtakes within each lane.
function skate34(j,t){
 const lane=j%2,r=lane?20.27:18.53,L=106,H=L+PI*r,length=2*H
 const speed=lane?4.54:3.28,start=length*floor(j/2)/(lane?4:5)+(lane?32:71)
 const d=start+speed*t+1.83*sin(t*.52+j),s=((d%length)+length)%length
 const sign=s<H?1:-1,k=sign>0?s:s-H,turn=max(0,k-L)/r
 const u=sign*r*cos(turn),v=sign*(min(k,L)-53+r*sin(turn))
 const a=PI*.5+turn+(sign<0?PI:0)-Math.atan(.105),size=j===2?.807:j===6?.89:height33(j,'skate')
 const distance=d*hypot(1,.105),sway=.157*sin(push34(distance,size,j))
 return {x:-905+u+.105*v-sin(a)*sway,z:-210+v-.105*u+cos(a)*sway,a,distance,size}
}
const push34=(distance,size,id)=>TAU*distance/((id%2?5.34:4.75)*size)+id
function skater34(w){
 if((minutes<370||minutes>1250)&&!eye?.life33)return
 const {x,z,a,distance,size}=skate34(w.j,simTime)
 if(showObject(x,z,2.6))person(x,z,a,distance,w.col,size,false,0,'skate',w.j)
}
function clearTrack34(){
 for(const tree of TREES){
  const [x,z]=tree
  if(x===-930.61&&z===-258.49)tree[0]=-935.05
  if(x===-886.5&&z===-142.22){tree[0]=-882.71;tree[1]=-138.54}
 }
}
function hand34(arm,hand){
 arm.hand=hand
 arm.elbow=bend33(arm.shoulder,hand,.306,.306,-1)
}
function glide34(p,dist,size,id){
 const q=push34(dist,size,id),s=sin(q),hip=.853-.021*cos(2*q)
 const sway=.05*s
 p.hip=hip;p.sway=sway;p.spine=[.275,hip+.405,sway]
 p.look=.092;p.cycle=s
 for(const leg of p.legs){
  const side=leg.side,w=side*s,b=max(0,-w),up=max(0,-side*cos(q))
  leg.origin=[.024*w,hip-.009*w,sway+.089*side]
  // Push outward on the loaded skate, then fold the recovering knee.
  leg.foot=[.121*w-.132*b,.176+.164*up*up,side*(.096+.314*b*b+.097*up)]
  leg.tilt=0
  leg.knee=bend33(leg.origin,leg.foot,.437,.431,1)
 }
 for(const arm of p.arms){
  const side=arm.side,w=side*s
  arm.shoulder=[.253+.064*w,hip+.39+.017*w,sway+side*.193]
  hand34(arm,[.206-.354*w,.944+.164*w*w,sway+side*(.287+.087*cos(q))])
 }
 return p
}
function pads34(g,p,dist){
 const {link,oval,fine}=g
 for(const {foot:[u,y,v],knee:[i,j,k]} of p.legs){
  oval([i+.045,j,k],.055,.092,.074,slate,7)
  link([u,y+.083,v],[u,y-.042,v],.07,.066,nightBlue)
  link([u-.069,y-.09,v],[u+.178,y-.09,v],.017,.016,steel)
  for(let n=0;n<4;n++){
   const x=u-.066+n*.081,h=y-.136
   for(const s of [-1,1]){
    link([x,h,v],[x,h,v+s*.015],.04,.04,inkStone,9)
    if(fine){
     link([x,h,v+s*.014],[x,h,v+s*.018],.025,.022,cream,7)
     const phase=dist/.04
     link([x,h,v+s*.019],[x+.021*cos(phase),h-.021*sin(phase),v+s*.019],.006,.005,slate,4)
    }
   }
  }
 }
 for(const arm of p.arms){
  oval(arm.elbow,.073,.071,.075,slate,7)
  oval(arm.hand,.047,.059,.044,nightBlue,7)
 }
}
function seat34(n){
 const a=accentWalks[0][0],angle=Math.atan2(a[(n+3)%a.length]-a[n+1],a[(n+2)%a.length]-a[n])
 return {x:a[n]-sin(angle)*3.94,z:a[n+1]+cos(angle)*3.94,a:angle-PI/2}
}
function neighbours34(){
 if((minutes<380||minutes>1230)&&eye?.life33!=='bench')return
 if(hypot(centerX+905,centerZ+210)>(eye?315:width/scale+130))return
 for(const n of [22,66]){
  const {x,z,a}=seat34(n),y=altitude(x,z)
  if(!showObject(x,z,2.3))continue
  for(const s of [-1,1]){
   const i=n===22?(s<0?40:41):(s<0?42:43)
   const u=.075,v=s*.456
   person(x+cos(a)*u-sin(a)*v,z+sin(a)*u+cos(a)*v,a-.21*s,0,cream,1,false,1,'chat',i,y+.012)
  }
 }
}
function dailyPose34(p,kind,id,time,rest){
 if(kind==='chat'){
  const s=id%2?-1:1
  const speaking=.5+.5*s*sin(.98*time+.5*floor(id/2)),wave=sin(3.6*time+id)
  p.look=.031+.053*speaking*sin(time*4.3)
  p.turn=s*(.64+.235*sin(time*1.11+id))
  hand34(p.arms[s>0?1:0],[.302+.079*speaking,.784+speaking*(.286+.077*wave),s*(.133+.111*speaking)])
 }else if(kind==='coffee'){
  const sip=rest*smooth(clamp((1.16-abs(time-1.65))/.91,0,1))
  p.look=.11*sip
  hand34(p.arms[0],[.31-.171*sip,mix(1.031,p.spine[1]-.04,sip),mix(-.242,p.sway-.043,sip)])
 }else if(kind==='shop'){
  const h=p.arms[0].hand
  hand34(p.arms[0],[.073+.39*h[0],.786+.031*abs(p.cycle),-.327])
 }
 return p
}
function carry34(g,p,kind,id){
 const {skinOf,link}=g,[x,y,z]=p.arms[0].hand
 if(kind==='coffee'){
  const u=x+.036,v=z+.043
  skinOf([[u,y-.081,v,.036,.036],[u,y+.066,v,.045,.045]],cream,9)
  skinOf([[u,y-.045,v,.04,.04],[u,y+.016,v,.044,.044]],nut,9)
  skinOf([[u,y+.06,v,.05,.05],[u,y+.078,v,.047,.047]],nightBlue,10)
  link([u,y+.07,v],[u-.021,y+.163,v],.005,.005,white,5)
 }else{
  const u=x-.062*p.cycle,h=y-.152
  for(const s of [-1,1])for(const d of [-1,1])link([x,y,z+s*.013],[u+.109*d,h,z+s*.064],.009,.008,nut,5)
  const color=id%2?cloth33[19]:cloth33[20]
  skinOf([[u,h-.309,z,.17,.082],[u,h-.276,z,.189,.088],[u,h,z,.199,.081]],color,8)
  skinOf([[u,h-.025,z,.201,.083],[u,h,z,.201,.083]],cloth33[8],8)
 }
}
// A stop spans the end of one leg and the start of the next. Integrate
// speed with half-cosine ramps and turn via the storefront normal.
function trip34(o){
 const {p,index}=o
 const kind=/커피|카페|투썸|이디야|스타벅스/.test(p.txt)?'coffee':
  /마트|베이커|빵집|제과|약국|새벽시장|편의점|세븐일레븐|슈퍼|과일|CU|GS25|다이소|파리바게뜨/.test(p.txt)&&!/스마트/.test(p.txt)?'shop':street33(index)
 const market=index===2810&&p.index===5980
 const span=clamp(p.w*.84,3.4,8.3)*(market?.82:1),r=.67
 const length=gyemunWalk17(p,index,span*.5)-gyemunWalk17(p,index,-span*.5)
 const pace=streetPace34(index,(index*17%41)/40,kind)
 const T=r+length/pace
 return {kind,market,span,length,pace,r,T,period:T+3.3}
}
function outing34(o,time){
 const {p,index,angle,phase,at}=o,t=time+phase
 const {kind,market,span,length,r,T,period}=o.trip34??=trip34(o)
 const k=floor(t/period),s=t-period*k,dir=k%2?-1:1
 const ease=u=>u*.5-r*sin(PI*u/r)/(2*PI)
 const progress=(s<r?ease(s):s<T-r?s-r*.5:T-r-ease(max(0,T-s)))/(T-r)
 const stop=1-smooth(clamp(min(s,T-s)/r,0,1))
 const turn=smooth(clamp((s-T+.2)/1.14,0,1))*.5+smooth(clamp(s-period+1,0,1))*.5
 const u=(progress-.5)*span*dir
 const [x,z]=at(gyemunWalk17(p,index,u),market?1.34-.055*stop:patronOffset13(p,index,t,stop))
 const a=angle+(dir<0?PI:0)+PI*dir*turn*(kind==='coffee'?-1:1)
 return {x,z,a,distance:(k+progress)*length,stop,kind,t,hold:s-T}
}
const places34={skate:'영등시민공원 · 인라인',bench:'영등시민공원 · 벤치에서',coffee:'카페 앞에서',shop:'장을 보고'}
function localCamera34(key,dt){
 let x,z,a,d,up=1.45
 if(key==='skate'){
  const p=skate34(1,simTime)
  x=p.x;z=p.z;a=p.a-PI/2+.55;d=4.31
 }else if(key==='bench'){
  const p=seat34(22)
  x=p.x;z=p.z;a=p.a-PI/2+.18;d=2.91;up=1.053
 }else{
  const o=outings.find(o=>o.index===(key==='coffee'?2770:2810))
  const p=outing34(o,simTime)
  x=p.x;z=p.z;a=o.angle+PI-.31;d=3.61
 }
 const distance=d*max(1,.8*heightPx/width),aim=a+eye.orbit33
 eye.a+=Math.atan2(sin(aim-eye.a),cos(aim-eye.a))*(dt?1-exp(-dt*12):1)
 eye.x=x-sin(eye.a)*distance;eye.z=z+cos(eye.a)*distance
 eye.y=max(altitude(eye.x,eye.z)+.97,altitude(x,z)+up+.125*(distance-d))
 eye.agl=eye.y-altitude(eye.x,eye.z)
 $('hud').textContent=places34[key]+' · '+(motion?rate+'×':'정지')
 dirty=true
}
