// Street-facing geometry and stepped apartment wings, in local metres.
const porcelain=paint('f3f1e9'),frostTrim=paint('dadbd7'),silverPaint=paint('b0b9bb'),inkStone=paint('494f53'),sill=paint('bebdb5'),walnut=paint('917967'),aluminium=paint('d7d6c9'),veil=paint('898b83')
const ochre=paint('ccaa72'),almond=paint('d8c198'),roseClay=paint('b38c79'),mistBlue=paint('9caaaf'),creamAsh=paint('e6e4db'),coolSlate=paint('67777b'),roofA=paint('829e95 829e95 829e95 e1ebee'),roofB=paint('769f86 769f86 769f86 deece7'),roofC=paint('91a8a7 91a8a7 91a8a7 e2e7eb')
const azureGlass=['243c47','3c515a','425862','334b5a','30424c','62777b','283943','567078','485859','7b8987','303e44','354752'].map(paint)
const accents=[silverPaint,walnut,roseClay,almond,veil,mistBlue,creamAsh],jambs=[paint('6a736c'),paint('727373'),paint('b9afa0')]
const modules=[],facadeTrees=[],treeInstances=[],fans=paint('929d9d'),fanBlack=paint('405056'),shaftShadow=paint('999d98')
function exposedEnd(e,upper){
 if(!upper)return true
 // Probe inside the lower wall to find podium edges that remain visible.
 let inside=false,x=e.x-.18*e.dz,z=e.z+.18*e.dx
 for(let j=0,k=upper.length-2;j<upper.length;k=j,j+=2){
  let a=upper[j],b=upper[j+1],c=upper[k],d=upper[k+1]
  if((z<b)!==(z<d)&&x<a+(z-b)*(c-a)/(d-b))inside=!inside
 }
 return !inside
}
let facadeRanges=[]
let detailPool=null,architecturalMesh=new Float32Array(0),focusKey='',meshRevision=0,apartCount=0
const hashUnit=n=>{let k=Math.imul(n^(n>>>16),0x45d9f3b);k=Math.imul(k^(k>>>16),0x45d9f3b);return ((k^(k>>>16))>>>0)/4294967296}
function normalStrip(e,u,y,w,h,d,m,out=0,top=m){
 if(e.reach&&d+out>e.reach){d=e.reach-out;if(d<.018)return}
 let c=out+d*.5
 box(e.x+u*e.dx+c*e.dz,y,e.z+u*e.dz-c*e.dx,w,h,d,m,e.a,w,d,top)
}
function segmentPanel(e,u,y,w,h,m,out=.04){
 let at=(du,v)=>[e.x+(u+du)*e.dx+out*e.dz,v,e.z+(u+du)*e.dz-out*e.dx]
 quad(at(w/2,y),at(w/2,y+h),at(-w/2,y+h),at(-w/2,y),m,1,-1)
}
function styleFor(b){
 let s=housing(b[1],b),t=b[1],v=hashText(s.title||b[14])
 s.ss=/쌍용아파트/.test(t);s.eco=t.includes('e편한세상');s.newer=b[6]===9&&!/주공|현대|우미/.test(t)
 s.wall=s.ss?creamAsh:s.eco?porcelain:[creamAsh,frostTrim,porcelain,facades[6]][v%4]
 s.band=s.ss?ochre:s.eco?almond:s.word?s.band:accents[v%accents.length]
 s.top=s.ss?roofB:s.eco?roofC:s.word?s.top:[roofA,roofB,roofC][v%3]
 if(s.ss){s.word='ss';s.title='쌍용';s.accent='#394443';s.bars=!['110','106','102'].includes(s.num)}
 if(s.eco){s.word='eco';s.title='e편한세상';s.accent='#525554'}
 if(!s.word)s.accent=['#455362','#564638','#704939','#494746'][v%4]
 const out=elevation(b,paintIdentity(b,s))
 if(t.startsWith('수도산코아루이지움 '))Object.assign(out,{name:'수도산코아루이지움',title:'코아루',newer:true})
 if(t.startsWith('익산풍경채어바니티 '))Object.assign(out,{name:'익산풍경채어바니티',title:'풍경채',urbanity:true,newer:true,wall:swatch('e8e4da'),band:swatch('725449'),foot:swatch('777477'),top:swatch('babcb6')})
 return out
}
// The three blocks face the church across Seonhwa-ro 53-gil.
// Panel arrays follow the lower south roof visible on the supplied aerial view.
function globalRoof(b,s,y,end){
 const x=b[2],z=b[3],first=s.num==='101'
 if(end===b[5]){
  let a=.74,u=x-4.5,v=z-6.7
  box(u,y-.04,v,5.1,2.95,4.22,porcelain,a)
  box(u,y+2.87,v,5.34,.23,4.48,frostTrim,a)
  box(u,y+3.1,v,3.68,.27,2.27,sill,a)
  for(let j=0;j<4;j++)box(u+.12,y+1.8+j*.12,v+2.85,1.96,.07,.09,coolSlate,a)
  return
 }
 const core=end===(first?13:16)
 let a=core?(first?-.17:.122):-.75
 let u=x+(core?(first?-1.9:-.3):13.6),v=z+(core?(first?8.6:8.35):-7.8)
 let cols=core?6:4,rows=core?4:3
 const w=1.01*cols,d=1.07*rows
 box(u,y+.02,v,w+.39,.23,d+.4,aluminium,a)
 for(let row=0;row<rows;row++)for(let col=0;col<cols;col++){
  const dx=(col-(cols-1)*.5)*1.01,dz=(row-(rows-1)*.5)*1.07
  box(u+cos(a)*dx-sin(a)*dz,y+.25,v+sin(a)*dx+cos(a)*dz,.95,.079,1.01,inkStone,a,.95,1.01,azureGlass[(col+row)%2?0:3])
 }
}
function apartment(i,b){
 let [,,x,z,h,f,,,,,len,dep,theta,n]=b,style=styleFor(b),ground=roofs[i]-h
 let defaultSection=[0,f,b[8],b[9]],split=b[17]||[defaultSection],pitch=h/f
 const studied=roofStudy(b,style)
 roofBuilt.delete(b)
 if(studied)style.top=studied.top
 let signs=[],seq=0
 for(let [start,end,a,t] of split){
  let y=ground+end*pitch,base=ground+start*pitch,H=y-base,top=[]
  for(let j=0;j<a.length;j+=2)top.push([a[j],y,a[j+1]])
  let count=b[17]?top.length:n,face=top.slice(0,count)
  const bottom=face.map(([u,_,v])=>[u,start?base-.015:min(y-.3,altitude(u,v)-.82),v])
  const sides=face.map((_,j)=>sectionOf(face,j))
  const more=split.length>1 && end<f, nextLevel=more?split.find(r=>r[0]===end)?.[2]:null
  for(let j=0;j<count;j++){
   let e=sides[j],k=(j+1)%count,w=e.l
   if(!start&&typeof CLEAR!=='undefined'&&CLEAR.frontage?.[i]?.[j])e.reach=CLEAR.frontage[i][j]
   const county=style.profile==='global'
   let head=county?(j===0||j===4&&count>=8):style.newer?(w>=7.8&&w<=15.1):abs(sin(e.a-theta))>.77&&w>3.3
   if(style.profile==='fore'){
    e.sail=j===(style.num==='104'?5:6)
    e.reverse=style.num==='101'||style.num==='103'
    head=j===({'101':7,'102':5,'103':5,'104':4})[style.num]
   }
   let blank=(head||w<2.55),front=style.ss?e.dx<-.6:e.dx<-.33||abs(e.dx)<.33&&e.dz<0
   glow=blank?0:-y;storeyPitch=blank?0:pitch
   quad(bottom[j],face[j],face[k],bottom[k],style.wall,.98,1)
   glow=0;storeyPitch=0
   if(w<.36)continue
   if(w>=1.15&&exposedEnd(e,nextLevel)){
    normalStrip(e,0,y-.055,w+.042,.54,.22,porcelain,-.16,white)
    segmentPanel(e,0,y-.23,w,.16,sill,.04)
    residenceCrown(e,y,style,front)
   }
   if(!start&&w>2.1)segmentPanel(e,0,base-.65,w,1.34,style.foot,.036)
   if(head&&county){
    // Each wing has one continuous end panel, even across a stepped roof.
    if(!start){
     let height=pitch*(j===0?f:(i===global101?13:i===global101+1?18:17))
     for(let side of [-1,1])normalStrip(e,w*side*.46,ground,w*.077,height,.185,style.band,.021)
     segmentPanel(e,0,ground,w*.84,height,silverPaint,.045)
     segmentPanel(e,0,ground,w*.821,height,style.wall,.062)
     for(let k=1;k<height/pitch;k++)segmentPanel(e,0,ground+k*pitch,w*.835,.033,silverPaint,.068)
     segmentPanel(e,0,ground,w*.86,pitch*3,style.foot,.074)
     signs.push({e,y:ground+height,base:ground,H:height,full:true})
    }
   }else if(head){
    if(style.urbanity)urbanityEnd(i,e,base,H,w,style)
    else if(style.gable==='e102'){
     const c=ends.e102
     const cap=exposedEnd(e,nextLevel),mark=cap?min(11.8,H*.68):0
     segmentPanel(e,0,base,w*.761,H-mark+.01,c.base,.077)
     for(let u of [-1,1])segmentPanel(e,u*w*.434,base,w*.091,H,c.trim,.094)
     for(let r=0;r<end-start;r+=2)for(let u of [-1,1])segmentPanel(e,u*w*.434,base+r*pitch,w*.098,.155,porcelain,.112)
     if(cap){
      segmentPanel(e,.066*w,y-mark*.741,w*.38,mark*.738,c.trim,.109)
      board(e,.066*w,y-mark*.716,w*.364,mark*.374,.164,{apt:true,index:i,style:{...style,part:'title'}})
     }
    }else if(style.gable){customEnd(i,e,base,H,w,style)}
    else if(style.ss){
     if(style.bars){
      segmentPanel(e,0,y-5.75,w*.86,2.13,ochre,.10)
      segmentPanel(e,0,y-6.92,w*.86,.72,roseClay,.10)
      segmentPanel(e,0,y-7.42,w*.86,.50,ochre,.10)
     }else for(let r of [-1,1])for(let v=0;v<2;v++)segmentPanel(e,r*w*.132,base+2.7+v*2.6,.95,.95,v?ochre:roseClay,.10)
    }else endFinish(e,base,H,w,style,end-start)
    if(w>5.1&&exposedEnd(e,nextLevel))signs.push({e,y,base,H,full:end===f})
   }
   if(!blank){
    let ss=style.ss,step=ss&&front?5.41:style.low?3.18:style.tower?3.42:front?4.11:3.32
    let bays=max(1,round(w/step)),pitchX=w/bays
    if(w>4.2){
     let foot=start?0:plinth(style,H,pitch)
     glow=-y;storeyPitch=pitch
     if(foot)segmentPanel(e,0,base,w,foot,style.foot,.084)
     for(let l=0;l<bays;l++){
      let m=bayPaint(style,l,bays,front)
      if(m!==style.wall)segmentPanel(e,(l+.5)*pitchX-w*.5,base+foot,pitchX,H-foot,m,.073)
     }
     glow=0;storeyPitch=0
     for(let l=0;l<=bays;l+=style.tower?2:3)normalStrip(e,l*pitchX-w*.5,base-.12,style.tower?.372:.235,H+.3,.245,porcelain,-.055)
    }
    if(!start&&w>5&&b[14]==='동산동 1139'&&e.dx<-.34){
     for(let k=0;k<=bays;k++)normalStrip(e,k*pitchX-w/2,base-.18,.47,pitch+.38,.49,swatch('777f88'))
     for(let level=1;level<=2;level++){
      let sillY=base+level*pitch+.21
      for(let dh of [0,.84])normalStrip(e,0,sillY+dh,w,.085,.1,porcelain,.51)
      for(let k=0;k<=bays*4;k++)normalStrip(e,k*pitchX/4-w/2,sillY,.044,.86,.064,porcelain,.51)
     }
    }
    modules.push({e,base,y,H,start,end,bays,pitch,i,style,front,code:seq++,phase:round((e.dx+1)*2+e.dz),ground,height:h})
   }
  }
  for(let j=0;j<t.length;j+=3)tri(top[t[j]],top[t[j+1]],top[t[j+2]],style.top,.94)
  if(style.profile==='golden'){
   goldenRoof(b,face,y,style.num)
  }else if(studied?.form==='ridge'){
   gableSurface(face,t,y,theta,studied.top)
  }else if(studied&&studied.groups!==null&&end===f){
   if(style.profile==='happy')inHwaDeck(b,face,y,style.num)
   const built=roofFurniture(face,y,studied)
   roofBuilt.set(b,(roofBuilt.get(b)||0)+built)
  }else if(style.profile==='global'){
   globalRoof(b,style,y,end)
  }else if(end===f){
   let c=face.reduce((a,p)=>[a[0]+p[0]/count,a[1]+p[2]/count],[0,0])
   let u=b[17]?c[0]:x,v=b[17]?c[1]:z
   let rooftop=(xx,zz,ww,dd,ht,a)=>{
    let fit=fitPenthouse(face,xx,zz,ww,dd,a)
    if(!fit)return
    ;[xx,zz,ww,dd]=fit
    if(style.low&&!style.ss)ht=1.36
    if(style.tower)ht=max(ht,3.34)
    box(xx,y-.1,zz,ww,ht,dd,style.wall,a,ww,dd,silverPaint)
    box(xx,y+ht-.3,zz,ww+.46,.33,dd+.46,porcelain,a,ww+.46,dd+.46,frostTrim)
    box(xx,y+ht+.02,zz,ww*.61,.35,dd*.54,coolSlate,a,ww*.61,dd*.54,sill)
    if(['eld','lh8','song'].includes(style.profile))box(xx,y+ht,zz,ww+.65,1.49,dd+.64,inkStone,a,ww*.67,.13,sill)
    if(!style.ss)for(let s of [-1,1]){
     let e={x:xx-s*sin(a)*dd*.5,z:zz+s*cos(a)*dd*.5,dx:-s*cos(a),dz:-s*sin(a),a}
     segmentPanel(e,0,y+ht*.43,ww*.69,ht*.32,inkStone,.035)
     for(let j=0;j<4;j++)segmentPanel(e,0,y+ht*(.47+j*.078),ww*.66,.048,veil,.055)
     normalStrip(e,0,y+ht*.76,ww*.76,.106,.28,aluminium)
    }
   }
   if(!b[17]&&len>29&&dep>5.4&&abs(sin(theta))<.95&&n<=36&&!style.newer){
    let towers=max(1,round(len/(style.ss?17:31)))
    // Derive centres from projected extents, since a GIS interior point need not be central.
    let c=cos(theta),s=sin(theta),a=face.map(p=>p[0]*c+p[2]*s),d=face.map(p=>-p[0]*s+p[2]*c)
    let along=(min(...a)+max(...a))/2,cross=(min(...d)+max(...d))/2
    for(let r=0;r<towers;r++){
     let q=along+(r-.5*(towers-1))*len/towers
     rooftop(q*c-cross*s,q*s+cross*c,style.ss?2.3:5,style.ss?1.72:3.55,style.ss?.87:2.62,theta)
    }
   }else{
    if(style.newer&&n>4){
     let wall=sides.slice().sort((p,q)=>q.l-p.l)[0];u=wall.x-wall.dz*4.1;v=wall.z+wall.dx*4.1;theta=wall.a
    }
    rooftop(u,v,style.newer?6.2:5,style.newer?4.5:4,style.newer?3.64:2.32,theta)
    if(style.newer){
     let s=sides.find(e=>e.l>15&&hypot(e.x-u,e.z-v)>8.5)
     if(s){
      let x=s.x-s.dz*2.68,z=s.z+s.dx*2.68
      const check=fitPenthouse(face,x,z,2.78,1.9,s.a)
      if(!check||check[2]!==2.78)continue
      ;[x,z]=check
      box(x,y-.06,z,2.78,.62,1.9,aluminium,s.a,2.78,1.9,frostTrim)
      for(let k of [-.63,.63])disk(x+s.dx*k,y+.59,z+s.dz*k,.49,.49,coolSlate,9)
     }
    }
   }
  }
 }
 if(style.gable||style.urbanity){apartCount++;return}
 if(!signs.length){
  let face=b[8].slice(0,n*2).reduce((a,_,j,t)=>{if(!(j%2))a.push([t[j],roofs[i],t[j+1]]);return a},[])
  let edge=face.map((_,j)=>sectionOf(face,j)).sort((p,q)=>q.l-p.l)[0]
  if(edge?.l>4.2)signs.push({e:edge,y:roofs[i],base:ground,H:h,edge:true})
 }
 signs.sort((a,b)=>b.y-a.y||b.e.l-a.e.l)
 let used=[]
 for(let {e,y,base,H,edge} of signs){
  if(used.some(q=>e.dx*q.dx+e.dz*q.dz>.77)||used.length>=3||H<4)continue
  if(!style.num&&style.mark==='digits')continue
  addressArt(i,e,base,H,style,edge)
  used.push(e)
 }
 apartCount++
}


// A cache confined to the street or block in view keeps small fittings out of the city mesh.
// Double-buffer the nearby detail pass. Each task snapshots its view so
// that continuing it on a later frame never mixes coordinates or LOD.
let nextWalls=null,spareWalls=null
function exteriorDetail(sliced=false){
 // [NG-05] + [NG-07] Pause facade rebuilds during active drag/rotate OR if this frame already spent its heavy budget (sheetBake)
 if(sliced&&architecturalMesh.length&&((typeof isInteracting==='function'&&isInteracting())||(typeof frameHeavyUsed!=='undefined'&&frameHeavyUsed)))return
 // An empty detail layer stays empty throughout an overview rotation.
 if(!eye&&scale<1.46){
  if(nextWalls){spareWalls=nextWalls.data;nextWalls=null}
  if(focusKey!=='far'){
   focusKey='far'
   if(architecturalMesh.length){architecturalMesh=new Float32Array(0);meshRevision++}
  }
  return
 }
 // Cache wall detail in world space, including the faces behind the camera.
 // Bucket changes match the actual facade thresholds. Screen visibility is
 // tested in the draw pass without regenerating vertices during a rotation.
 const step=eye?12:scale>=8.75?18:scale>=4.1?34:54
 const tier=eye?round(focal/75):[2.36,3,3.5,3.6,4.1,4.8,7,8.75,12,13].filter(t=>scale>=t).length
 let key=[round(centerX/step),round(centerZ/step),tier,eye?0:floor(pitch*4),eye?round(eye.y/8):0,width,heightPx,eye?1:0].join()
 if(focusKey===key){
  if(nextWalls){spareWalls=nextWalls.data;nextWalls=null}
  return
 }
 if(nextWalls&&(!sliced||nextWalls.mode!==!!eye||hypot(centerX-nextWalls.x,centerZ-nextWalls.z)>160)){
  spareWalls=nextWalls.data;nextWalls=null
 }
 if(!nextWalls){
  nextWalls={key,x:centerX,z:centerZ,mode:!!eye,offset:0,ranges:[],
   data:spareWalls||new Float32Array(27*48000)}
  nextWalls.iter=buildFacingWalls(nextWalls,step,tier,centerX,centerZ,pitch,scale,eye&&{...eye},focal,width,heightPx)
  spareWalls=null
 }
 const task=nextWalls,old=buf,oldptr=ptr,lastGlow=glow,lastTint=tint,lastPitch=storeyPitch
 buf=task.data;ptr=task.offset;glow=0;tint=1;storeyPitch=0
 // [OPT-05] 외벽 디테일 프레임당 3ms 타임슬라이싱 + frontageDetail 범위 컬링 연계(docs/ENGINE_OPTIMIZATION.md)
 const until=performance.now()+3.0
 try{
  do{
   if(task.iter.next().done){
    spareWalls=detailPool;detailPool=buf;architecturalMesh=buf.subarray(0,ptr)
    focusKey=task.key;facadeRanges=task.ranges;meshRevision++;nextWalls=null
    break
   }
  }while(!sliced||performance.now()<until)
  task.data=buf;task.offset=ptr
 }finally{buf=old;ptr=oldptr;glow=lastGlow;tint=lastTint;storeyPitch=lastPitch}
 if(sliced&&(nextWalls||focusKey!==key))requestAnimationFrame(()=>{dirty=true})
}
function* buildFacingWalls(task,step,tier,centerX,centerZ,pitch,scale,eye,focal,width,heightPx){
 const minK=[1.46,2.36,3,3.5,3.6,4.1,4.8,7,8.75,12,13][tier]
 const pitchMin=max(.35,floor(pitch*4)*.25)
 const reach=eye?436:min(960,hypot((width*.5+100)/minK,((heightPx*.5+108)/minK+65*cos(pitchMin))/sin(pitchMin))+step)
 function seen(x,y,z,r){
  const d=hypot(x-centerX,z-centerZ)
  if(d>reach+r)return 0
  return eye?focal/max(3,hypot(d,y-eye.y)-r*.45):scale
 }
 if(typeof facadeRows!=="undefined")yield* frontageDetail(seen,centerX,centerZ,eye,scale,task.ranges)
 yield
 let list=[]
 for(let p of gridAround(modules,centerX,centerZ,reach+135,reach+135)){
  let {e,H,y}=p,x=e.x,z=e.z
  if(eye&&(centerX-x)*e.dz-(centerZ-z)*e.dx< -12)continue
  let k=seen(x,y-H*.5,z,hypot(H,e.l)*.61)
  if(k<1.46)continue
  list.push([p,k,hypot(x-centerX,z-centerZ)])
 }
 list.sort((a,b)=>a[2]-b[2])
 for(let [p,k,dist] of list){
  if(ptr>27*(eye?306000:width<760?285000:400000))break
  const begin=ptr/9
  let {e,base,H,start,end,bays,pitch,i,style,front,code,phase,ground,height}=p
  let w=e.l/bays,ss=style.ss,modern=style.tower,fine=k>=8.75&&dist<(eye?105:112),close=k>=13&&dist<(eye?64:80)
  let pitchH=pitch
  let pos=(u,y,shade,m,d)=>[e.x+u*e.dx+d*e.dz,y,e.z+u*e.dz-d*e.dx,m,shade]
  let fade=(u,y,w,h,m,d)=>{
   let a=u-w*.5,b=u+w*.5,hi=y+h
   let occ=y=>.772+.224*min(1,max(0,(y-ground)/max(18,height*.85)))
   quad(pos(a,y,occ(y),m,d),pos(a,hi,occ(hi),m,d),pos(b,hi,occ(hi),m,d),pos(b,y,occ(y),m,d),m,1,1)
  }
  fade(0,base-.14,e.l,H+.14,style.wall,.141)
  const g=style.gable,colors=ends[g],kind=style.profile,foot=start?0:plinth(style,H,pitchH)
  if(foot)fade(0,base,e.l,foot,style.foot,.148)
  for(let col=0;col<bays;col++){
   let u=(col+.5)*w-e.l/2,mid=col%6
   let shaft=bays>=5&&(ss&&front&&col%3===1||!ss&&!front&&mid===2||kind==='ko'&&mid===2)
   let balcony=front&&!shaft&&(!modern||mid===1||mid===4)
   let wt=shaft?w*(kind==='ko'?.16:.398):ss&&front?w*.922:modern?w*(mid===1?.57:.706):w*(front?.838:.604)
   let cover=bayPaint(style,col,bays,front)
   if(g==='e102'&&bays>4&&col>=bays-3)cover=colors.navy
   if(cover!==style.wall&&H>foot){
    let cap=kind==='eld'||kind==='donga'?2*pitchH:kind==='eco'?3*pitchH:0
    if(H>foot+cap)fade(u,base+foot,w,H-foot-cap,cover,.151)
   }
   const relief=shaft?.58:balcony&&mid%3!==0?.32:modern&&mid%3===1?.21:0
   let out=.175+min(relief,max(0,(e.reach??2)-.36))
   if(out>.18){
    let ew=shaft?w*.854:w*.968
    normalStrip(e,u,base-.095,ew,H+.19,out-.175,cover,.151)
    if(foot)fade(u,base,ew,foot,style.foot,out-.008)
    normalStrip(e,u,base+H-.07,ew+.043,shaft?.68:.26,out+.11,porcelain,-.044)
    if(shaft){
     normalStrip(e,u,base+H+.52,ew+.17,.24,out+.23,kind==='ko'?inkStone:style.detail,-.06)
     fade(u,base+.1,wt+.18,H-.26,inkStone,out+.001)
    }
   }
   if(kind==='fore'&&e.sail){
    if(col===0||col===bays-1)normalStrip(e,u+(col===0?-.44:.44)*w,base+foot,.72,H-foot+.6,.69,white,.02)
    if(!col)for(let f of [5,12,23,35])normalStrip(e,0,base+f*pitchH-.29,e.l,.47,.49,porcelain,.02)
   }
   if(modern||col%3===0){
    let x=u-w*.5+.125
    normalStrip(e,x,base-.13,kind==='fore'?.455:modern?.323:.245,H+.29,out+.13,porcelain,-.036)
    if(k>3)segmentPanel(e,x+.197,base+.05,.075,H-.08,shaftShadow,out+.013)
   }
   for(let l=0;l<end-start;l++){
    let j=l+start,level=base+l*pitchH,seed=(i*7351+col*1021+code*47+j*11)|0
    let v=hashUnit(seed),m=azureGlass[floor(v*azureGlass.length)]
    let hh=pitchH*(ss&&front&&!shaft?.70:shaft?.32:modern?.517:front?.63:.48),low=level+pitchH*(shaft?.36:ss&&front?.19:modern?.25:front?.19:.31)
    if(shaft&&kind==='ko'){hh=pitchH*.917;low=level+.08}
    if(kind==='fore'){
     wt=w*(mid===1||mid===4?.82:.707);hh=pitchH*.66;low=level+pitchH*.18
     if(e.sail&&j===end-1)continue
     m=[azureGlass[0],azureGlass[4],azureGlass[1],azureGlass[3]][floor(v*4)]
    }else if(kind==='des'&&!shaft){hh=pitchH*.638;low=level+pitchH*.185;wt=w*(mid===3?.856:.722)}
    else if(kind==='eld'&&front){hh=pitchH*.737;wt=w*.875;low=level+pitchH*.157}
    else if(style.low&&front&&!shaft){wt=w*(mid%3===0?.713:.907);hh=pitchH*.682;low=level+pitchH*.181}
    if(balcony&&k>2.36){
     let trim=kind==='jeil5'&&j>=end-5||kind==='jeil2'||kind==='spring'||kind==='donga'&&j>4&&j<end-3||kind==='lh8'&&j>1&&j<6?style.band:kind==='ss'?style.detail:cover
     segmentPanel(e,u,level+.004,w*.977,.254,trim,out+.011)
     segmentPanel(e,u,level+pitchH-.14,w*.98,.136,shaftShadow,out+.018)
     if(k>4.1)normalStrip(e,u,level+pitchH-.046,w*.975,.08,.118,porcelain,out+.012)
    }
    if(kind==='global'&&(j===3||j===10||j===15||j===19))segmentPanel(e,u,level,w,pitchH,style.band,out-.006)
    if(g==='dongsin'&&front){
     const bay=col%6
     const vertical=bay===2||bay===3
     wt=w*(vertical?.892:.865)
     hh=pitchH*(vertical?.82:.426)
     low=level+pitchH*(vertical?.105:.32)
     if(vertical){
      m=[mdGlass,mdHaze,azureGlass[3],mdPane][floor(v*4)]
      if(k>3.5)segmentPanel(e,u,level+.025,w,.17,colors.blue,.246)
     }
    }else if(g==='grand'&&front){
     const narrow=col%6===0||col%6===4
     wt=w*(narrow?.502:.884);hh=pitchH*(narrow?.493:.737);low=level+pitchH*(narrow?.27:.122)
    }else if(g&&front&&mid!==0){wt=w*(g==='e102'?.852:.934);hh=pitchH*.718;low=level+pitchH*.172}
    let num=wt>3.8?4:wt>2.64?3:2
    if(!j&&(shaft||!ss&&front&&col%6===3)){
     segmentPanel(e,u,level-.22,min(2.3,w*.91),2.60,inkStone,out+.06)
     segmentPanel(e,u,level+.10,min(1.6,w*.79),2.07,azureGlass[0],out+.09)
     segmentPanel(e,u,level+.1,.062,2.02,aluminium,out+.11)
     const hood=min(1.8,(e.reach??3)-out)
     if(hood>.13)normalStrip(e,u,level+2.46,min(3.43,w),.2,hood,porcelain,out,veil)
     if(fine&&hood+out>=1.68)for(let side of [-1,1])normalStrip(e,u+side*min(1.28,w*.42),level-.46,.18,3,.19,veil,1.48)
     continue
    }
    segmentPanel(e,u,low-.067,wt+.116,hh+.156,inkStone,out)
    glow=v>.66?-801:-800
    let pane=(tx,ty)=>{
     let du=u+wt*(tx-.5),d=out+.021
     return [e.x+du*e.dx+d*e.dz,low+ty*hh,e.z+du*e.dz-d*e.dx,m+tx*.5,1+ty*.135]
    }
    quad(pane(0,0),pane(0,1),pane(1,1),pane(1,0),m,1,1);glow=0
    if(k>2.36){
     let x=wt*.5
     segmentPanel(e,u,low-.091,wt+.19,.081,aluminium,out+.06)
     if(fine){
      normalStrip(e,u,low-.113,wt+.187,.095,.20,aluminium,out+.025)
      if(close){
       // Return the wall toward the glass on all four sides of the opening.
       for(let dir of [-1,1])normalStrip(e,u+dir*(x+.068),low-.03,.132,hh+.12,.163,frostTrim,out+.018)
       normalStrip(e,u,low+hh,wt+.2,.11,.19,sill,out+.019)
       for(let s=1;s<num;s++)normalStrip(e,u-x+wt*s/num,low,.047,hh,.079,silverPaint,out+.032)
      }
      segmentPanel(e,u,low+hh-.165,wt,.15,azureGlass[0],out+.055)
      for(let q of [-1,1])segmentPanel(e,u+q*x,low,.055,hh,silverPaint,out+.07)
      if(v>.72)segmentPanel(e,u,low+hh*.68,wt,.31*hh,veil,out+.06)
     }
     for(let s=1;s<num;s++)segmentPanel(e,u-x+wt*s/num,low,.055,hh,fine?silverPaint:jambs[1],out+.085)
     if(ss&&front&&!shaft||!ss&&front&&!modern&&hh>pitchH*.48||g==='e102'&&front){
      let color=ss?frostTrim:silverPaint
      if(ss)segmentPanel(e,u,level+.247,wt+.15,.25,style.detail,out+.07)
      if(k>3.6){
       segmentPanel(e,u,low+.79,wt,.068,color,out+.30)
       if(fine)segmentPanel(e,u,low+.12,wt,.054,color,out+.30)
       if(close&&ptr<27*198000){
        let spacing=ss?.178:.21
        for(let x=-wt/2+.06;x<wt/2-.02;x+=spacing)segmentPanel(e,u+x,low+.061,.027,.73,color,out+.299)
       }
      }
      if((e.reach??3)>out+.67&&v<(g==='grand'?.34:g==='dongsin'?.29:.16)&&fine&&wt>1.96){
       let ux=u+.5*wt-.56,bot=low+.18
       normalStrip(e,ux,bot,.89,.53,.39,frostTrim,out+.21,porcelain)
       segmentPanel(e,ux-.071,bot+.084,.411,.364,veil,out+.625)
       if(close){
        const at=(x,y,d)=>[e.x+(ux+x)*e.dx+(out+d)*e.dz,bot+y,e.z+(ux+x)*e.dz-(out+d)*e.dx]
        let circle=Array.from({length:14},(_,j)=>at(-.071+.178*cos(j*TAU/14),.265+.178*sin(j*TAU/14),.638))
        hull(circle,fanBlack)
        for(let j=0;j<7;j++)segmentPanel(e,ux-.071,bot+.11+j*.05,.384,.016,aluminium,out+.645)
        for(let s of [-1,1])normalStrip(e,ux+s*.307,bot-.071,.065,.085,.66,shaftShadow,out)
       }
      }
     }
    }
   }
  }
  const R=e.l*.5+3
  task.ranges.push({start:begin,count:ptr/9-begin,x:e.x,z:e.z,y:base+H*.5,h:H*.5+4,
    w:abs(e.dx)*R+4,depth:abs(e.dz)*R+4,dx:e.dx,dz:e.dz})
  yield
 }
}
function crown(x,y,z,r,m,s,n=6){
 r*=.54
 let a=ring(x,y,z,r,r*.93,n,s)
 let high=[x+r*.15,y+r*1.1,z-r*.1],low=[x-r*.06,y-r*.96,z+r*.11]
 let b=n>4?ring(x+r*.07,y+r*.66,z-r*.09,r*.774,r*.8,n,s+.23):null
 glow=-720
 for(let j=0;j<n;j++){
  let v=hashUnit(j+floor(s*392))
  a[j][1]+=(v-.5)*r*.65
 }
 for(let j=0;j<n;j++){
  let p=a[j],q=a[(j+1)%n]
  let v=.89+.18*hashUnit(j+floor(s*554))
  if(b){
   let t=b[j],u=b[(j+1)%n]
   quad(p,t,u,q,m,v,1)
   tri(t,high,u,m,1.04,1)
  }else tri(p,high,q,m,v,1)
  tri(p,q,low,m,.78,1)
 }
 glow=0
}
// [OPT-02] WebGL2에서는 3D 나무를 정적 VBO 대신 treeInstances 배열로 분리(docs/ENGINE_OPTIMIZATION.md)
function grove(forceStatic=false){
 const emitStatic=!gl||forceStatic
 for(let [x,z,r] of TREES){
  let y=altitude(x,z),s=hashUnit(floor(x*3753+z*92)),m=leaves[floor(s*leaves.length)]
  if(emitStatic){
   let t=ring(x,y-.28,z,.155,.16,3,s),u=ring(x,y+1.56*r,z,.10,.10,3,s)
   join(t,u,bark)
   crown(x,y+1.83*r,z,r,m,s*14,6)
  }
  if(!forceStatic){
   treeInstances.push([x,y,z,r,s,m])
   facadeTrees.push([x,y,z,r,m,s])
  }
 }
}

