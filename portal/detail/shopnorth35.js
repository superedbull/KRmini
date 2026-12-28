// 426-1. The cube faces cover only the south walls and the rounded
// corner. Keep the existing west-side tenant, including its POI key.
frontage28(28577,'신동 386',[7,8,9,10,11],({j,W,H,wall,bar,glass,ground,step})=>{
 const y=ground(0)
 wall(0,y-.19,W,H-y+.19,'afb4b6')
 wall(0,y,W,.622,'b8b7ae',.09)
 for(let n=0;n<4;n++)wall(0,y+n*.14,W,.019,'848581',.103)
 if(j===7){
  wall(.114*W,y+.595,.564*W,3.654-y,'b85256',.126)
  glass(.114*W,.442*W,y+.617,3.971,2,'555b60','425260',.151)
  glass(-.367*W,.126*W,y+1.1,3.762,1,'929ea6','3e4851')
  step(.114*W,.46*W)
 }else glass(0,W,y+.605,4.211,j===9?2:1,'839197','314650')
 glass(0,W,4.209,H-.513,j===7?2:1,'839197','566d81')
 bar(0,4.112,W,.126,'838f9a',.072,.174)
 if(j===11||j===7)wall(0,3.343,W,.752,'b4bdc0',.174)
 if(j===11)wall(0,H-.702,W,.702,'a23d3a',.153)
})
// 411. Pale frame, dark roof edge, second-level slats.
frontage28(28609,'신동 411',[2,3],({j,W,H,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(0,y-.123,W,H-y+.123,'ddd9ca')
 if(j===2){
  glass(.379*W,W*.187,y+.1,2.678,2,'877567','69625c')
  glass(-.205*W,W*.539,y+.105,2.716,6,'54493f','3c3d3d')
  wall(.011*W,2.735,.453*W,.742,'a44250',.192)
  glass(-.166*W,W*.196,3.91,5.719,3,'675647','3f3938')
 }else wall(0,y+.054,W*.73,2.613-y,'894e40',.146)
 wall(j===3?0:.261*W,3.893,j===3?.8*W:.389*W,1.831,'756356',.165)
 for(let k=0;k<10;k++)
  wall(j===3?0:.261*W,3.966+k*.181,j===3?.8*W:.389*W,.047,'a4917e',.182)
 for(const u of [-.464,.466])bar(u*W,y,.371,6.44-y,'e6dfd3',.19,.161)
 bar(0,5.898,W,.127,'beb8ad',.181,.147)
 bar(0,6.351,W,.349,'414144',.351,.131)
})
// 356. Only the two bays nearest to the stair strip are legible.
// Do not add an inferred floor or alter height to fit the older image.
frontage28(28555,'신동 356',[4],({W,H,wall,bar,glass,ground})=>{
 const y=ground(0)
 wall(-.178*W,y-.13,W*.644,H-y+.13,'9b9da6')
 wall(-.424*W,y,W*.075,H-y,'315061',.117)
 for(let n=0;n<4;n++){
  const g=1.25+3.762*n
  for(let c of [-.226,.016]){
   let u=c*W,w=.196*W
   wall(u,g-.08,w+.207,2.722,'76605b',.109)
   glass(u,w,g,2.549+g,3,'a6adb2','538395',.135)
   for(let h=0;h<4;h++)bar(u,g+.15+h*.207,w,.039,'bcc3c1',.069,.242)
   for(let f of [-.49,.49])bar(u+w*f,g,.04,.794,'bcc3c1',.069,.242)
  }
 }
})
