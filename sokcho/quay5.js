// Cheongho apron, the parking entrance and the west side of E-Mart.
// Street photographs constrain the facing elevations. Hidden faces,
// mounting heights and stall counts are estimates.
const quay5Street=(()=>{
 const {gap,across,shop,bays,parking,lane}=ST.quay5
 const bounds=extents([721,210,1008,570])
 function ground(g){
  g.save()
  g.fillStyle='#898e8d'
  g.fillRect(781,243,84,128)
  g.fillRect(782,387,84,48)
  g.fillRect(802,421,49,56)
  g.fillStyle='#bdb9b1'
  g.fillRect(749,317,28,77)
  g.restore()
 }
 function draw(g,stroke,density){
  if(density<=.55)return
  g.save()
  g.lineCap='butt'
  const white='#faf9e9',gold='#efb745'
  for(const i of [gap,245,parking,lane])stroke(D.roads[i][2],0,D.roads[i][5],roadAsphalt)
  // Concrete on the fishing wharf, asphalt toward the signal.
  stroke([769.65,272.03,772.51,322.35,772.91,364.81,772.91,375.8],0,9.95,'#a6a29b')
  const arm=D.roads[across][2]
  stroke(arm.slice(0,2).concat([790,376.87]),0,9,roadAsphalt)
  stroke([772.91,376.15,773.26,418],0,8.8,roadAsphalt)
  stroke([773,383,773.26,418],0,.14,white)
  stroke([773,383,778,383],0,.42,white)
  for(let i=0;i<8;i++)stroke([783,372.55+i,786.6,372.7+i],0,.46,white)
  stroke([771,380,774,377.3,778.4,376.36,793,376.98],0,.15,white,[1.5,1.5])
  // The through movement turns right from the south. Delineator posts
  // end before the E-Mart crosswalk.
  for(const v of [-.24,.24])stroke([759,510.79,808.87,506.54,862.2,502],v,.15,gold)
  for(const [x,z,a] of bays){
   g.save();g.translate(x,z);g.rotate(a);g.fillStyle='#eeeeea'
   for(const v of [-1.32,1.32])g.fillRect(-2.42,v,4.84,.094)
   g.fillRect(-2.45,-1.32,.1,2.67);g.restore()
  }
  g.fillStyle=white;g.font='bold 3.35px sans-serif';g.textAlign='center'
  for(const v of [-2.1,-6.1]){
   g.save();g.translate(841,503.8+v);g.rotate(-Math.PI/2-.085);g.fillText('50',0,0);g.restore()
  }
  for(const v of [2,6])stroke([797,507.55+v,801,506+v,805,506.87+v,801,508.52+v,797,507.55+v],0,.16,white)
  g.restore()
 }
 function build(){
  const amber=swatch('e7742c'),rail=swatch('394849'),black=swatch('262c31')
  const bollard=(x,z)=>{
   const y=altitude(x,z)
   box(x,y-.05,z,.13,.84,.13,amber)
   box(x,y+.51,z,.14,.094,.14,lightWhite)
  }
  for(let i=0;i<19;i++)bollard(828+1.8*i,504.91-.153*i)
  for(let i=0;i<14;i++)bollard(792+2*i,376.96+.084*i)
  for(let i=0;i<9;i++)bollard(768.72,384+2*i)
  for(let i=0;i<8;i++)bollard(782.2+1.48*i,369.5)
  for(const side of [-1,1]){
   const x=800,z=377.25+side*5.2
   for(let k=0;k<=28;k++){
    const X=x+2.2*k,Z=z+.093*k,y=altitude(X,Z)
    box(X,y-.14,Z,.088,1.13,.088,rail)
    if(k<28)for(const h of [.48,.97])stroke3([X,y+h,Z],[X+2.2,altitude(X+2.2,Z+.093)+h,Z+.093],.055,rail)
   }
  }
  // Height restriction over the lot entrance.
  const t=altitude(784,343)
  for(const z of [340,346]){
   for(let j=0;j<6;j++)box(784,t+j*.55,z,.21,.56,.21,j%2?yellow:black)
  }
  for(let i=0;i<12;i++)box(784,t+3.3,340.25+i*.5,.22,.2,.5,i%2?yellow:black)
 }
 function shell(i){
  if(i!==shop&&i!==17322)return false
  const b=D.buildings[i],y=roofs[i],base=y-b[4],h=b[4],wall=swatch(i===shop?'c1c7c9':'da955e')
  const top=Array.from({length:b[13]},(_,j)=>[b[8][j*2],y,b[8][j*2+1]])
  join(top.map(([x,,z])=>[x,altitude(x,z)-.4,z]),top,wall)
  for(let j=0;j<b[9].length;j+=3)tri(top[b[9][j]],top[b[9][j+1]],top[b[9][j+2]],stone)
  const glass=swatch('3d525f'),light=swatch('ebece9')
  for(let j=0;j<top.length;j++){
   const e=sectionOf(top,j),[p,bar,,windows]=facadeKit(i,e,base)
   if(i===shop){
    if(j===1||j===2){
     windows(0,.12,e.l-.52,2.69,round(e.l/1.32),1,1)
     bar(0,2.92,e.l-.15,.146,swatch('2658b2'),1.04)
     p(0,3.31,8.04,.98,glass,.12)
     board(e,0,base+3.34,7.92,.91,.19,{index:i,venue:'shop',siteText:'대박문어유통',ink:'#ffd57d'})
    }
    continue
   }
   if(e.l<4)continue
   bar(0,h-.56,e.l,.52,light,.28)
   bar(0,5.3,e.l,.24,glass,.18)
   if(j===27||j===1||j===24||j===25){
    const width=e.l
    windows(0,.3,width-.3,4.8,round(width/1.8),1,2)
    bar(0,5.06,width,.28,glass,1.23)
    if(j===27||j===1){
     const u=j===27?-11:0
     windows(12,6.18,20,h-7.6,11,3,2)
     p(u,8.3,19,6.7,swatch('e6a562'),.16)
     board(e,u,base+9.1,16,4.6,.39,{index:i,venue:'shop',siteText:'emart',ink:'#ffefc8'})
     for(let k=-3;k<=3;k++)bar(u+k*2.63,.02,.33,5.08,light,.85)
    }
   }
  }
  return true
 }
 return {bounds,ground,draw,build,shell}
})()
