// Exercise the shipped gallery and map hand-off without a network, GPU or real timers.
const assert = require('node:assert/strict')
const fs = require('node:fs')
const vm = require('node:vm')
const root = __dirname+'/../dist/'
const read = file => fs.readFileSync(root+file,'utf8')
const journey = new vm.Script(read('assets/journey.js'),{filename:'journey.js'})
const home = 'https://example.test/mini/'
const mapURL = id => home+'maps/'+id+'.html'
const maps = {
  iksan:['iksan','익산','익산'], sokcho:['sokcho','속초','속초'],
  yangyang:['yangyang','양양','양양'], hajodae:['yangyang','양양','하조대'],
  ganseong:['goseong','고성','간성'], geojin:['goseong','고성','거진'],
  inje:['inje','인제','인제'], yongdae:['inje','인제','용대']
}
const featured = ['iksan','sokcho','yangyang','ganseong','inje']

// The mock parses the actual body and generated modal/cover fragments. Only the
// selectors, dialog methods and event surface used by journey.js are needed.
class Element {
  constructor(tag){
    this.tag=tag; this.children=[]; this.dataset={}; this.attrs={}; this.handlers={}
    this.classList=new Set(); this.classList.remove=this.classList.delete.bind(this.classList)
    this.hidden=this.inert=this.open=false; this.textContent=''
  }
  set className(name){for(const token of name.split(/\s+/))this.classList.add(token)}
  setAttribute(k,v){
    this.attrs[k]=v
    if(k.startsWith('data-'))this.dataset[k.slice(5).replace(/-(.)/g,(_,c)=>c.toUpperCase())]=v
    else if(k==='hidden')this.hidden=true
    else this[k==='class'?'className':k]=v
  }
  hasAttribute(k){return k in this.attrs || k==='data-mini-hosted'&&'miniHosted' in this.dataset}
  append(n){this.children.push(n); n.parent=this}
  prepend(n){this.children.unshift(n); n.parent=this}
  remove(){if(this.parent)this.parent.children=this.parent.children.filter(n=>n!==this); this.parent=null}
  get isConnected(){return this.tag==='#document'||!!this.parent?.isConnected}
  set innerHTML(html){
    const stack=[this]
    for(const s of html.match(/<[^>]+>|[^<]+/g)||[]){
      if(s.startsWith('</')){if(stack.length>1)stack.pop(); continue}
      if(!s.startsWith('<')){stack.at(-1).textContent+=s.trim(); continue}
      const name=s.match(/^<([\w-]+)/)?.[1]
      if(!name)continue
      const node=new Element(name)
      for(const [,k,v] of s.slice(name.length+1).matchAll(/([\w:-]+)(?:="([^"]*)")?/g))node.setAttribute(k,v||'')
      stack.at(-1).append(node)
      if(!/^(img|input|br|hr|source|path|circle|base)$/.test(name)&&!s.endsWith('/>'))stack.push(node)
    }
  }
  matches(selector){
    return selector.split(',').some(sel=>{
      const [,tag,cls,attr]=sel.trim().match(/^(\w+)?(?:\.([\w-]+))?(?:\[([\w-]+)\])?$/)
      return (!tag||this.tag===tag)&&(!cls||this.classList.has(cls))&&(!attr||this.hasAttribute(attr))
    })
  }
  closest(sel){return this.matches(sel)?this:this.parent?.closest(sel)}
  all(){return this.children.flatMap(n=>[n,...n.all()])}
  querySelectorAll(sel){return this.all().filter(n=>n.matches(sel))}
  querySelector(sel){return this.querySelectorAll(sel)[0]}
  getElementById(id){return this.all().find(n=>n.id===id)}
  showModal(){this.open=true}
  close(){this.open=false}
  getBoundingClientRect(){return {left:10,right:90,top:10,bottom:90}}
  addEventListener(type,fn){(this.handlers[type]??=[]).push(fn)}
  dispatchEvent(e){for(const fn of this.handlers[e.type]||[])fn(e)}
  fire(type,options={}){this.dispatchEvent({type,target:this,...options})}
}
function page(id,host=null,reduced=false){
  const doc=new Element('#document'), win=new Element('window')
  const url=id?mapURL(id):home
  const html=read(id?'maps/'+id+'.html':'index.html')
  assert.match(html,/assets\/journey\.js/); assert.match(html,/assets\/journey\.css/)
  doc.innerHTML=html.match(/<body\b[\s\S]*?<\/body>/)[0]
  doc.body=doc.querySelector('body'); doc.head=new Element('head'); doc.prepend(doc.head)
  doc.URL=doc.baseURI=url; doc.title=html.match(/<title>(.*?)<\/title>/)[1]
  doc.documentElement=doc; doc.createElement=tag=>new Element(tag)
  const get=key=>doc.getElementById(key), one=sel=>doc.querySelector(sel)
  assert.equal(doc.body.dataset.place,id)
  if(id){
    assert(get('status')&&get('loading')&&get('texture'))
    assert.equal(get('mk-engine').src.split('?')[0],id+'.js')
    assert(html.indexOf('assets/journey.js')<html.indexOf('id="mk-engine"'))
  }
  const frames=[], images=[], observers=new Set(), timers=new Map(), visits=[]
  let clock=0, serial=0
  const tick=ms=>{
    const end=clock+ms
    for(;;){
      const next=[...timers].filter(([,t])=>t.at<=end).sort((a,b)=>a[1].at-b[1].at)[0]
      if(!next)break
      const [key,{at,fn}]=next
      timers.delete(key); clock=at; fn()
    }
    clock=end
  }
  const paint=()=>{for(const fn of frames.splice(0))fn()}
  const flush=()=>{for(const f of [...observers])f()}
  const history=[{state:null,url}]
  let cursor=0
  const move=step=>{
    const entry=history[cursor+=step]
    assert(entry); win.fire('popstate',{state:entry.state})
  }
  win.frameElement=host
  journey.runInNewContext({
    window:win,document:doc,URL,addEventListener:win.addEventListener.bind(win),
    matchMedia:()=>({matches:reduced}),performance:{now:()=>clock},
    Image:class {constructor(){images.push(this)}},
    CustomEvent:class {constructor(type,{detail}){this.type=type;this.detail=detail}},
    MutationObserver:class {
      constructor(fn){this.fn=fn}
      observe(node){assert(node); observers.add(this.fn)}
      disconnect(){observers.delete(this.fn)}
    },
    history:{pushState(state,_,url){history.splice(++cursor,Infinity,{state,url:String(url)})}},
    location:{protocol:'https:',assign:u=>visits.push(String(u)),replace:u=>visits.push(String(u))},
    setTimeout(fn,ms){timers.set(++serial,{at:clock+ms,fn});return serial},
    clearTimeout:key=>timers.delete(key),requestAnimationFrame:fn=>frames.push(fn)
  })
  const click=(target,opts={})=>{
    assert(target)
    const e={type:'click',target,button:0,preventDefault(){this.defaultPrevented=true},...opts}
    doc.dispatchEvent(e)
    return !!e.defaultPrevented
  }
  const pick=map=>doc.querySelectorAll('a[data-map]').find(a=>a.dataset.map===map)
  const ready=()=>{get('status').hidden=true;flush()}
  return {doc,win,get,one,pick,click,paint,tick,flush,ready,images,history,visits,
          back:()=>move(-1),forward:()=>move(1),frame:()=>one('iframe'),card:()=>one('.mk-wait')}
}
function cover(p,id){
  const [slug,name,sub]=maps[id],c=p.card(),full=p.images.at(-1)
  assert(c?.isConnected&&!c.hidden&&!c.classList.has('mk-done'))
  assert.equal(c.dataset.city,slug)
  assert.equal(c.querySelector('strong').textContent,name)
  assert.equal(c.querySelector('span').textContent,(name===sub?'':sub+' · ')+'지도 로딩 중')
  assert(c.querySelector('.mk-actions').hidden)
  const src=home+'assets/'+slug
  assert.equal(c.querySelector('img').src,src+'-sm.webp')
  assert.equal(full.src,src+'.webp')
  full.onload()
  assert.equal(c.querySelector('img').src,src+'.webp')
}
function open(p,id){
  assert(p.click(p.pick(id)))
  assert(!p.frame()); p.paint(); assert(!p.frame()); p.paint()
  const f=p.frame()
  assert(f.inert&&f.isConnected); assert.equal(f.src,mapURL(id))
  assert.equal(p.history.at(-1).url,mapURL(id))
  return f
}
function attach(f,id){
  const child=page(id,f)
  assert(!child.card()); f.contentDocument=child.doc; f.onload()
  assert(f.inert)
  return child
}
function gallery(p){
  assert(!p.frame()&&!p.card()&&!p.doc.classList.has('mk-in-map'))
  assert(!p.one('.gallery').inert&&!p.one('.bar').inert)
  assert.equal(p.doc.title,'미니 코리아')
}

const lobby=page(), cities=lobby.one('.cities').querySelectorAll('a')
assert.deepEqual(cities.map(a=>a.dataset.map),featured)
for(const a of cities){
  const id=a.dataset.map, [slug,name]=maps[id]
  assert.equal(a.href,'maps/'+id+'.html')
  assert.equal(a.querySelector('span').textContent,name)
  assert.equal(a.querySelector('img').src,'assets/'+slug+'-sm.webp')
  for(const suffix of ['-sm.webp','.webp']){
    const file=fs.readFileSync(root+'assets/'+slug+suffix)
    assert.equal(file.toString('ascii',8,12),'WEBP',slug+suffix)
  }
}
const modal=lobby.get('mk-title').closest('dialog')
lobby.get('mk-switch').onclick(); assert(modal.open)
assert.deepEqual(modal.querySelectorAll('a').map(a=>a.dataset.map),Object.keys(maps))
modal.fire('click',{clientX:40,clientY:40}); assert(modal.open)
modal.fire('click',{clientX:2,clientY:40}); assert(!modal.open)
for(const opts of [{ctrlKey:true},{metaKey:true},{shiftKey:true},{altKey:true},{button:1}]){
  assert(!lobby.click(cities[0],opts)); gallery(lobby)
}

for(const [id,[slug,name,sub]] of Object.entries(maps)){
  const p=page(), link=p.get('mk-title').closest('dialog').querySelectorAll('a').find(a=>a.dataset.map===id)
  assert.equal(link.href,'maps/'+id+'.html'); assert.equal(link.textContent,sub)
  assert.equal(link.closest('.mk-group').querySelector('img').src,'assets/'+slug+'-sm.webp')
  const f=open(p,id)
  cover(p,id)
  assert.equal(p.doc.title,name+' · 미니 코리아')
  assert(p.one('.gallery').inert&&p.one('.bar').inert)
  const child=attach(f,id)
  assert.equal(child.one('a[aria-current]').textContent,sub)
  assert(!child.pick(id))
  p.tick(500); assert(f.inert&&p.card())
  child.ready(); assert(!f.inert)
  p.paint(); p.paint(); p.tick(749); assert(!p.card().classList.has('mk-done'))
  p.tick(1); assert(p.card().classList.has('mk-done'))
  p.tick(340); assert(!p.card())
  if(id==='iksan'){
    const reload=page(id,f,true)
    cover(reload,id); reload.ready(); reload.paint(); reload.paint(); reload.tick(0)
    assert(!reload.card()&&!f.inert&&!p.card())
  }
  p.back(); gallery(p); p.forward(); p.paint(); p.paint()
  assert.equal(p.frame().src,mapURL(id)); assert.equal(p.history.length,2)

  const direct=page(id,null,true)
  cover(direct,id); direct.ready(); direct.paint(); direct.paint(); direct.tick(0)
  assert(!direct.card()&&!direct.frame())
}

// Cancel before the iframe is mounted, then ignore late image and frame events.
const p=page()
assert(p.click(p.one('.cities').querySelector('img')))
const late=p.images.at(-1)
p.back(); late.onload(); p.paint(); p.paint(); p.tick(15000); gallery(p)
const old=open(p,'iksan'), oldMap=attach(old,'iksan')
p.back(); const next=open(p,'geojin'), child=attach(next,'geojin')
oldMap.ready(); old.contentDocument=null; old.onload()
assert(oldMap.click(oldMap.pick('inje')))
assert.equal(p.frame(),next); assert.deepEqual(p.visits,[])
p.tick(14000)
assert(next.inert&&!p.card().querySelector('.mk-actions').hidden)
child.ready(); assert(!next.inert&&p.card().querySelector('.mk-actions').hidden)
assert(child.click(child.pick('yongdae')))
assert(!next.isConnected&&!p.frame()); cover(p,'yongdae')
p.paint(); p.paint()
const yongdae=attach(p.frame(),'yongdae')
assert(yongdae.click(yongdae.one('.mk-home'))); gallery(p)
p.back(); p.paint(); p.paint(); assert.equal(p.frame().src,mapURL('yongdae'))
p.back(); p.paint(); p.paint(); assert.equal(p.frame().src,mapURL('geojin'))
p.back(); gallery(p)

// An error must leave the map inert and both recovery links available.
for(const reason of ['mk-engine','texture','WebGL']){
  const p=page(), f=open(p,'hajodae'), child=attach(f,'hajodae')
  if(reason==='WebGL')child.get('loading').textContent='WebGL을 시작할 수 없습니다.'
  else child.win.fire('error',{target:child.get(reason)})
  child.flush(); child.ready(); p.tick(15000)
  const c=p.card(), actions=c.querySelector('.mk-actions')
  assert(f.inert&&c.classList.has('mk-failed')&&!actions.hidden)
  assert.match(c.querySelector('span').textContent,reason==='WebGL'?/그래픽/:/다시/)
  assert.deepEqual(actions.querySelectorAll('a').map(a=>a.href),[mapURL('hajodae'),home])
  p.back(); gallery(p)
}

// Older cached maps expose only their status. A blocked iframe must fall back
// to the selected map itself and never navigate to a foreign frame URL.
const legacy=page(), oldFrame=open(legacy,'sokcho')
oldFrame.contentDocument={URL:'about:blank'}; oldFrame.onload()
assert.deepEqual(legacy.visits,[]); assert(oldFrame.inert)
const cached=page('sokcho')
oldFrame.contentDocument=cached.doc; oldFrame.onload()
assert(oldFrame.inert); cached.ready(); legacy.flush(); assert(!oldFrame.inert)
const blocked=page(), blank=open(blocked,'iksan')
blank.contentDocument={URL:'https://other.test/'}; blank.onload()
assert.deepEqual(blocked.visits,[mapURL('iksan')])

// A direct bookmark switches using native navigation. Restore its original
// page when the browser returns from the back-forward cache.
const direct=page('iksan')
direct.ready(); direct.paint(); direct.paint(); direct.tick(2000)
assert(direct.click(direct.pick('ganseong'))); cover(direct,'ganseong')
direct.paint(); direct.paint(); assert.deepEqual(direct.visits,[mapURL('ganseong')])
direct.win.fire('pageshow'); assert(!direct.card())
console.log('Journey passed: 5 cities, 8 map pages, covers, ready, errors, cancellation and history')
