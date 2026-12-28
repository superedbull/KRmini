// Preserve existing dog walks, estate paths and their bookmarked start
// locations. Use the length of each path in metres rather than sample count.
function stroll(w){
 const path=w.path
 if(!path.step33){
  let sum=0
  for(let i=0;i<path.l;i++){
   const a=i*2,b=(i+1)%path.l*2
   sum+=hypot(path.pts[b]-path.pts[a],path.pts[b+1]-path.pts[a+1])
  }
  path.step33=sum/path.l||1
 }
 const id=w.j+round(w.seed*79)
 const kind=w.kind!=='walk'?w.kind:['senior','casual','phone','dress','jacket','casual','casual'][id%7]
 const pet=kind==='dog',jog=kind==='run'
 const pace=jog?2.91:kind==='senior'?.88:kind==='phone'?1.026:1.34
 const period=pet?17:jog?33:26,stop=pet?4.2:jog?0:kind==='phone'?4:2.2
 const t=simTime+w.seed,s=t%period,p=period-stop
 let duration=floor(t/period)*p+min(s,p)
 const pause=jog?0:smooth(clamp(min(s-p,period-s)*2,0,1))
 const travel=duration*(pet?.82*path.step33:pace)*(1+w.seed*.015)
 const dist=w.phase+travel/path.step33*w.sign
 let [x,z,a]=parkPosition(path,dist,.51*w.sign+.093*sin(.8*t))
 if(!showObject(x,z,3))return
 // Interpolate heading across the 1.5 m samples, including the wrap at pi.
 const next=parkPosition(path,dist+1)[2],delta=next-a
 a+=Math.atan2(sin(delta),cos(delta))*(dist-floor(dist))
 if(w.sign<0)a+=PI
 const hand=person(x,z,a+pause*.31,travel,w.col,height33(id,kind),jog,pause,kind,id)
 if(pet){
  const [u,v,c]=parkPosition(path,dist+1.05*w.sign,-.41*w.sign+sin(t*1.5)*.24)
  dogAt(u,v,c+(w.sign<0?PI:0)+pause*.83,travel*3.7,pause,hand||[x,yFor(x,z),z])
 }
}
// Individual, illustrative people on the shared path north of the tennis
// courts at Jungang Sports Park. The child takes shorter steps at the same
// travel speed as the adult. Separate the directions and the faster riders.
const day33=[
 ['bike',6,3.16,3.68,27],['run',3,2.34,2.76,41],
 ['family',7,1.01,1.16,36],['senior',10,1.01,1.16,51],
 ['dress',9,1.01,1.16,86],['phone',14,1.01,1.16,119],
 ['jacket',21,1.01,1.16,143],['run',18,2.34,2.76,117]
]
const lifeLabels33={aero:'야외 에어로빅',bike:'자전거와 러너',family:'가족 나들이',walk:'공원 산책',phone:'휴대폰 확인',dress:'나들이 옷차림'}
// An arc-length parametrized loop with matched position and tangent at
// the two ends. Slow down on the bends, especially for the bicycle.
function promenade33(row,t){
 const [kind,id,r,v,start]=row,L=71,c=PI*r
 const factor=kind==='bike'||kind==='run'?1.76:1.19
 const half=L+c*factor
 let d=(v*t+start)%(2*half)
 if(d<0)d+=2*half
 const reverse=d>=half
 if(reverse)d-=half
 const b=max(0,(d-L)/factor),turn=b/r
 const dx=min(L,d)-L*.5+r*sin(turn),dz=-r*cos(turn)
 const sign=reverse?-1:1
 const x=-52.5+sign*dx,z=1358.5-.052*x+sign*dz
 const distance=floor((v*t+start)/half)*(L+c)+min(d,L)+b
 return {kind,id,x,z,a:turn+(reverse?PI:0)-.052,distance}
}
function clearLane33(){
 // Relocate individual procedural trees to the adjacent verge, keeping
 // crown radii and the total tree count. Never remove mapped structures.
 for(const t of TREES){
  const [x,z]=t
  if(x< -95||x> -10)continue
  if(x===-18&&z===1364.6){t[1]=1369.6;continue}
  if(x===-88.7&&z===1361.5){t[1]=1372.6;continue}
  if(x===-10.86&&z===1359.84){t[1]=1371.4;continue}
  const middle=1358.5-.052*x
  if(abs(z-middle)<4.6)t[1]=middle+(z>middle||x>=-88&&x<=-53?1:-1)*(5.7+1.1*sin(x))
 }
}
function session33(visit,t=simTime){
 for(let i=0;i<9;i++){
  const col=(i-1)%4,row=i<1?0:i<5?1:2
  const x=i?-57.7+(col-1.5)*2.17+(row-1)*.45:-57.4
  const z=1372+row*2.42
  const a=row?-PI/2:PI/2
  visit(x,z,a,i,t)
 }
}
// Use only the exterior of the 4.72 m shelters. People are illustrative,
// no real arrivals or passenger information. Seat top is base + .55 m.
const waiting33=[...stopIndex29.values()].filter(p=>p.form==='roof'&&!p.estimated)
function commuters33(){
 if(minutes<365||minutes>1350||(!eye&&scale<3))return
 for(const p of waiting33){
  const {x,z,a}=p
  if(!showObject(x,z,3))continue
  const seed=Number(p.id.slice(-4)),c=cos(a),s=sin(a),y=altitude(x,z)+.146
  const busy=minutes<570||minutes>990&&minutes<1190
  if(seed%4===0&&!busy)continue
  const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
  const [u,v]=at(-.63,.226)
  person(u,v,a-PI/2,0,cream,1,false,1,'seated',seed,y)
  if(busy||seed%3===0){
   const [X,Z]=at(1.27,-.366)
   person(X,Z,a-PI/2-.15-.23*sin(simTime*.673+seed),0,white,.977,false,1,seed%2?'phone':'suit',seed+13,y)
  }
 }
}
function lawn33(){
 if(hypot(centerX+53,centerZ-1360)>(eye?250:width/scale+115))return
 if((minutes>=365&&minutes<=1160)||eye?.life33){
  session33((x,z,a,id,t)=>{
   if(showObject(x,z,2.4))person(x,z,a,0,white,height33(id,'aero'),false,0,'aero',id,undefined,t)
  })
 }
 if((minutes<335||minutes>1280)&&!eye?.life33)return
 for(const row of day33){
  const {kind,id,x,z,a,distance}=promenade33(row,simTime)
  if(!showObject(x,z,3))continue
  person(x,z,a,distance,white,height33(id,kind),kind==='run',0,kind,id)
  if(kind==='family'){
   const f=.07+.17*sin(simTime*1.47)
   person(x+f*cos(a)-.594*sin(a),z+f*sin(a)+.594*cos(a),a-.103,distance+f,cream,.691,false,0,'kid',8)
  }
 }
}
function visitLife33(key){
 if(!Object.hasOwn(lifeLabels33,key))return false
 enterMode('walk')
 motion=true;syncMotion()
 eye.life33=key;eye.orbit33=0
 eye.e=key==='aero'?.17:.135
 eye.zoom=key==='aero'?1.115:1.29
 $('roadStep').hidden=true
 lifeCamera33(0)
 return true
}
function lifeCamera33(dt){
 const key=eye.life33,aero=key==='aero'
 const o=promenade33(day33[key==='bike'?0:key==='family'?2:key==='dress'?4:key==='phone'?5:3],simTime)
 const x=aero?-57.5:o.x,z=aero?1374.1:o.z
 const bearing=aero?-.28:o.a-PI/2+.48
 const aim=bearing+eye.orbit33
 const alpha=dt?1-exp(-dt*9):1
 eye.a+=Math.atan2(sin(aim-eye.a),cos(aim-eye.a))*alpha
 const distance=(aero?9.55:key==='family'?4.64:4.03)*max(1,.9*heightPx/width)
 eye.x=x-sin(eye.a)*distance;eye.z=z+cos(eye.a)*distance
 eye.y=max(altitude(eye.x,eye.z)+1.11,altitude(x,z)+(aero?2.83:1.44))
 eye.agl=eye.y-altitude(eye.x,eye.z)
 $('hud').textContent='중앙체육공원 · '+lifeLabels33[key]+' · '+(motion?rate+'×':'정지')
 dirty=true
}
