// Observed locations and names are separated from render parameters.
// See FIELDWORK.md for dates, evidence and gaps. All dimensions in metres.
const riverArea=!!(infillWest&&typeof riverSource!=='undefined')
const riverIDs=riverArea?riverSource.ids:{}
const officeMap=new Map()
const naverCenters=[
 [4384,'영등1동','영등동 303-35','고봉로18길 34'],
 [6196,'영등2동','영등동 839-2','무왕로13길 18'],
 [10314,'삼성동','부송동 1094-2','부송로 125'],
 [7360,'어양동','어양동 661-1','어양동 661-1'],
 [3124,'신동','신동 806-1','인북로 353'],
 [1050,'남중동','남중동 30-31','인북로56길 8'],
 [8084,'팔봉동','팔봉동 208-3','무왕로 1408'],
 [17668,'인화동','인화동2가 93-1','인북로4길 38'],
 [14012,'평화동','평화동 325','익산대로4길 12'],
 [27685,'송학동','송학동 97-10','고현로 11'],
 [riverIDs.dongsan,'동산동','동산동 1000-1','동천로 82']
]
// East bank in the Naver north-up view. The wooded interior has no
// vehicle coverage. Bronze lines are footways, not simulated traffic lanes.
const yPark=[-1171,3632,-724,3580,-704,3881,-807,3912,-885,3960,-932,3986,-1150,3836]
const marsh=[
 [-1058,3946,-1072,3920,-1097,3907,-1109,3871,-1102,3836,-1097,3811,-1107,3776,-1127,3749,-1134,3721,-1126,3690,-1103,3673,-1075,3670,-1042,3687,-1012,3702,-1000,3725,-1000,3759,-990,3800,-975,3821,-950,3831,-935,3823,-930,3845,-916,3843,-908,3819,-918,3770,-928,3715,-947,3704,-948,3682,-940,3655,-923,3642,-892,3639,-858,3655,-847,3681,-858,3697,-846,3734,-833,3780,-831,3822,-812,3844,-796,3853,-793,3881,-803,3893,-827,3884,-845,3870,-855,3845,-858,3803,-858,3758,-867,3711,-881,3694,-912,3708,-918,3728,-906,3784,-900,3824,-910,3858,-930,3875,-960,3871,-987,3852,-1002,3824,-1009,3798,-1011,3759,-1015,3728,-1028,3707,-1055,3696,-1070,3706,-1085,3731,-1089,3752,-1086,3778,-1080,3815,-1086,3840,-1071,3848,-1064,3874,-1048,3900,-1040,3928,-1043,3946],
 [-1079,3752,-1057,3743,-1022,3734,-1027,3746,-1054,3756,-1079,3761]
]
// Georeference of the larger wetland view: x = column - 2000, z = row + 3220.
// Use a shared offset for the two water lobes and crossing paths.
for(const a of marsh)for(let j=0;j<a.length;j+=2){a[j]+=60;a[j+1]-=14}
const woods=[-1206,3200,-1114,3136,-1062,3113,-930,3141,-840,3151,-764,3125,-645,3182,-668,3240,-712,3351,-638,3380,-655,3519,-1001,3553,-1000,3441,-1114,3446,-1187,3430]
const estateLand=[-1480,2770,-1286,2673,-1112,2991,-1306,3083,-1369,3038,-1441,2890]
const {channels,fieldPaths,summitTrails,innerPaths,garageLanes}=riverArea?riverSource.lines:
 {channels:[],fieldPaths:[],summitTrails:[],innerPaths:[],garageLanes:[]}
const marshWalks=new Set(fieldPaths)
const wetlandDeck=[-1068,3807,-972,3775,-880,3742,-823,3722]
const riverTrips=[]
function officeSites(){
 if(!riverArea)return
 const {ids,buildings,roads,retired}=riverSource
 if(D.buildings.length!==35701||D.roads.length!==3297)throw Error('수도산 기준 자료 불일치')
 for(const i of retired){retiredParts.add(i);oldFootprints.add(D.buildings[i])}
 D.buildings.push(...buildings)
 // AL_D010 point-sized records intersect real model footprints. Retain outlines.
 for(const [id,lot,h,n,date] of [[11568,'영등동 808-8',12.3,4,'2024-02-03'],[11572,'부송동 1105-13',10.2,3,'2026-10-17']]){
  const b=D.buildings[id]
  if(b[14]!==lot)throw Error('건물 지번 불일치 '+id)
  b.splice(4,4,h,n,6,n);b[15]='단독주택';b[16]=date
 }
 D.roads.push(...roads)
 for(const line of garageLanes){
  D.roads.push(['service','',line,0,0,0]);widthReviews.set(line,5.25)
 }
 const narrow=[...fieldPaths,...summitTrails,...innerPaths]
 for(const line of narrow)D.roads.push(['footway','',line,0,0,0])
 for(const [id,town,lot,address] of naverCenters){
  const b=D.buildings[id]
  if(!b||b[14]!==lot)throw Error('센터 위치 재검토 '+town)
  b[1]=town+' 행정복지센터'
  officeMap.set(id,{name:b[1],address,lot})
 }
 for(const k of ['library','sport','books']){
  const id=ids[k],b=D.buildings[id]
  officeMap.set(id,{name:b[1],lot:b[14]})
 }
 for(const [k,brand] of [['gs','GS25 익산풍경채점'],['cu','CU']]){
  const i=ids[k],b=D.buildings[i],a=b[8]
  let side=0,best=-Infinity
  for(let j=0;j<b[13];j++){
   const l=(j+1)%b[13],f=(a[2*l+1]-a[2*j+1])*(k==='gs'?-1:1)
   if(f>best){best=f;side=j}
  }
  F.shops[i]=[[side,1,S.length]];D.links[S.length]=i
  S.push([brand,'','마동','소매','편의점','서동로 194-12','마동 433','','1',D.lon+b[2]/D.dx,D.lat-b[3]/D.dy,'',''])
 }
 // Distinguish trading names from the two registrations of a legal entity.
 if(D.buildings[18181][14]==='동산동 88-12'&&S[8388][0].startsWith('투썸플레이스')){
  const wash=S.length
  S.push(['워시엔조이 익산유천점',...S[8389].slice(1)])
  D.links[wash]=18181
  F.shops[18181]=[[7,1,8388],[7,1,wash]]
 }
 for(const [key,town,name,x,z,a,e,span,lift] of [
  ['yucheon','금강동','유천생태습지공원',-957,3773,.03,.94,540,3],
  ['yucheon-walk','금강동','유천 습지 데크와 물길',-964,3784,.65,.49,139,3],
  ['urbanity','마동','익산풍경채어바니티',-1301,2872,.47,.82,405,26],
  ['urbanity-door','마동','풍경채 104동과 지하주차장',-1147,2990,-.52,.41,153,23],
  ['seodong-fuel','마동','서동로 · 서동주유소',-1544,2763,-.38,.52,83,4],
  ['y-cafe','동산동','동천로 · 유천습지 카페 앞',-1324,3581,-.23,.52,106,4],
  ['sudosan','금강동','수도산과 근린공원',-943,3326,-.39,.70,580,18],
  ['sudo-field','금강동','수도산체육공원 · 스포츠센터',-908,3062,.16,.86,322,6],
  ['dong-library','동산동','동산동 청사와 유천도서관',-1189,3730,.41,.74,166,7],
  ['sudeok','신동','원광대학교 수덕호',-2746,-868,-.36,.79,350,4],
  ['sangdo','어양동','상도지',25,1840,.22,.91,380,4],
  ['gung-grill','부송동','궁동로2길 12',436.88,-30.26,-1.94544,.49,37,4.7],
  ['hanaro-crossing','하나로','하나로3길 횡단보도',-558,3171,.114,.93,95,2],
  ['river-south','동산동','동산교 남쪽 물길',-1902,3957,.47,.66,392,6]
 ])riverTrips.push([key,[town,name,x,z,a,e,span,lift]])
 for(const [id,town] of naverCenters){
  const b=D.buildings[id]
  riverTrips.push(['center-'+id,[town,b[1],b[2],b[3],.22,.68,max(92,b[10]*2.4),b[4]*.43]])
 }
}
officeSites()
function withinRing(a,x,z){
 let yes=false
 for(let j=0,k=a.length-2;j<a.length;k=j,j+=2){
  if((a[j+1]>z)!==(a[k+1]>z)&&x<a[j]+(a[k]-a[j])*(z-a[j+1])/(a[k+1]-a[j+1]))yes=!yes
 }
 return yes
}
const waterLots=D.areas.filter(r=>r[0]==='water').map(r=>r[2]).concat(western?.waters||[],riverArea?marsh:[])
// Sparse canopy / roof heights for short-range reflections. One page records
// 128 m of waterfront plus a 64 m overlap in every direction. Heights are in
// model metres, not survey data. No screen readback, camera work or tile fetches.
function waterfrontAtlas(){
 const rivers=[...channels,...D.roads.filter(r=>r[0]==='stream').map(r=>[5,r[2]])]
 if(waterfront)rivers.push([16,waterfront])
 const pages=new Map()
 function cover(x,z,u,v){
  for(let i=floor(x/128);i<=floor(u/128);i++)for(let j=floor(z/128);j<=floor(v/128);j++){
   if(i< -64||i>=64||j< -64||j>=64)continue
   const key=(i+64)+128*(j+64)
   if(!pages.has(key))pages.set(key,{i,j})
  }
 }
 for(const a of waterLots){
  const b=extents(a)
  cover(b.x-2,b.z-2,b.u+2,b.v+2)
 }
 for(const [w,a] of rivers)for(let k=2;k<a.length;k+=2){
  const x=a[k-2],z=a[k-1],dx=a[k]-x,dz=a[k+1]-z
  const steps=max(1,ceil(hypot(dx,dz)/32)),r=w/2+18
  for(let n=0;n<=steps;n++){
   const u=x+dx*n/steps,v=z+dz*n/steps
   cover(u-r,v-r,u+r,v+r)
  }
 }
 // Reserve the top-left 128² as the address table. Each water sample
 // uses a single page, even where a building crosses its central boundary.
 const width=2048,height=128*ceil((1+pages.size)/16),pixels=new Uint8Array(width*height*2)
 let page=1
 for(const [k,p] of pages){
  const ix=page%16,iz=floor(page/16),address=2*((k%128)+floor(k/128)*width)
  pixels[address]=ix;pixels[address+1]=iz
  p.offset=128*(ix+iz*width)
  p.x=128*p.i-63;p.z=128*p.j-63
  page++
 }
 function edges(x,z,u,v,draw){
  for(let i=floor((x-64)/128);i<=floor((u+64)/128);i++)
   for(let j=floor((z-64)/128);j<=floor((v+64)/128);j++){
    const p=pages.get((i+64)+128*(j+64))
    if(!p)continue
    draw(p,max(0,ceil((x-p.x)/2)),max(0,ceil((z-p.z)/2)),min(127,floor((u-p.x)/2)),min(127,floor((v-p.z)/2)))
   }
 }
 // Green 1..127 carries a local channel tangent. No measured flow rate
 // or downstream direction is implied by the animated wave phase.
 for(const [w,a] of rivers)for(let k=2;k<a.length;k+=2){
  const x=a[k-2],z=a[k-1],dx=a[k]-x,dz=a[k+1]-z
  const r=w/2+1.55,L=dx*dx+dz*dz
  if(!L)continue
  const axis=1+round((Math.atan2(dz,dx)/TAU+.5)*126)
  edges(min(x,x+dx)-r,min(z,z+dz)-r,max(x,x+dx)+r,max(z,z+dz)+r,(p,l,t,b,h)=>{
   for(let j=t;j<=h;j++)for(let i=l;i<=b;i++){
    const X=p.x+i*2-x,Z=p.z+j*2-z,f=clamp((X*dx+Z*dz)/L,0,1)
    if((X-f*dx)**2+(Z-f*dz)**2<=r*r)pixels[2*(p.offset+i+width*j)+1]=axis
   }
  })
 }
 // Use the same roof triangles as the scene. This keeps inner gardens open.
 for(let id=0;id<D.buildings.length;id++){
  if(retiredParts.has(id))continue
  const o=D.buildings[id],x=o[2],z=o[3],r=o[10]+o[11],H=clamp(round(roofs[id]),1,255)
  const a=o[8],tris=o[9]
  edges(x-r,z-r,x+r,z+r,p=>{
   for(let k=0;k<tris.length;k+=3){
    const w=tris[k]*2,u=tris[k+1]*2,v=tris[k+2]*2
    const X=a[w],Z=a[w+1],ax=a[u]-X,az=a[u+1]-Z,bx=a[v]-X,bz=a[v+1]-Z
    const det=ax*bz-az*bx
    if(abs(det)<.0001)continue
    const l=max(0,ceil((X+min(0,ax,bx)-p.x)/2)),b=min(127,floor((X+max(0,ax,bx)-p.x)/2))
    const t=max(0,ceil((Z+min(0,az,bz)-p.z)/2)),h=min(127,floor((Z+max(0,az,bz)-p.z)/2))
    for(let j=t;j<=h;j++)for(let i=l;i<=b;i++){
     const dx=p.x+2*i-X,dz=p.z+2*j-Z,s=(dx*bz-dz*bx)/det,f=(dz*ax-dx*az)/det
     if(s<0||f<0||s+f>1)continue
     const pos=2*(p.offset+i+width*j)
     if(H>pixels[pos]){pixels[pos]=H;pixels[pos+1]=153}
    }
   }
  })
 }
 // Keep the lower edge of each canopy open rather than reflecting a solid pole.
 for(const [x,y,z,r] of facadeTrees){
  const d=max(1.3,r*1.08)
  edges(x-d,z-d,x+d,z+d,(p,l,t,b,h)=>{
   for(let j=t;j<=h;j++)for(let i=l;i<=b;i++){
    const q=((p.x+i*2-x)**2+(p.z+j*2-z)**2)/(d*d)
    if(q>1)continue
    const pos=2*(p.offset+i+width*j),v=r*sqrt(1-q),H=clamp(round(y+1.83*r+v),1,255)
    if(H>pixels[pos]){pixels[pos]=H;pixels[pos+1]=192+min(63,round(v*8))}
   }
  })
 }
 return {width,height,pixels}
}
function bindWaterfront(g,u){
 const {width,height,pixels}=waterfrontAtlas(),target=g.TEXTURE_2D
 g.activeTexture(g.TEXTURE7);g.bindTexture(target,g.createTexture())
 g.texImage2D(target,0,g.RG8,width,height,0,g.RG,g.UNSIGNED_BYTE,pixels)
 g.texParameteri(target,g.TEXTURE_MIN_FILTER,g.NEAREST);g.texParameteri(target,g.TEXTURE_MAG_FILTER,g.NEAREST)
 g.uniform1i(u('shoreAtlas'),7)
 g.activeTexture(g.TEXTURE1)
}
function riverGround(g,near,line,density,overview){
 function dot(x,z,r,c){g.beginPath();g.arc(x,z,r,0,TAU);g.fillStyle=c;g.fill()}
 function strip(a,w,c){if(near(extents(a)))line(a,w,c)}
 const wet=riverArea&&near({x:-1230,u:-692,z:3572,v:4000})
 if(wet){
  line(yPark,0,'#799b65',true)
  for(let j=0;j<1550;j++){
   const x=-1214+516*hashUnit(j*17),z=3578+402*hashUnit(j*29+451)
   if(withinRing(yPark,x,z))dot(x,z,1.9+hashUnit(j+721)*8,['#537d501d','#b2c27f42','#4168442e'][j%3])
  }
  line([-1223,3635,-1180,3630,-1163,3788,-1215,3795],0,'#b9bcb2',true)
  line([-1220,3640,-1187,3635,-1182,3690,-1215,3692],0,'#707b7b',true)
  line([-1154,3790,-1106,3785,-1097,3835,-1148,3843],0,'#8d9088',true)
  for(let j=0;j<19;j++)line([-1152+2.47*j,3797,-1150+2.47*j,3809],.18,'#f8f4e8')
  // Circular fountain and small west-side theatre are separate places.
  dot(-1057,3813,19,'#c7bca1');dot(-1057,3813,14,'#d8cfb6');dot(-1057,3813,8,'#afa688')
  for(let j=0;j<8;j++)line([-1057,3813,-1057+18*cos(j*PI/4),3813+18*sin(j*PI/4)],.55,'#e0d9c6')
  // The spiral lookout embankment and the geometric garden to its east.
  dot(-967,3866,27,'#b5b974')
  let spiral=[]
  for(let j=0;j<160;j++){let a=j*.142,r=26-.144*j;spiral.push(-967+.69*r*cos(a)+.32*r*sin(a),3866+r*sin(a))}
  line(spiral,3.05,'#d7b992')
  for(let q=0;q<4;q++){
   let d=3+q*2.7
   line([-917-d,3914,-917,3914-d,-917+d,3914,-917,3914+d,-917-d,3914],2,'#456b42')
  }
 }
 if(riverArea){
  if(near(extents(woods))){
   line(woods,0,'#789761',true)
   line([-1172,3149,-1101,3110,-1006,3126,-980,3270,-1023,3424,-1155,3371],0,'#6f8e5a',true)
   line([-1024,3492,-964,3476,-884,3480,-856,3538,-1006,3553],0,'#98b385',true)
   dot(-865,3540,20,'#cfceb9');dot(-865,3540,13,'#90ab72');dot(-865,3540,8,'#d7d0bb')
  }
  if(near(extents(estateLand))){
   line(estateLand,0,'#99b386',true)
   for(const a of innerPaths)line(a,5.65,'#d8d1bc')
   for(const a of garageLanes)line(a,8.4,'#cac7ba')
   for(let [x,z] of [[-1407,2840],[-1314,2998],[-1394,2912],[-1245,2956]])dot(x,z,10,'#c59774')
   line([-1242,2846,-1210,2865,-1260,2893,-1272,2876],0,'#64924e',true)
   for(let j=0;j<3;j++)line([-1257+j*5,2885+j*2,-1224+j*5,2867+j*2],.72,'#acc38b')
  }
  if(near({x:-1066,u:-763,z:2988,v:3146})){
   line([-1062,3005,-822,2992,-787,3025,-791,3120,-895,3130,-1054,3083],0,'#8dab76',true)
   line([-1040,3018,-1038,3070],32,'#838681')
   line([-793,3051,-793,3093],23,'#838681')
   for(let j=0;j<17;j++)for(let x of [-1052,-1032,-800])line([x,x===-800?3050+j*2.55:3023+j*2.55,x+5.5,x===-800?3050+j*2.55:3023+j*2.55],.17,'#f3eee1')
   line([-1048,3072,-850,3072],5,'#b9a98e')
   const x=-855,z=3070
   g.save();g.translate(x,z)
   g.fillStyle='#467f58';g.fillRect(-39,-55,78,110)
   for(let j=-5;j<5;j+=2){g.fillStyle='#528d5e';g.fillRect(-38,10.5*j,76,10.5)}
   g.strokeStyle='#e5eedb';g.lineWidth=.28;g.strokeRect(-34,-52.5,68,105)
   line([-34,0,34,0],.28,'#e9efe1')
   g.beginPath();g.arc(0,0,9.15,0,TAU);g.stroke()
   for(let k of [-1,1]){
    g.strokeRect(-20.16,52.5*k,40.32,-16.5*k);g.strokeRect(-9.16,52.5*k,18.32,-5.5*k);dot(0,41.5*k,.27,'#ffffff')
   }
   g.restore()
   for(const [u,v] of [[-955,3098],[-929,3098],[-925,3109]]){
    g.fillStyle='#ac786a';g.fillRect(u-10,v-5.5,20,11)
    g.fillStyle='#557f71';g.fillRect(u-8.5,v-4.5,17,9)
    g.lineWidth=.18;g.strokeStyle='#fff';g.strokeRect(u-8.5,v-4.5,17,9);line([u,v-4.5,u,v+4.5],.23,'white')
   }
  }
 }
 // Preserve the source traces for review. Do not paint a dry pavement
 // across a channel where the imagery cannot confirm the crossing.
 if(wet)for(let a of fieldPaths){
  line(a,3.32,'#c5b296');line(a,2,'#ead8bb')
 }
 for(let a of waterLots)if(near(extents(a))){
  let ring=a.concat(a.slice(0,2))
  line(ring,7.4,'#82945d');line(ring,4.5,'#65886c');line(a,0,'#326d7a',true)
  // The red channel rises through the shallows. The material shader uses
  // that mask to let more sediment colour show through near the bank.
  line(ring,4.4,'#3a767d');line(ring,2.7,'#447f82');line(ring,.96,'#89a989')
 }
 for(const [w,a] of [...(riverArea?channels:[]),...D.roads.filter(r=>r[0]==='stream').map(r=>[5,r[2]])]){
  if(!near(extents(a)))continue
  line(a,w+8,'#8da674');line(a,w+3,'#65806a');line(a,w,'#447e82');line(a,w*.87,'#39717c');line(a,w*.74,'#326878')
 }
 if(riverArea&&near({x:-1900,z:3621,u:-1390,v:3935}))line(waterfront,15.8,'#326878')
 if(wet){
  // Contact shade anchors the timber crossing even beyond shadow-map range.
  line(wetlandDeck,6.1,'#1f302c45')
  line(wetlandDeck,3.82,'#937151')
  dot(-953,3771,10,'#967a59');dot(-889,3750,14.5,'#987c60')
 }
}
// Fuel sales lots. Approximate pump layout under the mapped canopy.
// Busong 1105-13. Naver July 2026, frames nnRxD7vS6r8roDqUSq6DEg
// and PpLv5Lr-4kqk_w0TlxJXmw. Only the two visible elevations are redrawn.
function gungGrill(i,face,Y,H){
 const a=sectionOf(face,3),s=sectionOf(face,0),base=Y-H
 const [wall,rose,trim,clay,wood,brass,cream,slab,glass,pane,shadow,mint]=
  ['786e64','a7786a','574e43','7e4433','64332a','a09070','eee9dd','afa493','293b40','385056','332d2b','458f68'].map(c=>swatch(c))
 function skin(e,x,y,w,h,m,d=.07){segmentPanel(e,x,base+y,w,h,m,d)}
 function bar(e,x,y,w,h,m,d=.12,out=.074){normalStrip(e,x,base+y,w,h,d,m,out)}
 function windowBay(e,x,y,w,h,n,c){
  skin(e,x,y,w,h,shadow,.111)
  for(let k=0;k<n;k++)skin(e,x-w*.5+w*(k+.5)/n,y+.075,w/n-.06,h-.15,k%2?pane:glass,.135)
  for(let k=0;k<=n;k++)bar(e,x-w*.5+w*k/n,y,.065,h,c,.054,.136)
  bar(e,x,y-.1,w+.28,.13,trim,.215)
  bar(e,x,y+h,w+.26,.12,brass,.19)
 }
 const w=a.l
 skin(a,0,-.38,w,H+.38,wall)
 for(let u=-4.25;u<4.8;u+=1.45)skin(a,u,3.75,.019,6.43,trim,.084)
 for(let y=3.9;y<H;y+=1.25)skin(a,0,y,w,.022,trim,.086)
 bar(a,0,H-.21,w,.19,trim,.2)
 for(let side of [-1,1]){
  const u=side*(w*.5-.24)
  bar(a,u,0,.4,H+.24,trim,.17)
  for(const k of [-1,0,1])bar(a,u+.111*k,3.71,.049,6.67,brass,.071,.228)
 }
 // Moulded central recess. The upper windows are offset towards the right.
 skin(a,.98,5.12,1.56,4.58,rose,.109)
 for(let k=0;k<3;k++)bar(a,.98,5.75+k*1.3,.64,.38,trim,.08,.127)
 for(let y of [5.02,9.56]){
  bar(a,.98,y,1.94,.18,brass,.315)
  for(let j=-4;j<=4;j++)bar(a,.98+.19*j,y-.155,.105,.155,trim,.26)
 }
 for(let y of [4.22,7.37]){
  windowBay(a,-2.6,y,2.85,1.75,2,wood)
  for(const k of [-1,1])bar(a,-2.6+k*1.52,y-.02,.12,1.94,brass)
  bar(a,-2.6,y+1.86,3.38,.12,trim,.27)
 }
 skin(a,0,-.2,9.96,3.96,clay,.117)
 skin(a,0,.03,8.9,2.35,shadow,.13)
 for(let j=-4;j<=4;j++){
  skin(a,j*.97,.13,.87,2.22,j===0?shadow:glass,.152)
  bar(a,j*.97+.45,.06,.08,2.32,wood,.068,.151)
 }
 bar(a,-.31,.84,.037,.54,brass,.055,.251)
 bar(a,0,2.33,9.46,.084,mint,.49,.092)
 bar(a,0,2.46,9.72,1.39,cream,.24,.123)
 board(a,0,base+2.48,9.68,1.35,.393,{index:i,gung:'front',idShop:59})
 for(const k of [-3.4,0,3.4]){
  bar(a,k,3.91,.055,.065,trim,.52)
  bar(a,k,3.86,.37,.085,cream,.125,.55)
 }
 const u=w*.5-.38
 bar(a,u,3.94,.225,3.18,cream,.9,.165)
 const blade={x:a.x+a.dx*u+.615*a.dz,z:a.z+a.dz*u-.615*a.dx,dx:-a.dz,dz:a.dx}
 for(let k of [1,-1])board({...blade,dx:k*blade.dx,dz:k*blade.dz},0,base+3.95,.88,3.15,.13,{index:i,gung:'blade',idShop:59})
 // Visible end facing the alley. Stop at the occlusion on the street image.
 skin(s,-3.99,-.32,5.03,3.6,trim)
 skin(s,-3.99,3.26,5.03,4.02,rose)
 for(let k=0;k<5;k++)skin(s,-3.99,3.38+k*.79,5.03,.021,clay,.08)
 windowBay(s,-3.92,1.03,1.46,1.25,2,cream)
 windowBay(s,-3.64,4.49,2.84,1.67,3,cream)
 bar(s,-4.1,3.82,.97,.58,slab,.43,.15)
 for(let j=0;j<6;j++)skin(s,-4.1,3.9+j*.074,.73,.026,trim,.591)
 windowBay(s,-3.97,7.65,4.72,1.7,4,slab)
 bar(s,-3.97,9.48,4.95,.26,cream,.36)
}

function fuelCanopy(i,y,h){
 const b=D.buildings[i],a=b[8],x=b[2],z=b[3],w=b[10],d=b[11],angle=b[12],base=y-h
 const oil=i===20267,light=swatch('e6e8df'),steel=swatch('617071'),dark=swatch('203338')
 const color=swatch(oil?'fadd21':'1260ac'),stripe=swatch(oil?'147342':'48ad73')
 const face=Array.from({length:b[13]},(_,j)=>[a[j*2],y,a[j*2+1]])
 box(x,base-.21,z,w,.25,d,steel,angle)
 box(x,y-.75,z,w,.91,d,color,angle)
 box(x,y-.89,z,w+.04,.17,d+.04,stripe,angle)
 box(x,y+.15,z,w,.055,d,light,angle)
 for(let j=0;j<face.length;j++){
  const e=sectionOf(face,j)
  if(e.l>w*.72)letter(i,e,0,y-.67,oil?4.2:7.6,.76,oil?'S-OIL':'현대오일뱅크',oil?'#fadd21':'#1260ac',oil?'#116833':'#ffffff',.12)
 }
 const n=oil?3:2
 for(let j=0;j<n;j++){
  const t=((j+.5)/n-.5)*w,X=x+cos(angle)*t,Z=z+sin(angle)*t
  box(X,base,Z,1.62,.21,d*.7,light,angle)
  box(X,base,Z,.64,h-.78,.62,steel,angle)
  for(let s of [-1,1]){
   const U=X-sin(angle)*s*d*.207,V=Z+cos(angle)*s*d*.207
   box(U,base+.21,V,1.06,1.62,.77,color,angle)
   box(U,base+1.18,V,1.08,.44,.79,dark,angle)
   box(U,base+1.86,V,1.11,.21,.8,light,angle)
  }
 }
}
function officeShell(i,y,h){
 const b=D.buildings[i],a=b[8],face=Array.from({length:b[13]},(_,k)=>[a[k*2],y,a[k*2+1]])
 const sport=i===riverIDs.sport,lib=i===riverIDs.library||i===riverIDs.books
 const wall=swatch(sport?'d2cdc1':lib?'d8d1c4':'e0ded4'),base=y-h
 const slateBlue=swatch('455e6b'),reveal=swatch('75838b'),trim=swatch('e6e4db')
 landmarkShell(i,face,y,h,wall,swatch(sport?'a6beb1':'b3b5ad'))
 const sides=face.map((p,j)=>sectionOf(face,j))
 const road=fineRoads.filter(r=>!r.trail&&r.w>4&&r.x<b[2]+84&&r.u>b[2]-84&&r.z<b[3]+84&&r.v>b[3]-84)
 function score(e){
  let d=75
  for(let r of road)for(let j=2;j<r.a.length;j+=2){
   const a=r.a,l=a[j-2]-e.x,t=a[j-1]-e.z,u=a[j]-a[j-2],v=a[j+1]-a[j-1]
   const q=clamp(-(l*u+t*v)/(u*u+v*v||1),0,1),x=l+q*u,z=t+q*v
   if(e.dz*x-e.dx*z>0)d=min(d,hypot(x,z))
  }
  return min(26,e.l)-.35*d
 }
 const main=sides.slice().sort((a,b)=>score(b)-score(a))[0]
 for(let e of sides){
  const w=e.l,fl=h/b[5]
  if(w<2)continue
  segmentPanel(e,0,base-.6,w,1.21,slateBlue,.056)
  for(let j=0;j<b[5];j++){
   let low=base+fl*j,glassH=fl*(sport?.72:.56),l=w-.86
   const n=max(1,round(l/1.9))
   segmentPanel(e,0,low+.55,l,glassH,slateBlue,.07)
   for(let j=0;j<n;j++){
    const u=-l/2+(j+.5)*(l/n)
    segmentPanel(e,u,low+.66,l/n-.13,glassH-.19,azureGlass[2+(j%5)],.082)
   }
   normalStrip(e,0,low+glassH+.54,l+.42,.135,.32,trim,.01)
  }
  normalStrip(e,0,y-.3,w+.17,.52,.28,reveal,.01)
  if(e===main){
   const W=min(w-.49,14.5),B=min(6,w*.54)
   normalStrip(e,0,base+3.03,B+.8,.31,1.8,slateBlue,.01)
   for(let p of [-1,1])normalStrip(e,p*B*.49,base-.35,.22,3.4,.23,trim,1.35)
   segmentPanel(e,0,base+.01,B,2.99,azureGlass[1],.154)
   normalStrip(e,0,y-1.84,W,1.58,.11,slateBlue,.15)
   letter(i,e,0,y-1.76,W-.22,1.34,b[1],'#354f60','#ffffff',.314)
  }
 }
}
function urbanityEnd(i,e,base,H,w,style){
 const panel=swatch('735349'),foot=swatch('69696b'),iv=swatch('eeeae1')
 segmentPanel(e,0,base,w,H,panel,.11)
 segmentPanel(e,0,base-.34,w,9.64,foot,.14)
 for(let side of [-1,1])normalStrip(e,side*(w*.5-.32),base,.64,H,.22,iv,.07)
 for(let j=1;j<H/.81;j++)segmentPanel(e,0,base+j*.81,w-.82,.032,swatch('4d4644'),.161)
 const width=min(w*.57,4.6)
 board(e,0,base+11.25,width,2.27,.24,{apt:true,style,siteText:style.num,bg:'#735349',ink:'#faf9f5',index:i,urbanity:true})
}
function riverObjects(){
 const paths=[...fieldPaths,...summitTrails,...garageLanes,...innerPaths,wetlandDeck]
 function closeTo(a,x,z,d){
  for(let j=2;j<a.length;j+=2){
   const u=a[j]-a[j-2],v=a[j+1]-a[j-1],p=x-a[j-2],q=z-a[j-1]
   const t=clamp((u*p+v*q)/(u*u+v*v||1),0,1)
   if((p-u*t)**2+(q-v*t)**2<d*d)return true
  }
  return false
 }
 const banks=channels.map(([w,a])=>[w,a,extents(a)])
 const water=waterLots.map(a=>extents(a))
 function submerged(x,z){
  return water.some(b=>x>b.x&&x<b.u&&z>b.z&&z<b.v&&withinRing(b.a,x,z))||
   banks.some(([w,a,b])=>x>b.x-w&&x<b.u+w&&z>b.z-w&&z<b.v+w&&closeTo(a,x,z,w/2))
 }
 for(let i=TREES.length-1;i>=0;i--){
  let [x,z]=TREES[i]
  if(submerged(x,z)||x> -1080&&x< -812&&z>3710&&z<3820&&closeTo(wetlandDeck,x,z,3)||x> -1500&&x< -730&&z>2650&&z<3980&&
    (withinRing(estateLand,x,z)||hitsLot(x,z,.75)||paths.some(a=>closeTo(a,x,z,2.2))||
    x>-1068&&x< -781&&z>2992&&z<3134))TREES.splice(i,1)
 }
 for(let j=F.bays.length-1;j>=0;j--){
  const [x,z]=F.bays[j]
  if(submerged(x,z)||withinRing(estateLand,x,z)||withinRing(yPark,x,z))F.bays.splice(j,1)
 }
 const occupied=fineRoads.filter(r=>!r.trail&&r.x< -570&&r.u> -1500&&r.z<4000&&r.v>2660)
 function tree(x,z,r){
  if(submerged(x,z)||hitsLot(x,z,r*.65)||paths.some(a=>closeTo(a,x,z,a===wetlandDeck?3:2.15))||
     occupied.some(q=>x>q.x-20&&z>q.z-20&&x<q.u+20&&z<q.v+20&&closeTo(q.a,x,z,.5*q.w+1)))return
  TREES.push([x,z,r])
 }
 // Draw the canopy where the satellite view shows wooded areas.
 for(let [a,N,r] of [[woods,4100,3.7],[yPark,1220,2.47],[estateLand,490,1.98]]){
  const b=extents(a)
  for(let j=1;j<=N;j++){
   let x=mix(b.x,b.u,hashUnit(3389+j*71)),z=mix(b.z,b.v,hashUnit(1019+j*1235))
   if(!withinRing(a,x,z))continue
   if(a===yPark&&(x< -1140||x< -1021&&z>3764||z>3830&&x> -1000||x> -945&&x< -848&&z<3837))continue
   if(a===woods&&z>3440&&x>-1034&&x< -812)continue
   tree(x,z,r*(.64+.65*hashUnit(j*514)))
  }
 }
 for(let j=0;j<89;j++)tree(-1394+j*8.7,3620-j*.887,2.69+.76*hashUnit(j+19))
 const teak=swatch('78593d'),rail=swatch('624533'),metal=swatch('ebebde')
 // Four tiers facing the small stage by the western lawn.
 for(let j=0;j<4;j++)for(let k=0;k<19;k++){
  const a=.23+k*.15,r=9+j*1.66,x=-1102+r*cos(a),z=3860-r*sin(a)
  if(!hitsLot(x,z,1)&&!submerged(x,z))box(x,altitude(x,z)-.12,z,r*.154,.4+j*.28,1.47,teak,PI/2-a)
 }
 // Low groups of rushes at the shoreline. No extra markers or map imagery.
 const sedge=[swatch('8d9852'),swatch('a19e57'),swatch('778849')]
 for(let a of marsh)for(let j=0;j<a.length;j+=2){
  const u=a[j],v=a[j+1],dx=a[(j+2)%a.length]-u,dz=a[(j+3)%a.length]-v
  const length=hypot(dx,dz),heading=Math.atan2(dz,dx)
  for(let k=0;k<length;k+=1.58){
   const h=hashUnit(j*150+k*92+73)
   if(h<.39)continue
   const x=u+(k*dx+dz*(.47+h))/length,z=v+(k*dz-dx*(.47+h))/length
   if(paths.some(a=>closeTo(a,x,z,2.5)))continue
   const y=altitude(x,z)
   for(let p=0;p<4;p++){
    const n=x+cos(p*3.7+h)*.38,m=z+sin(p*3.7+h)*.38
    tri([n-.18,y-.1,m-.12],[n+.18,y-.1,m+.12],[n+.24*cos(p+heading),y+.35+h*.73,m+.18*sin(p+heading)],sedge[p%3])
    tri([n-.12,y-.1,m+.18],[n+.12,y-.1,m-.18],[n+.17*cos(p+heading),y+.29+h*.68,m+.12*sin(p+heading)],sedge[(p+1)%3])
   }
  }
 }
 const deck=wetlandDeck
 for(let j=2;j<deck.length;j+=2){
  const dx=deck[j]-deck[j-2],dz=deck[j+1]-deck[j-1],L=hypot(dx,dz),a=Math.atan2(dz,dx),n=ceil(L/2.4)
  for(let k=0;k<n;k++){
   const x=deck[j-2]+dx*(k+.5)/n,z=deck[j-1]+dz*(k+.5)/n,y=altitude(x,z)
   box(x,y-.22,z,L/n+.04,.38,3.2,teak,a)
   for(let u of [-1,1]){
    const X=x-sin(a)*u*1.5,Z=z+cos(a)*u*1.5
    box(X,y-.22,Z,.14,1.45,.13,rail,a)
    for(let h of [.61,1.09])box(X,y+h,Z,L/n+.035,.093,.09,teak,a)
   }
  }
 }
 for(let side of [-1,1]){
  const x=-855,z=3070+side*52.5,y=altitude(x,z)
  for(let u of [-3.66,3.66])box(x+u,y-.16,z,.14,2.62,.14,metal)
  box(x-0,y+2.4,z,7.45,.14,.15,metal)
 }
 for(let x of [-1046,-1035])for(let k=0;k<17;k++){
  const z=3026+2.55*k
  if(!hitsLot(x,z,2.3))F.bays.push([x,z,1.57])
 }
 for(let a of garageLanes){
  const x=(a[0]+a[2]+a[10]+a[8])/4,z=(a[1]+a[3]+a[11]+a[9])/4,y=altitude(x,z)
  const heading=Math.atan2(a[3]-a[1],a[2]-a[0])
  box(x,y+3.2,z,32,.34,14.8,slate,heading)
  for(let s of [-1,1])for(let t=-15;t<=15;t+=7.5){
   const u=x+cos(heading)*t-sin(heading)*s*6.4,v=z+sin(heading)*t+cos(heading)*s*6.4
   box(u,min(y,altitude(u,v))-.18,v,.4,3.56+max(0,y-altitude(u,v)),.4,metal,heading)
  }
  for(let t of [-12,-4,4,12])box(x+cos(heading)*t,y+3.53,z+sin(heading)*t,.18,.15,14.8,metal,heading)
 }
}
