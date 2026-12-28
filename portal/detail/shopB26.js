// Positive u points to the viewer's left. All heights start at the existing sill.
// Preserve the indexed shop panels. The hospital's directory is a map annotation.
function tenantBaesan26(meta,e,j,Y){
 const W=e.l
 if(meta.index===31480&&j===1&&meta.idStore===8812){
  board(e,0,Y+2.92,W-.17,1.24,.227,{...meta,siteText:meta.txt,baesan26:'noodles'})
  return true
 }
 if(meta.index!==31457||j!==15)return false
 const entry=meta.idStore===8611
 if(!entry&&meta.idStore!==8679)return false
 board(e,entry?-W*.417:-W*.269,Y+(entry?3.36:1.32),entry?W*.13:W*.16,entry?.61:.55,.213,
  {...meta,siteText:meta.txt,baesan26:'directory',ink:entry?'#293a77':'#913559',bg:'#fffaf2'})
 return true
}
function paintNoodles26(g,fill,text){
 fill(0,0,1,1,'#f8f3fb')
 fill(0,.948,1,.052,'#c4bcc3')
 text('생면 전문점',.235,.53,.169,.34,'#803d39')
 text('할매국수',.487,.49,.31,.82,'#131826','serif')
 fill(.66,.34,.05,.45,'#ae2d2b')
 for(let i=0;i<3;i++)fill(.675+i*.008,.39,.004,.215,'#fff8ed')
 fill(.667,.436,.036,.033,'#fff8ed')
 fill(.665,.60,.039,.053,'#fff8ed')
 fill(.671,.654,.027,.048,'#fff8ed')
 text('익산 모현점',.895,.56,.136,.29,'#1d2533')
}
function frontBaesan26(i,lot,j,draw){
 const b=D.buildings[i]
 if(b[14]!==lot||b[13]<=j||shopModel25.has(i))throw Error('배산로 전면 대조 '+lot)
 shopModel25.set(i,{walls:new Set([j]),draw(face,b,i,Y){
  const e=sectionOf(face,j),W=e.l,H=b[4]
  const pane=(u,y,w,h,c,d=.066)=>surface(e,u,Y+y,w,h,swatch(c),d)
  const strip=(u,y,w,h,c,d=.064,off=.075)=>normalStrip(e,u,Y+y,w,h,d,swatch(c),off)
  const letters=(siteText,u,y,w,h,ink,bg)=>board(e,u,Y+y,w,h,.21,{index:i,siteText,ink,bg,baesan26:'letters'})
  const glass=(u,y,w,h,n,frame='d7dad7',c='719baa')=>{
   pane(u,y,w,h,frame,.106)
   for(let k=0;k<n;k++){
    const x=u+(k+.5-n*.5)*w/n,v=w/n-.07
    pane(x,y+.064,v,h-.128,c,.119)
    pane(x,y+h*.70,v,h*.30-.07,'a1cbd5',.13)
   }
  }
  draw({W,H,pane,strip,letters,glass})
 }})
}
// 배산로 65-1. Single metal fascia, narrow right shutter, offset entry.
frontBaesan26(31480,'모현동1가 716-26',1,({W,H,pane,strip,letters})=>{
 pane(0,0,W,H,'eeede8')
 strip(0,H-.2,W,.18,'edece3',.19)
 strip(0,2.88,W-.075,1.32,'b3afb3',.137)
 for(let k=0;k<7;k++){
  let u=(.31-k*.086)*W
  strip(u,H-.097,.036,.04,'afada9',.343)
  strip(u,H-.165,.122,.095,'fff7e0',.117,.377)
 }
 const metal='807e79'
 pane(.05*W,0,.86*W,2.88,metal,.091)
 // Position of each mullion as a fraction of the photographed street face.
 const edges=[.03,.243,.319,.475,.563,.623,.78]
 for(let k=0;k<edges.length-1;k++){
  let a=edges[k],b=edges[k+1],u=(.5-(a+b)/2)*W,w=(b-a)*W-.078
  pane(u,.087,w,2.71,k===3?'253237':'36484d',.115)
  pane(u,2.41,w,.39,'57696f',.121)
  if(k!==3)pane(u,.09,w,.93,'8ca5a5',.124)
  else{
   strip(u-w*.366,.99,.04,.71,'d5d2cd',.071,.124)
   letters('할매국수',u,1.88,w*.75,.188,'#f7f3e9')
  }
 }
 pane(-.334*W,.096,.105*W,2.685,'e4e6e8',.13)
 for(let k=0;k<14;k++)pane(-W*.445,k*.196,.094*W,.023,'b0b3af',.128)
 pane(-W*.334,1.21,W*.088,.99,'f8ce26',.151)
 letters('영업시간',-W*.334,1.81,W*.081,.24,'#233443')
 letters('월 ~ 토',-W*.334,1.517,W*.069,.197,'#ffffff','#2378b2')
 // Twin awning supports, slim front valance and red fabric.
 strip(W*.073,2.633,W*.463,.078,'d82b2b',.412,.079)
 strip(W*.073,2.506,W*.463,.137,'bd2426',.056,.439)
 for(let s of [-1,1])strip((.073+s*.224)*W,2.566,.044,.065,'b0aba5',.37)
})
// 배산로 66. Lower stone window bays, timber-coloured band and tall glazed stairwell.
frontBaesan26(31457,'모현동1가 708-1',15,({W,H,pane,strip,letters,glass})=>{
 const coral='bd6750',cream='ebd9c7',timber='56382f',edge='e5e2dd'
 pane(0,0,W,H,edge)
 pane(0,.12,W*.968,4.18,coral,.079)
 glass(.296*W,.19,.301*W,3.72,4,'535d60','557c7d')
 glass(.006*W,.19,.238*W,3.72,3,'535d60','638583')
 glass(-.416*W,.093,.116*W,3.147,2,'323739','264452')
 pane(-W*.252,.14,.183*W,3.69,cream,.098)
 pane(-W*.252,1.08,.148*W,1.72,'efece5',.137)
 for(let k=0;k<5;k++)pane(-W*.252,1.21+.249*k,.127*W,.049,'939b9b',.151)
 // The glazing on the right rises above the entry.
 for(let k=0;k<7;k++)glass(-.423*W,4.25+k*1.92,.122*W,1.92,3,'455861',k%2?'5d9aad':'6dacc5')
 pane(.065*W,4.3,.85*W,13.45,timber,.076)
 for(let n=0;n<36;n++)pane(.065*W,4.45+n*.36,.85*W,.027,n%3?'795042':'432d28',.084)
 pane(.027*W,4.26,.777*W,9.02,cream,.095)
 for(let k=0;k<11;k++)pane(.027*W,4.4+k*.79,.777*W,.021,'ccbaa9',.102)
 for(const y of [5.525,9.98])for(const u of [.275,.027,-.221]){
  glass(u*W,y,W*.199,2.01,4)
  pane(u*W,y+.64,W*.199,.063,edge,.137)
 }
 for(let k=0;k<9;k++)glass((.406-k*.087)*W,14.165,.685,.705,1)
 glass(.45*W,9.938,.641,.827,1)
 letters('미 래 와 여 성',.291*W,16.38,.309*W,.961,'#ffe2a0')
 letters("Women's Healthcare Center",-.172*W,13.335,.362*W,.646,'#faf5f3')
 pane(0,17.75,.964*W,3.37,coral,.089)
 for(const [u,w] of [[.405,.139],[.219,.182],[.014,.187],[-.162,.124],[-.292,.109]]){
  glass(W*u,17.79,W*w,2.426,2,'57798d',u>.38?'33658b':'7fbdd6')
 }
 glass(-.423*W,17.79,.116*W,2.426,2,'385465')
 for(let n=0;n<6;n++)glass((.39-n*.156)*W,21.21,.142*W,1.749,3,'d5d1c8','748e95')
 strip(0,H-.65,W,.617,'e9e7e2',.301)
 for(let s of [-1,1])strip(s*.492*W,.094,W*.016,H-.369,edge,.118)
})
