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
 let tab=[[-1.02,.51],[-1.65,.57],[-2.24,.49],[2.53,.6],[1.08,.52],[.58,.56],[-.74,.58],[-.9,.61],[-1.14,.48],[.68,.50]]
 visitStreet(id<6?11:12);cam.a=tab[id][0];cam.e=tab[id][1];if(id>=6)cam.z-=24;render();console.log(id,walks[id][1],architecturalMesh.length/27,apartCount,ptr/27,artSlots.length)
 save('angle-'+id,daylight())
}
process.exit(0);
save('look4-map',daylight())
for(let i of ['ride','drone','tour','walk']){enterMode(i);tick(.07);render();assert.ok(view.every(Number.isFinite));exitMode()}
visitStreet(2);let firstX=eye.x;held.add('KeyW');tick(.11);render();assert.notEqual(eye.x,firstX)
held.clear();timeSet(1240);render();save('look4-night',daylight())
innerWidth=390;innerHeight=815;resize();visitStreet(0);render();save('look4-phone',daylight())
console.log('PASS');process.exit(0)
}
eval(('let screen,'+old).replace("fs.readFileSync('../../surface3.rgba')","null").replace('createElement:elem','createElement:()=>createCanvas(1,1)').replace("innerWidth=1440,innerHeight=910","innerWidth=938,innerHeight=563")+
 "nodes.texture=texture;nodes.hops={...elem(),hidden:true};"+
 source.replace('})();','('+checks.toString()+')()})();'))


