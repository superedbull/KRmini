const fs = require('node:fs'), assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/dongsan.cjs','utf8')
const vars=code.slice(0,code.indexOf('const model = eval('))
const capture=String.raw`
const painted=[]
let path=[],dash=[],stack=[]
Object.assign(ctx,{
  beginPath(){path=[]},moveTo(x,z){path.push([x,z])},lineTo(x,z){path.push([x,z])},save(){stack.push(dash)},restore(){dash=stack.pop()||[]},
  stroke(){if(path.length>1&&path.some(([x,z])=>x>-1910&&x<-1800&&z>3740&&z<3890)&&['#f4f1df','#e3b449'].includes(ctx.strokeStyle))painted.push([ctx.strokeStyle,dash,ctx.lineWidth,path])},
  setLineDash(a){dash=a}
})
const run=eval(engine.slice(0,end)+'\n resize();city();return {streetPasses81,dongSpan14,dongProfile14,dongRelative,along,routes,TREES};})()')
const iter=run.streetPasses81(ctx,-1845,3810,284,false,5)
let done=false
while(!done)({done}=iter.next())
let colors=[]
for(const [color,d,w,p] of painted){
 const metric=p.map(([x,z])=>run.dongRelative(x,z).map(v=>+v.toFixed(2)))
 const k=metric.at(-1)[1]
 if(metric.length>4)colors.push([color,d.join(','),k])
 console.log(color,d,w,metric)
}
for(const [color,d,n] of [['#f4f1df','3.2,4.8',1.51],['#f4f1df','',4.31],['#e3b449','',-4.31],['#e3b449','',-1.51]]){
 assert(colors.some(([c,a,k])=>c===color&&d===a&&Math.abs(n-k)<.04))
}
console.log('Paint checks complete')
`
eval(vars.replace('const fs = require(\'node:fs\')','').replace('const assert = require(\'node:assert/strict\')','')+capture)
