// Evaluate a small number of positions only for the selected frontage.
// The display keys remain source IDs, even after suppressing duplicate lots.
function stand36(i,record){
 if(i<0||roadReviewHolds.has(i)||!record.edges.size)return null
 const b=D.buildings[i],j=[...record.edges][0],k=(j+1)%b[13],a=b[8]
 const f=sectionOf([[a[2*j],0,a[2*j+1]],[a[2*k],0,a[2*k+1]]],0)
 const depth=clamp(.83*f.l,6,19),h=roofs[i]-b[4]+min(3.5,b[4]*.49)
 const side=min(depth*.24,3.6)
 for(const d of [depth,depth+1.7,depth+3.6,depth*.73,depth*.52,3.35]){
  for(const u of [0,side,-side]){
   const x=f.x+f.dz*d+f.dx*u,z=f.z-f.dx*d+f.dz*u
   if(hitsLot(x,z,.38)||onRamp(x,z)||submerged(x,z)||!inIksan(x,z))continue
   if(laneDistance34(x,z)<.19||nearWait34(x,z,.85))continue
   const g=altitude(x,z),y=g+1.75
   if(!Number.isFinite(y+h)||abs(walkHeight(x,z,g)-g)>.15)continue
   const dist=hypot(u,d),n=ceil(dist/.42)
   let good=true
   for(let t=1;t<n;t++){
    const p=t/n,X=mix(x,f.x,p),Z=mix(z,f.z,p),Y=mix(y,h,p)
    if(altitude(X,Z)+.09>Y||hitsLot(X,Z,.075,Y)){good=false;break}
   }
   if(!good)continue
   return {x,z,y,agl:1.75,a:Math.atan2(f.x-x,z-f.z),e:Math.atan2(y-h,dist),
    zoom:clamp(.84*width*dist/(max(6.9,f.l)*max(.57*width,.84*heightPx)),.43,1.13)}
  }
 }
 return null
}
function streetLens36(arg,step,walking){
 const row=frontageRuns[arg]?.[step],btn=$('lens36')
 if(!row||!btn)return false
 const v=stand36(...row)
 btn.hidden=!v
 if(!v)return false
 const key='road-'+arg+'-'+step
 btn.textContent=walking?'위에서':'눈높이'
 btn.setAttribute('aria-pressed',String(walking))
 btn.onclick=()=>goTrip(key,!walking)
 if(walking){
  enterMode('walk')
  Object.assign(eye,v,{road36:true,facadeView:{x:v.x,z:v.z,a:v.a}})
  originPos=[v.x,v.z];walkTag=row[1].address||row[1].street
  $('roadStep').hidden=false;$('hops').hidden=true
  tick(0);prepareCamera();dirty=true
 }
 return true
}
