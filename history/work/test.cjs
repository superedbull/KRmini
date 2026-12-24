const fs=require('node:fs'),zlib=require('node:zlib'),assert=require('node:assert/strict')
const code=fs.readFileSync('dist/index.html','utf8').split('<script>')[1].split('</script>')[0]
let screen,tests={},ctx={addColorStop(){},createImageData:(w,h)=>({data:new Uint8ClampedArray(w*h*4)}),putImageData:data=>screen=data.data,createRadialGradient:()=>ctx,createLinearGradient:()=>ctx}
const dummy=new Proxy(ctx,{get(target,name){return target[name]||(()=>{})}})
function elem(){return {tabIndex:0,dataset:{},style:{},classList:{toggle(){}},setAttribute(n,v){this[n]=v},getAttribute(n){return this[n]},append(){},querySelector(){return elem()},getContext(key){return key==='2d'?dummy:null},scrollTo(){},addEventListener(){}}}
let nodes={},innerWidth=1280,innerHeight=720,devicePixelRatio=1,document={querySelectorAll:()=>[],createElement:elem,getElementById:id=>nodes[id]??=elem(),body:elem()},window=elem(),matchMedia=()=>({matches:false}),requestAnimationFrame=()=>{}
function save(file,w,h,colors){
 const int=n=>{let b=Buffer.alloc(4);b.writeUInt32BE(n);return b}
 const section=(name,data)=>{let d=Buffer.concat([Buffer.from(name),data]);return Buffer.concat([int(data.length),d,int(zlib.crc32(d))])}
 if(process.argv[2]==='cover'){
  const aa=3,center=[0,0,0],S=w*aa,N=h*aa
  let dest=new Uint8ClampedArray(w*h*4)
  const k=new Float32Array(w*h),m=new Float32Array(w*h)
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   center.fill(0)
   let n=0
   for(let i=0;i<aa;i++)for(let j=0;j<aa;j++){
    let at=((y*aa+i)*S+x*aa+j)*4
    if(screen[at+3]){n++;for(let c=0;c<3;c++)center[c]+=screen[at+c]}
   }
   let off=(y*w+x)*4
   for(let c=0;c<3;c++)dest[off+c]=center[c]/Math.max(1,n)
   dest[off+3]=255*n/9
   k[y*w+x]=n/9
  }
  for(let j=0;j<3;j++){
   let r=20
   for(let y=0;y<h;y++){
    let p=0
    for(let x=-r;x<w;x++){
     p+=(k[y*w+x+r]||0)-(k[y*w+x-r-1]||0);if(x>=0)m[y*w+x]=p/(r*2+1)
    }
   }
   for(let x=0;x<w;x++){
    let p=0
    for(let y=-r;y<h;y++){
     p+=(m[(y+r)*w+x]||0)-(m[(y-r-1)*w+x]||0);if(y>=0)k[y*w+x]=p/(r*2+1)
    }
   }
  }
  for(let y=0;y<h;y++)for(let x=0;x<w;x++){
   let off=(y*w+x)*4,a=dest[off+3]/255,shadow=(k[(y-24)*w+x-17]||0)*.33
   for(let c=0;c<3;c++){
    let sky=colors.sky1[c]+(colors.sky2[c]-colors.sky1[c])*Math.min(1,y/h*1.32)
    dest[off+c]=dest[off+c]*a+(1-a)*((1-shadow)*sky+shadow*[60,102,122][c])
   }
   dest[off+3]=255
  }
  screen=dest
 }
 let bytes=Buffer.alloc((w*3+1)*h)
 for(let y=0;y<h;y++)for(let x=0;x<w;x++)for(let c=0;c<3;c++)bytes[y*(w*3+1)+1+x*3+c]=screen[(y*w+x)*4+3]?screen[(y*w+x)*4+c]:Math.round(colors.sky1[c]+(colors.sky2[c]-colors.sky1[c])*y/h)
 fs.writeFileSync('../work/'+file+'.png',Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),section('IHDR',Buffer.concat([int(w),int(h),Buffer.from([8,2,0,0,0])])),section('IDAT',zlib.deflateSync(bytes)),section('IEND',Buffer.alloc(0))]))
}
eval(code+`
function snap(file){render();assert.ok(screen.some(v=>v));save(file,width,heightPx,daylight())}
if(process.argv[2]==='cover'){
 innerWidth=1600;innerHeight=900;size();cam=home();dpr=3;world.width=width*dpr;world.height=heightPx*dpr;skyKey='';snap('Iksan-3D');process.exit(0)
}
console.log(cam,pins.map(p=>p.hidden?'hidden':p.style.transform))
snap('spring')
for(let i=0;i<7;i++){
 select(i);loop(performance.now()+1100);assert.equal(selected,i);assert.ok(Number.isFinite(cam.k));snap('spot'+i)
}
select(-1);loop(performance.now()+1200);seasonSet(2);snap('fall');minutes=1290;snap('night')
seasonSet(3);minutes=770;innerWidth=390;innerHeight=844;size();cam=home();snap('phone');console.log(cam,pins.map(p=>p.hidden?'hidden':p.style.transform))
zoom(1.4);render();pan(20,30);render();toggleTime();loop(performance.now()+1600)
console.log('Tests passed')
`)

