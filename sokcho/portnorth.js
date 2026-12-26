// Daepohang-gil, north side. Public fronts checked in the May 2024 street
// view. The signs, stalls and finishes reflect that view, not current stock.
// Keep the GIS corners and the separate ground levels on this sloping lane.
const northShopIds=[17832,17911]
function drawNorthShops(){
 const wall=swatch('e4e1d5'),stone=swatch('a09b8f'),steel=swatch('59666c')
 const blue=swatch('29668a'),aqua=swatch('66ced7'),teal=swatch('368e89')
 const previous=glow
 for(const i of northShopIds){
  const b=D.buildings[i],h=b[4],y=roofs[i],base=y-h,a=b[8],t=b[9]
  const top=Array.from({length:b[13]},(_,j)=>[a[j*2],y,a[j*2+1]])
  const foot=top.map(([x,,z])=>[x,min(base-.32,altitude(x,z)-.4),z])
  const edge=j=>sectionOf(top,j)
  const e=edge(i===17832?1:7),[pane,bar,,curtain]=facadeKit(i,e,base)
  // On the two south edges +u points west, and -u east.
  const at=(u,v,d)=>[e.x+u*e.dx+d*e.dz,base+v,e.z+u*e.dz-d*e.dx]
  glow=0
  join(foot,top,wall)
  for(let k=0;k<t.length;k+=3)tri(top[t[k]],top[t[k+1]],top[t[k+2]],roofColors[F.roofs[i]]??stone)
  function displayTank(u,w,v){
   bar(u,v-.46,w,.51,steel,.80,.21)
   bar(u,v,w,.73,blue,.81,.20,aqua)
   pane(u,v+.11,w-.12,.41,aqua,1.025)
   for(const k of [-1,0,1])pane(u+k*(w/2-.052),v,.077,.69,wall,1.04)
   bar(u,v+.63,w+.04,.088,wall,.86,.18)
   bar(u,v+.72,w-.09,.03,aqua,.68,.27)
  }
  if(i===17832){
   const red=swatch('c92920'),shade=swatch('ed402e'),edgeRed=swatch('a4211a')
   const lamp=swatch('ffe7a0'),canvas=swatch('338e60'),timber=swatch('87573a')
   const stock=['cc873d','f0d7a2','b45b30','d59e63'].map(swatch)
   curtain(0,-.09,e.l-.32,2.54,8,1,2)
   bar(0,-.5,e.l,.42,stone,.4)
   bar(0,2.44,e.l,1.76,edgeRed,.27)
   pane(0,2.57,e.l-.1,1.53,red,.3)
   board(e,0,base+2.68,e.l-.32,1.29,.34,{
    index:i,venue:'shop',siteText:'대흥 건어물 · 젓갈 총 직판장',ink:'#ffdf29'
   })
   // A sloped red awning with a lower valance and a string of warm lamps.
   const w=e.l/2-.03
   quad(at(-w,2.5,.15),at(w,2.5,.15),at(w,2.01,1.42),at(-w,2.01,1.42),shade)
   for(const side of [-w,w])tri(at(side,2.5,.15),at(side,2.01,.15),at(side,2.01,1.42),red,1,side<0?1:-1)
   bar(0,1.83,e.l-.06,.19,red,.08,1.38)
   for(let k=0;k<12;k++){
    const u=(k-5.5)*.757
    bar(u,1.68,.066,.35,steel,.071,1.33)
    const [x,v,z]=at(u,1.57,1.364)
    glow=.88
    box(x,v,z,.128,.145,.128,lamp,e.a,.084,.084)
    glow=0
   }
   for(const u of [-3.26,2.93]){
    bar(u,-.47,2.65,.8,timber,.82,.28)
    for(let r=0;r<3;r++){
     const v=.32+r*.19,d=.81-r*.26
     bar(u,v,2.65,.14,stone,.29,d,wall)
     for(let k=0;k<6;k++)bar(u+(k-2.5)*.418,v+.14,.37,.096,stock[(k+3*r)%4],.21,d+.04)
    }
   }
   displayTank(-1.19,1.18,-.015)
   // Small tent in the narrow gap on the east. Its eaves leave the
   // next building's rounded west corner clear.
   const u=-w-.94
   for(let s of [-1,1]){
    for(const d of [-1.04,.45])bar(u+s*.68,-.44,.053,2.32,steel,.06,d)
    quad(at(u,2.35,-1.17),at(u,2.35,.62),at(u+s*.77,1.81,.62),at(u+s*.77,1.81,-1.17),canvas)
   }
   tri(at(u-.77,1.81,.62),at(u,2.35,.62),at(u+.77,1.81,.62),canvas,1,1)
   bar(u,1.65,1.54,.17,canvas,.04,.59)
   bar(u,-.43,1.27,.83,timber,.78,-.63)
   continue
  }

  // Keep the short GIS facets at the rounded corners. Wrap both floors
  // with blue glass and alternate pale mullions. No guessed rooftop name.
  for(let j=0;j<top.length;j++){
   const f=edge(j),[p,strip]=facadeKit(i,f,base),front=j>=3
   const n=max(1,round(f.l/(front?1.22:2.75)))
   for(const [bottom,H] of [[.23,2.37],[3.69,2.43]]){
    const width=front?f.l+.012:f.l*.71
    p(0,bottom,width,H,blue,.043)
    p(0,bottom+.16,width,H*.27,swatch('427fa0'),.056)
    p(0,bottom+H*.78,width,.062,steel,.074)
    for(let k=0;k<n;k++)p((k/n-.5)*width,bottom,.077,H,wall,.089)
   }
   if(front){
    p(0,2.84,f.l+.01,.15,stone,.056)
    p(0,6.44,f.l+.01,.12,stone,.056)
   }
   const posts=max(1,round(f.l/1.58))
   for(let k=0;k<posts;k++)strip((k/posts-.5)*f.l,h-.08,.063,1,steel,.07,-.08)
   for(const v of [.43,.87])strip(0,h+v,f.l+.032,.062,steel,.08,-.069)
  }
  for(let r=0;r<5;r++)bar(-.82,-1.04,2.08,1.26-r*.21,stone,.31,.17+r*.296,wall)
  for(const s of [-1,1]){
   const u=-.82+s*.996
   for(const r of [0,4])bar(u,.16-r*.21,.053,.85,steel,.063,.307+r*.296)
   stroke3(at(u,.985,.34),at(u,.145,1.524),.046,steel)
  }
  for(const u of [-1.29,-.35])pane(u,.23,.049,2.4,wall,.12)
  displayTank(1.97,2.72,-.33)
  displayTank(-2.74,1.31,-.29)
  const [x,H,z]=at(1.85,h,-3.26)
  const tank=(v,r)=>ring(x,H+v,z,r,r,16)
  join(tank(0,.87),tank(1.49,.87),teal)
  for(const v of [.14,.61,1.08,1.43])join(tank(v,.895),tank(v+.055,.895),aqua)
  join(tank(1.49,.89),tank(1.76,.55),teal)
  hull(tank(1.76,.55),teal)
  join(tank(1.76,.26),tank(1.86,.26),steel)
  hull(tank(1.86,.26),steel)
 }
 glow=previous
}
