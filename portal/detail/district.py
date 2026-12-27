"""Compact two-channel height/occupancy field shared by both renderers."""
def transform(engine):
    for a, b in [
        ('function makeGL(){', FIELD + '\nfunction makeGL(){'),
        (' const groundTex=G.createTexture()', BIND + '\n const groundTex=G.createTexture()')
    ]:
        assert engine.count(a)==1, a
        engine=engine.replace(a,b)
    return engine

# Scan measured building outlines once, rather than projecting every
# building onto every window. Never stamp the polygon's bounding box.
FIELD=r"""
function districtField(n){
 const east=typeof palWing84!=='undefined'&&palWing84?palWing84.east:D.w
 const x0=westEdge-18,z0=-D.h-18,dx=n/(east+18-x0),dz=n/(southEdge+18-z0)
 const data=new Uint8Array(n*n*2),cuts=[]
 const sorted=(a,b)=>a-b
 for(let i=0;i<D.buildings.length;i++){
  const b=D.buildings[i]
  if(!b||retiredParts.has(i)||!(b[4]>0))continue
  const p=b[8],m=b[13]*2
  if(!p||m<6||m>p.length)continue
  const top=clamp(round(roofs[i]+12),1,255)
  let lo=Infinity,hi=-Infinity
  for(let j=1;j<m;j+=2){lo=min(lo,p[j]);hi=max(hi,p[j])}
  const last=min(n,ceil((hi-z0)*dz-.5))
  for(let row=max(0,ceil((lo-z0)*dz-.5));row<last;row++){
   const y=(row+.5)/dz+z0
   cuts.length=0
   for(let a=m-2,j=0;j<m;a=j,j+=2){
    const u=p[a+1],v=p[j+1]
    if((u>y)===(v>y))continue
    const x=p[a]+(p[j]-p[a])*(y-u)/(v-u)
    cuts.push(ceil((x-x0)*dx-.5))
   }
   if(cuts.length>2)cuts.sort(sorted)
   else if(cuts[0]>cuts[1]){const t=cuts[0];cuts[0]=cuts[1];cuts[1]=t}
   for(let j=0;j+1<cuts.length;j+=2){
    const end=min(n,cuts[j+1])
    for(let x=max(0,cuts[j]);x<end;x++){
     const k=(x+row*n)*2
     data[k]=max(data[k],top);data[k+1]=255
    }
   }
  }
 }
 // Canopy samples are weighted by cell coverage. Preserve roofs under trees.
 for(const t of (treeInstances.length?treeInstances:facadeTrees)){
  const xx=floor((t[0]-x0)*dx),yy=floor((t[2]-z0)*dz)
  if(xx<0||yy<0||xx>=n||yy>=n)continue
  const q=(xx+yy*n)*2
  if(data[q+1]===255)continue
  const cover=min(134,round(28+t[3]*t[3]*dx*dz*80))
  data[q]=max(data[q],round(clamp(t[1]+2.2*t[3]+12,1,255)*cover/255))
  data[q+1]=max(data[q+1],cover)
 }
 return {data,x0,z0,dx,dz,n}
}
"""
BIND=r"""
 {
  const f=districtField(compactGPU?(smallGPU?1024:1536):2048),T=G.TEXTURE_2D
  G.activeTexture(G.TEXTURE0+12);G.bindTexture(T,G.createTexture())
  G.texImage2D(T,0,G.RG8,f.n,f.n,0,G.RG,G.UNSIGNED_BYTE,f.data)
  G.generateMipmap(T)
  param(G.TEXTURE_MIN_FILTER,G.LINEAR_MIPMAP_LINEAR);param(G.TEXTURE_MAG_FILTER,G.LINEAR)
  param(G.TEXTURE_WRAP_S,G.CLAMP_TO_EDGE);param(G.TEXTURE_WRAP_T,G.CLAMP_TO_EDGE)
  for(const p of [staticProg,dynProg,groundProg,treeInstProg,carInstProg,personInstProg]){
   G.useProgram(p)
   G.uniform1i(u('districtMap',p),12)
   G.uniform4f(u('districtGrid',p),f.x0,f.z0,f.dx/f.n,f.dz/f.n)
  }
  G.activeTexture(G.TEXTURE1)
 }
"""
# Store premultiplied heights to make both mipmapping and the skyline
# interpolation robust at the transition from empty cells to rooftops.
UNIFORMS=r"""
 uniform highp sampler2D districtMap;
 uniform highp vec4 districtGrid;
"""
GLAZING=r"""
 vec3 districtGlass(vec3 base,vec3 pos,vec3 norm,float mask,float lod){
  if(mask<.015||lod<.015)return base;
  vec3 V=normalize(mix(uEyeZoom.xyz,uAtmo.xyz-pos,uAtmo.w));
  vec3 ray=reflect(-V,norm);
  float grazing=1.-clamp(abs(dot(norm,V)),0.,1.);
  float wet=grazing*grazing*grazing;
  float day=uSunDay.w;
  vec3 sky=mix(uFogEve.xyz,vec3(.285,.566,.831)*(.23+.77*day),smoothstep(.02,.72,ray.y));
  vec3 env=mix(vec3(.145,.19,.224)*(.34+.66*day),sky,smoothstep(-.48,.29,ray.y));
  if(lod>.06){
   vec2 o=(pos.xz-districtGrid.xy)*districtGrid.zw;
   float visibility=1.;
   for(int i=0;i<4;i++){
    float t=8.+float(i)*(7.+float(i)*4.5);
    vec2 uv=o+ray.xz*t*districtGrid.zw;
    vec2 h=textureLod(districtMap,uv,0.).rg;
    float roof=h.r*255./max(.03,h.g)-12.;
    float hit=smoothstep(.065,.66,h.g)*smoothstep(-3.,1.8,roof-pos.y-ray.y*t);
    vec3 wall=mix(vec3(.143,.247,.188),vec3(.239,.302,.35),smoothstep(.28,.85,h.g));
    float rim=1.-smoothstep(.0,4.,abs(roof-pos.y-ray.y*t));
    env=mix(env,(wall+rim*.11)*(.23+.77*day),hit*visibility*lod);
    visibility*=1.-hit;
   }
  }
  float gleam=pow(max(0.,dot(uSunDay.xyz,ray)),56.)*day;
  vec3 c=mix(base,env,(.16+.43*wet)*(.32+.68*day));
  c+=vec3(.46,.58,.66)*(.06+.08*wet)*day+vec3(1.,.88,.66)*gleam*.29;
  return mix(base,c,mask*lod);
 }
"""
