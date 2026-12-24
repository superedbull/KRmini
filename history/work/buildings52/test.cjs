const fs=require('node:fs'),assert=require('node:assert/strict'),zlib=require('node:zlib')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
let screen,raw=fs.readFileSync('../../surface3.rgba'), tests={}
const dummy=new Proxy({measureText:t=>({width:Array.from(t).reduce((a,s)=>a+(s.charCodeAt(0)>128?12:7),0)}),getImageData:()=>({data:raw}),createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:data=>screen=data.data,createRadialGradient:()=>dummy,createLinearGradient:()=>dummy},{get:(x,n)=>x[n]||(()=>{})})
function elem(){return {dataset:{},style:{},value:'',hidden:false,classList:{toggle(){},add(){},remove(){}},setAttribute(n,v){this[n]=v},remove(){},after(){},getContext(k){return k==='2d'?dummy:null},blur(){},addEventListener(){},insertAdjacentHTML(p,h){this.innerHTML+=h}}}
let nodes={drawer:{...elem(),hidden:true}},innerWidth=1440,innerHeight=910,devicePixelRatio=1,document={querySelectorAll:()=>[],createElement:elem,getElementById:id=>nodes[id]??=elem(),body:elem()},window=elem(),requestAnimationFrame=()=>{}
const save=(name,L,w=innerWidth,h=innerHeight)=>{
 const int=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 const section=(name,data)=>{let d=Buffer.concat([Buffer.from(name),data]);return Buffer.concat([int(data.length),d,int(zlib.crc32(d))])}
 let bytes=Buffer.alloc((w*3+1)*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)bytes[y*(w*3+1)+1+x*3+c]=screen[(y*w+x)*4+3]?screen[(y*w+x)*4+c]:Math.round(L.sky1[c]+(L.sky2[c]-L.sky1[c])*y/h)
 fs.writeFileSync('../../'+name+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),section('IHDR',Buffer.concat([int(w),int(h),Buffer.from([8,2,0,0,0])])),section('IDAT',zlib.deflateSync(bytes)),section('IEND',Buffer.alloc(0))]))
}
eval(code.replace('ptr=0;render()','console.log("Triangles",ptr/27);ptr=0;render()').replace('throw Error("never")','') .replace('})();',String.raw`
console.time('boot');boot();console.timeEnd('boot')
assert.ok($('status').hidden,$('loading').textContent)
assert.equal(groups.length,1752);assert.equal(indexAddress.size,1697);assert.equal(visible.length,4191)
console.log('labels',hits.length,'shops on screen',dots.length,hits.slice(0,12).map(x=>x[4].name||nameOf(S[x[4].i])))
console.log(cam,Math.min(...grid),Math.max(...grid))
save('urban-day',daylight())
if(process.argv[2]==='explore'){
 assert.equal(D.buildings.length,11535)
 assert.equal(D.links.filter(i=>i>=0).length,3594)
 console.log('vehicles',traffic.filter(v=>!v.walk).length,'walkers',traffic.filter(v=>v.walk).length)
 let building=registry.find(p=>p.name.includes('우남샘물타운 제104동'))
 assert.equal(D.buildings[building.b][5],12);assert.equal(D.buildings[building.b][4],40)
 query.value='우남샘물타운 104동';showResults();assert.ok(places.some(p=>p.b===building.b))
 closePanel();query.value='';filter()
 for(let m of ['drone','ride','walk','tour']){
  enterMode(m);tick(.03);render()
  assert.ok(view.every(Number.isFinite))
  console.log(m,eye,cam.x)
  if(eye){let pt=project(eye.x+sin(eye.a)*cos(eye.e)*100,eye.y-sin(eye.e)*100,eye.z-cos(eye.a)*cos(eye.e)*100);assert.ok(hypot(pt[0]-sx,pt[1]-sy)<.001)}
  save('exp-'+m,daylight());if(m==='drone'){held.add('KeyE');tick(1);assert.ok(eye.agl>135)}
  if(m==='ride'){let x=eye.x;tick(1);assert.notEqual(eye.x,x)}
  if(m==='tour'){for(let t=0;t<43;t++)tick(1);assert.ok(!touring)}
  exitMode();cam=homeCam();render()
 }
 for(let i=0;i<4;i++){season=i;render()}
 console.log('PASS');process.exit(0)
}
if(process.argv[2]==='atlas'){
 innerWidth=1600;innerHeight=955;resize()
 cam={...homeCam(),x:-821,z:318,k:1.66,e:.725,a:.36}
 dpr=3;world.width=width*dpr;world.height=heightPx*dpr;render()
 let records=[]
 for(let i of hits){
  let [x,y,X,Y,p]=i,r=S[p.i],count=p.n>1?' +'+(p.n-1):''
  let [u,v]=project(p.x,p.y,p.z),title=p.name
  if(r){
    title=r[1]&&r[0].length>=5?r[0]:nameOf(r)
    if(/문화비/.test(title)&&r[5]==='무왕로 1053')title='롯데마트'
    if(/문화비/.test(title)&&r[5]==='무왕로 1035')title='홈플러스'
    title+=count
  }
  records.push({x,y,X,Y,u,v,title,color:r?COLORS[r[3]]:null,road:p.t==='road'})
 }
 fs.writeFileSync('../../geo.anno',JSON.stringify({records,dots:dots.map(([x,y,p])=>[x,y,COLORS[S[p.i][3]]])}))
 let samples=Buffer.alloc(width*heightPx*4)
 for(let y=0;y<heightPx;y++)for(let x=0;x<width;x++){
  let index=4*(y*width+x)
  for(let c=0;c<3;c++){
   let v=0
   for(let a=0;a<dpr;a++)for(let b=0;b<dpr;b++)v+=screen[4*((y*dpr+a)*width*dpr+x*dpr+b)+2-c]
   samples[index+c]=round(v/dpr**2)
  }
  samples[index+3]=255
 }
 fs.writeFileSync('../../geo.bin',samples)
 console.log('generated map',records.length);process.exit(0)
}
const jump=()=>loop(performance.now()+1000)
for(let [t,count] of [['영등동',2303],['어양동',876],['부송동',1012],['전체',4191]]){
 resetTowns(t);jump();console.log(t,hits.length,dots.length,cam.k)
 assert.equal(visible.length,count);save('urban-'+t,daylight())
}
for(let s of shops){
 assert.ok(inside(s.x,s.z));let pos=wgs(s.x,s.z);assert.equal(+pos[0],S[s.i][10]);assert.equal(+pos[1],S[s.i][9]);assert.ok(isFinite(s.y))
}
query.value='스타벅스';showResults();assert.equal(visible.length,4)
query.value='무왕로 1053';showResults();assert.equal(visible.length,31)
assert.ok(groups.every(g=>g.n===31))
inspect(visible[0]);jump();assert.ok(detail.innerHTML.includes('31건'));assert.ok(detail.innerHTML.includes('위성사진 비교'))
let [x,y]=project(picked.x,picked.y,picked.z)
console.log('picked',picked.i,x,y,cam)
assert.ok(x>365&&x<width&&y>0&&y<heightPx)
save('urban-detail',daylight())
$('flat').onclick();jump();assert.ok(cam.e>1.56)
assert.ok(buildingAt(x=project(picked.x,picked.y,picked.z)[0],y=project(picked.x,picked.y,picked.z)[1])>=0)
let [u,v]=pointOnGround(x,y);assert.ok(hypot(u-picked.x,v-picked.z)<.1)
query.value='';categoryEl.value='음식';showResults();assert.ok(visible.every(p=>S[p.i][3]==='음식'));console.log('food',visible.length)
resetTowns('');jump();zoom(1.94);pan(-32,50);render();timeSet(1250);render();save('urban-night',daylight())
innerWidth=390;innerHeight=844;timeSet(870);resize();resetTowns('');jump();save('urban-mobile',daylight())
inspect(shops[9]);jump();let [a,b]=project(picked.x,picked.y,picked.z);console.log('mobile',a,b);assert.ok(b<.58*heightPx&&a>0&&a<width)
console.log('PASS');process.exit(0)
})();`))
