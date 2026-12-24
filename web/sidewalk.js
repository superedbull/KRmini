const outings=[],sunShades=[brick,busTeal,steel,cream,red],sage=paint('6c8b49'),bark=paint('68533c')
function populateFronts(){
 for(let p of panels){
  if(p.apt||p.fl!==1)continue
  let angle=Math.atan2(p.dz,p.dx),id=p.idStore,at=(t,u)=>[p.x+p.dx*t+p.dz*u,p.z+p.dz*t-p.dx*u]
  if(p.w>4&&(id%3!==0||hypot(p.x+1361,p.z-611)<55)){
   outings.push({p,angle,at,phase:hashText(p.txt)%27,size:.90+.012*(id%13),col:peopleColors[id%peopleColors.length],index:id})
  }
  if(p.w>=5.5&&id%3!==1){
   let [x,z]=at(p.w*.39,.53),y=altitude(x,z)
   box(x,y-.03,z,.55,.52,.55,slate,angle,.74,.74,soil)
   spire(x,y+.50,z,.42,.87,sage,9,.22,.29)
   spire(x+.05,y+.68,z,.33,.72,leaves[id%5],7)
  }
  if(p.w>5&&id%3===1&&p.category==='음식'){
   let [x,z]=at(0,.6),y=p.y+p.h*(.5-p.head)
   let w=p.w*.92
   for(let i=0;i<9;i++){
    let col=i%2?cream:sunShades[id%5],q=w*((i+.5)/9-.5)
    let [a,b]=at(q,1)
    let A=(u,r,v)=>[a+u*p.dx+r*p.dz,y+v,b+u*p.dz-r*p.dx]
    quad(A(-w/18,-.8,-.1),A(w/18,-.8,-.1),A(w/18,.3,-.4),A(-w/18,.3,-.4),col)
    quad(A(-w/18,.3,-.4),A(w/18,.3,-.4),A(w/18,.3,-.57),A(-w/18,.3,-.57),col)
   }
  }
 }
}
function errands(){
 if(!eye&&scale<2.9)return
 for(let o of cameraRows(outings,20,136)){
  let {at,p,angle,phase,size,col,index}=o
  let d=hypot(p.x-centerX,p.z-centerZ)
  if(d>(eye?124:width/scale*.66)||!showObject(p.x,p.z,6))continue
  let t=(simTime+phase)%24,dir=t<12?1:-1,t1=t%12
  let progress=clamp(t1/8.7,0,1),stop=smooth(clamp((t1-8.35)/.5,0,1))*smooth(clamp((12-t1)/.43,0,1))
  let span=clamp(p.w*.84,3.4,8.3),u=(progress-.5)*span*dir
  let [x,z]=at(u,1.56+.13*sin(t)+.32*(index%3)-stop*.51)
  person(x,z,angle+(dir<0?PI:0)+dir*stop*PI/2,progress*span*5.5+phase,col,size,false,stop)
  if(index%7===0){
   let [u,v]=at(p.w*.28,.88)
   person(u,v,angle-PI/2+.11*sin(t),0,peopleColors[(index+4)%12],1.02,false,1)
  }
 }
}
