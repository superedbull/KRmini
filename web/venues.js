// Fixed facades around Muwang-ro. The DT envelope is a visual estimate.
const pearl=paint('f0efe7'),glaze=paint('31535b'),pineGlass=paint('35615e'),wineRed=paint('bc2029'),ivoryMetal=paint('d5d5d2'),ochreMetal=paint('bc9d69'),charred=paint('2a2727'),redNeon=paint('fe3b30'),arches=paint('ffc325')
function venueArt(g,key,fill,text){
 if(key.startsWith('med/'))return healthArt(g,key.slice(4),fill,text)
 if(['rose','vertical','entry','inscription'].includes(key)){madongArt(g,key,fill,text);return}
 const say=(s,col='#fff',h=.76,w=.96)=>text(s,.5,.49,w,h,col)
 if(key==='예안교회'){g.clearRect(0,0,1,1);say(key,'#ffdf9b',.77)}
 else if(key==='gold'){
  fill(0,0,1,1,'#b7181b')
  g.lineWidth=.122;g.strokeStyle='#ffc400';g.beginPath();g.moveTo(.09,.84);g.bezierCurveTo(.12,-.08,.50,-.08,.50,.76);g.bezierCurveTo(.50,-.08,.88,-.08,.91,.84);g.stroke()
 }else if(key==='Mc'){fill(0,0,1,1,'#282728');say("McDonald’s",'white',.80)}
 else if(key==='Home'){
  fill(0,0,1,1,'#edece6');text('Home',.356,.51,.682,.83,'#d41523');text('plus',.786,.57,.356,.64,'#d41523')
 }else if(key==='롯데마트'){
  fill(0,0,1,1,'#faf9f5');text(key,.567,.52,.802,.77,'#d41822')
  g.save();g.scale(.213,1);g.beginPath();g.ellipse(.43,.49,.31,.362,.52,0,TAU);g.strokeStyle='#d41822';g.lineWidth=.083;g.stroke();g.restore()
 }else if(key==='CGV'){
  fill(0,0,1,1,'#ced1ce');say('CGV','#d81821',.83)
  g.beginPath();g.ellipse(.934,.107,.05,.095,0,0,TAU);g.fillStyle='#ee9827';g.fill()
 }else if(key==='clock'){
  fill(0,0,1,1,'#eae9e2')
  g.translate(.5,.5);g.strokeStyle='#2d3131';g.lineWidth=.044;g.beginPath();g.arc(0,0,.466,0,TAU);g.stroke()
  for(let i=0;i<12;i++){fill(-.013,-.412,.026,.078,'#393632');g.rotate(PI/6)}
  g.beginPath();g.moveTo(-.191,-.108);g.lineTo(0,0);g.lineTo(.233,-.177);g.stroke()
 }else if(key==='KB'){fill(0,0,1,1,'#ddd7ce');text('✳',.09,.46,.16,.91,'#f3aa09');text('KB국민은행',.578,.51,.816,.68,'#372f27')}
 else if(key==='Shinhan'){fill(0,0,1,1,'#123a8c');say('●  신한은행','white',.63)}
 else {fill(0,0,1,1,key==='LOTTE MART'?'#be1c27':'#3b4247');say(key,'#fff',.68)}
}
function venueModel(i,face,y,h){
 const mc=i===dtShop,home=i===6142,mart=i===6158,cgv=i===3553,base=y-h
 const b=D.buildings[i]
 for(let j=0;j<face.length;j++){
  let e=sectionOf(face,j),w=e.l
  if(w<.35)continue
  // Reduce the depth of projections only at tight service-lane elevations.
  const limitDepth=home&&j===1?1.08:home&&j===3||mart&&j===2||cgv&&(j===4||j===5)?.38:cgv&&[0,6,11].includes(j)?.96:4
  const panel=(u,v,l,H,m,d=.12)=>segmentPanel(e,u,base+v,l,H,m,d)
  const bar=(u,v,l,H,m,d=.28,o=.01)=>normalStrip(e,u,base+v,l,H,min(d,limitDepth-min(o,limitDepth*.48)),m,min(o,limitDepth*.48),pearl)
  const sign=(u,v,l,H,txt,d=.58)=>board(e,u,base+v,l,H,min(d,limitDepth+.038),{index:i,venue:txt})
  function glasswork(u,v,l,H,N,m,step=1.6){
   panel(u,v,l,H,m,.165)
   let cols=max(1,round(l/step))
   for(let k=0;k<=cols;k++){
    let x=u+l*(k/cols-.5)
    if(k<cols&&k%3===0)panel(x+l/cols*.5,v,l/cols,H,azureGlass[k%8],.179)
    panel(x,v,.079,H,mc?charred:ivoryMetal,.20)
   }
   for(let k=0;k<=N;k++){
    let top=v+H*k/N
    bar(u,top-.084,l,.168,mc?charred:aluminium,.286)
    if(k<N)panel(u,top+.67*H/N,l,.075,mc?black:silverPaint,.23)
   }
  }
  bar(0,h-.16,w,.53,pearl,.34,-.13)
  panel(0,-.53,w,h+.35,mc?charred:cgv?ivoryMetal:pearl,.03)
  if(mc){
   let front=j===0
   glasswork(0,.12,w,8.4,2,charred,1.56)
   if(!front){
    panel(-w*.212,.02,w*.51,8.86,walnut,.34)
    for(let n=0;n<22;n++)panel(-w*.46+n*w*.022,.02,.065,8.86,charred,.36)
    sign(-w*.206,5.9,2.25,2.25,'gold')
   }
   bar(0,4.04,w,1.39,charred,.58);bar(0,3.86,w+.15,.195,pearl,1.1)
   bar(0,8.39,w+.25,.245,pearl,.84);bar(0,8.63,w,.81,charred,.32)
   sign(front?0:w*.11,4.11,front?10.9:9.4,1.25,'Mc',.616)
   if(front){
    bar(-9.94,0,4.19,10.28,charred,.69);sign(-9.94,6.3,2.53,2.53,'gold',.72)
    bar(2.38,.07,.167,3.87,slate,.48);bar(5.49,.07,.167,3.87,slate,.48)
   }
  }else if(home){
   if(w<11)continue
   let right=j===0
   for(let t=5;t<h;t+=3.6)panel(0,t,w,.053,silverPaint,.075)
   for(let t=2.8;t<w;t+=4.8)panel(t-w/2,0,.035,h-.21,silverPaint,.078)
   glasswork(0,0,w,5.8,1,glaze)
   bar(0,5.22,w,1.05,wineRed,1.92)
   for(let q=-w/2+.83;q<w/2;q+=7.5)bar(q,-.22,.94,5.5,wineRed,.98,.49)
   if(right){
    glasswork(w*.232,6.35,w*.418,h-7.86,7,glaze,1.72)
    for(let k=0;k<=6;k++)bar(w*(.022+k*.07),6.31,1.64,h-7.22,pearl,.66)
    sign(w*.462,h-8.53,5.56,5.56,'clock')
    sign(-w*.248,h-10.31,w*.349,6.28,'Home')
    bar(.25,4.76,23,1.97,wineRed,2.94)
   }else if(w>30)sign(0,h-9.55,24,5.41,'Home')
  }else if(mart){
   if(w<9)continue
   for(let n=0;n<4;n++){
    let v=5.39+n*4.58
    glasswork(0,v,w,2.93,1,pineGlass,1.22)
    bar(0,v-.32,w,.36,pearl,.56)
   }
   glasswork(0,.05,w,4.6,1,glaze)
   bar(0,4.21,w,.727,pearl,2.1)
   if(w>22){
    let u=j===5?w*.346:0
    bar(u,-.38,w*.188,h+1.59,wineRed,.63)
    bar(u,h-5.62,min(26,w*.82),7.56,white,1.16)
    sign(u,h-5.09,min(24,w*.78),5.91,'롯데마트',1.23)
    bar(u,3.59,min(w,16.2),1.612,wineRed,2.32)
    sign(u,3.62,min(14,w*.8),1.53,'LOTTE MART',2.386)
   }
  }else if(cgv){
   if(w<1)continue
   glasswork(0,0,w,12.89,3,pineGlass)
   for(let u=-w*.5;u<w*.5;u+=2.23)panel(u,13,.073,h-15,silverPaint)
   for(let v=12.9;v<h;v+=1.82)panel(0,v,w,.098,silverPaint)
   glasswork(0,h-3.25,w,3,1,glaze)
   bar(0,h+.68,w,1.01,aluminium,1.45)
   let cols=max(1,round(w/5.45))
   for(let n=0;n<=cols;n++){
    let u=w*(n/cols-.5)
    bar(u,h-3,.215,4.48,pearl,.47)
    bar(u,0,.365,9.21,ochreMetal,.57)
    if(n<cols){
     for(let s of [-1,1]){
      let roof=(du,dv)=>[e.x+(u+w/cols*(.5+du*s))*e.dx+e.dz*min(.61,limitDepth),base+dv,e.z+(u+w/cols*(.5+du*s))*e.dz-e.dx*min(.61,limitDepth)]
      quad(roof(0,12.08),roof(.5,8.96),roof(.5,9.49),roof(0,12.65),ochreMetal)
     }
    }
   }
   if(j===9){
    for(let s of [-1,1]){
     panel(s*14,13,2.78,h-16.42,glaze,.14)
     for(let k=0;k<8;k++)panel(s*14-1.29+k*.36,13,.11,h-16.42,silverPaint,.17)
     sign(s*22.4,h-10.7,10.4,5.63,'CGV')
    }
    sign(17.8,3.48,17.17,2.39,'KB',.68);sign(-18.7,3.32,15,2.11,'Shinhan',.68)
    bar(0,4.62,13.5,.92,charred,2.55);sign(0,4.66,9,.84,'CGV',2.58)
   }else if(j===4||j===11)sign(0,h-10,10.3,5,'CGV')
  }
 }
 for(let q=0;q<(mc?2:6);q++){
  let x=b[2]+(q%3-1)*(mc?3.2:5.6),z=b[3]+(q<3?-1:1)*2.6
  box(x,y,z,mc?2.3:4.55,mc?.91:1.76,3.15,silverPaint,b[12])
  box(x,y+(mc?.91:1.76),z,1.87,.11,1.84,slate,b[12])
 }
 if(mc){
  let x=-1139.09,z=410.33,Y=altitude(x,z)
  box(x,Y,z,.469,11.8,.47,inkStone)
  for(let side of [-1,1])board({x,z,dx:side,dz:0},0,Y+9.41,3.8,3.8,.27,{index:i,venue:'gold'})
  box(x,Y+9.35,z,3.85,3.89,.49,wineRed)
 }
}
// One closed metal profile. The crossbar is horizontal in the world and never turns with the camera.
function towerCross(x,y,z,a,h,span,bar,depth,face,edge,power){
 const bx=cos(a),bz=sin(a),b=bar*.5,r=span*.5,lo=h*.675-b,hi=lo+bar
 const outline=[[-b,0],[b,0],[b,lo],[r,lo],[r,hi],[b,hi],[b,h],[-b,h],[-b,hi],[-r,hi],[-r,lo],[-b,lo]]
 function at([u,v],w){return [x+u*bx-w*bz,y+v,z+u*bz+w*bx]}
 const back=outline.map(p=>at(p,-depth/2)),front=outline.map(p=>at(p,depth/2))
 // Both faces share their edge vertices. No intersecting boxes or gaps under the arms.
 const old=glow
 glow=power*.58
 for(let i=0;i<outline.length;i++){
  let j=(i+1)%outline.length
  quad(back[i],back[j],front[j],front[i],edge,1,1)
 }
 glow=power
 for(let f of [front,back]){
  for(let [i,j,k,l] of [[0,1,2,11],[2,3,4,5],[11,2,5,8],[5,6,7,8],[8,9,10,11]]){
   quad(f[i],f[j],f[k],f[l],face,1,f===front?1:-1)
  }
 }
 glow=old
}
function steeple(i,face,y){
 const b=D.buildings[i],t=b[1].replace(/대한예수교장로회|기독교대한성결교회/g,'').trim()
 if(!t.includes('교회')||/주택|교육|사택|복지|부속|주차|창고|유치원|어린이집|숙소/.test(t)||b[4]<4||b[11]<4)return
 if(i===6575)yean(sectionOf(face,14),y-b[4],b[4])
 const e=face.map((p,j)=>sectionOf(face,j)).sort((a,b)=>b.l-a.l)[0],u=e.l*.26,l=clamp(b[4]*.16,1.35,3.85),x=e.x+u*e.dx-e.dz*l,z=e.z+u*e.dz+e.dx*l
 box(x,y-.28,z,l,l*1.55,l,creamAsh,e.a)
 box(x,y+l*1.18,z,l+.24,.24,l+.24,slate,e.a)
 const crossHeight=max(2.24,l*1.24)
 box(x,y+l*1.42,z,.32,l*.16,.32,inkStone,e.a)
 towerCross(x,y+l*1.53,z,i===6575?sectionOf(face,14).a:e.a,crossHeight,crossHeight*.648,crossHeight*.064,crossHeight*.042,redNeon,wineRed,.94)
 let w=min(e.l*.8,16),h=min(2.22,b[4]*.26)
 normalStrip(e,0,y-h-.48,w,h,.25,inkStone)
 if(i!==6575)board(e,0,y-h-.48,w,h,.30,{index:i,venue:t})
}
