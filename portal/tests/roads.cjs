const fs=require('node:fs'),assert=require('node:assert/strict')
const contents=fs.readFileSync('dist/roads.html','utf8')
class Node {
 constructor(){this.textContent='';this.children=[];this.value='';this.attributes={};this.hidden=false;this.clientWidth=298;this.clientHeight=204;this.style={}}
 setAttribute(k,v){this.attributes[k]=v}
 getAttribute(k){return this.attributes[k]}
 removeAttribute(k){delete this.attributes[k]}
 replaceChildren(...children){this.children=children}
 append(...children){this.children.push(...children)}
 getBoundingClientRect(){return {top:0,bottom:46}}
 scrollIntoView(){}
 querySelector(){return this.children.find(i=>i.getAttribute('aria-current'))}
}
const nodes={},window={addEventListener:(k,f)=>window[k]=f},matchMedia=()=>({matches:true}),location={hash:'#sokcho'},Option=Node
for(const m of contents.matchAll(/\bid="([^"]+)"/g)){assert(!nodes[m[1]]);nodes[m[1]]=new Node()}
nodes.iksan.textContent='익산';nodes.sokcho.textContent='속초'
let data
const document={getElementById:k=>nodes[k],createElement:()=>new Node()},
 fetch=async url=>({ok:true,json:async()=>data=JSON.parse(fs.readFileSync('dist/'+url,'utf8'))})
eval(fs.readFileSync('dist/assets/roads.js','utf8'))
setTimeout(async()=>{
 for(const city of ['sokcho','iksan']){
  location.hash='#'+city; await window.hashchange()
  assert(!nodes.workspace.hidden)
  assert.equal(nodes.csv.href,'./audit/'+city+'.csv')
  const start=nodes.open.href
  nodes.next.onclick();assert.notEqual(nodes.open.href,start)
  nodes.prev.onclick();assert.equal(nodes.open.href,start)
  nodes.later.onclick();assert(nodes.page.textContent.startsWith('2 / '))
  nodes.earlier.onclick();assert(nodes.page.textContent.startsWith('1 / '))
  nodes.kind.value='held';nodes.kind.onchange()
  assert(nodes.open.href.includes('?footprints=1#building-'))
  assert(!nodes.held.hidden)
  nodes.reset.onclick();nodes.apart.onclick()
  assert.equal(nodes.empty.hidden,!!data.rows.find(r=>r[4]==='apartments'))
  nodes.reset.onclick()
  nodes.kind.value='through';nodes.kind.onchange()
  assert.equal(nodes.count.textContent,'검토 후보 '+data.rows.filter(r=>r[7]==='차도'&&r[12]>0).length.toLocaleString('ko-KR')+'건')
  nodes.reset.onclick()
  nodes.query.value=data.rows[0][1];nodes.query.oninput()
  assert(nodes.empty.hidden)
  nodes.reset.onclick()
  for(let i=0;i<data.rows.length;i++){
   assert(!/NaN|Infinity|undefined/.test(nodes.plot.innerHTML))
   assert(nodes.plot.innerHTML.includes('clip-path="url(#shell)"'))
   assert(nodes.open.href.endsWith('#building-'+data.rows[i][1].slice(1)))
   if(i<data.rows.length-1)nodes.next.onclick()
  }
  assert(nodes.next.disabled)
  assert.equal(nodes.activeThrough.hidden,city!=='iksan')
  if(city==='iksan'){
   location.hash='#iksan-active'
   await window.hashchange()
   const active=data.rows.filter(r=>r[7]==='차도'&&r[12]>0&&r[15]==='확인 필요')
   assert.equal(nodes.count.textContent,'검토 후보 '+active.length+'건')
   active.sort((a,b)=>b[12]-a[12])
   for(const row of active){
    assert(nodes.held.hidden)
    assert(nodes.open.href.endsWith('#building-'+row[1].slice(1)))
    if(!nodes.next.disabled)nodes.next.onclick()
   }
   nodes.reset.onclick({})
   assert.equal(nodes.kind.value,'')
   assert.equal(nodes.order.value,'priority')
  }
  console.log(city,data.rows.length,'all diagrams and links + paging and filters passed')
 }
},0)
