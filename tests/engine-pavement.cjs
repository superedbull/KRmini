// Run with Node.js only: node engine-pavement.cjs [web/pavement.js]
const fs=require('node:fs'),path=require('node:path'),test=require('node:test'),assert=require('node:assert/strict')
const src=fs.readFileSync(process.argv[2]||path.join(__dirname,'../web/pavement.js'),'utf8')
function part(from,to){
 const i=src.indexOf(from),j=src.indexOf(to,i+1)
 assert.ok(i>=0&&j>i,'Cannot locate '+from)
 return src.slice(i,j)
}
// Exercise the actual helpers and lane pass without booting the rest of the scene.
const make=new Function('g','x','z','size',`
 const {min,max,hypot,round,abs}=Math,overview=false,density=4,hair=.16,stripe=.16,hanaroSouth=3299
 ${part('function clipSeg(', 'function addRotRect(')}
 ${part(' const half=size*.5', ' if(western){')}
 function mark(segments){
 ${part(" g.lineCap='butt'","  let hasCross=false").replace(/\{\s*$/,'')}
 }
 return {line,street,dashedLine,mark}`)
function fixture(x,z,size=50){
 const strokes=[]
 let points,offset=[0,0]
 const g={
  save(){},restore(){},translate(u,v){offset=[u,v]},rotate(){},setLineDash(){},
  beginPath(){points=[]},moveTo(x,z){points.push(x,z)},lineTo(x,z){points.push(x,z)},
  stroke(){strokes.push({points,col:this.strokeStyle,phase:this.lineDashOffset,offset})}
 }
 return {...make(g,x,z,size),g,strokes}
}
test('Youngman entrance lines survive local translate/rotate, world streets are still clipped',()=>{
 const {g,line,street,strokes}=fixture(-4900,1540,260)
 const bulb=[12,-78,2,-81,-2,-81,-5,-79,-5,-72,-2,-70,3,-70,12,-73]
 street(bulb,2.2,null,0,'#d6cdb9')
 assert.equal(strokes.length,0)
 g.translate(-4900,1540);g.rotate(.2);line(bulb,2.2,'#d6cdb9')
 assert.equal(strokes.length,1)
 assert.deepEqual(strokes[0].points,bulb)
})
for(const dash of [[.098,.47],[.23,.14]])test('Positive phase includes both earlier segments and clipped prefix '+dash,()=>{
 const {g,dashedLine,strokes}=fixture(490.125,0)
 dashedLine([0,0,200,0,300,0,900,0],1,'#fff',dash)
 assert.equal(strokes.length,1)
 const [{phase,points}]=strokes
 assert.ok(Math.abs(phase-439.125)<1e-8,'actual phase '+phase)
 assert.ok(Math.abs(points[0]-phase)<1e-8)
 assert.equal(g.lineDashOffset,0)
})
// web/data/district.json road 185. Test two pans past 83 m and one near the start.
const a=[-2103.25,1896.27,-2222.31,1724.85,-2407.2,1660.18]
const length=Math.hypot(a[2]-a[0],a[3]-a[1])
for(const t of [30,84,155])test('Seonhwa-ro 53-gil red pavement stays in [0,83] m, camera at '+t+' m',()=>{
 const f=t/length,{mark,strokes}=fixture(a[0]+f*(a[2]-a[0]),a[1]+f*(a[3]-a[1]),40)
 mark([{id:185,a,w:6.4,n:2,name:'선화로53길'}])
 const reds=strokes.filter(s=>s.col==='#aa5a50')
 assert.equal(reds.length,t===155?0:1)
 for(const {offset,points} of reds){
  const start=Math.hypot(offset[0]-a[0],offset[1]-a[1])
  assert.ok(start+points[2]<=83+1e-8,'red ended at '+(start+points[2]))
  if(t===84)assert.ok(Math.abs(start+points[2]-83)<1e-8)
 }
})
