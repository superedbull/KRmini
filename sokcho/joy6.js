// School zone and the west end wall of Buyoung 201. Geometry in metres.
const joy6Street=(()=>{
 const bounds={x:-138,z:780,u:130,v:880}
 function draw(g,stroke,density){
  if(sourceWidths||density<=.55)return
  const pale='#f7f4e2',gold='#ffbd34',paver='#bf8872'
  const {lane,signal}=ST.joy6
  const a=Math.atan2(signal[1]-lane[1],signal[0]-lane[0])
  g.save();g.lineCap='butt'
  for(const s of [-1,1]){
   stroke([9,835.85,28.71,838.6,122,852.75],s*8.52,2.32,paver)
   stroke([9,835.85,28.71,838.6,122,852.75],s*7.33,.27,'#d2cdbd')
  }
  // Restore one mainline crosswalk between the southern alley and the
  // signal. The general crossing painter would draw one on both sides.
  g.translate(...signal);g.rotate(a)
  g.fillStyle=roadAsphalt;g.fillRect(-33,-7.21,64,14.42)
  for(const s of [-1,1]){
   for(const [u,v] of [[-33,-14.3],[7.8,31]])stroke([u,0,v,0],s*.22,.17,gold)
   for(const [u,v] of [[-33,-15.4],[9.2,31]])stroke([u,0,v,0],s*3.6,.14,pale,[3,4])
   stroke([6,0,31,0],s*6.94,.15,gold)
  }
  stroke([-33,-6.94,-1.7,-6.94],0,.15,gold)
  stroke([-18.6,6.94,6.2,6.94],0,.15,gold)
  stroke([-33,6.94,-30.5,6.94],0,.15,gold)
  g.fillStyle=pale
  for(let i=-6;i<=6;i++)g.fillRect(-14.16,i*1.04-.28,3.84,.56)
  g.fillRect(-15.84,.22,.43,6.58);g.fillRect(8.26,-6.8,.43,6.58)
  // Two eastbound through arrows with a left branch on the inside lane.
  for(const s of [1,-1]){
   g.save()
   if(s<0)g.rotate(Math.PI)
   const u=s>0?-24:-17
   for(const v of [1.8,5.4]){
    stroke([u-2,v,u+1.8,v],0,.31,pale)
    stroke([u+.75,v-.55,u+1.96,v,u+.75,v+.55],0,.23,pale)
    if(s>0&&v===1.8||s<0&&v===5.4){
     const d=s>0?-1:1
     stroke([u-.9,v,u+.23,v+.98*d,u+.14,v+.56*d],0,.22,pale)
    }
    if(s>0)stroke([-59,v,-57,v-1,-55,v,-57,v+1,-59,v],0,.17,pale)
   }
   g.restore()
  }
  // On the westbound approach the school zone ends at this junction.
  g.fillStyle=pale;g.font='bold 2.34px sans-serif';g.textAlign='center'
  for(const v of [-1.8,-5.4]){
   g.save();g.translate(30,v);g.rotate(-Math.PI/2)
   stroke([-1.46,-2,1.46,-2,1.46,.8,-1.46,.8,-1.46,-2],0,.13,gold)
   g.fillText('해제',0,.05,2.61)
   g.restore()
  }
  g.restore()
 }
 function build(){
  if(sourceWidths)return
  const graphite=swatch('595c69'),pale=swatch('ebe9e2'),sand=swatch('b8ad9f')
  const red=swatch('c73631'),brown=swatch('8a6c5d'),orange=swatch('ef7537')
  const wall=(id,j)=>{
   const b=D.buildings[id],base=roofs[id]-b[4]
   const face=Array.from({length:b[13]},(_,k)=>[b[8][2*k],base,b[8][2*k+1]])
   return [sectionOf(face,j),base]
  }
  const [e,y]=wall(14190,2)
  surface(e,0,y+.3,e.l,39.62,graphite,.37)
  for(const s of [-1,1])surface(e,s*(e.l*.5-.15),y+.3,.31,39.62,pale,.39)
  for(const [siteText,h,w,t] of [['부영2단지',34.9,7.25,1.66],['201',29.1,4.1,2.1]])
   board(e,0,y+h,w,t,.42,{index:14190,siteText,ink:'#ffffff'})
  const [shop,b]=wall(15661,3)
  surface(shop,0,b+2.27,shop.l,2.65,graphite,.23)
  surface(shop,2.36,b+3.32,4.16,.98,pale,.25)
  board(shop,2.36,b+3.44,3.9,.72,.31,{index:15661,siteText:'KIM SU JUNG',ink:'#343639'})
  board(shop,-2.3,b+3.43,4.61,.72,.31,{index:15661,siteText:'온누리공인중개사',ink:'#eac468'})
  // North compound wall and southern retaining wall. Follow the terrain
  // in short sections so the posts do not float on the uphill approach.
  for(const side of [-1,1])for(let i=0;i<22;i++){
   const x=12.6+i*4.35,z=838.6+.15*(x-28.71)+side*10.3,base=altitude(x,z)
   const rise=side<0?2.02:1.37
   box(x,base-.32,z,4.44,rise+.32,.31,side<0?sand:brown,.149)
   box(x,base+rise,z,4.44,.11,.41,pale,.149)
   if(side<0)box(x,base-.07,z,.27,2.38,.46,graphite,.149)
  }
  // Delineators at the centre of Joyang-ro 142beon-gil stop before the zebra.
  for(let j=0;j<6;j++){
   const x=1.52+j*.9,z=819.67-j*1.956,h=altitude(x,z)
   box(x,h,z,.15,.89,.15,orange)
   box(x,h+.54,z,.16,.13,.16,pale)
  }
  const post=altitude(10,827.2)
  box(10,post,827.2,.79,1.45,.68,red,.149)
  box(10,post+1.01,827.2,.81,.14,.71,pale,.149)
 }
 return {bounds,draw,build}
})()
