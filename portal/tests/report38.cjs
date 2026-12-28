// Check the self-contained street comparison in a minimal DOM.
const fs=require('node:fs'),vm=require('node:vm'),assert=require('node:assert/strict')
const report=fs.readFileSync('dist/audit/changes38.html','utf8')
const page=fs.readFileSync('dist/maps/iksan.html','utf8')
assert(page.includes('href="../audit/changes38.html"'))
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
 assert(scene.includes('이전 · 37판')&&scene.includes('변경 후 · 38판'))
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
console.log('Comparison 38 •',pairs.length,'frames •',urls.length,'links')
assert(page.includes('href="../audit/walls38.html"'))
const wallHTML=fs.readFileSync('dist/audit/walls38.html','utf8')
const csv=fs.readFileSync('dist/audit/walls38.csv','utf8')
const element=()=>({value:'',children:[],scrollIntoView(){},replaceChildren(){this.children=[]},
 append(o){this.children.push(o);this.lastChild=o},setAttribute(k,v){this[k]=v}})
const widgets={},get=id=>widgets[id]??=element()
const context=vm.createContext({document:{getElementById:get,createElement:element},
 fetch(url){assert.equal(url,'walls38.csv');return {then(){return this},catch(){}}}})
vm.runInContext(wallHTML.match(/<script>([\s\S]+?)<\/script>/)[1],context)
context.fill(csv)
const count=()=>vm.runInContext('found.length',context)
assert.equal(count(),39876)
assert.equal(get('items').children.length,20)
function set(id,value){get(id).value=value;get(id).oninput()}
for(const [key,n]of Object.entries({new:37,photo:229,open:39647,near:24695,off:10250,none:4931,hold:92})){
 set('status',key);assert.equal(count(),n)
}
assert(get('items').children.every(card=>!card.lastChild.href))
get('clear').onclick()
set('q',' B5794 ');set('side','오른쪽');set('status','new')
assert.equal(count(),1)
assert.equal(get('items').children[0].lastChild.href,'../maps/iksan#front-0-298')
get('clear').onclick()
set('side','왼쪽');assert.equal(count(),20098)
set('kind','아파트');assert(vm.runInContext('found.every(r=>r[11]==="아파트"&&r[10]==="왼쪽")',context))
get('clear').onclick()
set('q','무왕로');assert(count()>20)
const first=get('items').children[0].lastChild.href
get('next').onclick();assert.notEqual(get('items').children[0].lastChild.href,first)
get('prev').onclick();assert.equal(get('items').children[0].lastChild.href,first)
set('q','zzzzzz');assert.equal(count(),0)
assert(get('prev').disabled&&get('next').disabled)
console.log('Wall register 38 • 39,876 walls • filters, links and paging')
