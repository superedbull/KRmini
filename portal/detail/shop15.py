"""Iksan-daero, Changin-dong 2-ga. Pano GJkkap0mi2XCyccT7TBpgw (July 2026).
The B0014111 outline indicates a continuous block, not individual units.
Party walls, heights and fittings are estimates. Preserve all source records.
"""

def transform(engine):
    def before(key,text):
        nonlocal engine
        if engine.count(key)!=1:raise ValueError('Check Changin shop anchor '+key[:60])
        engine=engine.replace(key,text+'\n'+key)
    before('const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])',PLAN)
    before('function city(){',MODEL)
    # Use the normal terrain-aware wall writer so roof and wall QA, picking,
    # traffic, search, and the full audit all read the same four footprints.
    before('  if(hansol)hansolShell69(bottom,face,wall)',"""
  const unit15=shopRow15.get(i)
  if(unit15){
   glow=storeyPitch=0
   wall=swatch(unit15.color)
   for(const p of face)p[1]-=unit15.rise
  }""")
    before('  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],cap)',
           '  if(unit15){finishShop15(i,unit15,face);continue}')
    before('  if(i===34908&&gate14)continue\n  if(i===28455&&wku10)continue','  if(shopRow15.has(i))continue')
    before(' if(p.gate14){',BOARD)
    before("gate14&&i===34908?'원불교중앙총부", "shopRow15.has(i)?(b[1]?'익산대로 상가':'부속 건물'):")
    before(' paintIksan8(g,near,line,density)\n'," if(shopRow15.size&&near({x:-3620,z:2807,u:-3598,v:2833}))shopPaving15(g,density)")
    before(' if(i===34908&&gate14)return \'<div class="facts">',"""
 if(shopRow15.has(i)){
  const b=D.buildings[i]
  return '<div class="facts"><b>'+esc(b[1]||'부속 건물')+'</b><p>'+esc(b[14])+' · '+b[5]+'층<br>2026년 7월 거리뷰와 국토지리정보원 수치지형도를 참고했습니다. 점포 경계와 건물 높이는 추정입니다.</p></div>'
 }""")
    return engine

PLAN="""
// Model metres. Positive u points towards Iksan-daero, positive v south.
const shopAt15=(u,v)=>[-3618.69+u*cos(.324)-v*sin(.324),2806.66+u*sin(.324)+v*cos(.324)]
const shopRow15=new Map()
if(new URLSearchParams(location.search).get('footprints')!=='1'){
 for(const [i,signature,name,L,T,R,B,h,rise,color] of [
  [12396,4051525644,'익산종합기계',-3.75,-1.48,8.5,5.65,7.75,.46,'ae7956'],
  [12395,2111735038,'대림·효성 오토바이',-3.75,5.67,8.65,10.4,7.43,.37,'9a5340'],
  [12499,1605937775,'전국연합가전',-3.65,10.42,8.82,17.92,7.68,.49,'af4e3c'],
  [12458,3664893229,'',-3.4,21.8,.8,26.8,3.58,.14,'9c978f']
 ]){
  const raw=D.buildings[i]
  if(!raw||[...JSON.stringify(raw)].reduce((n,ch)=>(31*n+ch.codePointAt(0))>>>0,7)!==signature||
    retiredParts.has(i)||F.shops[i]?.length)throw Error('Recheck Changin B'+i)
  const corners=[shopAt15(L,T),shopAt15(R,T),shopAt15(R,B),shopAt15(L,B)].flat()
  const row=raw.slice()
  row.splice(1,4,name,...shopAt15((L+R)/2,(T+B)/2),h)
  row.splice(8,6,corners,[0,1,2,2,3,0],R-L,B-T,.324,4)
  D.buildings[i]=row
  shopRow15.set(i,{raw,L,T,R,B,rise,color})
 }
}
"""

BOARD="""
 if(p.changin15){
  fill(0,0,1,1,'#747979')
  fill(.016,.09,.968,.82,'#898b89')
  fill(.017,.099,.963,.075,'#283e59')
  fill(.017,.812,.963,.09,'#253e5d')
  textFit(p.siteText,.505,.544,.928,.57,'#283848')
  textFit(p.siteText,.5,.504,.928,.57,'#fffef5')
  return
 }"""

MODEL="""
function shopPaving15(g,density){
 g.save();g.translate(-3618.69,2806.66);g.rotate(.324)
 g.fillStyle='#676965';g.fillRect(8.3,-1.53,10.51,19.62)
 if(density>=4){
  g.beginPath()
  for(let i=0;i<=21;i++){const u=8.31+.5*i;g.moveTo(u,-1.53);g.lineTo(u,18.09)}
  for(let i=0;i<=39;i++){const v=-1.49+.5*i;g.moveTo(8.3,v);g.lineTo(18.81,v)}
  g.lineWidth=.035;g.strokeStyle='#363c40a8';g.stroke()
 }
 g.fillStyle='#adada5';g.fillRect(18.8,-1.53,.19,19.62)
 g.restore()
}
function finishShop15(i,{L,T,R,B,rise,color},face){
 const b=D.buildings[i],U=(R+L)/2,V=(B+T)/2,W=R-L,Dp=B-T,peak=roofs[i],eave=peak-rise
 const [slate,blue,blueRib,alum,ivory,umber,navy,black,red,vinyl]=
  ['464c51','346389 2c668a 306083 b5c1ca','5484a7','adb5b6','edece3','5b4035','283d53','2c3335','9e2935','bb3443'].map(swatch)
 const pt=(u,v,y)=>{const [x,z]=shopAt15(u,v);return [x,y,z]}
 const block=(u,v,y,w,h,d,m)=>{const [x,z]=shopAt15(u,v);box(x,y,z,w,h,d,m,.324)}
 const front=sectionOf(face,1),floor=altitude(front.x,front.z)
 const panel=(v,h,w,H,m,d)=>surface(front,v,floor+h,w,H,m,d)
 const band=(v,h,w,H,m,d)=>normalStrip(front,v,floor+h,w,H,d,m)
 if(!b[1]){
  block(U,V,eave,W,rise-.055,Dp,slate)
  for(const t of [-1,1])block(U+t*(W/2-.09),V,peak-.055,.18,.055,Dp,alum)
  band(0,.01,1.44,2.3,umber,.05)
  panel(0,.09,1.25,2.14,slate,.075)
  return
 }
 const machine=i===12396,moto=i===12395
 // Low folded metal roofs. No overhang across the adjacent party walls.
 for(const d of [-1,1]){
  const end=U+d*(W*.5+.12),y=eave-.011
  const sheet=(v,t,m,offset)=>quad(pt(U,v,peak+offset),pt(end,v,y+offset),
   pt(end,t,y+offset),pt(U,t,peak+offset),m,1,-d)
  sheet(T,B,moto&&d<0?slate:blue,-.018)
  for(let v=T+.27;v<B-.08;v+=.5)sheet(v,v+.047,moto&&d<0?alum:blueRib,0)
  block(end,V,eave-.143,.084,.134,Dp,slate)
  const v=d<0?T:B
  tri(pt(L,v,eave),pt(U,v,peak),pt(R,v,eave),swatch(color),1,-d)
 }
 block(U,V,peak-.075,.24,.075,Dp,moto?alum:blueRib)
 const frame=machine?alum:moto?umber:ivory
 const window=(v,h,w,H,n,m)=>{
  band(v,h,w,H,m,.073)
  for(let j=0;j<n;j++){
   const q=(w-.091)/n,c=v+(j+.5-n/2)*q
   panel(c,h+.078,q-.064,H-.156,azureGlass[(i+j*3)%azureGlass.length],.096)
   panel(c,h+.73*H,q-.058,.045,m,.113)
  }
  band(v,h-.055,w+.08,.088,alum,.167)
 }
 const upper=machine?Dp-.82:moto?Dp-1.1:Dp-.99
 window(0,4.62,upper,1.86,moto?2:4,frame)
 // Offset brick courses on the two entrance piers and above the windows.
 for(const d of [-1,1]){
  const span=(Dp-upper)/2-.045
  for(let j=0;j<15;j++){
   const u=d*((Dp+upper)/4)
   panel(u,4.37+j*.156,span,.018,swatch('c6967a'),.026)
   panel(u+(j%2?.072:-.072),4.39+j*.156,.015,.129,swatch('c6967a'),.026)
  }
 }
 for(let j=0;j<3;j++)panel(0,6.62+.152*j,Dp-.05,.019,swatch('c6967a'),.027)
 const shutter=(v,w)=>{
  band(v,-.11,w,2.96,slate,.07)
  panel(v,.045,w-.17,2.73,alum,.089)
  for(let j=0;j<17;j++)panel(v,.16+j*.153,w-.17,.024,slate,.114)
 }
 if(moto){shutter(-.81,2.47);window(1.26,.01,1.48,2.8,1,alum)}
 else if(machine){shutter(-1.14,3.91);window(2.03,.01,2.2,2.8,2,alum)}
 else window(0,.012,Dp-.39,2.82,6,ivory)
 const handle=moto?.78:machine?1.88:.12
 band(handle,.94,.055,.51,alum,.218)
 band(0,2.98,Dp-.06,1.26,navy,.253)
 board(front,0,floor+3.01,Dp-.126,1.19,.29,{index:i,siteText:b[1],changin15:true})
 if(!machine)return
 // Canvas awning and a small two-wheel farm implement on the forecourt.
 const outer=R+1.63
 quad(pt(R,T+.11,floor+2.96),pt(outer,T+.11,floor+2.49),pt(outer,B-.11,floor+2.49),pt(R,B-.11,floor+2.96),vinyl)
 block(outer,V,floor+2.23,.059,.265,Dp-.22,red)
 for(const v of [T+.14,B-.14])block(outer,v,altitude(...shopAt15(outer,v))-.1,.065,2.66,.065,slate)
 const u=R+1.89,v=V-1.01,Y=altitude(...shopAt15(u,v))
 block(u,v,Y+.36,1.21,.21,.61,slate)
 block(u+.25,v,Y+.57,.76,.43,.54,swatch('d45127'))
 block(u-.37,v,Y+.55,.43,.25,.49,black)
 for(const d of [-1,1]){
  const z=v+d*.44
  const wheel=(t,r)=>Array.from({length:12},(_,j)=>pt(u+.16+r*cos(j*PI/6),z+t,Y+.36+r*sin(j*PI/6)))
  const inner=wheel(-d*.13,.38),outer=wheel(d*.13,.38)
  const hub=wheel(d*.147,.18)
  for(let j=0;j<12;j++){
   const k=(j+1)%12
   quad(inner[j],inner[k],outer[k],outer[j],black,1,d)
   tri(pt(u+.16,z+d*.13,Y+.36),outer[j],outer[k],black,1,d)
   tri(pt(u+.16,z+d*.147,Y+.36),hub[j],hub[k],alum,1,d)
  }
  for(let j=0;j<6;j++)block(u-.41-.16*j,v+d*.225,Y+.68+.074*j,.19,.082,.051,slate)
 }
}
"""
