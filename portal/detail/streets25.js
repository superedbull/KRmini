// Only replace the documented street elevations. Roof heights, rear walls,
// neighbouring tenants and addresses stay in the source model.
const shopModel25=new Map()
const sw25=['e7e9e8','f7f6f1','a8b3b7','74888f','2e5562','54808e','172e36','8a1942','9d123e','383f48','93b5c0','2e6b80'].map(swatch)
function elevation25(i,lot,walls,paint){
 const b=D.buildings[i]
 if(b[14]!==lot)throw Error('점포 지번 확인 '+lot)
 shopModel25.set(i,{walls:new Set(walls),draw(face,b,i,Y){
  for(const j of walls){
   const e=sectionOf(face,j),W=e.l,H=b[4]
   const slab=(u,y,w,h,c,d=.052)=>surface(e,u,Y+y,w,h,sw25[c],d)
   const beam=(u,y,w,h,c,depth=.093)=>normalStrip(e,u,Y+y,w,h,depth,sw25[c],.067)
   const sign=(title,u,y,w,h,ink='#212c31',bg)=>board(e,u,Y+y,w,h,.196,{siteText:title,index:i,ink,bg,study25:true})
   function curtain(u,y,w,h,cols,entry=-1){
    const D=w/cols
    for(let n=0;n<cols;n++){
     const du=u-w/2+(n+.5)*D
     slab(du,y,D,h,(n%5===2||n%5===3)?4:5)
     slab(du,y+h*.67,D,h*.33,10,.061)
     slab(du,y+.04,D,h*.17,6,.063)
     slab(du-D/2+.027,y,.064,h,6,.081)
     if(n===entry){
      const door=min(D-.08,3.8),top=min(h,2.96)
      slab(du,y,door,top,6,.076)
      for(const side of [-1,1]){
       slab(du+side*door*.249,y+.083,door*.474,top-.18,4,.085)
       slab(du+side*.109,y+.81,.046,.61,1,.099)
      }
      beam(du,y+top-.11,door,.11,3)
     }
    }
    slab(u,y+h*.659,w,.081,6,.091)
    beam(u,y+h-.104,w,.109,2)
   }
   paint({j,slab,beam,sign,curtain,W,H})
  }
 }})
}
if(!CITY_S25){
 elevation25(2274,'신동 120-22',[0,3],({j,slab,beam,sign,curtain,W,H})=>{
  const cap=H*.17
  curtain(0,0,W,H*.423,j===0?11:5,j===0?5:-1)
  curtain(0,H*.423,W,H*.407,j===0?11:5)
  slab(0,H-cap,W,cap,1)
  beam(0,H-.11,W,.12,9)
  for(let n=1;n<W/2;n++)slab(n*2-W/2,H-cap,.028,cap-.13,2,.069)
  sign('LG전자   BEST SHOP',j===0?W*.216:0,H-cap*.8,min(W*.9,11.6),cap*.58)
  slab((j===0?W*.216:0)+min(W*.9,11.6)*.52,H-cap*.73,.44,.71,8,.109)
 })
 elevation25(2295,'신동 139-6',[7,0,1,2,3],({j,slab,beam,sign,curtain,W,H})=>{
  const band=H*.41
  curtain(0,0,W,band,max(1,round(W/1.74)),j===1?1:-1)
  slab(0,band,W,H-band,0)
  for(let n=0;n<W/.93;n++)slab(.93*n-W/2+.02,band,.033,H-band,2,.083)
  beam(0,H-.075,W,.083,3)
  if(j===7)sign('SAMSUNG',-W*.28,H*.84,3.23,.44,'#546976')
 })
 elevation25(7338,'어양동 657-1',[2],({slab,beam,sign,curtain,W,H})=>{
  curtain(0,0,W,3.41,15,7)
  beam(0,3.4,W,1.12,7,.116)
  sign('LG전자    BEST SHOP  익산점',0,3.51,15.3,.88,'#ffffff')
  for(let n=0;n<4;n++)curtain(0,4.55+n*3.77,W,3.68,17)
  slab(0,H-3.11,W,3.11,0,.088)
 })
}else{
 elevation25(15625,'조양동 1504-1',[6,7,8],({j,slab,beam,sign,curtain,W,H})=>{
  slab(0,0,W,H,0)
  if(j===6){
   for(let n=0;n<3;n++)curtain(0,n*H*.24,W-.5,H*.24,4,n===0?1:-1)
   slab(0,H*.72,W-.5,H*.28,11,.082)
   sign('LG전자',0,H*.85,W*.64,1.37,'#ffffff')
  }else if(j===8){
   curtain(0,0,W,4.23,9,3)
   slab(0,4.2,W,5.52,1,.096)
   beam(0,4.2,W,.095,3)
   curtain(0,9.75,W,3.18,11)
   slab(0,12.99,W,3.21,1,.09)
   sign('LG전자    BEST SHOP',0,13.87,W*.79,1.52)
   for(let n=0;n<3;n++)curtain(0,16.21+n*1.16,W,1.13,15)
  }
 })
}
