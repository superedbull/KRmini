// Replay the same static and animated triangles with two CPU renderers.
// Both consume an identical constant map texture. No GPU or network access.
const fs=require('node:fs'),path=require('node:path')
let original=fs.readFileSync(path.resolve(__dirname,'../../web/cpu.js'),'utf8').replace(/\r\n/g,'\n')
original=original.replace('const groundPixels=rasterCtx.getImageData(0,0,4096,4096).data','let groundPixels=rasterCtx.getImageData(0,0,4096,4096).data,seenOverview=overviewRevision')
original=require('../sunsea.cjs')(original,(_,s,pairs)=>pairs.reduce((a,[u,v])=>a.replace(u,v),s),'cpu').replace('function software()', 'function baselineCPU()')

module.exports=original+'\n'+String.raw`
assert.equal(REGION.id,'sokcho')
let devicePixelRatioNow=1,observed
ctx.getImageData=(x,y,w,h)=>({width:w,height:h,data:new Uint8ClampedArray(4*w*h).fill(138)})
ctx.createImageData=(w,h)=>({width:w,height:h,data:new Uint8ClampedArray(4*w*h)})
ctx.putImageData=image=>{observed=image.data.slice()}
resize();city();indexEstates();buildStreetMap();filter()
const modern=software(), old=baselineCPU()
buf=new Float32Array(27*62000);ptr=0;openingView()
let t1=0,t2=0
for(const k of ["lake","lake","cheonghak2","joyroad","border","gyodong","yeongrang","waves","by","carpark","subok","dong","by53","lakeeast","yrsea","guide"]){
location.hash="#coast-"+k;openingView();limit();prepareCamera();let L=daylight()
skyKey=k;pavement();exteriorDetail(false);prepareStill(viewStamp());moving()
let now=performance.now();old(L);const prev=observed;t1+=performance.now()-now;now=performance.now();modern(L);t2+=performance.now()-now
const diff=prev.reduce((sum,v,i)=>sum+Number(v!==observed[i]),0)
console.log("CPU",k,observed.length, diff, Math.round(t1), Math.round(t2))
assert(observed.length>100000&&observed.some(n=>n>0)&&!diff,k)
}
`
