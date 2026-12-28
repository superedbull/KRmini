// Section-local relief only. The two storefronts keep the source tenant
// slot and the unphotographed portion of each generic facade.
const tenants31=new Map([
 [5802,[11759,5,'금강동물병원',-1/7,2.961,.119,.566,'#f7f6ef']],
 [7542,[28578,1,'이 레  ◇  고 시 텔',0,3.665,.118,.451,'#245495']]
])
function tenant31(meta,e,j){
 const row=tenants31.get(meta.idStore)
 if(!row||row[0]!==meta.index||row[1]!==j)return false
 const [i,,siteText,u,y,w,h,ink]=row
 board(e,u*e.l,roofs[i]-D.buildings[i][4]+y,e.l*w,h,.314,
  {...meta,streetShop27:true,observed31:true,siteText,ink})
 return true
}
// East-facing continuous light street wall and the exposed south return.
function station31({j,W,H,wall,bar,glass},corner){
 if(corner&&j===3){
  wall(0,3.76,W,H-3.76,'e6e1d6')
  for(let k=0;k<3;k++){
   const y=3.91+k*3.755
   wall(0,y,W-.31,3.374,'8b4e44')
   for(let s of [-.325,0,.325]){
    const u=s*W,w=W*(s?.166:.264)
    wall(u,y+1.29,w+.21,1.791,'ede9df',.104)
    glass(u,w,y+1.375,y+3.029,s?2:3,'bebdb6','424c4a',.117)
   }
   bar(0,y-.097,W,.239,'e5ded0',.114,.08)
  }
  for(const f of [-.166,.166])wall(f*W,3.84,.15,H-3.86,'e7e1d9',.147)
  bar(0,H-.451,W,.384,'e5e1d6',.177,.114)
  return
 }
 wall(0,3.76,W,H-3.76,'dfdad0')
 for(let k=0;k<3;k++){
  const y=3.91+k*3.755
  glass(0,W-.712,y+1.018,y+2.967,5,'b9bbb6','4b5554')
  bar(0,y-.105,W,.239,'e9e4d9',.114,.08)
 }
 bar(0,H-.451,W,.384,'e5e1d6',.177,.114)
}
frontage28(11676,'창인동1가 10-12',[2,3],g=>station31(g,true))
frontage28(11675,'창인동1가 10-2',[3],g=>station31(g,false))
// Clinic. The photographed door is on the viewer's left.
frontage28(11759,'창인동1가 49-40',[5],({W,ground,wall,bar,label})=>{
 const u=-W/7,w=W/7-.095,y=ground(u),gold='de9528',navy='18376c'
 wall(u,y-.09,w,2.783-y,'32474e',.109)
 wall(u,y+.162,w-.178,.723,'46555a',.121)
 wall(u+.352*w,y+.06,w*.226,2.482-y,'384851',.124)
 for(const x of [-.482,.207,.482])bar(u+x*w,y,.087,2.665-y,gold,.089,.135)
 for(const h of [y+.031,2.168,2.599])bar(u,h,w,.074,gold,.093,.132)
 bar(u+w*.256,y+.902,.031,.478,'d0d3d3',.055,.196)
 bar(u,2.659,w,1.178,navy,.129,.148)
 bar(u,2.531,w,.175,'44494a',.294,.129)
 for(const h of [2.676,3.762])bar(u,h,w,.075,gold,.184,.173)
 for(const k of [-1,0,1])bar(u+k*.307*w,3.719,.224,.045,'bfc0bc',.118,.212)
 label('금강',u+.037*w,1.29,.206*w,.237,'#50b9b6')
 label('동물병원',u-.238*w,1.29,.326*w,.237,'#d44643')
})
// Goshitel. A stone entrance surround and a glazed arch, no campus imagery.
frontage28(28578,'신동 387-1',[1],({ground,wall,bar,doors})=>{
 const y=ground(0),stone='d7d8d6'
 wall(0,y-.21,4.66,4.68-y,stone,.114)
 for(let k=1;k<=6;k++)wall(0,k*.691,4.65,.019,'a8abae',.126)
 for(const s of [-1,1])wall(1.967*s,0,.018,4.423,'a8abae',.126)
 wall(0,y+.329,2.588,2.237,'334b56',.139)
 // The 20 chords follow the shallow rise visible above the transom.
 for(let k=0;k<20;k++){
  const t=(k+.5)/20*2-1,h=.846*Math.sqrt(1-t*t)
  wall(t*1.295,2.548,.132,h,'30444a',.146)
  wall(t*1.295,2.547+h,.132,.112,'f2eeec',.184)
 }
 doors(0,y+.344,1.47,'bfc6c4')
 for(const s of [-1,1]){
  const u=s*1.388
  bar(u,y+.197,.276,2.433,'aeb2b4',.21,.139)
  wall(u-.049,y+.195,.086,2.404,'d1d2d1',.252)
  for(let z of [y+.199,2.535,2.628])bar(u,z,.382,.084,'bfc1c3',.229,.133)
 }
 for(let k=0;k<3;k++)bar(0,y-.024+k*.126,2.563,.132,'c0c4c4',.42-k*.114,.11)
})
