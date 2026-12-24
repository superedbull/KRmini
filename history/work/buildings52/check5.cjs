const fs=require('fs'),{createCanvas,GlobalFonts}=require('@napi-rs/canvas'),assert=require('node:assert/strict'),zlib=require('node:zlib')
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgunbd.ttf','Malgun Gothic')
const source=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
const old=fs.readFileSync('../../buildings52/test.cjs','utf8').split('let screen,')[1].split('eval(code')[0]
const texture=createCanvas(4096,4096),g=texture.getContext('2d')
let initial=g.createImageData(4096,4096);initial.data.set(fs.readFileSync('../../surface5.rgba'));g.putImageData(initial,0,0);initial=null
const checks=function(){
console.time('boot4');boot();console.timeEnd('boot4')
assert.ok($('status').hidden,$('loading').textContent)
console.log('signs',panels.filter(p=>!p.apt).length,'aptSides',panels.filter(p=>p.apt).length,'unique',new Set(panels.filter(p=>p.apt).map(p=>p.index)).size,'slots',artSlots.length,'park',walkers.length)
assert.equal(hits.length,0)
for(let id of process.argv.slice(2).map(Number)){
 visitStreet(id);render();assert.ok(view.every(Number.isFinite));assert.ok(architecturalMesh.length%27===0);console.log(id,walks[id][1],architecturalMesh.length/27,apartCount,ptr/27,artSlots.length)
 save('pass5-'+id,daylight())
}

visitStreet(11);zoom(1.7);pan(6,13);render();save('look5-map',daylight())
for(let i of ['ride','drone','tour','walk']){enterMode(i);tick(.07);render();assert.ok(view.every(Number.isFinite));exitMode()}
visitStreet(2);let firstX=eye.x;held.add('KeyW');tick(.11);render();assert.notEqual(eye.x,firstX)
held.clear();timeSet(1240);render();save('look5-night',daylight())
innerWidth=390;innerHeight=815;resize();visitStreet(0);render();save('look5-phone',daylight())
console.log('PASS');process.exit(0)
}
eval(('let screen,'+old).replace("fs.readFileSync('../../surface3.rgba')","null").replace('createElement:elem','createElement:()=>createCanvas(1,1)').replace("innerWidth=1440,innerHeight=910","innerWidth=1210,innerHeight=728")+
 "nodes.texture=texture;nodes.hops={...elem(),hidden:true};"+
 source.replace('})();','('+checks.toString()+')()})();'))


