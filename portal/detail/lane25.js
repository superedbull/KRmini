// At the same distance along the same road, reduce only the local rightward
// displacement. Leave at least 1.30 m to the centre for the body where possible.
function inward25(r,s,l,k,dx,dz,len,x,z){
 const a=r.inward25
 if(!a||s<a[0]||s>a[a.length-2])return [x,z,r.roads[l]]
 let i=0,j=a.length/2-1
 while(i+1<j){const m=(i+j)>>1;if(a[2*m]<=s)i=m;else j=m}
 const q=i*2
 const shift=mix(a[q+1],a[q+3],clamp((s-a[q])/(a[q+2]-a[q]),0,1))*.01
 if(shift<=0)return [x,z,r.roads[l]]
 const X=x-r.a[2*l]-k*dx,Z=z-r.a[2*l+1]-k*dz
 const normal=(Z*dx-X*dz)/len
 const f=normal>1.3?min(shift/max(.001,hypot(X,Z)),1-1.3/normal):0
 return [x-f*X,z-f*Z,r.roads[l]]
}
