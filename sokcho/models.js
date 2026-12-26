// Simple landmark models, placed by the `model` of a sight in region.json. Sizes without a registered height are estimates.
healthIds.clear();estatePlans.clear();estatePatterns.length=0;colorPlans.length=0 // Iksan-only styles
const lightWhite=paint('f8f7f1'),lightRed=paint('cf3b2c'),granite=paint('a9a596 a9a596 a39c8c dfe5e8'),darkRock=paint('6f7069 6f7069 6c6a62 c9d2d6')
const tileRoof=paint('3f4a50 3f4a50 3f4a50 dfe7ea'),redPillar=paint('9c3f2e'),greenBeam=paint('3f7a68'),bridgeRed=paint('d0402f'),bridgeBlue=paint('2f6fb0'),deckGrey=paint(uniformRoads?roadAsphalt.slice(1):'8b9294')
const nearestBuilding=(x,z,r)=>{let best=-1;D.buildings.forEach((b,i)=>{const d=hypot(b[2]-x,b[3]-z);if(d<r){r=d;best=i}});return best}
const sight=name=>SIGHTS.find(s=>s.name===name)
const replacedByModel=new Set()
// Keep trees out of the viewpoints.
for(const [x,z,r] of [...SIGHTS.filter(s=>s.clear).map(s=>[s.x,s.z,s.clear]),...SCENES.map(([,,lon,lat])=>[...loc(lon,lat),14])])for(let i=TREES.length-1;i>=0;i--)if(hypot(TREES[i][0]-x,TREES[i][1]-z)<r)TREES.splice(i,1)

function boulder(x,y,z,w,h,d,m,s){
 const rows=[[-.25,.86],[.2,1],[.62,.83],[.9,.45]].map(([t,r],k)=>ring(x,y+h*t,z,w*r,d*r,9,s+k*.21).map((p,j)=>{const v=.84+.3*hashUnit(floor(s*977)+j*13+k*5);return [x+(p[0]-x)*v,p[1],z+(p[2]-z)*v]}))
 for(let k=1;k<rows.length;k++)join(rows[k-1],rows[k],m,.9+.05*k)
 const top=rows.at(-1),peak=[x,y+h,z]
 for(let j=0;j<9;j++)tri(top[j],top[(j+1)%9],peak,m)
}
function pavilion(x,z,r,n,base=0){
 const y=altitude(x,z)+base
 join(ring(x,min(altitude(x,z),0)-1,z,r*1.12,r*1.12,n),ring(x,y+.55,z,r*1.12,r*1.12,n),granite);disk(x,y+.55,z,r*1.12,r*1.12,granite,n)
 for(const [a,,b] of ring(x,0,z,r*.86,r*.86,n))box(a,y+.5,b,.32,3.1,.32,redPillar)
 join(ring(x,y+3.3,z,r*.93,r*.93,n),ring(x,y+3.75,z,r*.98,r*.98,n),greenBeam)
 const eaves=ring(x,y+3.7,z,r*1.42,r*1.42,n),up=ring(x,y+5.1,z,r*.62,r*.62,n),peak=[x,y+6.5,z]
 join(eaves,up,tileRoof);for(let j=0;j<n;j++)tri(up[j],up[(j+1)%n],peak,tileRoof)
 box(x,y+6.3,z,.42,.75,.42,granite)
}
function lighthouse(x,z,h,m,base=altitude(x,z)){
 join(ring(x,min(base,0)-2,z,h*.26,h*.26,12),ring(x,base+.7,z,h*.26,h*.26,12),stone);disk(x,base+.7,z,h*.26,h*.26,stone,12)
 join(ring(x,base+.6,z,h*.135,h*.135,12),ring(x,base+h*.76,z,h*.09,h*.09,12),m)
 join(ring(x,base+h*.76,z,h*.15,h*.15,12),ring(x,base+h*.8,z,h*.15,h*.15,12),m);disk(x,base+h*.8,z,h*.15,h*.15,m,12)
 glow=.7;join(ring(x,base+h*.8,z,h*.08,h*.08,8),ring(x,base+h*.92,z,h*.08,h*.08,8),glass);glow=0
 spire(x,base+h*.92,z,h*.11,h*.1,m,8)
}
function ferrisWheel(x,z,a){
 const g=altitude(x,z),R=29,Y=g+36,c=cos(a),s=sin(a),pt=(u,v,w)=>[x+u*c-w*s,Y+v,z+u*s+w*c]
 for(const w of [-1.5,1.5]){
  for(let j=0;j<36;j++){
   const p=j*TAU/36,q=(j+1)*TAU/36
   stroke3(pt(R*cos(p),R*sin(p),w),pt(R*cos(q),R*sin(q),w),.26,lightWhite,4)
   if(j%2===0)stroke3(pt(0,0,w*1.4),pt(R*cos(p),R*sin(p),w),.08,lightWhite,3)
  }
  for(const u of [-15,15])stroke3(pt(u,-35.5,w*4.4),pt(0,0,w*1.6),.62,lightWhite,6)
 }
 stroke3(pt(0,0,-3),pt(0,0,3),1.3,silverPaint,10)
 for(let j=0;j<36;j++){
  const p=(j+.5)*TAU/36,[X,H,Z]=pt((R+1.5)*cos(p),(R+1.5)*sin(p),0)
  box(X,H-1.2,Z,2,2.3,2,j%3?glass:skyblue,a,1.7,1.7,lightWhite)
 }
}
// A region may add its own models in <region>/special.js by redefining these two functions.
function regionModels(){}
function deckLift(){return 0}
function landmarkModels(){
 for(const s of SIGHTS){
  if(s.model==='pavilion')pavilion(s.x,s.z,s.size||3.4,s.sides||6)
  else if(s.model==='lighthouse')lighthouse(s.x,s.z,s.size||12,s.red?lightRed:lightWhite,max(altitude(s.x,s.z),1.6))
  else if(s.model==='rocks')for(let j=0;j<7;j++){const q=j*2.4,r=2+j*1.7,x=s.x+r*cos(q),z=s.z+r*sin(q);boulder(x,altitude(x,z)-1,z,3+3*hashUnit(j),3+5*hashUnit(j+7),3+2.5*hashUnit(j+3),granite,j*.31)}
 }
 regionModels()
}
