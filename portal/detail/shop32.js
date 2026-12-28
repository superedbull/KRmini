// Visible store names retain the point-of-interest IDs. Do not superimpose
// the default retail panels on photographed parts of the same floors.
const stationSigns32=new Map([
 [11674,[2,{'You.에스더':4912},[4912,7188]]],
 [11689,[1,{'솜리약국':6221},[6221]]],
 [11694,[1,{},[7132]]],
 [11695,[5,{'코지마트':5352},[5352]]],
 [11693,[1,{'스타키보청기':5419,'바른슬링운동센터':5621},[5419,5621,7592,7871]]],
 [11708,[1,{'일등닭갈비':6740},[6740]]]
])
function stationSign32(i,j,id){
 const row=stationSigns32.get(i)
 return row&&row[0]===j&&row[2].includes(id)
}
function signTag32(i,text){
 const id=stationSigns32.get(i)?.[1][text]
 return id?{idStore:id,fl:F.shops[i].find(t=>t[2]===id)[1],txt:S[id][0]}:{}
}
frontage28(11674,'창인동1가 10-1',[2],g=>{
 const {W,H,wall,bar,glass,label}=g
 wall(0,0,W,H,'e1ded0')
 for(let j=0;j<4;j++){
   const y=4.37+3.67*j
   glass(0,W-.71,y,y+2.32,8,'c0bbb1','839598')
   bar(0,y-.17,W-.16,.12,'f0ecdf')
 }
 glass(0,W-.94,.12,2.72,9)
 bar(0,2.74,W-.38,1.08,'ebbc43')
 label('You.에스더',.244*W,2.88,.248*W,.697,'#fff3da','#6e4632')
 for(const u of [-.41,-.21,.09,.38])wall(W*u,.02,.18,2.74,'dad5c2',.16)
})
frontage28(11673,'창인동1가 9-4',[3],g=>{
 const {W,H,wall,glass,bar,doors}=g
 wall(0,0,W,H,'efdfbe')
 for(let j=0;j<4;j++){
   const y=4.31+j*3.59
   glass(0,W-.8,y,y+2.09,6,'b8ae9b','617587')
   if(j<3)for(let k=0;k<3;k++)wall(W*(k-1)*.29,y+.36,W*.232,.35,'b65b56',.145)
 }
 glass(.09*W,.748*W,.14,2.59,5,'bdb6ae','516165')
 glass(-.385*W,.165*W,.12,2.55,1)
 doors(-.385*W,.13,1.3)
 bar(.04*W,2.65,W*.86,.89,'e7dac8')
 bar(.023*W,2.65,W*.31,.84,'a93641',.05,.182)
})
frontage28(11692,'창인동1가 17-4',[1],g=>{
 const {W,H,wall,bar,glass}=g
 wall(0,0,W,H,'8d5140')
 for(let y=.3;y<H-.3;y+=.3)wall(0,y,W,.018,'b78070',.081)
 for(const k of [-1,0,1]){
   const u=k*W*.313,w=W*(k?.18:.251),r=w*.5
   const base=k?9.38:3.36,top=H-(k?2.16:1.55)
   wall(u,base,w,top-base,'283941',.113)
   for(let i=0;i<18;i++){
     const t=(i+.5)/9-1,h=r*Math.sqrt(1-t*t)
     wall(u+t*r,top-.02,w/18+.006,h+.03,'2d3e47',.116)
     wall(u+t*r,top+h,w/18+.006,.119,'713f31',.128)
   }
   bar(u,base,.058,top-base+r-.04,'9d9086')
   if(!k)for(let y of [5.4,8.25])bar(u,y,w,.126,'a79586')
   else glass(u,w,4.01,6.17,2)
 }
 wall(0,.12,W*.31,2.19,'8c8982',.128)
 for(let j=0;j<21;j++)wall(0,.22+j*.098,W*.31,.022,'bab7ad',.146)
 bar(0,2.39,W*.43,.676,'cec7b6')
})
frontage28(11689,'창인동1가 17-1',[1],g=>{
 const {W,H,wall,glass,bar,label,doors}=g
 wall(0,0,W,H,'e7e4dc')
 for(let y of [4.21,8.18,12.06])glass(0,W-.68,y,y+2.32,7,'d4d4c9','596780')
 bar(0,6.84,W-.24,1.07,'304375')
 glass(0,W-.38,.14,2.67,7)
 doors(0,.14,1.68)
 for(const k of [-1,1])bar(k*1.06,.08,.197,2.66,'c8793b')
 bar(0,2.76,W-.12,1.012,'323d6b')
 label('솜리약국',.3*W,2.93,W*.318,.635,'#f4f6fb')
 wall(.369*W,.34,1.06,1.51,'efe8e2',.173)
 label('약',.369*W,.59,.9,.94,'#ad2a31')
})
frontage28(11694,'창인동1가 18-2',[1],g=>{
 const {W,H,wall,bar,glass,doors}=g
 // Uppermost storey is outside the street photo.
 const h=Math.min(H,15.32)
 wall(0,0,W,h,'565656')
 for(let j=1;j<10;j++)wall(W*(j/10-.5),0,.021,h,'484644',.078)
 for(let y=.59;y<h;y+=.59)wall(0,y,W,.016,'454546',.079)
 for(let y of [4.43,8.53,12.63])glass(0,W-.47,y,y+1.92,6,'bfc0b9','52626a')
 glass(-.106*W,W*.62,.11,2.51,5,'242222','313537')
 doors(-.146*W,.14,1.87,'333539')
 bar(-.346*W,2.68,.97,.916,'eae6df')
 wall(-.346*W,2.82,.091,.638,'af3939',.198)
})
frontage28(11695,'창인동1가 18-7',[5],g=>{
 const {W,H,wall,glass,bar,label}=g
 wall(0,0,W,H,'dcd7ce')
 for(let y of [4.25,8.15])glass(0,W-.32,y,y+2.08,5,'988978','39464e')
 glass(W*.181,W*.52,.13,2.62,3)
 bar(W*.18,2.8,W*.541,.896,'e6e5de')
 label('코지마트',W*.18,2.93,W*.485,.564,'#276741')
 bar(0,6.39,W-.21,1.09,'2b437b')
 wall(.17*W,6.4,W*.42,1.065,'9e3942',.193)
 label('PC',W*.17,6.57,W*.232,.62,'#eeeade')
})
frontage28(11693,'창인동1가 18-1',[1],g=>{
 const {W,H,wall,glass,bar,doors,label}=g
 wall(0,0,W,H,'d5aa69')
 for(const u of [-W*.248,W*.248])for(const y of [4.42,8.21,12.02])
   glass(u,W*.362,y,y+2.07,3,'e0d6ba','57707a')
 for(const [y,c,title,ink] of [[6.92,'eae6df','스타키보청기','#27354b'],[10.71,'354c77','바른슬링운동센터','#f1f4f8']]){
   bar(0,y,W-.26,.972,c)
   label(title,0,y+.16,W*.75,.63,ink)
 }
 wall(0,0,W,3.95,'343638',.089)
 for(const u of [-.289,.289])glass(u*W,W*.355,.84,2.91,3)
 glass(0,W*.174,.1,2.84,1)
 doors(0,.1,1.42,'55534d')
 for(let j=0;j<4;j++)bar(0,.04+.12*j,1.59,.108,'767471',.41-j*.057)
})
frontage28(11708,'창인동1가 23-4',[1],g=>{
 const {W,H,wall,glass,bar,label,doors}=g
 const top=Math.min(H,5.07)
 wall(0,0,W,top,'262625')
 glass(0,W-.59,.12,2.59,5,'2a2925','433c35')
 doors(0,.12,1.06,'282726')
 bar(0,2.78,W-.28,1.24,'31261e')
 for(let i=0;i<3;i++)wall((i-1)*W*.28,2.906,W*.267,.917,['9e5836','804730','9d4635'][i],.192)
 label('일등닭갈비',W*.184,4.17,W*.473,.524,'#efbc41')
 label('떡볶이',-W*.223,4.17,W*.31,.524,'#e97043')
})
