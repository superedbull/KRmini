"""Southern rail profiles in Iksan. See audit/south23.md."""
_PATCH = r"""
// Explicit line keys distinguish a rail viaduct from another line directly
// below it. Coordinates are retained. Spot controls are in the scene datum.
// 35604038, 26D is the parallel lower track. Follow only 271 and 273 here.
const southPaths23={
 fast:[[4071,9.32],[4125.0,10.77],[4199,12.62],[4296.962,14.53],[4421.908,17.07],
       [4654.232,22.27],[4754.378,24.14],[4852.888,25.67],[5079.685,26.80],
       [5244.154,25.36],[5587,20.66]],
 // 35604028, A0151111 370, 371/373 and 36E/36F. At the eastern end the
 // control on the Jeolla line is 35604039 2365. The connecting spur has
 // 13.99 at X -3074, 35604039. Model heights refer to the rail head.
 jang:[[-4896,15.19],[-4724.008,16.34],[-4536,17.22],[-4352.367,15.83],[-4055,13.59]],
 tri:[[-4900,14.32],[-4812,14.51],[-4721,14.92],[-4551,15.58],[-4476,16.07],
      [-4401,16.76],[-4323,16.89],[-4238,18.13],[-4137.87,18.60],[-3987.774,19.54],
      [-3861.181,19.60],[-3741,18.64],[-3606.101,17.94],[-3516.993,16.97],
      [-3396.333,16.53],[-3279.79,16.16],[-3074,13.99]],
 turn:[[3153,17.31],[3330,17.29],[3456.766,15.77],[3582,16.40],[3663.833,14.75],[3706.371,15.22]],
 east:[[-3690,14.75],[-3655.509,15.22],[-3553.985,14.74],[-3435.871,15.07],
       [-3321,14.85],[-3161.968,14.21],[-2983,13.93]]
}
// Monotone piecewise cubic, flat at local extrema. No per-frame allocations.
function southLevel23(a,s){
 let i=0
 while(i<a.length-2&&s>a[i+1][0])i++
 const A=a[i],B=a[i+1],L=B[0]-A[0],t=clamp((s-A[0])/L,0,1),r=(B[1]-A[1])/L
 const q=i?(A[1]-a[i-1][1])/(A[0]-a[i-1][0]):r
 const v=i+2<a.length?(a[i+2][1]-B[1])/(a[i+2][0]-B[0]):r
 const c=q*r>0?2*q*r/(q+r):0,d=v*r>0?2*v*r/(v+r):0
 return mix(A[1],B[1],smooth(t))+t*(1-t)*L*((1-t)*c-t*d)
}
function southRail23(x,z,line23,h){
 if(z<2790||x> -2950)return h
 const p=southPaths23
 let y,t=1
 if(z>4050&&x< -3890&&(line23==null||line23===406997656||line23===636536739||
   line23===406997646||line23===406997655||line23===406997666||line23===406997668||
   line23===238261143||line23===585663257)){
  y=southLevel23(p.fast,z)
  t=(z-4050)/55
 }else if(line23===559758531||line23===883069971){
  y=southLevel23(p.jang,x)
  t=min((x+5090)/194,(-3930-x)/125)
 }else{
  // Match the two Inhwa beams, corbels and sidewalls to their own rail pair.
  let pair=0
  if(line23==null&&x>=-3327&&x<=-3102&&z>3940&&z<4220&&inHwa78){
   const xx=min(-3107,x)
   pair=z>(inHwa78.section(1,xx)+inHwa78.section(2,xx))*.5?2:1
  }
  if(pair===2||line23===559758530||line23===867905274||line23===457642335||line23===457642336){
   y=southLevel23(p.tri,x)
   t=min((x+5030)/130,(-2970-x)/104)
  }else if(pair===1||line23===238261154||line23===1305134312||line23===238261152||
     line23===1305134313||line23===457642371||line23===844729639||line23===457642345){
   y=southLevel23(p.east,x)
   if(z<3707)y=mix(southLevel23(p.turn,z),y,smooth(clamp((z-3664)/43,0,1)))
   t=min(line23===238261154?(z-3000)/153:(z-3350)/105,(-2960-x)/131)
  }else return h
 }
 if(t<=0)return h
 const target=6.77+(y-6.77)*reliefFactor22
 const gap=.25+6*smooth(clamp(min((x+3427)/90,(-2992-x)/100,(z-3860)/80,(4300-z)/80),0,1))
 return mix(h,max(altitude(x,z)+gap,target),smooth(min(t,1)))
}
"""

def transform(engine):
    hook = 'function railHeight('
    if engine.count(hook) != 1 or 'function southRail23(' in engine:
        raise ValueError('Check southern rail height hook')
    return engine.replace(hook, _PATCH+hook)
