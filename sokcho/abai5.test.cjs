'use strict'
const test=require('node:test')
const assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const district=require('./data/district.json'),streets=require('./data/streets.json')
const D=structuredClone(district),ST=structuredClone(streets),R=D.roads,T=ST.routes
const widths={},patch=require('./abai5.cjs')
patch(D,ST,widths)
const {west,out,portLink,beachLink,rampId,refs,corrected}=ST.abai5
function wetMask(d){
 const m=new Uint8Array(d.n*d.m)
 let start=0
 d.wet.forEach((n,i)=>{if(i%2)m.fill(1,start,start+n);start+=n})
 assert.equal(start,m.length)
 return m
}
const mask=wetMask(D)
const wet=(x,z)=>mask[Math.round((x-D.start[0])/16)+Math.round((z-D.start[1])/16)*D.n]
const mesh=[],drawn=[]
const push=(...args)=>mesh.push(args.flat())
const api=vm.runInNewContext(fs.readFileSync(path.join(__dirname,'abai5.js'),'utf8')+';abai5Street',{
 D,ST,clamp:(x,l,h)=>Math.max(l,Math.min(h,x)),max:Math.max,
 cos:Math.cos,sin:Math.sin,hypot:Math.hypot,deckLevel:()=>13.5,altitude:()=>2,
 quad:push,stroke3:push,box:push,steel:1,slate:2,deckGrey:3,bridgeBlue:4,
 redPillar:5,white:6,stone:11,red:7,yellow:8,lightWhite:9,glass:10
})
test('Abai access joins both original endpoints and avoids a false crossing of the shipping lane',()=>{
 assert.deepEqual(R[portLink][2].slice(0,2),district.roads[2202][2].slice(0,2))
 assert.deepEqual(R[portLink][2].slice(-2),district.roads[2174][2].slice(0,2))
 assert.equal(D.roads[2454][4],1)
 assert.equal(R[west][4],1)
 assert.equal(T[136][3],1)
 assert.equal(T[rampId][3],1)
 assert.equal(R[2454][2][1],-775)
 assert.equal(R[west][2].at(-1),-775)
 assert.equal(R[2454][2].at(-1),-936.86)
 assert.deepEqual(T[136][4],R[2454][2])
 assert.deepEqual(R[out][2].slice(-2),R[west][2].slice(0,2))
 for(const [id,ids] of Object.entries(refs)){
  const line=T[id][4]
  assert.equal(ids.length,line.length/2-1)
  ids.forEach((ref,j)=>{
   const a=R[ref-1][2]
   assert(a.some((x,n)=>n%2===0&&line.slice(2*j,2*j+4).every((v,i)=>a[n+i]===v)))
  })
 }
 assert.equal(wet(772,-700),1)
 assert.equal(wet(699,-1074),1)
 assert.equal(wet(961,-947),1)
 assert.throws(()=>patch(D,ST,widths))
})
test('Adjusted shore preserves the straits and keeps every sampled local surface centreline on dry cells',()=>{
 const legacy=wetMask(district)
 assert.equal(legacy.reduce((n,v,k)=>n+(v-mask[k]),0),corrected)
 assert.equal(corrected,48)
 for(const id of [portLink,beachLink,out,2202,2204,2300,2301,2174,2189,754,2196,91]){
  const a=R[id][2]
  for(let i=2;i<a.length;i+=2){
   const x=a[i-2],z=a[i-1],dx=a[i]-x,dz=a[i+1]-z,n=Math.ceil(Math.hypot(dx,dz)*2)
   for(let j=0;j<=n;j++)assert.equal(wet(x+dx*j/n,z+dz*j/n),0,'wet R'+id)
  }
 }
})
test('The opposite one-way ramps meet the deck, descend to grade and draw finite geometry',()=>{
 for(const id of [2454,west]){
  const a=R[id][2]
  const rise=[]
  for(let j=0;j<a.length;j+=2)rise.push(api.lift(a[j],a[j+1]))
  if(id===2454)rise.reverse()
  assert.equal(rise[0],0)
  assert.equal(rise.at(-1),11.5)
  assert(rise.every((h,j)=>!j||h>rise[j-1]))
 }
 api.build()
 assert(mesh.length>500&&mesh.flat().every(Number.isFinite))
 const g={save(){},restore(){},beginPath(){},lineTo(){},closePath(){},fill(){}}
 api.ground(g)
 api.draw(g,(p,o,w,c)=>{assert(p.every(Number.isFinite)&&w>0&&c);drawn.push(p)},2)
 assert(drawn.length>35)
})
test('The three village alleys retain endpoints and clear opposing shop fronts',()=>{
 const fronts=[16023,17222,17223,17224,17225,17227,17246,17247,17250,17253,17255,17256,
  17260,17261,17266,17267,17275,17276,17283,17284,17287,17294,17295,17457]
 for(const id of [2182,2184,2192]){
  const a=R[id][2],raw=district.roads[id][2]
  assert.deepEqual(a.slice(0,2),raw.slice(0,2))
  assert.deepEqual(a.slice(-2),raw.slice(-2))
  assert(widths[id]>=2.9&&widths[id]<R[id][5])
  for(let j=2;j<a.length;j+=2){
   const x=a[j-2],z=a[j-1],u=a[j]-x,v=a[j+1]-z,n=Math.ceil(Math.hypot(u,v)*10)
   for(let k=0;k<=n;k++){
    const X=x+u*k/n,Z=z+v*k/n
    for(const b of fronts){
     const p=D.buildings[b][8]
     for(let i=0,h=p.length-2;i<p.length;h=i,i+=2){
      const dx=p[i]-p[h],dz=p[i+1]-p[h+1],m=X-p[h],l=Z-p[h+1]
      const t=Math.min(1,Math.max(0,(m*dx+l*dz)/(dx*dx+dz*dz)))
      assert(Math.hypot(m-t*dx,l-t*dz)>widths[id]/2+.15,'R'+id+' B'+b)
     }
    }
   }
  }
 }
})
