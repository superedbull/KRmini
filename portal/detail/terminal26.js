// One common intercity/express terminal since 2023. Keep the seven tenancy
// keys searchable and leave the central entrance clear. See audit/terminal26.md.
function terminalAt26(e,u,d,y){
 return [e.x+e.dx*u+e.dz*d,y,e.z+e.dz*u-e.dx*d]
}
function terminalGround26(e,u,d){
 const [x,_,z]=terminalAt26(e,u,d,0)
 return altitude(x,z)
}
function terminalBase26(e,Y){
 return max(Y,...[-26,-18,-9,0,9,18,26].map(u=>terminalGround26(e,u,1.05)))
}
function terminalShop26(meta,e,k,Y){
 const w=e.l*.42/(k<4?4:3)
 const u=k<4?e.l*.49-(k+.5)*w:-e.l*.07-(k-3.5)*w
 board(e,u,terminalBase26(e,Y)+2.782,w*.869,.662,.278,
       {...meta,terminal26:true,siteText:meta.txt,ink:k===1?'#efc150':'#f7e9c9'})
}
function terminal26(face,b,i,Y){
 const ink='26313a',frame='464e55',steel='bdc4c3',trim='e3572f',glass='365363'
 const H=b[4]
 for(const j of [1,3]){
  const e=sectionOf(face,j),W=e.l
  const wall=(u,y,w,h,c,d=.072)=>surface(e,u,y,w,h,swatch(c),d)
  const bar=(u,y,w,h,d,c,z=.08)=>normalStrip(e,u,y,w,h,d,swatch(c),z)
  const sign=(siteText,u,y,w,h,d,color,bg)=>board(e,u,y,w,h,d,{siteText,index:i,ink:color,terminal26:true,bg})
  const foot=(u,d)=>terminalGround26(e,u,d)
  const at=(u,d,y)=>terminalAt26(e,u,d,y)
  const roof=Y+H
  const floor=j===1?terminalBase26(e,Y):foot(0,1)
  const base=min(Y,foot(-W/2,0),foot(W/2,0),floor)-.38
  wall(0,base,W,roof-base,j===1?'d4d9d9':'c8c8bc')
  // Roof coping, street-level dark band, grey panel joints.
  bar(0,roof-.176,W,.176,.14,j===1?trim:frame)
  if(j===1){
   const lower=floor+5.79,span=roof-lower
   for(let n=1;n<23;n++)wall(W*(n/23-.5),lower,.023,span,'97a4a8',.085)
   for(let n=1;n<8;n++)wall(0,lower+span*n/8,W,.027,'97a4a8',.086)
   wall(0,base,W,lower-base,ink,.099)
   for(let k=0;k<7;k++){
    const w=W*.42/(k<4?4:3),u=k<4?W*.49-(k+.5)*w:-W*.07-(k-3.5)*w
    const ground=foot(u,.16)
    wall(u,base,w-.134,floor+2.555-base,glass,.118)
    wall(u,ground+.32,w-.16,.22,steel,.14)
    wall(u,ground+.61,w-.16,.049,'d9dfdb',.14)
    for(const side of [-1,1]){
     wall(u+side*w*.24,base,.069,floor+2.59-base,ink,.14)
     bar(u+side*(w*.5-.055),base,.101,floor+3.678-base,.095,frame,.123)
    }
   }
   const entry=W*.138,level=foot(0,.22)
   for(let n=0;n<6;n++){
    const u=entry*((n+.5)/6-.5)
    wall(u,base,entry/6-.06,floor+2.607-base,'3d626a',.175)
    wall(u,level+.8,entry/6-.06,.058,'d8c39a',.19)
    bar(u+(n%2?-1:1)*.471,level+.72,.05,.79,.092,'e5c590',.173)
   }
   bar(0,floor+2.708,entry,.838,.255,'21496a')
   sign('출입구',0,floor+2.783,3.61,.669,.365,'#f1f5ee')
   bar(0,floor+3.629,W,.143,1.03,frame)
   bar(0,floor+3.654,W,.061,.055,'d8d7cf',1.06)
   for(let n=0;n<25;n++){
    const u=W*((n+.5)/25-.5)
    wall(u,floor+3.792,W/25-.066,1.956,n%3?ink:'334650',.118)
    if(n%3===1){
     bar(u,floor+3.782,.921,.821,.431,'ced1c7')
     wall(u+.055,floor+3.874,.624,.619,'717a77',.528)
     for(let q=0;q<5;q++)wall(u+.055,floor+3.94+q*.111,.615,.027,steel,.549)
    }
   }
   bar(0,lower-.07,W,.124,.165,trim)
   // The V bands are real diagonal quads, not stepped horizontal decals.
   for(const s of [-1,1]){
    for(let n=0;n<2;n++){
     const y=lower+span*(n?.614:.226),w=W*(n?.144:.211),u=s*(W*.425-w/2)
     wall(u,y,w,span*.152,ink,.108)
     wall(u,y+span*.026,w,span*.109,'344550',.123)
     for(let q=0;q<8;q++)wall(u+w*((q+.5)/8-.5),y,.055,span*.147,ink,.132)
     wall(u,y+span*.149,w,.122,n?frame:trim,.138)
    }
    const bottom=s*W*.148,top=s*W*.309
    const ribbon=(l,r,d,c)=>quad(at(bottom+r,d,lower),at(top+r,d,roof-.07),
     at(top+l,d,roof-.07),at(bottom+l,d,lower),swatch(c),1,-1)
    ribbon(-.828,.828,.174,ink)
    for(let n=-3;n<=3;n++)ribbon(n*.232-.016,n*.232+.016,.188,frame)
    wall(s*W*.404,roof-1.681,W*.192,1.681,ink,.169)
   }
   sign('익산시외고속버스터미널',0,lower+span*.47,W*.301,span*.159,.236,'#264566')
   sign('IKSAN BUS TERMINAL',0,lower+span*.363,W*.197,span*.093,.237,'#263944')
   sign('문화터미널',-W*.105,lower+span*.639,W*.092,span*.076,.237,'#8c5e43')
   continue
  }
  // Rear loading apron. Keep the roof and fascia well clear of Mokcheon-ro.
  const width=48,step=width/10,beam=floor+4.94
  wall(0,base,W,beam-base,'567682',.089)
  bar(0,beam,width+.65,.208,4.75,'bab9aa')
  bar(0,beam-.165,width+.72,.393,.131,'858879',4.75)
  for(let n=0;n<=10;n++){
   const u=width/2-n*step
   bar(u,base,.184,beam-base,.174,'d0cdbf')
   bar(u,beam-.226,.142,.226,4.646,'777769')
   bar(u,beam+.209,.063,.048,4.674,'929185')
   if(n===10)continue
   const c=u-step/2,y=foot(c,.14)
   wall(c,y+.29,step-.21,1.006,'b0c6c7',.132)
   wall(c,y+1.38,step-.211,.072,'cbcac1',.143)
   wall(c,base,.111,beam-base,steel,.157)
   wall(c,y+2.702,step-.21,.117,'c3c1b4',.154)
   bar(c,beam-.63,.07,.59,.06,frame,3.32)
   bar(c,beam-1.343,1.21,.825,.112,'f0eddb',3.291)
   sign(String(n+1),c,beam-1.261,.74,.682,3.431,'#ffffff','#28685e')
   // Follow the active relief at every tile corner instead of floating a rigid slab.
   const point=(v,d,h)=>at(v,d,foot(v,d)+h)
   const tile=(l,r,d,D,h,color)=>quad(point(l,d,h),point(r,d,h),point(r,D,h),point(l,D,h),swatch(color))
   for(let k=0;k<4;k++)tile(u-step+.018,u-.018,k*.694+.177,(k+1)*.694+.161,.127,k%2?'c8bdb1':'b29b89')
   tile(u-.093,u+.041,3.01,8.65,.128,'f1ede1')
   tile(c-1.792,c+1.792,3.41,3.621,.123,'f0eee9')
   bar(c,beam+.831,step-.11,1.262,.107,frame)
   wall(c,beam+.919,step-.29,1.045,glass,.195)
   wall(c,beam+.924,.067,1.05,steel,.21)
  }
  sign('승차장',0,beam-.117,3.7,.295,4.912,'#ffffff','#385d59')
 }
}
shopModel25.set(13947,{walls:new Set([1,3]),draw:terminal26})
