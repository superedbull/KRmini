// These tenants already have clickable records. None of the slots can
// be assigned confidently on the dated photographs. Keep small directories.
const directoryMoh35=new Map([
 [24788,[3,-.125,[4852,5769,7333]]],
 [24787,[1,-.305,[7374,7379,8347]]],
 [24938,[1,-.284,[5977]]],
 [24912,[2,-.257,[4922]]]
])
function mohTenant35(meta,e,j,base){
 const row=directoryMoh35.get(meta.index)
 if(!row||row[0]!==j||meta.fl!==1)return false
 const n=row[2].indexOf(meta.idStore)
 if(n<0)return false
 board(e,row[1]*e.l,base+1.821-n*.421,min(3.33,e.l*.346),.379,.268,
  {...meta,siteText:meta.txt,streetShop27:true,directory34:true,ink:'#384049',bg:'#deded7'})
 return true
}
// 303-2, the cream two-storey row south of the taller red building.
frontage28(24788,'모현동1가 1-17',[3],({W,H,wall,bar,ground,glass})=>{
 wall(0,-.28,W,H+.28,'d6b890')
 const y=ground(0)
 glass(-.282*W,.277*W,y+.06,2.79,3,'a9a69a','6c7376')
 glass(.091*W,.32*W,y+.06,2.79,3,'776958','393e41')
 wall(-.282*W,2.638,.302*W,1.021,'5b5163',.163)
 wall(.091*W,2.638,.329*W,1.021,'d8bf89',.163)
 bar(-.127*W,y,.287,3.79-y,'c8a775')
 bar(-.443*W,y,.261,3.81-y,'c8a775')
 bar(.267*W,y,.314,3.81-y,'c8a775')
 glass(.015*W,.252*W,4.709,6.521,3,'64594d','605c57')
 glass(-.318*W,.247*W,4.709,6.521,3,'776854','75695b')
 bar(0,H-.181,W,.137,'ad8f6e')
})
// 309. Four separately framed bays, the third one much narrower than the others.
frontage28(24787,'모현동1가 1-16',[1],({W,H,bar,wall,glass,label,ground,doors})=>{
 wall(0,-.31,W,H+.31,'dcd5c4')
 for(let i=0;i<3;i++)wall(0,H-.189-.204*i,W,.063,i===1?'a39888':'f5f0e6',.116)
 for(const u of [-.481,-.214,-.061,.194,.486])bar(u*W,-.085,.206,H-.872,'d8cebb',.151)
 for(const [c,w,n] of [[.341,.188,3],[.066,.181,3],[-.136,.115,2],[-.348,.174,3]]){
  glass(c*W,w*W,4.508,6.514,n,'c0b9a9','899e9a')
  for(const t of [-1,1])bar(W*(c+w*t/2),4.464,.107,2.14,'ede9dd',.168)
  bar(c*W,4.398,w*W+.313,.159,'bdb6a9',.209)
 }
 const y=ground(0)
 glass(.342*W,.247*W,y+.06,2.75,4,'88654e','383b38')
 glass(.067*W,.228*W,y+.07,2.83,3,'e7e2d8','4e7e9b')
 glass(-.137*W,.122*W,y+.05,2.625,2,'835f3c','4c4940')
 doors(-.137*W,y+.052,1.71,'94724c')
 wall(-.345*W,y,.229*W,2.697-y,'a4a197',.112)
 wall(-.345*W,2.545,.229*W,.26,'585653',.143)
 for(let t=0;t<13;t++)wall(-.345*W,.17+t*.175,.225*W,.028,'bdbcb3',.141)
 bar(.342*W,2.782,.26*W,.976,'e7be3b',.153)
 bar(.342*W,2.544,.271*W,.173,'a46852',.492)
 label('종합철물',.301*W,2.967,.159*W,.687,'#4e4762','#e7be3b')
 bar(.067*W,2.754,.237*W,1.074,'546d98',.154)
 label('Skin scuba diving',.067*W,2.947,.228*W,.505,'#eef5f5','#546d98')
 wall(.064*W,.27,.218*W,1.988,'437898',.166)
 for(const u of [-.014,.037,.131])wall(u*W,.36,.027*W,1.813,'80a9be',.177)
})
// 311. The existing shop on j1 belongs to a separate, short end wall.
frontage28(24783,'모현동1가 1',[2],({W,H,wall,bar,glass,ground})=>{
 wall(0,-.21,W,H+.21,'d9d7d0')
 for(let i=0;i<3;i++){
  const y=4.675+3.516*i
  glass(0,W-.94,y,y+1.94,10,'586370','6494ad')
  for(let j=0;j<10;j++){
   const w=(W-.94)/10
   wall(w*(j-4.5),y+.062,w-.091,1.779,j%4===1?'8caebe':'749cb1',.162)
  }
  wall(0,y-.138,W-.659,.085,'b7b9b8',.114)
 }
 for(let u=-4;u<=4;u++)wall(W*u/10,3.47,.024,H-3.47,'bcbcb7',.081)
 const y=ground(0)
 glass(-.084*W,.635*W,y+.076,2.971,7,'54575b','49656e')
 glass(.332*W,.235*W,y+.076,2.971,3,'877d70','595551')
 for(let u of [.18,.443,-.385])bar(u*W,y,.218,3.323-y,'dedcd4',.125)
 bar(.307*W,2.461,.268*W,.363,'4c6380',.522)
 bar(-.051*W,3.011,.339*W,.442,'938778',.115)
 wall(-.043*W,.373,.296*W,1.34,'6d9eaa',.154)
})
// Project diagonal parts onto the actual vertical plane, keeping the yard
// and the lane clear. Local u follows the winding of the footprint.
function inclineMoh35(i,j){
 const b=D.buildings[i],x=b[8],Y=roofs[i]-b[4]
 const e=sectionOf(Array.from({length:b[13]},(_,k)=>[x[k*2],0,x[k*2+1]]),j)
 return (a,p,c,q,h,depth,color)=>{
  const pt=(u,y)=>[e.x+u*e.dx+depth*e.dz,Y+y,e.z+u*e.dz-depth*e.dx]
  quad(pt(c,q),pt(c,q+h),pt(a,p+h),pt(a,p),swatch(color),1,-1)
 }
}
// Iri Technical High School, west end at the head of the ramp. Recessed
// glazing and an opaque staircase fascia seen from across the road.
frontage28(24119,'남중동 379-2',[1],({W,H,wall,bar,glass})=>{
 wall(0,-.09,W,H+.09,'d3d2cc')
 wall(0,H-.933,W,.701,'545964',.116)
 wall(0,H-4.471,W,.958,'969da5',.135)
 glass(-.042*W,.803*W,1.19,3.307,13,'5b686a','426462')
 bar(0,.916,W,.213,'949999',.176)
 bar(-.049*W,3.36,.826*W,.342,'8a8f93',.146)
 const ramp=inclineMoh35(24119,1)
 const a=-.423*W,b=.408*W
 ramp(a,1.583,b,7.505,1.019,.192,'727a85')
 ramp(a,2.601,b,8.523,.649,.194,'526e6c')
 ramp(a,3.249,b,9.171,.082,.211,'343d43')
 for(let k=0;k<=18;k++)wall(a+(b-a)*k/18,2.594+5.922*k/18,.053,.662,'a5aaac',.203)
})
// 316. The southern and northern units share a lot. Do not move POI
// 5977 to the unit where the older, similar wording is legible.
frontage28(24938,'모현동1가 13-194',[1],({W,H,bar,glass,wall,ground})=>{
 const y=ground(0)
 wall(0,y-.04,W,H-y+.04,'999d9b')
 glass(0,W-.393,y+.075,2.514,4,'524c45','292d2e')
 for(const f of [-1,1])bar(.446*W*f,y,.108,2.718-y,'7d8086')
 wall(0,2.641,W,.504,'273b59',.168)
 bar(0,2.415,W,.218,'a65243',.155)
 const gable=inclineMoh35(24938,1),half=.481*W
 for(let k=0;k<15;k++){
  const w=2*half/15
  wall((k-7)*w,3.129,w+.003,.983-.88*abs(k-7)/7,'314465',.146)
 }
 gable(-half,3.189,0,4.071,.136,.173,'485875')
 gable(0,4.071,half,3.189,.136,.173,'485875')
})
// 315. The ledger has one storey only. Record the three legible signs
// on that floor and leave all upper-storey geometry unresolved.
frontage28(24893,'모현동1가 13-123',[3],({W,H,bar,glass,wall,label,ground})=>{
 const y=ground(0)
 wall(0,y-.125,W,H-y+.125,'77716a')
 for(let j=0;j<5;j++){
  const u=(2-j)*.192*W
  glass(u,.176*W,y+.048,2.557,2,'9c998f','3b4842')
  bar(u-.092*W,y,.173,3.822-y,'837766',.136)
 }
 for(const [u,w,text,c,ink] of [[.299,.367,'노루페인트','#75b3a2','#f2daa0'],[-.131,.401,'삼일꽃전문점','#edc949','#ad4035'],[-.407,.138,'피아노','#c3ac88','#f6ecd7']]){
  bar(u*W,2.596,w*W,1.171,c.slice(1),.124)
  label(text,u*W,2.735,w*W-.123,.798,ink,c)
 }
})
frontage28(24940,'모현동1가 13-194',[2],({W,H,wall,bar,glass,ground,label})=>{
 const y=ground(0)
 wall(0,y-.124,W,H-y+.124,'c5c1b5')
 glass(-.124*W,.483*W,y+.076,2.474,3,'8a867a','584c40')
 bar(0,2.578,W,1.122,'436889',.152)
 wall(.297*W,2.939,.247*W,.337,'2e2a32',.263)
 label('현대중고센터',-.156*W,2.849,W*.579,.616,'#eee9d7','#436889')
})
// 318, behind a line of street trees. Only the bands and dark opening
// are resolved. Do not restore lettering from the directory.
frontage28(24912,'모현동1가 13-153',[2],({W,H,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.136,W,H-y+.136,'ad9981')
 glass(.074*W,.746*W,y+.066,2.403,6,'443f3d','3e494a')
 wall(.163*W,2.439,.636*W,.96,'b6b6a7',.141)
 wall(-.305*W,2.439,.279*W,.96,'c0a149',.141)
 glass(.227*W,.194*W,4.339,5.838,2,'d2cbc0','525955')
 glass(-.209*W,.241*W,4.339,5.838,2,'c9bfb6','535754')
 bar(-.438*W,2.691,.273,2.162,'d9b152',.269)
})
