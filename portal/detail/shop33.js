// Two September 2021 views of the same block. Preserve existing shop IDs.
// The yellow accountant's sign stands by the gate. Its smaller locator on
// the wall is a directory entry, not a reconstruction of the roadside pole.
function changinSign33(meta,e,j,base){
 const dog=meta.index===11737&&j===1&&meta.idStore===6262
 const tax=meta.index===12507&&j===7&&meta.idStore===6396
 if(!dog&&!tax)return false
 board(e,dog?.115*e.l:-.211*e.l,base+(dog?2.83:2.42),dog?.69*e.l:3.07,dog?1.08:.62,.296,
       {...meta,streetShop27:true,siteText:dog?'강아지나라':'이창수 세무실',ink:dog?'#fffcf3':'#63432a',
        bg:dog?'#262527':'#f4c449',directory33:tax})
 return true
}
frontage28(11721,'창인동1가 43',[0],({W,H,wall,bar,glass})=>{
 // Both storefronts remain as catalogued. Only the red cladding above.
 wall(0,4.04,W,H-4.04,'8e3e46')
 for(let k=1;k<7;k++)wall(W*(k/7-.5),4.05,.038,H-4.05,'612f34',.087)
 for(const y of [4.35,8.09]){
  glass(0,W-.71,y,y+2.29,6,'463b46','596578')
  bar(0,y-.158,W-.47,.125,'8c3947')
 }
 wall(0,4.04,W,.93,'344266',.169)
})
frontage28(11738,'창인동1가 46-4',[0],({W,H,wall,bar,glass,ground})=>{
 wall(0,-.24,W,H+.24,'cececa')
 for(const y of [4.04,7.72]){
  for(const k of [-1,1])glass(k*.227*W,W*.405,y,y+2.2,3,'aaaeb0','616a76')
  bar(0,y-.122,W,.13,'babcb8')
 }
 for(const t of [-.25,0,.25])wall(t*W,10.05,.028,H-10.05,'a4a49f',.086)
 const y=ground(0)
 glass(0,W-.25,y+.09,2.65,4,'24272b','4a5156')
 bar(0,2.64,W,1.23,'211f20',.126)
 for(const s of [-1,1])wall(s*W*.243,.37,W*.39,.616,'b2b9b3',.164)
})
frontage28(12354,'창인동1가 289-5',[2],({W,H,wall,bar,glass,label,ground})=>{
 wall(0,-.24,W,H+.24,'88b698')
 glass(0,W-.5,ground(0)+.04,2.65,6,'3b403d','616d6e')
 for(const k of [-1,1])wall(k*W*.27,.83,W*.382,1.46,'b5b7ae',.154)
 bar(0,2.48,W-.26,.21,'6d3934',.34)
 bar(0,2.43,W-.26,.099,'c4c2ad',.078,.389)
 bar(0,2.84,W-.056,H-2.88,'8dbba5',.13)
 label('애견할인마트',0,3.017,.824*W,1.119,'#454254','#dfe3dc')
})
frontage28(12507,'창인동2가 1-632',[7],({W,H,wall,bar,glass,doors,label})=>{
 // Seven window bays, two visible tiers. Keep the source roof height.
 const step=.132*W
 wall(0,-.24,W,H+.24,'ded1b2')
 for(let k=-3;k<=3;k++){
  const u=k*step
  glass(u,step-.25,6.96,9.41,2,'aba99b','6b7172')
  if(k>=-1)wall(u,7.398,step-.33,1.92,'e7e0d2',.16)
  if(k!==0){
   glass(u,step-.25,1.84,4.08,2,'b8b3a5','8b918f')
   if(k!==-1)wall(u,2.173,step-.32,1.84,'eeeae1',.164)
  }
 }
 for(let k=-3;k<=4;k++)bar((k-.5)*step,.04,.218,H-.04,'eee4c8',.18)
 for(const y of [1.67,4.12,6.75,9.46,H-.23])bar(0,y,W,.166,'f0e3c9',.155)
 glass(0,step*1.34,.086,3.96,4,'564e43','374447')
 doors(0,.136,1.84)
 for(const k of [-1,1])bar(k*step*.632,.01,.38,4.15,'c7c4b5',.39)
 bar(0,4.15,step*2.04,.921,'eae4d5',.535)
 label('한사랑 방문간호센터',0,4.26,step*1.831,.637,'#a46653','#eae4d5',.671)
 label('익산성모 요양보호사교육원',0,10.025,step*2.39,.819,'#6a4855','#f0e1e0')
 label('간호조무사',step,7.916,step-.42,.85,'#484254','#efe6db')
 label('요양보호사',-step,7.916,step-.42,.85,'#484254','#efe6db')
})
frontage28(11737,'창인동1가 46-2',[1],({W,H,wall,bar,glass,ground})=>{
 wall(0,-.24,W,H+.24,'48474a')
 for(const y of [4.439,8.174]){
  glass(.248*W,W*.38,y,y+2.14,4,'211f23','516876')
  glass(-.122*W,W*.286,y,y+2.14,3,'211f23','607682')
  glass(-.39*W,W*.101,y,y+2.14,1,'26252a','616e76')
  for(const f of [y-.235,y+2.17])bar(.093*W,f,W*.731,.112,'29272c')
 }
 for(let k=0;k<22;k++)wall(-.311*W,4.07+k*.322,.236,.277,k%3?'807268':'685753',.124)
 bar(0,H-.56,W,.56,'28282a')
 for(let k=1;k<14;k++)wall(W*(k/14-.5),H-.54,.028,.51,'15171d',.196)
 glass(0,W-.37,ground(0)+.09,2.72,6,'171b21','53636a')
 wall(-.218*W,.28,W*.459,.72,'ced5cf',.156)
 bar(0,2.711,W-.074,1.322,'262527',.155)
 for(let k=0;k<3;k++)wall(-.367*W,2.939+k*.313,W*.165,.229,'ccc6b5',.27)
})
frontage28(12367,'창인동2가 1-112',[2],({W,H,wall,bar})=>{
 // Only the top eastern return of the nearest apartment, behind Yeongnak.
 // Original lower façade, building number, roof and all balconies remain.
 wall(0,H-3.34,W,3.34,'ded5b8',.163)
 wall(.375*W,H-3.34,W*.25,3.34,'d0b783',.17)
 bar(0,H-.214,W,.201,'ece8da',.142,.169)
 bar(.205*W,H-3.34,.107,3.12,'ebe6d7',.072,.169)
 bar(0,H-.29,W,.071,'a19d91',.082,.177)
})
