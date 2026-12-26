// Project every roof triangle back onto the original footprint. The
// projected surface must cover the same area, including concave recesses.
'use strict'
const test=require('node:test'),assert=require('node:assert/strict')
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm')
const D=structuredClone(require('./data/district.json'))
const ST=structuredClone(require('./data/streets.json'))
const ROOFS=require('./data/roofs.json')
D.retiredBuildings=[]
require('./ureong.cjs')(D,ST,{})
const js=fs.readFileSync(path.join(__dirname,'houses.js'),'utf8')
const mesh=[],context={D,ST,ROOFS,tri:(a,b,c,mat)=>mesh.push([a,b,c,mat]),clamp:(v,l,h)=>Math.min(h,Math.max(l,v))}
for(const name of ['min','max','sqrt','sin','cos'])context[name]=Math[name]
vm.runInNewContext(js.slice(js.indexOf('const streetRoofIds='))+';this.ids=[...streetRoofIds]',context)
const cross=(p,q,r)=>(q[0]-p[0])*(r[2]-p[2])-(q[2]-p[2])*(r[0]-p[0])
test('street roofs preserve 21 wall outlines with no projecting facets',()=>{
 assert.equal(context.ids.length,21)
 for(const i of context.ids){
  const b=D.buildings[i],top=[]
  for(let j=0;j<b[8].length;j+=2)top.push([b[8][j],0,b[8][j+1]])
  const original=[]
  for(let j=0;j<b[9].length;j+=3)original.push(b[9].slice(j,j+3).map(n=>top[n]))
  mesh.length=0
  assert(context.pitchedRoof(i,top,b[13],0,'tile','wall'))
  let area=0
  for(const [p,q,r,mat] of mesh){
   for(const v of [p,q,r]){
    assert(v.every(Number.isFinite)&&v[1]>=0&&v[1]<=2.50001)
    assert(original.some(([a,b,c])=>{
     const signs=[cross(a,b,v),cross(b,c,v),cross(c,a,v)]
     return Math.min(...signs)>=-1e-6||Math.max(...signs)<=1e-6
    }),String(i))
   }
   if(mat==='tile')area+=Math.abs(cross(p,q,r))
   else assert(Math.abs(cross(p,q,r))<1e-6)
  }
  assert(area>0&&Math.abs(area-original.reduce((n,t)=>n+Math.abs(cross(...t)),0))<1e-5,String(i))
 }
})
