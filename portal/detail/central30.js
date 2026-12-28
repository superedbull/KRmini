// Jungang-ro. Only the portions identified in audit/central30.md are detailed.
// Side-mounted signs have opposing normals, a single registry ID and upright
// Korean characters on both sides of one physically modelled panel.
function paintBlade30(p,g,R){
 const chars=Array.from(p.siteText)
 g.save()
 g.setTransform(1,0,0,1,0,0)
 g.fillStyle=p.bg;g.fillRect(0,0,R,R)
 g.translate(R*.5,R*.5)
 g.scale(p.h/p.w,1)
 g.fillStyle=p.ink
 const step=.861*R/chars.length
 g.font='bold '+Math.round(min(step*.915,R*.78*p.w/p.h))+'px "Malgun Gothic","Apple SD Gothic Neo",sans-serif'
 g.textAlign='center';g.textBaseline='middle'
 chars.forEach((letter,k)=>g.fillText(letter,0,step*(k-(chars.length-1)*.5)))
 g.restore()
}
const bladeSigns30=new Map([
 [12854,[3,6286,-.427,4.117,1.102,4.398,'일공공일안경','#383d49','#f8f6f0']],
 [12878,[0,5002,-.413,4.218,1.081,3.204,'이새','#f4f6e9','#548353']]
])
function centralTenant30(meta,face,j){
 const i=meta.index,id=meta.idStore
 const e=sectionOf(face,j),Y=roofs[i]-D.buildings[i][4]
 const spec=bladeSigns30.get(i)
 if(spec&&spec[0]===j&&spec[1]===id){
  const [,,offset,y,w,h,siteText,ink,bg]=spec
  const u=offset*e.l,d=.24+w*.5
  const x=e.x+u*e.dx+d*e.dz,z=e.z+u*e.dz-d*e.dx
  for(const side of [1,-1]){
   const edge={x,z,dx:side*e.dz,dz:-side*e.dx}
   const record=side===1?meta:{index:i}
   board(edge,0,Y+y,w,h,.086,{...record,central30:true,blade30:true,siteText,ink,bg})
  }
  return true
 }
 if(i===14225&&j===1&&id===6036){
  board(e,.018*e.l,Y+3.854,.352*e.l,.784,.358,
   {...meta,central30:true,siteText:'DAVICH',ink:'#f7fbff'})
  return true
 }
 if(i===14223&&j===5&&id===8348){
  board(e,-.324*e.l,Y+1.178,.546,.162,.971,
   {...meta,central30:true,siteText:'네일 프로메',ink:'#403e3f'})
  return true
 }
 // Retain the underlying registry. There is no photographic confirmation
 // for these automatic shop banners over the glass or stairwell.
 return (i===12878&&j===0&&id===6780)||
        (i===14223&&j===5&&[4889,5295,5718,5783,7313,7681].includes(id))
}
function sideSign30(i,W,bar){
 const [,,offset,y,w,h,,,bg]=bladeSigns30.get(i)
 for(const v of [y+.174,y+h-.212])bar(offset*W,v,.094,.061,'707470',.311,.079)
 bar(offset*W,y,.151,h,bg.slice(1),w,.24)
}
// 27. The view looking west along the bank shows the corner and short
// returns into the east side. The front entrance is occluded.
iksanShop27(12854,'중앙동3가 7-7',[2,3],({j,W,wall,bar})=>{
 const pale='dfd6d3',metal='686269',shadow='494249'
 if(j===2){
  // End of edge 2 meets the start of edge 3.
  const u=W*.5-1.941
  wall(u,-.173,3.864,3.964,metal)
  for(let k=0;k<5;k++)wall(u,.396+k*.695,3.811,.025,'4c4a51',.103)
  wall(u,3.806,3.871,11.82,pale)
  for(let k=0;k<3;k++){
   const y=3.836+k*3.926
   wall(u,y+.022,3.739,2.778,'b29e9e',.128)
   wall(u+.67,y+.145,.684,1.214,'21232b',.151)
   wall(u+.97,y+.145,.035,1.219,'c7c5c4',.163)
   bar(u,y,3.81,.841,pale,.153,.153)
   bar(u,y+.838,3.81,.072,'eee2df',.159,.16)
  }
  return
 }
 const u=W*-.398
 wall(u,-.19,W*.2,3.967,metal)
 wall(u,3.775,W*.2,11.844,'d8d8d6')
 for(let k=0;k<15;k++)wall(u,3.99+k*.757,W*.2,.019,'aeaeb0',.093)
 bar(u,3.398,W*.201,.401,shadow,.363,.088)
 bar(u,3.789,W*.192,.082,'b56240',.375,.091)
 sideSign30(12854,W,bar)
})
// 30. West end of the facade adjoining the two-storey cafe.
iksanShop27(12878,'중앙동3가 26',[0],({W,wall,bar})=>{
 const u=-W*.293,w=W*.41
 wall(u,-.24,w,4.513,'efece0')
 wall(u,.004,w*.911,2.968,'415456',.101)
 wall(u,.213,w*.865,2.51,'aeb5ae',.111)
 for(const a of [-.187,.218])wall(u+w*a,.284,.047,2.527,'43433f',.124)
 for(const a of [-.049,.043])bar(u+w*a,.841,.053,1.021,'b28a53',.084,.141)
 bar(u,2.815,w,.989,'edeadf',.191,.12)
 bar(u,-.171,w,.126,'666460',.374,.084)
 wall(u,3.841,w,7.737,'b7afa0',.078)
 for(let k=-2;k<=2;k++)wall(u+k*.91,3.846,.022,7.712,'857f72',.098)
 for(let k=0;k<9;k++)wall(u,4.152+k*.833,w,.027,'89867f',.101)
 for(let y of [4.026,7.785]){
  wall(u,y,w*.883,2.011,'4c4a41',.114)
  wall(u,y+.059,w*.841,1.889,'889e9d',.122)
  bar(u,y,.083,2.012,'675e50',.071,.128)
 }
 sideSign30(12878,W,bar)
})
// 37. Only the education building east of the existing sanctuary.
iksanShop27(12905,'중앙동3가 49-1',[0],({W,H,wall,bar,label})=>{
 const brick='bfb59e',mortar='a69d89',stone='9d917a',light='e1dccb'
 wall(0,-.351,W,H+.322,brick)
 for(let k=0;k<60;k++)wall(0,.037+k*.193,W,.014,mortar,.084)
 for(let k=-21;k<=21;k++)wall(k*W/44,.024,.015,H-.098,mortar,.087)
 for(let k=0;k<4;k++){
  const x=W*(-.375+k*.25)
  for(let n=0;n<4;n++){
   const y=.546+n*2.843,w=1.361
   wall(x,y,w,1.796,'706954',.101)
   wall(x,y+.043,w-.079,1.679,light,.11)
   wall(x,y+.094,w-.174,1.575,'314448',.128)
   const top=n!==0
   bar(x,y+(top?1.052:.678),w-.078,.051,light,.032,.135)
   wall(x,y+(top?1.067:.085),.047,.599,light,.18)
   bar(x,y-.044,w+.109,.091,stone,.125,.126)
  }
 }
 bar(.034*W,.047,.057,H-.085,'8a827b',.118,.111)
 label('이 리 중 앙 교 회',.123*W,8.159,W*.602,.661,'#344464',null,.265)
})
// 48. Black-framed curtained entrance, two steps, a small sidewalk sign and
// the round upper window to the right of the curved glazing.
iksanShop27(14223,'갈산동 20-6',[5],({W,wall,bar,circle})=>{
 const x=-.306*W,w=.341*W,frame='22252a',stone='bcbab8'
 wall(x,.013,w+.456,6.635,stone)
 for(let k=0;k<8;k++)wall(x,3.599+.403*k,w+.454,.013,'898887',.091)
 for(let k=-3;k<=3;k++)wall(x+k*.932,3.649,.023,2.946,'898887',.097)
 wall(x,.436,w,3.026,frame,.119)
 wall(x,.528,w-.173,2.831,'b8c6c6',.136)
 for(let k=-22;k<=22;k++)wall(x+k*.142,.531,k%2?.054:.018,2.816,k%2?'d4dada':'a8b2b6',.147)
 for(let k of [-1,1]){
  bar(x+k*w*.166,.473,.067,2.975,frame,.072,.164)
  wall(x+k*.22,.546,.24,2.119,'577276',.155)
  bar(x+k*.063,1.458,.046,.455,frame,.084,.16)
 }
 bar(x,2.64,w*.332,.084,frame,.058,.175)
 wall(x-.214*w,1.917,.379,.232,'a4392a',.155)
 wall(x+.223*w,1.642,.382,.433,'64829a',.155)
 bar(x,.115,w+.101,.169,'898888',.756,.096)
 bar(x,.284,w+.099,.191,'9d9c99',.412,.089)
 bar(x-.018*W,.312,.625,1.077,'292626',.118,.816)
 wall(x-.018*W,.359,.581,1.014,'ebe8df',.949)
 wall(x+.17*w,4.718,w*.646,1.863,'699592',.137)
 for(let k=0;k<3;k++)wall(x+(.47-.303*k)*w,4.749,.06,1.827,frame,.149)
 circle(x-.256*w,5.831,.752,'996f65',.151)
 circle(x-.256*w,5.831,.616,'395256',.158)
 circle(x+.047*w,4.431,.153,'f5e7af',.166)
})
// 50. The west window, double doors and smaller east display share a blue band.
iksanShop27(14225,'갈산동 22',[1],({W,wall,bar,label,circle,ground})=>{
 const blue='1d5699',dark='20364e',metal='c4c8c6',glass='375362'
 wall(0,-.162,W,5.283,blue)
 wall(0,4.946,W*.991,1.679,'6d8a9d',.101)
 for(let k=-3;k<=3;k++)wall(k*W*.139,4.938,.096,1.676,dark,.114)
 for(let [x,w] of [[-.27,.208],[.012,.311],[.29,.171]]){
  wall(x*W,.273,w*W,3.154,dark,.098)
  wall(x*W,.357,w*W-.17,2.939,glass,.109)
  bar(W*(x-w*.5),.079,.318,3.548,blue,.141,.126)
 }
 wall(.29*W,.406,W*.151,2.891,'c9b691',.125)
 wall(.29*W,2.865,W*.153,.492,'efeee8',.136)
 label('다비치안경',.29*W,2.916,W*.144,.389,'#273b58',null,.177)
 for(let k of [-1,1]){
  let x=.29*W+k*.544
  circle(x,1.792,.472,k<0?'355a97':'56a498',.151)
  circle(x,1.792,.418,'cfbc9c',.162)
  bar(.012*W+k*.103,1.283,.051,.911,metal,.088,.148)
 }
 for(let k=-1;k<=1;k++)wall(.012*W+k*1.247,.358,.026,2.953,'9aabaa',.152)
 bar(.012*W,2.942,2.636,.353,metal,.175,.152)
 for(let k=0;k<4;k++)wall(.012*W,3.013+k*.043,2.515,.017,dark,.339)
 for(let x of [-.078,.078,.136]){
  wall(x*W,.669,.795,1.227,'e8e5de',.163)
  wall(x*W,1.458,.726,.345,x<0?'c8a19a':'4088a9',.186)
  for(let k=-1;k<=1;k++)wall(x*W,1.107+k*.144,.486,.051,dark,.181)
 }
 bar(0,3.486,W,1.424,blue,.216,.091)
 bar(0,4.835,W,.082,'335a91',.371,.122)
 for(let k=-5;k<=5;k++)bar(k*W*.086,4.777,.237,.048,'e0e1d7',.252,.131)
 const y=ground(.454*W)-.056
 bar(.454*W,y,1.138,1.547,'dadbd6',.499,.103)
 for(let k=0;k<9;k++)wall(.454*W,y+.361+k*.106,.872,.064,'696e7b',.611)
 // Follow the terrain across the blue entrance mat.
 const pts=D.buildings[14225][8],e=sectionOf([[pts[2],0,pts[3]],[pts[4],0,pts[5]]],0)
 const at=(u,d)=>{
  const x=e.x+u*e.dx+d*e.dz,z=e.z+u*e.dz-d*e.dx
  return [x,altitude(x,z)+.037,z]
 }
 for(let k=0;k<6;k++){
  const a=-.134*W+k*W*.29/6,b=a+W*.29/6
  quad(at(a,.192),at(b,.192),at(b,1.116),at(a,1.116),swatch('175e99'),1,-1)
 }
})
