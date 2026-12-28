"""Iksan 23. Keep the upper and lower surfaces of multilevel crossings apart."""

_TERRAIN = """
 // Do not let F002 points on the Jeolla overbridge or Pyeonghwa bridge
 // pull the lower Honam rail bed up into the deck. Limit only high nodes.
 if(!source&&heights13.count&&n===1665&&m===1529){
  for(let j=ceil(az.at(3190));j<=az.at(4104);j++){
   const z=Z[j],x0=-3880.7-.208*(z-3340)-max(0,z-3700)*.004
   const shoulder=smooth(clamp(min((z-3190)/43,(4104-z)/44),0,1))
   const cut=mainLevel23(z)-.28
   for(let i=ceil(ax.at(x0-33));i<=ax.at(x0+33);i++){
    const k=j*n+i,d=abs(X[i]-x0)
    const w=shoulder*smooth(clamp((33-d)/16,0,1))
    if(Y[k]>cut)Y[k]=mix(Y[k],cut,w)
   }
  }
 }
"""

# A function declaration is available before the map's relief is built.
_MAIN = """
function mainLevel23(z){
 // Surveyed lower lines, sheet 35604028. Keep the deck marks 4038 and
 // 3FE0 out of the lower rail profile. Heights in metres, before display.
 if(z<3262)return mix(10.38,9.97,clamp((z-3164)/98,0,1))
 if(z<3421)return mix(9.97,8.2,(z-3262)/159)
 if(z<3472)return mix(8.2,9.4,smooth((z-3421)/51))
 if(z<3638)return mix(9.4,7.75,smooth((z-3472)/166))
 if(z<3812)return mix(7.75,8.46,smooth((z-3638)/174))
 if(z<3944)return 8.46
 if(z<4071)return mix(8.46,9.32,smooth((z-3944)/127))
 return mix(9.32,10.77,clamp((z-4071)/54,0,1))
}
"""

_RAIL = """
 const g=altitude(x,z)
 const raw=g+.25+inHwaRise78(x,z,smooth(r)*6.7+smooth(v)*6.4)+railUnderLift78(x,z)
 let h=raw
 // The two KTX lines leave the board here. Hold the existing underpass
 // section and fade from the surveyed A0151111 crossing to its north mouth.
 if(z< -1327&&x> -3570&&x< -3550&&(line23==null||line23===407012652||line23===186885003)){
  const top=19.49-.0235*(z+1411.331)
  const target=6.77+(top-6.77)*reliefFactor22
  h=mix(raw,max(raw,target),smooth(clamp((-1327-z)/71,0,1)))
 }
 if(z>3180&&z<4125&&x< -3780&&x> -4100){
  const dx=abs(x+3880.7+.208*(z-3340)+max(0,z-3700)*.004)
  const alpha=smooth(clamp(min((z-3180)/53,(4125-z)/54,(51-dx)/20),0,1))
  if(alpha>0&&(line23==null||honamLower23.has(line23))){
   const level=6.77+(mainLevel23(z)-6.77)*reliefFactor22
   h=mix(raw,max(g+.20,level),alpha)
  }
 }
 return southRail23(x,z,line23,h)
"""
_ROAD = """
  // Existing J-shaped Mokcheon viaduct, model chainages projected from
  // NGII 35604028, and the separate two-way crossing alongside Muwang-ro.
  const scale23=h=>6.77+(h-6.77)*reliefFactor22
  let levels23=null
  if(id===1965){
   const high=scale23(18.81)
   levels23=[[0,start+.045],[9.6,scale23(8.43)],[127.7,scale23(15.65)],
     [228,high],[288,high],[379.7,scale23(12.35)],[length,end+.045]]
  }else if(id===2845){
   const high=scale23(15.30)
   levels23=[[0,start+.045],[left,high],[right,high],[length,end+.045]]
  }
"""
# Use the existing deck emitter, abutments, vehicle path and surface index.
_LINK = """
 // 35604027 A0073340 #430, #2C5B. The adjacent main carriageway #431
 // has a different height. Do not project the bridge onto Pyeongdong-ro.
 if(valid(2845,[-5635.91,2663.13,-5579,2549.93],5.68)){
  const a=src(2845).a,A=connector(2841,a[0],a[1],91),B=connector(2760,a[2],a[3],107)
  if(A&&B)add(2845,[2845],rev(A).slice(0,-2).concat(a,B.slice(2)),91,107,0,alongRail(a).len,2.84,1.38,[786,773])
 }
"""
def transform(engine):
 def one(old,new):
  nonlocal engine
  if engine.count(old)!=1:raise ValueError(old[:80])
  engine=engine.replace(old,new)
 # Apply on the existing triangulation, before the local road transition filters.
 hook=' // Locally damp the change of grade between fitted road and ground.'
 one(hook,_TERRAIN+hook)
 hook='function railHeight(x,z){'
 one(hook,_MAIN+"""const honamLower23=new Set([188009720,406997650,406997656,406997657,406997669,406997685,406997694,406997697,406997699,407005582,407005588,636536739,640179889,640179890])
function railHeight(x,z,line23){""")
 one(' return altitude(x,z)+.25+inHwaRise78(x,z,smooth(r)*6.7+smooth(v)*6.4)+railUnderLift78(x,z)',_RAIL)
 one('return [x,railHeight(x,z)+h,z]', 'return [x,railHeight(x,z,id)+h,z]')
 one('const raised=railHeight(p.x+p.dx*s,p.z+p.dz*s)-altitude','const raised=railHeight(p.x+p.dx*s,p.z+p.dz*s,id)-altitude')
 one('return [x,railHeight(x,z)-.19,z]', 'return [x,railHeight(x,z,id)-.19,z]')
 one('if((z<1800||z>2800)&&!railGantryBlocked78(x,z,dx,dz))','if((z<1800||z>2800)&&!(z>3230&&z<3370)&&!railGantryBlocked78(x,z,dx,dz))')
 one('     box(x-2.3*dz,y-10,z+2.3*dx,2,8.89,2.7,sill,Math.atan2(dz,dx))',"""     const px=x-2.3*dz,pz=z+2.3*dx,foot=min(y-10,altitude(px,pz)-.35)
     box(px,foot,pz,2,y-1.11-foot,2.7,sill,Math.atan2(dz,dx))""")
 hook='  function station(s){\n   const slope=s<left?ease(s/left):s>right?ease((length-s)/(length-right)):1'
 one(hook,_ROAD+hook)
 hook='   let top=branch?max(h+.045,mix(branch,end+.045,ease(s/length))):max(h+.045,y+.045)'
 one(hook,hook+"""
   if(levels23)top=max(h+.045,southLevel23(levels23,s))""")
 one('  const marks=[0,openFrom,openUntil,before,length-after,length,left,right,...path.seg.map(q=>q.s)]', '  const marks=[0,openFrom,openUntil,before,length-after,length,left,right,...(levels23||[]).map(a=>a[0]),...path.seg.map(q=>q.s)]')
 one(' // Muwang-ro has two opposite one-way records.',_LINK+' // Muwang-ro has two opposite one-way records.')
 one('35,72,2.84,1.32,[199,459]', '35,72,2.84,3.12,[199,459]')
 one('function setupRail(){',_SUPPORTS+'function setupRail(){')
 one(' makeInHwa78()\n makeRailDecks78()', ' makeInHwa78()\n makeRailDecks78()\n supports23()')
 one(" if(key==='dongsan-bank'){",""" if(key==='pyeonghwa-bridge'){
  focusScene([key,'목천로 평화교',-3966,3751,-.25,.56,145,210,7.6,905],true);return
 }
 if(key==='yucheon-hill'){
  focusScene([key,'유천습지 언덕',-964,3870,-.39,.49,113,151,2.5,927],true);return
 }
 if(key==='muwang-branch'){
  focusScene([key,'무왕로2길',-5618,2627,.63,.67,124,195,4.7,875],true);return
 }
 if(key==='dongsan-bank'){""")
 return engine

def markup(src):
 bank='  <button id="reliefBank22"'
 a=src.index(bank)
 end=src.index('\n',a)
 key=src[a:end]
 buttons=''.join('\n'+key.replace('reliefBank22',name).replace('dongsan-bank',ref).replace('그린팰리스 옹벽 보기',title) for name,ref,title in (
  ('reliefYucheon23','yucheon-hill','유천습지 언덕 보기'),('reliefBridge23','pyeonghwa-bridge','목천로 평화교 보기')))
 return src[:end]+buttons+src[end:]

_SUPPORTS = """
// Schematic intermediate supports. Leave mapped streets, building footprints,
// other rail corridors and the individually drawn Inhwa structures clear.
function supports23(){
 const point=(a,x,z,d)=>{
  for(let k=2;k<a.length;k+=2){
   const u=x-a[k-2],v=z-a[k-1],dx=a[k]-a[k-2],dz=a[k+1]-a[k-1]
   const t=clamp((u*dx+v*dz)/(dx*dx+dz*dz||1),0,1)
   if((u-t*dx)**2+(v-t*dz)**2<d*d)return true
  }
  return false
 }
 const legs=[]
 function place(x,z,y,a,id,road){
  const g=altitude(x,z)
  if(y-g<2.8||hitsLot(x,z,1.95)||legs.some(p=>(p[0]-x)**2+(p[1]-z)**2<25))return
  for(const q of fineRoads){
   if(road&&(q.id===id||id===1965&&(q.id===2033||q.id===2034)))continue
   const d=q.w*.5+2.4
   if(x<q.x-d||x>q.u+d||z<q.z-d||z>q.v+d)continue
   if(point(q.a,x,z,d))return
  }
  for(const [key,,,,p] of RAIL.lines){
   if(key!==id&&point(p,x,z,road?6:3.95))return
  }
  if(!road&&railDeckHeight78(x,z)!==null)return
  legs.push([x,z])
  const r=road?2:1.5,top=y-(road?.69:.18)
  box(x,g-.38,z,r,top-g+.38,r,sill,a)
  box(x,top-.58,z,r+.4,.58,road?6.1:3.8,coolSlate,a)
 }
 for(const [id,,,,a] of RAIL.lines){
  if(![559758531,559758530,867905274,238261154,1305134312,1305134313].includes(id))continue
  const path=alongRail(a)
  for(let s=18;s<path.len;s+=39){
   const [x,z,u,v]=railAt(path,s)
   if(x< -4910||x> -3340||z<2950||z>4110)continue
   place(x,z,railHeight(x,z,id),Math.atan2(v,u),id,false)
  }
 }
 for(const {id,rows,firstOpen,lastOpen} of railDeck78.decks){
  if(id!==1965&&id!==2845)continue
  let next=firstOpen+24
  for(const r of rows)if(r.s>=next&&r.s<lastOpen-18){
   place(r.x,r.z,r.top,Math.atan2(-r.nx,r.nz),id,true)
   next=r.s+30
  }
 }
}
"""
