// Independent of the main build. node sokcho/harbour.test.cjs
'use strict'
const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path')
const data=name=>JSON.parse(fs.readFileSync(path.join(__dirname,'data',name+'.json'),'utf8'))
const D=data('district'),F=data('fronts'),R=data('roofs'),S=data('stores')
const prior=D.buildings.length,roads=JSON.stringify(D.roads)
D.retiredBuildings=[1,3450]
const {tower,shops}=require('./harbour.cjs')(D,{},null,F,R)
assert.deepEqual(D.retiredBuildings,[1,3450,3451,3453,3454,3455,3466])
assert.equal(D.buildings.length,prior+2)
assert.equal(JSON.stringify(D.roads),roads)
assert.equal(D.buildings[tower][5],13)
assert.equal(D.buildings[shops][5],1)
assert.equal(S[3167][0],'차니반점')
assert.equal(D.links[3167],shops)
assert.equal(D.links[3165],-1)
assert.equal(D.links[3163],2564)
assert.equal(D.links[3344],3669)
for(const i of [tower,shops]){
 assert(R.index[i]>=0&&R.index[i]<R.palette.length&&R.form[i]===0)
 const b=D.buildings[i],q=b[8],t=b[9]
 const det=(j,k)=>q[j*2]*q[k*2+1]-q[j*2+1]*q[k*2]
 const area=Array.from({length:b[13]},(_,j)=>det(j,(j+1)%b[13])).reduce((a,v)=>a+v,0)*.5
 let fill=0
 for(let j=0;j<t.length;j+=3){
  const [a,b,c]=t.slice(j,j+3)
  fill+=Math.abs(det(a,b)+det(b,c)+det(c,a))*.5
 }
 assert(Math.abs(area-fill)<1e-5)
 assert(i===shops?area>550&&area<560:area>645&&area<650)
}
const text=name=>fs.readFileSync(path.join(__dirname,name+'.js'),'utf8')
function span(name,start,end){
 const source=text('../web/'+name)
 const i=source.indexOf(start),j=source.indexOf(end,i)
 assert(i>=0&&j>i)
 return source.slice(i,j)
}
// Common mesh functions and sign metadata, using a sloped synthetic site.
const model=new Function('D',[
 'const {min,max,abs,hypot,cos,sin,sqrt,round,floor}=Math,altitude=(x,z)=>14+(x-730)*.018,roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])',
 span('engine','const palettes=', 'const world='),
 'const silverPaint=steel',
 span('residences','const estateInks=', 'function estate('),
 span('frontage','const panels=', 'const apartments='),
 span('architecture','function normalStrip(', 'function styleFor('),
 span('retail','function facadeKit(', 'function storeShell('),
 text('harbour'),
 'for(const i of Object.values(D.harbour))if(!harbourStreet.shell(i))throw Error("missing model");return {panels,mesh:buf.slice(0,ptr),street:harbourStreet}'
].join('\n'))
const {panels,mesh,street}=model(D)
assert(mesh.length>0&&mesh.length%27===0&&mesh.every(Number.isFinite))
assert(!street.owns(3669))
assert(!street.shell(2564))
assert.deepEqual(panels.map(p=>p.siteText),['차니반점','GS25'])
assert(panels[1].z<panels[0].z&&panels.every(p=>p.dz<-.9))
console.log('법대로 20',D.harbour,mesh.length/27,'triangles',panels.map(p=>[p.siteText,p.x,p.z]))
