// Longitudinal coordinate, transverse displacement (metres). Each adjustment
// blends into unchanged streets on both ends, preserving source chainage.
const localI27={
 1702:[1,[[463,0],[476,3.5],[481,3.5],[510,0]]],
 1835:[1,[[4954,0],[4979,-3.6],[4991,-3.6],[5013,.1],[5026,2.55],[5030,2.55],[5047.89,0]]],
 2642:[1,[[628,0],[652,5.91],[673,5.41],[685,5.62],[692,5.62],[720,1.98],[751,7.2],[775,7.2],[800,0]]],
 2717:[0,[[-5018,0],[-4970,-4.8],[-4949,-7.8],[-4940,-7.8],[-4919.08,0]]],
 2721:[1,[]],
 2916:[1,[[2059,0],[2100,-6.5],[2119,-6.5],[2139,3.57],[2144,3.57],[2162,1.15],[2174,1.15],[2205,0]]],
 2987:[0,[[-5118,0],[-5092,10.5],[-5076,10.5],[-5032,0]]]
}
const roadsForTrafficI27={401:1702,467:1835,714:2642,743:2717,744:2717,833:2987}
function displacementI27(id,q){
 const a=localI27[id][1]
 if(!a.length)return 0
 if(q<=a[0][0]||q>=a.at(-1)[0])return 0
 for(let k=1;k<a.length;k++){
  const [u,v]=a[k-1],[x,y]=a[k]
  if(q<=x)return mix(v,y,smooth((q-u)/(x-u)))
 }
 return 0
}
function paveI27(r){
 if(r.id===2580||r.id===2915){
  const a=r.a.slice()
  a[a.length-2]+=displacementI27(r.id===2580?1702:2916,a.at(-1))
  return {...r,...extents(a)}
 }
 const t=localI27[r.id]
 if(!t||!t[1].length)return r
 const a=[],b=r.a,ax=t[0],profile=[]
 for(let j=0;j<b.length;j+=2){
  const k=j/2,n=j?ceil(hypot(b[j]-b[j-2],b[j+1]-b[j-1])/2.5):1
  for(let i=1;i<=n;i++){
   const v=i/n,u=i===n?[b[j],b[j+1]]:[mix(b[j-2],b[j],v),mix(b[j-1],b[j+1],v)]
   u[1-ax]+=displacementI27(r.id,u[ax])
   a.push(...u)
   if(r.profile)profile.push(...u,k?mix(r.profile[k*3-1],r.profile[k*3+2],v):r.profile[2])
  }
 }
 return r.profile?{...r,...extents(a),profile}:{...r,...extents(a)}
}
function linePoint25(r,s){
 const p=beforeI27(r,s),id=p[2],config=localI27[id]
 if(!config)return p
 let i=0,j=r.d.length-1
 while(i+1<j){const m=(i+j)>>1;if(r.d[m]>s)j=m;else i=m}
 const ax=config[0],u=2*i+ax,k=clamp((s-r.d[i])/max(.001,r.d[j]-r.d[i]),0,1)
 if(id===2717||id===2721){
  const x=mix(r.a[2*i],r.a[2*j],k),z=mix(r.a[2*i+1],r.a[2*j+1],k)
  const fade=smooth(clamp(id===2717?min((x+5006)/28,(-4919.08-x)/15):min((z-1661)/11,(1688.59-z)/10),0,1))
  const d=hypot(p[0]-x,p[1]-z)
  if(d>1.72){const f=fade*(1-1.72/d);p[0]=mix(p[0],x,f);p[1]=mix(p[1],z,f)}
 }
 p[1-ax]+=displacementI27(id,mix(r.a[u],r.a[u+2],k))
 return p
}
function along(route,s,lateral=0,vehicle=false){
 const p=alongBeforeI27(route,s,lateral,vehicle)
 const id=roadsForTrafficI27[route.id]
 if(route.walk||!id)return p
 const ax=localI27[id][0],u=p[ax],d=displacementI27(id,u)
 if(d){
  const dx=cos(p[2]),dz=sin(p[2]),v=displacementI27(id,u+(ax?dz:dx))-d
  p[2]=Math.atan2(dz+(ax?0:v),dx+(ax?v:0))
  p[1-ax]+=d
 }
 return p
}
