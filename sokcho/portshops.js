// 대포항길 46·52 남측. Naver street panoramas, May 2024.
// Preserve each surveyed shell, including the bend at 46 and the setback
// at 52. Sign sizes, menu illustrations, roof rails and hidden faces are estimates.
const portShopIds=[18614,18625]
function drawPortShops(){
 const frame=swatch('192329'),concrete=swatch('aeafb0'),granite=swatch('d6d6d4')
 const vermilion=swatch('ed3234'),redCloth=swatch('c42130'),yellowBoard=swatch('ffdb36')
 const bluePane=['244467','315778','41658a','305479'].map(swatch)
 const awning=swatch('73677d'),chrome=swatch('cbd3d4')
 for(const i of portShopIds){
  const b=D.buildings[i],fish=i===18625,h=b[4],base=roofs[i]-h,a=b[8],t=b[9]
  const all=Array.from({length:a.length/2},(_,j)=>[a[j*2],roofs[i],a[j*2+1]])
  const face=all.slice(0,b[13]),cap=roofColors[F.roofs[i]]??grey
  join(face.map(([x,,z])=>[x,min(base-.15,altitude(x,z)-.35),z]),face,fish?granite:concrete)
  for(let k=0;k<t.length;k+=3)tri(all[t[k]],all[t[k+1]],all[t[k+2]],cap)
  // The two shopfronts face north. Positive u is east (left from the street).
  function front(j,k){
   const e=sectionOf([face[j],face[k]],0),w=e.l
   const [p,bar]=facadeKit(i,e,base)
   const pt=(u,v,d)=>[e.x+u*e.dx+d*e.dz,base+v,e.z+u*e.dz-d*e.dx]
   const text=(u,v,W,H,siteText,ink,d)=>board(e,u,base+v,W,H,d,{index:i,siteText,ink,venue:'shop'})
   function oval(u,v,rx,ry,d,col,n=12){
    const at=j=>pt(u+rx*cos(TAU*j/n),v+ry*sin(TAU*j/n),d)
    for(let j=1;j<n-1;j++)tri(at(0),at(j),at(j+1),col,1,-1)
   }
   function windows(u,v,W,H,n,doors=false){
    p(u,v,W,H,frame,.11)
    for(let m=0;m<n;m++){
     const length=W/n,x=u+(m+.5-n/2)*length
     p(x,v+.1,length-.115,H-.2,doors?storeGlass:bluePane[m%4],.14)
     p(x,v+H*.69,length-.11,H*.25,doors?swatch('526772'):bluePane[(m+1)%4],.157)
     if(doors&&m%2===0){
      p(x+length*.5-.15,v+.69,.042,.6,chrome,.2)
      p(x+length*.5+.15,v+.69,.042,.6,chrome,.2)
     }
    }
    p(u,v+H*.69,W,.077,frame,.18)
    bar(u,v-.065,W+.11,.09,chrome,.22)
    if(doors)p(u,v+.24,W,.042,chrome,.175)
   }
   function shade(u,v,W,col){
    const outer=1.34
    const l=u+W/2,r=u-W/2
    const top=[pt(l,v,.1),pt(l,v-.46,outer),pt(r,v-.46,outer),pt(r,v,.1)]
    quad(...top,col)
    quad(...top.map(([x,y,z])=>[x,y-.055,z]),col,.76,-1)
    bar(u,v-.74,W,.28,col,.075,outer-.06)
    for(let m=0;m<=ceil(W/2);m++){
     const x=l-W*m/ceil(W/2)
     stroke3(pt(x,v-.56,.13),pt(x,v-.5,outer),.028,chrome,4)
    }
   }
   function floorAt(u,d){
    const [x,,z]=pt(u,0,d)
    return altitude(x,z)-base
   }
   return {w,p,bar,text,windows,shade,oval,floorAt}
  }
  for(const j of fish?[0,5,6]:[0,8,9]){
   const e=sectionOf(face,j),[,bar,,curtain]=facadeKit(i,e,base)
   bar(0,h-.18,e.l,.2,fish?vermilion:granite,.22,-.12)
   if(fish)bar(0,5.15,e.l,.16,vermilion,.12)
   if(e.l>5)curtain(0,h-3.54,e.l*.56,1.78,round(e.l/2.2),1,2)
  }
  if(fish){
   // 52 · 진희회집. The eastern return is recessed by approximately 0.8 m.
   for(const [j,k] of [[1,2],[4,5]]){
    const {w,p,bar,text,windows,shade,oval,floorAt}=front(j,k)
    for(let u=1-w/2;u<w/2;u+=1.08)p(u,3.34,.024,h-3.38,concrete,.04)
    for(let v=5.5;v<h;v+=.76)p(0,v,w,.024,concrete,.044)
    bar(0,h-.23,w,.25,vermilion,.32,-.12)
    bar(0,5.15,w,.18,vermilion,.28)
    for(const v of [h+.27,h+.69])bar(0,v,w,.046,frame,.058,-.14)
    const n=round(w/1.48)
    for(let m=0;m<=n;m++)bar((w-.12)*(m/n-.5),h,.055,.73,frame,.067,-.15)
    windows(0,5.75,w-.72,2.83,n)
    windows(0,.09,w-.58,2.98,j===1?8:4,true)
    bar(0,3.48,w-.06,1.67,swatch('e7e7e5'),.242)
    if(j===1){
     // A circular red crest and grey metal letters on a light fascia.
     oval(3.96,4.32,.64,.64,.278,redCloth,24)
     oval(3.96,4.31,.41,.19,.299,white)
     oval(4.16,4.35,.049,.049,.325,redCloth,8)
     text(-.55,3.6,7.52,1.46,'진희회집','#596369',.29)
    }
    // Coloured plate motifs suggest the menu strip, without inventing items or prices.
    bar(0,2.95,w-.06,.54,white,.27)
    const cards=round(w/1.06)
    for(let m=0;m<cards;m++){
     const u=w*((m+.5)/cards-.5)
     p(u,3,w/cards-.084,.423,m%2?steel:frame,.295)
     oval(u,3.21,.37,.17,.313,cream,10)
     oval(u,3.21,.28,.122,.333,[swatch('d57a44'),swatch('bc4641'),swatch('6e994d')][m%3],8)
    }
    shade(0,2.99,w-.07,redCloth)
    if(j===4){
     // The tanks and their low stainless-steel stand sit behind the awning lip.
     const y=floorAt(.47,.8)
     bar(.47,y-.15,4.17,.71,steel,1.05,.16,chrome)
     for(let m=-1;m<=1;m++){
      const u=.47+m*1.38
      bar(u,y+.56,1.34,.88,swatch('268890'),1.02,.17,aqua)
      p(u,y+1.23,1.34,.116,swatch('71bfc9'),1.206)
      for(const v of [.55,1.405])bar(u,y+v,1.37,.061,chrome,1.06,.15)
      for(const side of [-1,1])p(u+.637*side,y+.56,.049,.855,chrome,1.226)
     }
    }
   }
  }else{
   // 46 · 충청도건어물할인마트. The shop folds around a change in bearing.
   for(const [j,k] of [[1,6],[6,8]]){
    const {w,p,bar,text,windows,shade,floorAt}=front(j,k)
    const stair=j===1?2.15:0,u=stair/2,W=w-stair
    bar(0,h-.21,w,.24,granite,.32,-.1)
    bar(0,5.35,w,.21,granite,.24)
    windows(u,6,W-.48,3.58,6)
    windows(u,.08,W-.4,3.27,6,true)
    bar(u,3.6,W-.04,1.75,yellowBoard,.29)
    bar(u,2.97,W-.04,.63,white,.295)
    shade(u,3.01,W-.05,awning)
    if(j===6){
     text(1.93,3.81,4.11,1.31,'충청도','#132e68',.334)
     text(-2.06,3.81,3.83,1.31,'건어물','#c11d26',.334)
     text(0,3.025,7.85,.509,'전통 수제젓갈','#c71622',.335)
    }else{
     text(2.14,3.81,5.89,1.31,'할인마트','#132e68',.334)
     text(-1.92,3.9,2.11,1.17,'젓갈','#bf1522',.334)
     const x=(stair-w)/2
     bar(x,.03,stair-.17,h-.32,granite,.09)
     for(const v of [.13,3.42,6.86])windows(x,v,1.44,2.72,2)
     bar(x,2.978,.83,.413,swatch('155297'),.246)
     text(x,3.004,.72,.355,'46','#ffffff',.282)
     const s=u-W/2+.77,y=floorAt(s,1)
     bar(s,y-.035,.94,1.805,frame,.27,.85)
     p(s,y+.19,.839,1.51,yellowBoard,1.14)
     text(s,y+.88,.79,.51,'건어물','#102b69',1.17)
     text(s,y+.38,.79,.45,'젓갈','#be1322',1.17)
    }
   }
  }
 }
}
