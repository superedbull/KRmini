// Commercial frontages at the Ma-dong junction. See audit/central35.md.
// Preserve original unit IDs, even when the observed entrance is around the corner.
const centralLetters35=new Map([
 [8461,[21387,0,0,.077,2.973,.319,.52,'대패삼겹살','#ffe851']],
 [7909,[21477,1,3,0,3.391,.539,.565,'Yoajung','#f3fcff']],
 [4804,[21478,1,1,.075,2.932,.173,.75,'도마','#161416']],
 [5699,[21469,3,3,-.028,2.855,.469,.653,'탐라 왕족발·보쌈','#443328']],
 [5429,[21469,3,3,.376,2.966,.176,.602,'뷰티','#f8fcff']],
 [4974,[21469,3,3,-.408,2.807,.145,.456,'히트','#fff2cd']],
 [5008,[21453,0,3,.091,3.383,.147,.584,'또랑','#264eae']],
 [5569,[20266,0,2,.06,2.791,.732,.837,'마 동 국 수','#fcfdff']]
])
function centralSign35(meta,face,j){
 const i=meta.index,id=meta.idStore
 if(i===21398&&j===4&&id===5902||i===21387&&j===0&&[6915,8403].includes(id)||
    i===21454&&j===3&&[4890,5126].includes(id))return true
 const spec=centralLetters35.get(id)
 if(!spec||spec[0]!==i||spec[1]!==j)return false
 const [,,edge,u,y,w,h,siteText,ink]=spec,e=sectionOf(face,edge)
 board(e,e.l*u,roofs[i]-D.buildings[i][4]+y,w*e.l,h,.297,
   {...meta,streetShop27:true,siteText,ink})
 return true
}
// The white linings on either side of the chamfer occupy the adjoining 358-6
// footprints. Keep the business registry on the north footprint, lettering once.
frontage28(21398,'마동 358-6',[4],({W,H,wall,bar,ground})=>{
 wall(0,-.33,W,H+.33,'e3e8ec')
 bar(0,H-.103,W,.103,'c7d2d7',.088,.078)
 bar(0,ground(0)-.155,W,.347,'b6bcc0',.14,.072)
})
frontage28(21399,'마동 358-6',[0,1,4],g=>{
 const {j,W,H,wall,bar,doors,step,ground,label,circle}=g
 const x=j===1?-.336*W:0,w=j===1?.328*W:W
 wall(x,-.37,w,H+.37,'e3e8ec')
 bar(x,H-.1,w,.1,'c7d2d7',.087,.079)
 bar(x,ground(x)-.16,w,.321,'bec4cb',.155,.072)
 const bays=j===4?2:1
 for(let k=0;k<bays;k++){
  const u=x+w*((k+.5)/bays-.5),dw=w*(j===0?.739:j===1?.754:.407)
  centralPanes34(g,u,dw,ground(u)+.108,2.752,j===0?2:3,0,'5d696e','2d424a')
  bar(u,2.712,dw,.068,'b6c3cb',.169,.09)
  for(const side of [-1,1])bar(u+side*(dw/2+.067),ground(u)+.084,.148,2.665-ground(u),'d5dce0',.188,.058)
 }
 if(j===0){
  doors(0,ground(0)+.169,2.128,'9c9f98')
  step(0,2.867)
 }else if(j===4)label('DESSERT 39',0,3.219,W*.434,.69,'#9c9386')
 for(const f of j===4?[-.47,0,.47]:[-.44,.44])circle(x+f*w,1.981,.099,'ffe5ac',.266)
})
// Seodong-ro 127. Only the middle ground-floor bay is measured against the photo.
frontage28(21387,'마동 356-5',[0],g=>{
 const {W,wall,bar,ground,doors,step}=g
 const u=.077*W,w=.385*W
 wall(u,-.4,w,4.316,'d3d3c9')
 wall(u,2.948,.335*W,.578,'292c33',.186)
 centralPanes34(g,u,w-.39,ground(u),2.576,3,0,'393b40','513f3a')
 wall(u-.132*w,ground(u)+.12,w*.537,1.294,'ebe1cf',.153)
 wall(u-.132*w,1.192,w*.537,.11,'e4a43c',.168)
 for(const f of [-1,1]){
  const x=u+f*(w*.5-.171)
  bar(x,ground(x)-.15,.31,2.791-ground(x),'a1a7a4',.11,.077)
  wall(x,1.78,.146,.374,'29323a',.225)
 }
 const door=u+w*.279
 doors(door,ground(door)+.13,1.125,'313a3f')
 step(door,1.388)
 bar(u,2.624,w,.083,'42403e',.145,.084)
})
// Seodong-ro 140. The door faces the cut corner. The adjacent bay is a window.
frontage28(21477,'마동 365-1',[3,4],g=>{
 const {j,W,wall,bar,ground,doors,step,label}=g
 const w=j===3?W:W*.389,x=j===3?0:(w-W)*.5
 const b=ground(x)
 wall(x,-.4,w,6.483,'d7d5cd')
 centralPanes34(g,x,w-.628,b+.035,2.728,j===3?4:2,.617,'408ac1','44616a')
 centralPanes34(g,x,w-.629,4.661,6.076,3,0,'383b3b','557778')
 bar(x,2.758,w,.146,'aaa99f',.135,.084)
 bar(x,3.456,w*.811,.418,'14568d',.111,.096)
 for(const k of [-1,1]){
  const u=x+k*(w*.5-.173)
  bar(u,ground(u)-.182,.32,6.258-ground(u),'bcbdbb',.156,.081)
  bar(u,2.835,.344,.15,'e3ded4',.19,.088)
 }
 if(j===4){
  label('Yoajung',x,3.388,w*.641,.566,'#f2f9ff')
  wall(x,b+.067,w-.57,.184,'5eafdb',.153)
  return
 }
 doors(.145*w,b+.139,2.105,'a6aca8')
 step(.145*w,2.327)
 for(let k=0;k<20;k++)bar(((k+.5)/20-.5)*(w-.36),2.535,(w-.36)/20,.21,k%2?'1b629d':'f4f1e8',.472,.11)
})
// Seodong-ro 142. A low timber edge with a break at the entrance.
frontage28(21478,'마동 365-2',[1],g=>{
 const {W,H,wall,bar,doors,step,ground,label}=g
 wall(0,-.416,W,H+.416,'9c5b44')
 for(let y=.184;y<H;y+=.343)wall(0,y,W,.015,'824c3a',.084)
 for(let y of [4.162,7.219])for(let k of [-1,1])
  centralPanes34(g,k*.233*W,W*.406,y,y+1.392,4,0,'3b322c','785e5a')
 centralPanes34(g,0,W-.641,-.064,2.645,10,0,'2f322c','495b59')
 for(let k of [-1,1]){
  const x=.282*W*k,w=W*.369
  wall(x,.319,w,.658,'af6643',.148)
  bar(x,-.14,w,.311,'644438',.607,.068)
  bar(x,.926,w,.092,'936749',.142,.53)
  for(let l=0;l<7;l++)bar(x+(l/6-.5)*(w-.096),.15,.099,.782,'715541',.116,.533)
 }
 bar(0,2.544,W-.384,.123,'533f33',.378,.104)
 doors(0,ground(0)+.144,1.925,'37322c')
 step(0,2.168)
 wall(.045*W,2.729,.889*W,1.244,'f6d899',.159)
 label('생고기',-.139*W,2.947,W*.227,.715,'#96201a')
})
// Seodong-ro 143. Three very different entrances share a single address.
frontage28(21469,'마동 364-4',[3],g=>{
 const {W,H,wall,bar,doors,step,label,ground}=g
 wall(0,-.36,W,H+.36,'d1c5ad')
 const x=-.028*W
 centralPanes34(g,x,.572*W,-.072,2.584,8,.733,'423b40','4d424f')
 doors(.083*W,ground(.083*W)+.135,1.97,'624d47')
 step(.083*W,2.156)
 for(let s of [-1,1])wall((s<0?-.173:.21)*W,.466,(s<0?.276:.093)*W,.345,'c05d88',.155)
 wall(x,2.644,.579*W,1.21,'dedbc6',.175)
 bar(x,2.277,.583*W,.314,'434681',.676,.096)
 bar(-.207*W,2.274,.071*W,.321,'b49a68',.68,.098)
 centralPanes34(g,.376*W,.198*W,-.028,2.621,4,1.622,'1c282b','4c5658')
 wall(.376*W,2.657,.219*W,1.167,'2caac9',.169)
 wall(-.411*W,-.223,.164*W,3.744,'251e23',.147)
 for(let f of [-.479,-.342])bar(f*W,-.063,.218,2.564,'5e2239',.071,.166)
 for(let n=0;n<4;n++)wall(-.411*W,n*.128,.117*W,.069,'b1aaa0',.17)
 for(let f of [-1,0,1]){
  const u=W*(.282*f+.071)
  centralPanes34(g,u,.261*W,4.033,5.741,2,0,'493337','8b5359')
  wall(u,4.127,.244*W,.292,'b02a56',.133)
 }
 wall(.071*W,5.925,.805*W,1.546,'bd2457',.157)
 label('청담',.233*W,6.246,.155*W,.735)
 label('아로마',.038*W,6.244,.212*W,.735,'#ffd064')
 wall(-.405*W,3.476,.162*W,2.336,'b32455',.157)
})
// 151. The street number sits on the pillar just east of the side street.
// The sign faces route 1808, not the narrow road 1599 selected by proximity.
frontage28(21453,'마동 363-1',[3],g=>{
 const {W,wall,bar,ground,doors,step,circle,label}=g
 wall(0,-.61,W,8.54,'bfbeb9')
 for(let y=.624;y<7.819;y+=.686)wall(0,y,W,.019,'a6a5a2',.083)
 for(let k=1;k<12;k++)wall((k/12-.5)*W,-.382,.022,8.199,'a6a5a2',.086)
 for(let k of [-1,0,1]){
  const x=W*(.031+k*.294)
  centralPanes34(g,x,.25*W,4.757,6.534,3,0,'263434','688180')
  if(k===0)continue
  centralPanes34(g,x,.253*W,.716,2.852,3,0,'242d2b','435c50')
  centralTile34(g,x,.253*W,-.47,.699,'996955','be9c83',.374)
  wall(x,.78,.249*W,.356,'e9e5de',.156)
  for(let h=-1;h<=1;h++)circle(x+h*W*.084,2.053,.169,'e5e4db',.152)
 }
 const u=W*.031
 centralPanes34(g,u,.206*W,ground(u),2.613,3,0,'27332c','2c4741')
 doors(u,ground(u)+.15,1.871,'26362e')
 step(u,2.281)
 bar(u,2.474,.222*W,.124,'27523f',.389,.093)
 wall(u,2.669,W*.204,.43,'232225',.147)
 bar(.02*W,3.294,W*.584,.735,'dddcd5',.084,.102)
 label('풍천',-.019*W,3.431,.067*W,.391,'#b83223')
 label('장어구이',-.173*W,3.386,.223*W,.552,'#bb2d1e')
 wall(.472*W,1.669,.037*W,.277,'184484',.128)
 wall(-.454*W,-.514,.077*W,8.423,'3b4045',.149)
})
// The adjacent brick wall is visible only on the left side of 153.
frontage28(21454,'마동 363-2',[3],g=>{
 const {W,wall,bar,ground}=g
 const u=.306*W,w=.388*W
 wall(u,-.51,w,8.737,'8c5542')
 for(let y=.413;y<8.181;y+=.256)wall(u,y,w,.016,'704334',.079)
 wall(.418*W,ground(.418*W)-.132,.116*W,2.733,'4c3631',.155)
 bar(.477*W,-.347,.247,8.476,'653b33',.114,.089)
 centralPanes34(g,.256*W,.182*W,ground(.256*W),2.63,2,0,'463735','403b39')
 centralPanes34(g,u,w*.79,4.024,5.471,4,0,'423231','55484a')
 wall(.362*W,2.815,.161*W,.668,'ddd5c1',.175)
})
// 160-1. On the main street, facing the shops reflected in both windows.
frontage28(20266,'마동 70-11',[2],g=>{
 const {W,H,wall,bar,ground,doors,step}=g
 wall(0,-.46,W,H+.46,'d6d3c8')
 for(let n=1;n<16;n++)wall((n/16-.5)*W,-.244,.023,H+.236,'bab7ac',.081)
 centralPanes34(g,0,W-.332,4.611,6.434,7,0,'585e60','68818d')
 wall(0,4.977,W-.317,.062,'535d64',.146)
 centralPanes34(g,0,W-.38,-.191,2.478,6,0,'888982','455356')
 for(let k of [-1,1])wall(.286*k*W,-.11,.354*W,1.239,'2f3134',.146)
 for(let f of [-.477,-.1,.111,.464])bar(f*W,-.15,.151,2.62,'aeaca1',.147,.068)
 bar(0,2.39,W,.119,'ada897',.139,.075)
 doors(.004*W,ground(0)+.143,1.834,'a7a191')
 step(0,2.023)
 bar(0,2.568,W,1.338,'393e92',.095,.093)
})
