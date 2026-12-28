// The address layer is retained. The source photographs and limits on
// interpreted details are listed separately in audit/central32.md.
frontage28(20602,'마동 126-29',[2,3],({j,W,H,wall,bar})=>{
 // Pale stone courses continue around the shallow bend near the directory.
 wall(0,-.86,W,H+.86,'dbdad3',.073)
 wall(0,-.86,W,.23,'a5a49f',.078)
 for(let y=-.625;y<H-.04;y+=.63)wall(0,y,W,.023,'b1b1ac',.086)
 for(let k=1;k<4;k++)wall(W*(.5-k/4),-.625,.021,H+.598,'b3b4af',.087)
 if(j===3){
  // Only four window positions are visible in the 2023 street photograph.
  const x=-.12*W
  for(let n=0;n<4;n++){
   const y=.72+n*3.73
   wall(x,y,.969,1.533,'252f32',.098)
   wall(x,y+.499,.826,.975,'416e70',.113)
   wall(x,y+.067,.826,.356,'2f4146',.117)
   wall(x,y+.447,.861,.042,'1e282b',.121)
   wall(x,y+.096,.051,.313,'152627',.123)
   bar(x,y-.072,1.176,.102,'7f807b',.164,.086)
  }
  return
 }
 // The slim stair glazing and three stacked plaques belong to the return.
 // Omit the changing schedules, small lettering and telephone numbers.
 const axis=.061*W
 wall(axis,-.771,.71,H+.739,'242d30',.094)
 for(let k=0;k<5;k++){
  wall(axis,-.562+k*3.81,.506,3.679,'41636b',.108)
  wall(axis,2.265+k*3.81,.508,.315,'587d85',.112)
 }
 for(let k=0;k<3;k++){
  const x=.273*W,y=1.211+k*.812
  wall(x,y,1.826,.787,'379b98',.122)
  wall(x,y+.045,1.736,.692,'273335',.135)
 }
})
// The three surveyed quadrilaterals under the common blue roof to the
// west of the gate have the same green band and regularly paired windows.
function centralWorks32({W,H,wall,bar,ground},n){
 wall(0,-.32,W,H+.32,'d4d6d4',.072)
 for(let y=2.89;y<H;y+=.252)wall(0,y,W,.016,'acb4b2',.081)
 wall(0,1.938,W,1.217,'478260',.096)
 for(let y=2.04;y<3.1;y+=.138)wall(0,y,W,.014,'396e50',.101)
 for(let k=0;k<n;k++){
  const x=W*((k+.5)/n-.5)
  wall(x,2.074,1.746,.948,'eeefe8',.112)
  for(const sign of [-1,1]){
   wall(x+sign*.415,2.144,.758,.791,'334747',.119)
   wall(x+sign*.415,2.785,.758,.137,'506269',.124)
  }
 }
 bar(0,H-.124,W,.119,'375c77',.193,.067)
 for(const d of [-.48,.48])wall(W*d,1.685,.077,H-1.708,'959e9e',.133)
 // Keep the stepped fence within the site. Sample the local ground at
 // the fence, independently of the common roof and wall origin.
 const count=Math.round(W/2.03),step=W/count,out=.49
 const paint=['24533e','266745','347f57','449668','70a657','92b65c','72b7a4','96c3b1']
 for(let k=0;k<count;k++){
  const u=step*(k+.5-count/2)
  const y=ground(u,out)
  wall(u,y-.12,step,.764,'a6a7a3',out)
  wall(u,y+.638,step,1.334,'535d5b',out)
  for(let r=0;r<paint.length;r++)wall(u,y+.654+r*.161,step-.044,.16,paint[r],out+.014)
  wall(u+step*.5-.031,y-.048,.062,2.047,'909d98',out+.022)
 }
}
frontage28(20560,'마동 126-7',[2],g=>centralWorks32(g,3))
frontage28(20559,'마동 126-7',[3],g=>centralWorks32(g,2))
frontage28(20558,'마동 126-7',[3],g=>centralWorks32(g,3))
// Opposite industrial parcel. Restrict the detail to the observed street
// elevation, without applying the northern plant's colours or lettering.
frontage28(20514,'마동 123',[0],({W,H,wall,bar,ground})=>{
 wall(0,-.349,W,H+.349,'b8b7b1',.074)
 wall(0,2.736,W,H-2.737,'91928d',.094)
 for(let y=2.812;y<H;y+=.108)wall(0,y,W,.032,'686c69',.116)
 bar(0,2.641,W,.098,'6b706e',.163,.058)
 for(let n=-5;n<=5;n++){
  const x=W*n/11
  wall(x,2.097,2.216,.493,'424849',.103)
  for(const u of [-.546,.546])wall(x+u,2.121,.998,.413,'374444',.115)
 }
 // A low sectioned wall with faded colours, without copying mural artwork.
 const w=W/12
 for(let n=0;n<12;n++){
  const x=(n-5.5)*w,y=ground(x,.52)
  wall(x,y-.153,w,2.181,['a58b7d','b5b2a4','a4b09b'][Math.floor(n/4)],.52)
  wall(x,y-.135,.043,2.116,'8f918a',.531)
  wall(x,y+2.021,w,.074,'888b83',.534)
 }
})
