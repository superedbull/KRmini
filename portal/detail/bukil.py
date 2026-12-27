"""Bukil Church, Sindong 539-4. July 2026 facade and overhead reference.
https://map.naver.com/p?c=17.00,0,0,0,adh&p=BKdNrmKDPkFs1K_pasd9pg,-12,1,80,Float
Estimated internal divisions and elevations. Keep B28824 and its street record.
"""

def transform(engine):
    hooks=[
        ('function city(){',SCRIPT),
        ('  if((i>=21826&&i<=21836||i===21851)&&hiddenHall62.has(i)||hiddenRail78.has(i)||hiddenRear93.has(i)||hiddenCentral94.has(i)){',
         '  if(i===28824&&bukil12){bukilModel12(b,y);continue}\n'),
        ('  for(const k of shops||[])if(k[0]<b[13])walls.add(k[0])',
         '  if(i===28824&&bukil12)continue\n'),
        (' cityTiers.propEnd=ptr',' if(bukilSign12)board(...bukilSign12)\n'),
    ]
    for key,line in hooks:
        if engine.count(key)!=1:
            raise ValueError('Check Bukil hook '+key)
        engine=engine.replace(key,line+key)
    return engine

SCRIPT="""
// B28824 contains the red sanctuary, a low forecourt and a two-storey annex.
// The west annex door still faces the R1875 approach. No change to the lot or street ledger.
const bukil12=(()=>{
 if(new URLSearchParams(location.search).get('footprints')==='1')return false
 const i=28824,b=D.buildings[i]
 if(!b||hashText(JSON.stringify(b))!==2097854575||retiredParts.has(i)||F.shops[i]?.length)
  throw Error('Check Bukil Church outline')
 return true
})()
let bukilSign12
function bukilModel12(b,y){
 const [brick,rust,tile,cream,cement,black,teal,light,green,edge]=
  ['bd6545','954531','373e43 373e43 373e43 d7e0e5','dcc9ae','bdb7a9','20272b','21626c','57969a','207056','5d9c78'].map(swatch)
 const base=y-b[4]+.09,a=b[8],points=Array.from({length:b[13]},(_,i)=>[a[i*2],base,a[i*2+1]])
 const lift=([x,,z],h)=>[x,base+h,z],top=points.map(p=>lift(p,14.45))
 const side=(i,j)=>sectionOf([points[i],points[j]],0)
 const front=side(8,14),west=side(10,11)
 const at=(e,u,h,d)=>[e.x+u*e.dx+d*e.dz,base+h,e.z+u*e.dz-d*e.dx]
 // Keep the original curb, lowering only the forecourt between the two volumes.
 join(points.map(([x,,z])=>[x,altitude(x,z)-.3,z]),points,cement)
 for(const [i,j,k] of [[8,14,12],[14,13,12]])tri(points[i],points[j],points[k],cream)
 const hall=[0,1,2,3,4,5,6,7,8,14,15,16,17,18,19,20,21,22]
 join(hall.map(i=>points[i]),hall.map(i=>top[i]),brick)
 const ridge=top[20].map((v,k)=>k===1?y-.94:(v+top[8][k])/2)
 for(const [i,j,k] of [[6,22,21],[14,20,19],[15,18,17],[17,16,15],[8,7,6],[6,5,4],[4,3,2],[2,1,0],
    [6,21,20],[14,18,15],[0,4,2],[4,22,6],[18,14,19],[22,4,0]])tri(top[i],top[j],top[k],tile)
 for(const [i,j] of [[20,14],[14,8],[8,6],[6,20]])tri(top[i],top[j],ridge,tile)
 // Stone reveals, reflective panels and radial fanlights.
 function arch(u,bottom,spring,r,n){
  const panel=(x,h,w,t,m,d)=>segmentPanel(front,u+x,base+h,w,t,m,d)
  panel(0,bottom-.23,2*r+.48,spring-bottom+.23,cream,.061)
  landmarkPane97(front,u,base+bottom,2*r,spring-bottom,teal,.098)
  for(let i=1;i<n/2;i++)panel(-r+4*r*i/n,bottom,.073,spring-bottom,black,.122)
  for(let h=spring;h>bottom+.18;h-=1.51)panel(0,h-.045,2*r,.09,black,.141)
  const arc=(j,R,d)=>at(front,u-R*cos(j*Math.PI/n),spring+R*sin(j*Math.PI/n),d)
  for(let i=0;i<n;i++){
   tri(arc(i,0,.096),arc(i,r,.096),arc(i+1,r,.096),i%4===1?light:teal,1,1)
   quad(arc(i,r,.096),arc(i,r+.24,.096),arc(i+1,r+.24,.096),arc(i+1,r,.096),i%2?cream:cement,1,1)
   if(i&&i%2===0)tri(arc(i,0,.134),arc(i-.057,r,.134),arc(i+.057,r,.134),black,1,1)
  }
 }
 arch(7.52,4.44,9.81,3.34,16)
 for(const u of [-11.8,-8.94,-.57])arch(u,4.6,11.82,.78,8)
 for(const u of [-13.44,-6.78,2.55,11.8])normalStrip(front,u,base,.55,14.44,.27,rust)
 normalStrip(front,0,base+14.09,27.88,.32,.24,tile)
 const door=(e,u,w)=>{
  segmentPanel(e,u,base,w,2.97,black,.062)
  landmarkPane97(e,u,base+.13,w-.29,2.67,teal,.104)
  for(const f of [-.25,0,.25])segmentPanel(e,u+f*w,base,.095,2.92,black,.135)
  segmentPanel(e,u,base+2.23,w,.09,black,.155)
 }
 door(front,7.52,5.45)
 normalStrip(front,7.52,base+3.03,8.08,.91,2.22,black)
 // Append after the shops so no generated shop or atlas id gets renumbered.
 bukilSign12=[front,7.52,base+3.105,7.5,.76,2.278,
  {siteText:'북 일 교 회',index:28824,ink:'#ffffff',bg:'#20272b'}]
 // Square brick bell tower on the left of the sanctuary.
 const [x,,z]=at(front,15.57,0,-2.4),a0=front.a
 box(x,base,z,6.1,19.55,6.1,rust,a0)
 box(x,base+19.55,z,6.33,.31,6.33,cream,a0,6.33,6.33,tile)
 const tower=rect(x,base,z,6.1,6.1,a0)
 for(let j=0;j<4;j++){
  const e=sectionOf(tower,j)
  for(const u of [-1.33,0,1.33]){
   segmentPanel(e,u,base+15.03,1.02,3.97,brick,.056)
   segmentPanel(e,u,base+15.25,.72,3.59,black,.091)
   for(let k=1;k<7;k++)segmentPanel(e,u,base+15.18+k*.51,.72,.104,tile,.137)
  }
 }
 towerCross(x,base+19.86,z,a0,3.32,2.13,.233,.17,white,cement,.33)
 // Horizontal window ribbons on the annex, plus recessed side bays on the nave.
 const wing=points.slice(8,13),cap=wing.map(p=>lift(p,8.04))
 join(wing,cap,cement);hull(cap,swatch('878882 878882 878882 e6ebec'))
 function ribbon(e,u,h,w,count){
  segmentPanel(e,u,base+h,w,1.95,cream,.057)
  landmarkPane97(e,u,base+h+.14,w-.32,1.67,teal,.093)
  for(let k=1;k<count;k++)segmentPanel(e,u+w*(k/count-.5),base+h+.1,.086,1.75,tile,.125)
  segmentPanel(e,u,base+h+1.37,w-.19,.075,tile,.151)
 }
 for(const e of [side(8,9),side(9,10),west]){
  normalStrip(e,0,base+7.73,e.l,.31,.19,cream)
  ribbon(e,0,5.04,e.l-2.38,10)
  if(e===west)ribbon(west,-3.56,1.04,6.85,5)
  else ribbon(e,0,1.04,e.l-2.38,10)
 }
 for(const [i,j] of [[1,2],[3,4],[6,7],[20,21]]){
  const e=side(i,j)
  for(const h of [1.12,5.77,10.32])ribbon(e,0,h,e.l*.73,7)
 }
 door(west,3.38,3.9)
 const bow=(k,d)=>at(west,3.38-2.31*cos(k*Math.PI/12),3.02+1.32*sin(k*Math.PI/12),d)
 for(let k=0;k<12;k++){
  quad(bow(k,0),bow(k,1.94),bow(k+1,1.94),bow(k+1,0),k%3?green:edge)
  tri(at(west,3.38,3.02,1.94),bow(k,1.94),bow(k+1,1.94),green,1,1)
 }
}
"""
