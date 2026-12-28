"""Level the existing Iksan rail formation. See audit/rail24.md."""

_PROFILE = r"""
// Elevations refer to the running plane, in metres before display scaling.
// Switches sharing a chainage use one profile. The western branches use x,
// the main corridor uses z. Only grade-separated routes have distinct levels.
const rail24=(()=>{
 const p=southPaths23
 const main=[[-1420,19.69],[-1411.331,19.49],[-1290,16.55],[-1000,10.8],
  [-825,10.45],[-350,10.08],[-135,10.15],[110,11.72],[425,15.81],
  [698,17.35],[1110,14.52],[1335,14.3],[1640,14.12],[2010,12.63],
  [2800,12.63],[3164,10.38],[3262,9.97],[3421,8.2],[3472,9.4],
  [3638,7.75],[3812,8.46],[3944,8.46],...p.fast]
 const lower=[...main.filter(a=>a[0]<=3944),[4071,9.32],[4350,10.77],
  [4670,12.35],[4930,12.56],[5440,12.25]]
 const yard=[[-5810,14.65],[-5350,14.5],...p.jang,[-3790,12.63],[-3660,12.63]]
 const east=[...p.east.slice(0,-1),p.tri.at(-1),p.east.at(-1),[-2740,13.68],[-2420,13.1],[-2164,11.86],[-1510,11.86]]
 const tri=[[-5810,14.65],[-5350,14.5],...p.tri,...east.slice(-5)]
 const turn=[[2640,12.63],[2799,12.63],...p.turn]
 const side=new Set([406997636,406997639,406997640,406997641,406997642,559758531,883069971])
 const diagonal=new Set([559758530,867905274,457642335,457642336])
 const jeolla=new Set([407005590,406997687,406997691,238261159,238261154,1305134312,
                       238261152,1305134313])
 const slow=new Set([406997664,406997667,406997679,406997696,406997698,406997699,
                     406997701,406997703,406997704,406997706,406997707,407005582,407005589])
 function level(x,z,id){
  if(id!=null){
   if(side.has(id))return southLevel23(yard,x)
   if(diagonal.has(id))return southLevel23(x< -3074?tri:east,x)
   if(jeolla.has(id)){
    if(z<3664)return southLevel23(turn,z)
    const e=southLevel23(east,x)
    return z>=3707?e:mix(southLevel23(turn,z),e,smooth((z-3664)/43))
   }
   if(z>4000&&x> -3150)return southLevel23(east,x)
   if(slow.has(id))return southLevel23(lower,z)
  }
  return southLevel23(main,z)
 }
 // A single correction at each native node before adaptive triangulation.
 // The lower line takes precedence at overlaps. Keep the land below spans
 // and ease the shoulders into the original surface away from the tracks.
 function form(Y,X,Z,ax,az){
  const n=X.length,bed=new Map(),central=new Uint8Array(Y.length)
  for(const [id,,,,a] of RAIL.lines)for(const q of alongRail(a).seg){
   const x=q.x+q.dx*q.l,z=q.z+q.dz*q.l
   const i0=ceil(ax.at(min(x,q.x)-42)),i1=floor(ax.at(max(x,q.x)+42))
   const j0=ceil(az.at(min(z,q.z)-42)),j1=floor(az.at(max(z,q.z)+42))
   for(let j=j0;j<=j1;j++)for(let i=i0;i<=i1;i++){
    const u=X[i]-q.x,v=Z[j]-q.z,s=clamp(u*q.dx+v*q.dz,0,q.l)
    const r=(u-s*q.dx)**2+(v-s*q.dz)**2
    if(r>=42*42)continue
    const k=j*n+i,w=smooth(clamp((42-sqrt(r))/32,0,1))
    const opening=smooth(clamp(min(X[i]+3380,-3040-X[i],Z[j]-3870,4290-Z[j])/50,0,1))
    const target=level(X[i],Z[j],id)-.33-5.68*opening,g=Y[k],d=target-g
    // Gyemun-gil and the Sindong side road climb along the west shoulder.
    // Keep the low road surface below the formation at R2823 and R2653.
    const west=smooth(clamp(min(-3560-X[i],Z[j]+1070,-680-Z[j])/50,0,1))
    const strength=d<=0?1:(1-opening)*(1-.85*west)*smooth(clamp((3.8-d)/2.4,0,1))
    const h=mix(g,target,strength*w)
    const prev=bed.get(k)
    if(r<9*9)central[k]=1
    if(!prev)bed.set(k,{h,ceiling:w===1?target:Infinity})
    else{
     if(h<g&&h<prev.h||h>=g&&prev.h>=g&&h>prev.h)prev.h=h
     if(w===1)prev.ceiling=min(prev.ceiling,target)
    }
   }
  }
  for(const [k,b] of bed)Y[k]=min(b.h,b.ceiling)
  return central
 }
 return {level,form}
})()
"""

def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('rail24 hook '+a[:75])
        engine=engine.replace(a,b)

    # Reuse the 23rd edition's survey controls as-is before the mesh is made.
    i=engine.index('// Explicit line keys distinguish')
    j=engine.index('// Monotone piecewise cubic',i)
    records=engine[i:j]
    once(records,'')
    hook='function makeRelief(source){'
    once(hook,records+_PROFILE+hook)
    hook=' const limit13=(i,j)=>'
    once(hook,''' let formation24=!source&&heights13.count&&western?rail24.form(Y,X,Z,ax,az):null
 const limit13=(i,j)=>formation24?.[j*n+i] ? .08:''')
    hook=' // Retain the existing mesh and the Boseok-ro profile at the junction.'
    once(hook,' formation24=null\n'+hook)
    hook='function railHeight(x,z,line23){'
    once(hook,hook+r"""
 // Keep an imported DTM and roads away from the actual tracks on the
 // previous model. Null IDs otherwise follow KTX, except the Inhwa girders.
 if(!relief.provided&&heights13.count&&(line23!=null||x> -3800&&x< -3240||x> -4320&&x< -3100&&z>2700)){
  if(line23==null&&x>=-3327&&x<=-3102&&z>3940&&z<4220&&inHwa78){
   const a=min(-3107,x)
   line23=z>(inHwa78.section(1,a)+inHwa78.section(2,a))*.5?559758530:238261152
  }
  return 6.77+(rail24.level(x,z,line23)-6.77)*reliefFactor22
 }""")
    # Every component of one cross-section shares the centreline height.
    # Use the same section for both rails, sleepers, ballast and parapets.
    once('return [x,railHeight(x,z,id)+h,z]',
         'return [x,railHeight(p.x+p.dx*s,p.z+p.dz*s,id)+h,z]')
    once('return [x,railHeight(x,z,id)-.19,z]',
         'return [x,railHeight(p.x+p.dx*p.l*j/n,p.z+p.dz*p.l*j/n,id)-.19,z]')
    # The final six rails are near the east ramp of Seonhwa-ro.
    # Restore the vehicle envelope across the full width of the formation.
    hook='  const seonhwa=id===1816'
    # Iksan-daero 27-gil also crosses R2712 west of the railway.
    once(hook,hook+'''
  if(seonhwa&&!relief.provided)crest+=1.54
  if(id===2832&&!relief.provided)crest+=1.55''')
    # The bed is deliberately above the terrain. Close both sides even
    # at real scale, and continue down to grade on shallow embankments.
    hook='    const raised=railHeight(p.x+p.dx*s,p.z+p.dz*s,id)-altitude(p.x+p.dx*s,p.z+p.dz*s)>.36'
    once(hook,"""    function foot24(a){
     const y=a[1],g=altitude(a[0],a[2])
     return [a[0],y-g<2.8?min(y-.96,g-.18):y-.96,a[2]]
    }""")
    hook='     if(raised)quad(point(s,side*1.94,-.18),point(t,side*1.94,-.18),point(t,side*1.94,-1.12),point(s,side*1.94,-1.12),coolSlate)'
    once(hook,"""     const a24=point(s,side*1.94,-.178),b24=point(t,side*1.94,-.178)
     quad(a24,b24,foot24(b24),foot24(a24),coolSlate)""")
    # Allocate for the extra sidewalls and local mesh refinement at startup.
    once('(gl?3420000:4420000)','(gl?3500000:4480000)')
    once('buf.length===19*4420000','buf.length===19*4480000')
    return engine
