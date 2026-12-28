// Door, sign and cladding studies. The original building heights and tenant
// records are left intact. Unverified tenant names only occupy a directory.
const tenants30=new Map([
 [7402,[12373,2,'익산 요양보호사교육원',.309,2.702,.319,.337,'#243f64']],
 [7487,[11672,0,'백억  커피',.013,2.819,.235,.477,'#285c51']],
 [5552,[11671,2,'국제무선',-.408,4.165,.08,3,'#1d2451']],
 [5939,[11670,3,'게임친구',-.389,4.23,.068,2.064,'#f1f2ef']]
])
const listing30=[6169,7100,7142,7460,7563,7758,7780,7900,7939,8151,8245]
function tenant30(meta,e,j){
 const key=meta.idStore,i=meta.index,row=tenants30.get(key),n=listing30.indexOf(key)
 const y=roofs[i]-D.buildings[i][4]
 if(row&&i===row[0]&&j===row[1]){
  const [,,siteText,u,v,w,h,ink,bg]=row
  board(e,u*e.l,y+v,w*e.l,h,.35,{...meta,streetShop27:true,observed30:true,vertical30:key===5552||key===5939,siteText,ink,bg})
  return true
 }
 const slot=i===11672&&n>=0?[.398,3.52+.296*n,.141,.24]:
  i===12585&&key===5079?[.403,1.59,.156,.258]:
  i===11680&&key===5483?[-.392,1.785,.116,.352]:null
 if(!slot)return false
 board(e,e.l*slot[0],y+slot[1],e.l*slot[2],slot[3],.348,
  {...meta,streetShop27:true,directory30:true,siteText:meta.txt,ink:'#ebece9',bg:'#333b47'})
 return true
}
// 133-2. The stair and ramp are relief on the existing lot edge.
frontage28(12373,'창인동2가 1-145',[2],({W,H,wall,bar,glass,ground,doors,label})=>{
 wall(0,-.36,W,4.759,'cecabc')
 const c=.062*W,y=ground(c)
 glass(.074*W,W*.256,y+1.182,4.149,3,'274442','3b5659')
 wall(c,y+1.123,1.975,2.695,'263132',.152)
 doors(c,y+1.158,1.773,'576164')
 for(let k=0;k<9;k++)bar(c,y+k*.134,2.511,.133,'b3aca0',.089+(8-k)*.04,.06)
 for(const s of [-1,1])bar(c+1.296*s,y,.078,1.517,'3c4549',.126,.164)
 bar(.314*W,2.537,W*.344,1.157,'ccdfe2',.133,.161)
 label('익산 간호학원',.309*W,3.187,.243*W,.328,'#14416a')
 wall(-.285*W,y-.177,W*.385,2.644,'202b2d',.117)
 wall(-.285*W,y,W*.344,.36,'375249',.136)
 for(const s of [-1,1]){
  bar(-.285*W+s*2.103,y,.125,2.477,'878c89',.114,.083)
  wall(-.285*W+s*2.103,y+.693,.129,.141,'efba3a',.204)
 }
 bar(-.285*W,2.417,W*.397,.694,'3c4348',.158,.113)
 label('주  차  장',-.285*W,2.506,2.427,.445)
 bar(.19*W,4.109,W*.62,.224,'233a40',.368,.055)
})
// 162. North corner and western shop windows. Rental notices omitted.
frontage28(12585,'중앙동1가 17-1',[1,2],({j,W,H,wall,glass,bar,ground})=>{
 const y=ground(0)
 wall(0,y-.4,W,H-y+.4,'afb6b7')
 glass(0,W-.29,y,3.226,j===1?9:6,'2b3033','506262')
 bar(0,3.107,W,.763,'c1c6c6',.131,.084)
 glass(0,W-.31,3.901,6.863,j===1?8:5,'272d34','7d9499')
 bar(0,6.85,W,1.287,'74513d',.169,.085)
 for(let k=0;k<7;k++)wall(0,6.956+k*.158,W,.024,'573d2f',.269)
 for(const u of [-.453,.453])bar(u*W,y,.342,3.236-y,'d0d4cb',.147,.143)
 if(j===1)for(let n=0;n<3;n++){
  const v=8.258+n*4.065
  glass(W*.017,W*.725,v,v+3.021,5,'344048','50767e')
  bar(W*.017,v-.104,W*.742,.176,'7d8f97',.13)
 }
})
// 166. The light stone return and banded horizontal glazing face both roads.
frontage28(11680,'창인동1가 14-2',[1,0],({j,W,H,wall,glass,bar,ground})=>{
 const y=ground(0)
 wall(0,y-.34,W,H-y+.34,'c2baac')
 glass(0,W-.383,y,3.085,j===1?6:4,'5d5a57','4b4e4c')
 bar(0,3.017,W,1.094,'dfdcd3',.18,.126)
 for(let k=-1;k<=1;k++)bar(k*.439*W,y,.354,3.089-y,'c6c2b8',.141,.141)
 for(let k=0;k<3;k++){
  const h=4.204+k*3.957
  glass(0,W-.517,h,h+2.936,j===1?7:5,'7f817c',k?'4e5a5a':'85606a')
  bar(0,h+2.809,W,1.029,k===1?'d6be9d':'c2c3be',.184,.117)
 }
 bar(0,H-.336,W,.316,'9d978d',.193)
})
// Neighbouring four-storey bay, seen along the same kerb. No readable tenant.
frontage28(11686,'창인동1가 16-1',[1],({W,H,wall,bar,ground,glass})=>{
 const y=ground(0)
 wall(0,y-.28,W,H-y+.28,'bbb9b2')
 for(let k=0;k<3;k++){
  const h=k*3.874
  glass(0,W-.41,k?h+.173:y,h+3.292,8,'7d7f79',k?'667376':'485b5c')
  bar(0,h+3.192,W,.799,k?'c6c2b7':'47597b',.137,.096)
 }
 for(let n=-2;n<=2;n++)bar(n*W*.243,y,.208,11.913-y,'ccc8bf',.125,.122)
})
// 173. Recessed café, green canopy, directory and tiled pilasters.
frontage28(11672,'창인동1가 9-3',[0],({W,H,wall,glass,bar,ground,doors,label,step})=>{
 const y=ground(0)
 wall(0,y-.29,W,H-y+.29,'cdc8bc')
 for(let k=0;k<7;k++){
  const u=(k-3)*W/7
  if(k>=1&&k<=4)wall(u,3.584,.139*W,H-3.584,'985f4e',.088)
  for(let r=0;r<6;r++){
   const v=4.101+r*3.469
   wall(u,v,2.482,2.079,'424a4e',.112)
   wall(u,v+.106,2.228,1.838,'60777d',.132)
   wall(u,v,.059,2.017,'a6b0ad',.146)
   wall(u,v+.243,2.427,.064,'30393b',.148)
  }
 }
 for(let k=0;k<8;k++)bar((k-3.5)*(W-.332)/7,y,.319,H-y,'525456',.181,.092)
 glass(0,W-.556,y,2.67,12,'2d3c3b','445657')
 bar(0,2.588,W,.994,'4c4d4d',.169,.122)
 bar(.013*W,2.639,.484*W,.847,'f2f3ed',.127,.183)
 bar(.013*W,2.492,.484*W,.135,'235445',.261,.12)
 for(let k=0;k<10;k++){
  const u=(k-4.5)*1.157
  bar(u,3.494,.054,.167,'aaa99d',.346,.083)
  wall(u,3.617,.172,.066,'e8dfbd',.439)
 }
 for(let k=0;k<30;k++)wall((k-14.5)*.389,2.319,.096,.101,'f2d4a3',.185)
 for(const u of [-.221,-.078,.066,.211])bar(u*W,y,.371,2.589-y,'494b49',.251,.082)
 doors(-.006*W,y+.093,1.873,'202d2a')
 step(-.006*W,2.384)
 doors(.392*W,y+.101,2.051,'242a2d')
 bar(.397*W,3.407,.166*W,3.462,'242830',.104,.205)
 label('청담요양원',.397*W,2.757,.153*W,.526,'#f2dd95')
})
// The photo continues north to the adjacent 175 and 177. Only the hanging
// letters are identifiable. Preserve the rest of the original wall finish.
function hanging30(i,lot,j,key,w,base){
 const [,,t,u,y,,height]=tenants30.get(key),h=height/t.length
 frontage28(i,lot,[j],({W,bar,wall})=>{
  const c=W*u
  bar(c,y-.135,w+.124,h*t.length+.271,'656564',.139,.132)
  wall(c,y-.037,w,h*t.length+.077,base,.281)
  for(let r of [y-.027,y+h*t.length])bar(c,r,w+.122,.052,'c9c4ba',.189,.109)
 })
}
hanging30(11671,'창인동1가 8-5',2,5552,.904,'e4daaf')
hanging30(11670,'창인동1가 8-4',3,5939,.709,'255787')
// B34848. The long entrance elevation faces the paved forecourt to the east.
// The street register points at its opposite side. Keep that side untouched.
frontage28(34848,'신동 272',[3],({W,H,wall,ground,bar,label,glass})=>{
 const y=ground(0)
 wall(0,y-.284,W,H-y+.284,'cdc9c4')
 wall(0,.382,.468*W,10.977,'534f4b',.095)
 glass(0,.4*W,.764,4.403,10,'b4b5ae','426068')
 for(let k=0;k<10;k++){
  const u=(k-4.5)*.04*W
  wall(u,4.473,.038*W,6.348,'41484a',.115)
  wall(u,7.465,.038*W,.093,'bbb7aa',.145)
 }
 for(let k=-2;k<=2;k++){
  const u=k*.104*W
  bar(u,.604,.767,10.795,'cdc8c1',.286,.163)
  wall(u,.633,.291,10.244,'dad5cc',.454)
  bar(u,.476,1.18,.85,'aaa6a0',.312,.154)
  bar(u,10.688,1.072,.47,'bbb7ae',.312,.154)
 }
 for(let k=0;k<5;k++)bar(0,y+k*.145,.48*W,.144,'b8b4ad',.365-.045*k,.115)
 bar(0,11.098,W,.276,'b1aeaa',.132,.122)
 for(let k=-4;k<=4;k++){
  const u=k*W*.099
  for(const s of [-1,1]){
   wall(u+s*.963,13.143,1.087,1.728,'414649',.122)
   wall(u+s*.963,13.241,.884,1.497,'7e9fa1',.152)
  }
  wall(u,15.122,.438,.563,'aca9a5',.097)
 }
 bar(0,H-.198,W,.195,'aaa59c',.214,.081)
 label('멀 티 미 디 어 센 터',0,11.696,9.656,.791,'#393434')
})
