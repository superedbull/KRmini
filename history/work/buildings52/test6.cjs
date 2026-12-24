const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas'),assert=require('node:assert/strict'),zlib=require('node:zlib')
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgunbd.ttf','Malgun Gothic')
const source=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
const old=fs.readFileSync('../../buildings52/test.cjs','utf8').split('let screen,')[1].split('eval(code')[0]
const texture=createCanvas(4096,4096),g=texture.getContext('2d')
let initial=g.createImageData(4096,4096);initial.data.set(fs.readFileSync('../../surface6.rgba'));g.putImageData(initial,0,0);initial=null
const checks=function(){
console.time('boot4');boot();console.timeEnd('boot4')
assert.ok($('status').hidden,$('loading').textContent)
console.log('signs',panels.filter(p=>!p.apt).length,'aptSides',panels.filter(p=>p.apt).length,'unique',new Set(panels.filter(p=>p.apt).map(p=>p.index)).size,'slots',artSlots.length,'park',walkers.length)
console.log('counts',crossings6.length,lights.length,panels.filter(p=>p.brand).length,panels.filter(p=>p.venue?.includes('교회')).length,panels.filter(p=>S[p.idStore]?.[4]==='편의점').length,panels.filter(p=>p.idStore!=null).length, D.buildings.filter(b=>b[0]==='apartments'&&styleFor(b).photo).length,TREES.length,F.parking.length,D.buildings.length)
for(let id of process.argv.slice(2).map(Number)){
 let origId=id;season=id>=100&&id<200?3:0;timeSet(id>=200?1210:870);id%=100;visitStreet(id);render();console.log(id,walks[id][1],architecturalMesh.length/27,apartCount,ptr/27,artSlots.length)
 const snap=createCanvas(innerWidth,innerHeight),ctx=snap.getContext('2d'),img=ctx.createImageData(innerWidth,innerHeight)
 img.data.set(screen);ctx.putImageData(img,0,0);seasonalWeather(ctx);screen=ctx.getImageData(0,0,innerWidth,innerHeight).data
 save('fine6-'+origId,daylight())
}
process.exit(0);
save('look4-map',daylight())
for(let i of ['ride','drone','tour','walk']){enterMode(i);tick(.07);render();assert.ok(view.every(Number.isFinite));exitMode()}
visitStreet(2);let firstX=eye.x;held.add('KeyW');tick(.11);render();assert.notEqual(eye.x,firstX)
held.clear();timeSet(1240);render();save('look4-night',daylight())
innerWidth=390;innerHeight=815;resize();visitStreet(0);render();save('look4-phone',daylight())
console.log('PASS');process.exit(0)
}
eval(('let screen,'+old).replace("fs.readFileSync('../../surface3.rgba')","null").replace('createElement:elem','createElement:()=>createCanvas(1,1)').replace("innerWidth=1440,innerHeight=910","innerWidth=1210,innerHeight=728")+
 "nodes.texture=texture;nodes.hops={...elem(),hidden:true};"+
 source.replace('})();','('+checks.toString()+')()})();'))


