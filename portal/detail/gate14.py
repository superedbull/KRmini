"""Won Buddhist headquarters, Iksan. July 2026 pano fudvn1LuTinf2OrBmoPhzg.
B34908 is the gate, not a solid house. NGII B0014116 supports an open-sided
structure about 16 x 8 m. Heights, roof profiles and finishes are estimates.
"""
from pathlib import Path
import json,re

def transform(engine):
    def replace(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Check gate anchor '+old[:72])
        engine=engine.replace(old,new)
    def before(at,code):
        replace(at,code+'\n'+at)
    plan=json.loads(Path(__file__).with_suffix('.json').read_text())
    patch=json.dumps(plan,ensure_ascii=False,separators=(',',':'))
    anchor=re.search(r'^const alignment8=.*$',engine,re.M)[0]
    replace(anchor,anchor+"""
const gateActive14=new URLSearchParams(location.search).get('footprints')!=='1'&&new URLSearchParams(location.search).get('gate14')!=='0'
if(gateActive14){
 const patch="""+patch+"""
 for(const key of ['paths','routes','guides'])for(const [id,p] of Object.entries(patch[key])){
  if(alignment8[key][id])throw Error('Duplicate gate correction '+id)
  alignment8[key][id]=p
 }
}""")
    at='const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])'
    replace(at,at+PLAN)
    before('function city(){',MODEL+GARDEN)
    before(' cityTiers.propEnd=ptr',' if(gate14)plantGate14()')
    before(' paintIksan8(g,near,line,density)\n',' if(gate14)gateCourt14(g,near,line,density)')
    before('  if(i===28455&&wku10){museum10(b,y);continue}','  if(i===34908&&gate14){wonGate14();continue}')
    before('  if(i===28455&&wku10)continue','  if(i===34908&&gate14)continue')
    before('  let x=Infinity,z=x,u=-x,w=-x','  if(i===34908&&gate14)continue // supports are indexed separately')
    before(' const bucket=occupiedLots.get(floor(x/32)*1024+floor(z/32))',""" if(gate14&&abs(x+2960)<17+r&&abs(z+968)<17+r&&gate14.hit(x,z,r))return true""")
    before('   const a=b[8],n=2*b[13]','   if(gate14&&b===gate14.raw)continue')
    replace('const nameAt76=b=>','const nameAt76=b=>gate14&&b===gate14.raw?gate14.name:')
    replace("+' '+displayLot90(i)+' '+b[15]", "+' '+displayLot90(i)+' '+(gate14&&i===34908?'원불교중앙총부 圓佛敎益山聖地':b[15])")
    replace('function sourceInfo(i){',"""function sourceInfo(i){
 if(i===34908&&gate14)return '<div class="facts"><b>원불교 익산성지 정문</b><p>신동 280-21 · 원불교중앙총부<br>가운데는 차도, 양옆은 보행 통로입니다.<br>2026년 7월 거리뷰와 국토지리정보원 수치지형도를 참고했습니다. 지붕 높이와 기둥 치수는 추정입니다.</p></div>'""")
    before('  for(let j=0;j<tri.length;j+=3)check(high[tri[j]],high[tri[j+1]],high[tri[j+2]])',"""  if(i===34908&&gate14){
   for(const q of gate14.pick){
    const [p,r,s,t]=q.map(v=>xyz(...v))
    check(p,r,s);check(s,t,p)
   }
   continue
  }""")
    before(' if(p.urban93){urbanBoard93(g,p,fill,textFit);return}',ART)
    return engine

PLAN="""
const gate14=(()=>{
 if(!gateActive14)return null
 const raw=D.buildings[34908]
 if(!raw||[...JSON.stringify(raw)].reduce((n,ch)=>(n*31+ch.codePointAt(0))>>>0,7)!==1869752718||
    retiredParts.has(34908)||F.shops[34908]?.length)throw Error('Check Iksan gate B34908')
 // u goes northeast, v faces the public road to the southeast.
 const x=-2960.31,z=-967.98,a=-.825,c=cos(a),s=sin(a),base=altitude(x,z)
 const at=(u,v)=>[x+c*u-s*v,z+s*u+c*v]
 const poles=[],walls=[]
 for(const side of [-1,1]){
  for(const u of [3.68,7.57])for(const v of [-2.21,2.21])poles.push([side*u,v])
  walls.push([side*7.57,0,.47,4.42])
 }
 walls.push([3.39,0,.23,3.52],[-9.61,2.18,3.91,.5])
 // Adjacent office and the wall return. Rounded local survey dimensions.
 const annex=[[12.75,-1.08,4.14,10.72]]
 const hit=(X,Z,r)=>{
  const u=(X-x)*c+(Z-z)*s,v=(Z-z)*c-(X-x)*s
  for(const [l,t] of poles)if(hypot(u-l,v-t)<.485+r)return true
  for(const [l,t,w,d] of [...walls,...annex])if(hypot(max(0,abs(u-l)-w/2),max(0,abs(v-t)-d/2))<=r)return true
  return false
 }
 roofs[34908]=base+8.532
 return {at,a,base,poles,walls,annex,trees:[],hit,raw,pick:[],name:'원불교 익산성지 정문'}
})()
"""

ART="""
 if(p.gate14){
  const vertical=p.gate14==='post',letters=[...p.siteText],n=letters.length
  fill(0,0,1,1,vertical?'#232727':'#5b3026')
  g.save();g.fillStyle='#f8f5e9';g.textAlign='center';g.textBaseline='middle'
  g.font='bold '+Math.round(R*.86)+'px "Noto Serif CJK KR","AppleMyungjo","Batang",serif'
  letters.forEach((letter,i)=>{
   const t=.046+.908*(i+.5)/n
   g.setTransform(vertical?1:p.h/p.w,0,0,vertical?p.w/p.h:1,(vertical?.5:t)*R,(vertical?t:.51)*R)
   g.fillText(letter,0,0,R*.89)
  })
  g.restore();return
 }
"""

MODEL="""
function wonGate14(){
 const {at,a,base,poles,walls,pick}=gate14
 if(streetFronts.has(34908))throw Error('Check Iksan gate facade')
 const [lime,ivory,stone,pearl,slab,grey,shadow,steel,umber,boardRed,tile,ridge,roll,ink]=
  ['f2f0e7','dddcd1','aaa99e','e7e6dd','bbbcb3','858783','585953','7b8588','734231','502b24',
   '31404c 303e47 343e48 667078','27333e','445360','222825'].map(swatch)
 const pt=(u,v,h)=>{const [x,z]=at(u,v);return [x,base+h,z]}
 const block=(u,v,h,w,H,d,m,top=m)=>{
  const [x,z]=at(u,v)
  box(x,base+h,z,w,H,d,m,a,w,d,top)
 }
 const solid=(u,v,w,d,b,h)=>{
  const low=[[-1,-1],[1,-1],[1,1],[-1,1]].map(([l,t])=>pt(u+l*w*.5,v+t*d*.5,b))
  const hi=low.map(([x,,z])=>[x,base+h,z])
  pick.push(hi)
  for(let i=0;i<4;i++)pick.push([low[i],hi[i],hi[(i+1)%4],low[(i+1)%4]])
 }
 pick.length=0
 for(const [u,v] of poles){
  const [x,z]=at(u,v),floor=altitude(x,z)-base
  const shaft=(h,t,r0,r1,m)=>{
   const q=ring(x,base+t,z,r1,r1,14,a)
   join(ring(x,base+h,z,r0,r0,14,a),q,m)
   if(m!==lime)hull(q,m)
  }
  const H=abs(u)>5?3.52:4.77
  shaft(floor-.34,.21,.475,.475,stone)
  shaft(.21,.33,.466,.411,slab)
  shaft(.33,H-.29,.361,.347,lime)
  shaft(H-.29,H-.15,.384,.438,ivory)
  block(u,v,H-.15,.96,.19,.91,pearl)
  solid(u,v,.72,.72,0,H)
 }
 // End walls, the iron leaf swung parallel to the drive, and the low stone return.
 for(const [u,v,w,d] of walls){
  const wing=abs(u)>6&&abs(u)<9,leaf=u===3.39
  const H=leaf?2.71:wing?3.55:1.72
  solid(u,v,w,d,leaf?.12:0,H)
  if(leaf){
   block(u,v,.11,.103,H-.13,d,steel)
   for(const q of [-1.65,0,1.65])block(u,q,.08,.19,H,.13,grey)
   for(let j=-7;j<=7;j++)block(u,j*.211,.22,.135,H-.32,.035,slab)
   for(const h of [.16,1.17,2.55])block(u,v,h,.175,.099,d,shadow)
   for(const h of [.42,2.31])block(u+.132,v+1.59,h,.25,.17,.23,ink)
  }else if(wing){
   block(u,v,-.38,w,H+.38,d,ivory)
   block(u,v,.02,w+.14,.29,d,stone)
   block(u,v,H-.27,w+.16,.11,d,pearl)
  }else{
   block(u,v,-.46,w,H+.46,d,grey)
   for(let j=0;j<5;j++)for(let k=0,n=j%2?5:4;k<n;k++)
    block(u+w*((k+.5)/n-.5),v,.05+j*.314,w/n-.022,.293,d+.052,(k+j)%3?stone:slab)
   block(u,v,1.63,w+.06,.12,d+.19,pearl)
   const low=rect(...pt(u,v,1.75),w+.19,.89,a),hi=rect(...pt(u,v,2.03),w+.08,.14,a)
   join(low,hi,tile);quad(...hi,ridge)
   for(let k=-9;k<=9;k++)block(u+k*.199,v+.415,1.71,.071,.119,.103,roll)
  }
 }
 // Stepped lintels and recessed soffits. Neither side passage gets a threshold.
 for(const t of [-1,1]){
  block(0,t*2.21,4.52,9.16,.75,.71,pearl)
  quad(...rect(...pt(0,t*2.21,4.52),9.16,.71,a),stone,1,1)
  block(0,t*2.21,5.24,10.17,.24,1.03,ivory)
  block(t*3.68,0,4.74,.71,.76,4.26,lime)
  block(t*3.68,0,4.0,.63,.79,4.32,ivory)
  for(const side of [-1,1]){
   block(5.64*side,t*2.21,3.41,4.56,.46,.64,ivory)
   quad(...rect(...pt(5.64*side,t*2.21,3.41),4.56,.64,a),stone,1,1)
   block(5.64*side,t*2.21,3.86,4.84,.2,.86,pearl)
  }
 }
 for(const [u,v,w,d,h] of [[0,0,9.72,5.95,5.41],[-6.17,0,5.1,5.7,3.99],[6.17,0,5.1,5.7,3.99]]){
  block(u,v,h,w,.31,d,ivory)
  quad(...rect(...pt(u,v,h),w,d,a),stone,1,1)
  for(let j=-4;j<=4;j++){
   const t=u+j*w*.107
   block(t,v,h-.111,.136,.114,d-.02,pearl)
   quad(...rect(...pt(t,v,h-.111),.136,d-.02,a),pearl,1,1)
  }
 }
 // Hipped roofs. The clay rolls follow the same concave curve as each pan.
 // At the four roof corners the arris sweeps upward into a raised cap.
 function roof(mid,W,D,L,H,rise,up){
  const q=[[-1,-1],[1,-1],[1,1],[-1,1]]
  const step=(edge,t,f,dh=0,over=0)=>{
   const [x,z]=q[edge],[X,Z]=q[(edge+1)%4],u=mix(x,X,t),v=mix(z,Z,t)
   const y=H+up*(2*t-1)**4*(1-f)+rise*f*(.42+.58*f)+.21*u**4*f+dh
   return pt(mid+u*(mix(W,L,f)+over),v*(D*(1-f)+over),y)
  }
  for(let k=0;k<4;k++){
   const end=k%2===1,n=2*round((end?D:W)/.305)
   for(let j=0;j<n;j++){
    const l=j/n,r=(j+1)/n,m=(l+r)*.5
    const face=(t,f,h=0)=>step(k,t,f,h)
    for(let i=0;i<3;i++){
     const f=i/3,g=(i+1)/3
     const A=face(l,f),B=face(r,f),C=face(r,g),E=face(l,g)
     tri(A,B,C,tile,j%5===0?.92:1)
     if(!end||i!==2)tri(A,C,E,tile)
     // Round tile seam. Narrow toward the hip to avoid subpixel overlap.
     if(!end||i<2){
      const strip=(t,q)=>face(m+t*.145/n,q,.034)
      quad(strip(-1,f),strip(1,f),strip(1,g),strip(-1,g),roll,.88)
     }
    }
    const lip=(t,h)=>step(k,t,0,h)
    quad(lip(l,-.23),lip(l,0),lip(r,0),lip(r,-.23),ridge,1,1)
    quad(lip(l,-.34),lip(l,-.23),lip(r,-.23),lip(r,-.34),pearl,1,1)
    quad(lip(l,-.34),lip(r,-.34),step(k,r,.26,-.66),step(k,l,.26,-.66),ivory,1,1)
    if(!end){
     const [x,y,z]=lip(m,-.205),sgn=k===0?-1:1
     const nose=Array.from({length:6},(_,i)=>{
      const dx=.091*cos(TAU*i/6),dz=.096*sgn
      return [x+dx*cos(a)-dz*sin(a),y+.091*sin(TAU*i/6),z+dx*sin(a)+dz*cos(a)]
     })
     const back=nose.map(([x,y,z])=>[x+.17*sgn*sin(a),y-.024,z-.17*sgn*cos(a)])
     if(sgn<0){nose.reverse();back.reverse()}
     join(nose,back,ivory);hull(nose,lime)
    }
   }
   for(let j=0;j<6;j++){
    const f=j/6,g=(j+1)/6
    const p=(q,y)=>step(k,0,q,y)
    const side=(t,h)=>{const [x,y,z]=p(t,-.071);return [x-h*q[k][1]*.118*cos(a)-h*q[k][0]*.118*sin(a),y,z-h*q[k][1]*.118*sin(a)+h*q[k][0]*.118*cos(a)]}
    for(const t of [-1,1])quad(side(f,t),side(g,t),p(g,.192),p(f,.192),ridge)
   }
  }
  for(let j=0;j<12;j++){
   const crest=(i,v)=>pt(mid+L*(i/6-1),v,H+rise+.21*(i/6-1)**4-.038)
   const top=(i,v)=>{const [x,y,z]=crest(i,v);return [x,y+.437,z]}
   for(const t of [-1,1])quad(crest(j,t*.173),crest(j+1,t*.173),top(j+1,t*.101),top(j,t*.101),ridge)
   quad(top(j,-.101),top(j+1,-.101),top(j+1,.101),top(j,.101),roll)
  }
  for(const t of [-1,1]){
   block(mid+t*L,0,H+rise+.2,.23,.41,.39,ridge)
   for(let j=0;j<3;j++)block(mid+t*(L+.12+j*.068),0,H+rise+.37+j*.061,.117,.14,.35-j*.042,roll)
  }
  solid(mid,0,W*2,D*2,H-.27,H+.1)
  for(let k=0;k<4;k++)pick.push([step(k,0,0),step(k,1,0),step(k,1,1),step(k,0,1)])
 }
 roof(0,5.83,4.04,2.96,5.99,1.91,.51)
 for(const side of [-1,1])roof(side*6.72,2.72,3.33,.98,4.36,1.03,.37)
 // Gatekeeper's office beside the east passage. Tile joints, hatch and door.
 const [u0,v0,w0,d0]=gate14.annex[0],front=v0+d0*.5
 const [concrete,glass,flash,blue]=['bbbfbc','384e55','aabfc3','445762'].map(swatch)
 solid(u0,v0,w0,d0,-.35,3.38)
 block(u0,v0,-.48,w0,3.62,d0,concrete)
 block(u0,v0,3.11,w0+.21,.27,d0+.23,grey,pearl)
 block(u0,v0,3.34,w0+.29,.09,d0+.31,steel)
 for(let j=0;j<5;j++)block(u0,front+.005,.39+j*.59,w0,.018,.024,grey)
 for(let j=1;j<5;j++)block(u0-2.07+j*.828,front+.005,0,.019,3.094,.021,grey)
 block(u0+.26,front+.04,.92,2.3,1.14,.09,steel)
 block(u0+.26,front+.055,1.0,2.18,.82,.13,glass)
 for(let j=0;j<4;j++){
  block(u0-.55+j*.54,front+.125,1.029,.485,.137,.035,flash)
  block(u0-.812+j*.54,front+.119,1.0,.029,.825,.04,concrete)
 }
 block(u0+.26,front+.12,.84,2.48,.097,.29,slab)
 block(u0+.26,front+.09,2.08,2.65,.084,.41,grey)
 block(u0-w0*.5-.023,2.45,.01,.07,2.32,1.26,steel)
 block(u0-w0*.5-.059,2.45,.36,.034,1.75,1.12,blue)
 for(let j=0;j<3;j++){
  const v=-.66-2.02*j
  block(u0-w0*.5-.03,v,1,.075,1.23,1.76,glass)
  block(u0-w0*.5-.06,v,1.03,.042,1.18,.045,flash)
  block(u0-w0*.5-.05,v,.88,.21,.11,1.92,slab)
 }
 // The two inscription panels occupy two existing atlas slots at close range.
 solid(0,2.84,4.86,.69,4.445,5.305)
 solid(3.68,2.634,.45,.11,1.03,4.03)
 block(0,2.84,4.445,4.86,.86,.58,umber)
 block(0,3.148,4.49,4.65,.769,.066,boardRed)
 block(3.68,2.634,1.03,.45,3.0,.11,ink)
 for(const [u,v,y,w,h,gate14,siteText] of [[0,3.186,4.513,4.57,.721,'beam','圓佛敎益山聖地'],[3.68,2.714,1.058,.401,2.948,'post','원불교중앙총부']]){
  const [x,z]=at(u,v)
  board({x,z,dx:-cos(a),dz:-sin(a)},0,base+y,w,h,.014,{gate14,siteText,index:34908,ink:'#fffdf1'})
 }
}
"""


GARDEN="""
// The court is painted onto the terrain. Use the same local axes as the
// piers to avoid a raised slab, duplicate scene or split at the entrance.
function gateCourt14(g,near,line,density){
 if(!near({x:-3015,z:-1023,u:-2922,v:-931}))return
 const at=gate14.at
 function fill(a,col,edge,weight){
  const p=a.flatMap(([u,v])=>at(u,v))
  line(p,0,col,true)
  if(edge)line(p.concat(p.slice(0,2)),weight,edge)
 }
 g.save()
 fill([[-23,3],[-24,-29],[-12,-44],[22,-44],[24,-14],[20,10],[12,16],[-9,9]],'#859a60')
 fill([[-8.4,-3],[-9.5,-12],[-7.9,-30],[-6.4,-37],[1.5,-39],[2.19,-43],[6.8,-43],[7.2,-38],[14.8,-31],[12.1,-17],[8.9,-12],[8.1,-3]],'#a7a79d','#cecdc1',.24)
 fill([[-9.6,2.39],[-14.5,5],[-15.3,10.3],[-22,15],[-22,20.1],[-5,18.4],[2.25,21.9],[13.05,18.3],[16.1,12.5],[12.8,6.6],[10.6,4.01],[7.65,2.42]],'#747578')
 fill([[-8.26,-3.28],[8.25,-3.28],[8.25,3.22],[-8.26,3.22]],'#c4beb0','#d2cfc0',.14)
 if(density>1){
  for(let j=-6;j<=6;j++)line([...at(1.18*j,-3.25),...at(1.18*j,3.16)],.025,'#74777570')
  for(let j=-3;j<=3;j++)line([...at(-8.2,j*.89),...at(8.2,j*.89)],.023,'#787b7563')
  for(let j=0;j<8;j++)line([...at(-8,-5-j*3.97),...at(8.2,-5-j*3.97)],.038,'#67706b57')
  for(let j=0;j<530;j++){
   const [x,z]=at(-7.9+hashUnit(j*19)*15.91,hashUnit(113*j)*43.4-30)
   g.fillStyle=j%2?'#383f3f10':'#faf6eb16'
   g.fillRect(x,z,.35,.18)
  }
 }
 g.restore()
}
function plantGate14(){
 const {at,trees}=gate14
 if(trees.length)return
 const roads=paintedRoads52.filter(r=>r.u> -3020&&r.x< -2900&&r.v> -1030&&r.z< -905)
 for(const side of [-1,1])for(let i=0;i<11;i++){
  const u=side*(i%2?18.5:12.8)+1.64*hashUnit(i*29+16),v=-5.1-i*3.25
  if(side===1&&(i<2||i%2===0&&i>3))continue
  const r=2.25+hashUnit(i*137+121)*1.16
  const [x,z]=at(u,v),m=r+.35
  if(hitsLot(x,z,m)||TREES.some(([X,Z,R])=>hypot(X-x,Z-z)<(R+r)*.8))continue
  let ok=true
  for(const road of roads){
   const a=road.a,h=m+road.w*.5
   for(let j=2;j<a.length;j+=2)if(clipSeg(a[j-2],a[j-1],a[j],a[j+1],x-h,x+h,z-h,z+h)){ok=false;break}
  }
  if(ok)trees.push([x,z,r])
 }
 TREES.push(...trees)
}
"""
