const fs = require('node:fs'),assert=require('node:assert/strict')
const code=fs.readFileSync(__dirname+'/pyeong15.cjs','utf8')
const vars=code.slice(0,code.indexOf('const model = eval('))
const capture=String.raw`
let count=0,clip=0,paint=0
Object.assign(ctx,{
  setLineDash(a){if(a[0]===.044&&a[1]===.456)count++},clip(){clip++},
  stroke(){if(ctx.strokeStyle==='#5759534a')paint++}
})
const draw=eval(engine.slice(0,end)+'\n resize();buildCity14();return streetPasses81;})()')
for(const [overview,density]of [[true,1],[false,2],[false,6]]){
 count=clip=paint=0
 const iter=draw(ctx,-3640,2750,540,overview,density)
 while(!iter.next().done){}
 console.log({overview,density,count,clip,paint})
 if(overview||density<=2)assert.equal(paint,0)
 else {assert(count>8);assert(clip>=2);assert.equal(count,paint)}
}
`
eval(vars+capture)
