// Check the self-contained street comparison in a minimal DOM.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const report=fs.readFileSync('dist/audit/changes37.html','utf8')
const page=fs.readFileSync('dist/maps/iksan.html','utf8')
assert(page.includes('href="../audit/changes37.html"'))
const bare=report.replace(/data:image\/webp;base64,([^"]+)/g,(_,b)=>{
 const image=Buffer.from(b,'base64')
 assert.equal(image.toString('ascii',8,12),'WEBP')
 assert(image.length>10000)
 return 'verified'
})
const scenes=[...bare.matchAll(/<article id="s(\d+)">([\s\S]+?)<\/article>/g)]
assert.equal(scenes.length,8)
const pairs=scenes.map(([,index,scene])=>{
 assert.equal(scene.match(/src="verified"/g).length,2)
 assert(scene.includes('이전 · 36판')&&scene.includes('변경 후 · 37판'))
 return {previousElementSibling:{querySelector(){return {textContent:index}}},
   style:{setProperty(name,p){assert.equal(name,'--p');this.p=p}},
   after(slider){this.slider=slider}}
})
const make=()=>({setAttribute(k,v){this[k]=v}})
const buttons=[make(),make()],controls={hidden:true,querySelectorAll(){return buttons}}
const document={body:{classList:{toggle(k,v){assert.equal(k,'slide');this.on=v}}},
 getElementById(id){assert.equal(id,'controls');return controls},
 querySelectorAll(k){assert.equal(k,'.compare');return pairs},createElement:make}
vm.runInNewContext(bare.match(/<script>([\s\S]+?)<\/script>/)[1],{document})
assert.equal(controls.hidden,false)
buttons[1].onclick()
assert.equal(document.body.classList.on,true)
for(const [i,p] of pairs.entries()){
 assert.equal(p.slider.type,'range')
 assert(p.slider['aria-label'].includes(i+1))
 p.slider.value=i*11
 p.slider.oninput()
}
for(const [i,p] of pairs.entries())assert.equal(p.style.p,i*11+'%')
buttons[0].onclick()
assert.equal(document.body.classList.on,false)
assert.equal(buttons[0]['aria-pressed'],'true')
const urls=[...bare.matchAll(/href="https:\/\/mini-korea.nearbyclove128.chatgpt.site\/maps\/iksan\?build=([0-9a-f]{8})#([^"]+)"/g)]
assert.equal(urls.length,10)
assert.equal(new Set(urls.map(u=>u[2])).size,10)
assert.equal(new Set(urls.map(u=>u[1])).size,1)
console.log('Comparison 37 •',pairs.length,'frames •',urls.length,'links')
