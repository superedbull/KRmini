// Only active for an explicit benchmark link. No upload or persistence.
const testMode=new URLSearchParams(location.search).get('benchmark')
const testing=testMode==='quick'||testMode==='fhd'
function timeCamera(){
 const frames=testMode==='quick'?24:180,first=performance.now()
 const labels=['360°','연속 4회','좌우','확대','축소','이동','풍경채','상업지','유천습지','지상']
 const out=document.createElement('pre'),original={...cam}
 out.style.cssText='position:fixed;top:10px;left:10px;max-width:94vw;max-height:88vh;overflow:auto;z-index:9999;padding:12px;color:white;background:#102d30ec;border-radius:12px;font:13px/1.55 monospace;user-select:text'
 document.body.append(out)
 let calls=0,undo=[],n=0,i=-6,start,waiting=false,samples=[],draws=0,patches=0,meshes=0,cpu=0,previous=first
 const mean=a=>a.reduce((x,y)=>x+y,0)/a.length
 const info=gl?.getExtension('WEBGL_debug_renderer_info')
 const header=(gl?'WebGL2':'CPU')+' '+world.width+'×'+world.height+' · '+frames+'프레임씩 · 첫 제출 '+round(first)+'ms\n'+(info?gl.getParameter(info.UNMASKED_RENDERER_WEBGL)+'\n':'')
 const results=[header+'동작 | FPS | 하위1% | 평균ms | P95 | 최대 | ≥50ms | JS ms | 호출 | 노면 | 외벽']
 const hook=(obj,key)=>{
  if(!obj||!obj[key])return
  const f=obj[key]
  obj[key]=function(...args){calls++;return f.apply(this,args)}
  undo.push(()=>{obj[key]=f})
 }
 hook(gl,'drawArrays');hook(gl,'drawArraysInstanced')
 hook(gl?.getExtension('WEBGL_multi_draw'),'multiDrawArraysWEBGL')
 move=null;rotating=overview=false
 const finish=()=>{
  for(const restore of undo)restore()
  out.textContent=results.join('\n')+'\n일반 화면으로 돌아가기 ↗'
  const a=document.createElement('a')
  a.href=location.pathname+location.hash
  a.textContent=out.lastChild.textContent.split('\n').at(-1)
  a.style.color='#9becda'
  out.textContent=results.join('\n')+'\n';out.append(a)
  cam=original;eye=null;dirty=true;lastTime=performance.now();requestAnimationFrame(loop)
 }
 function measure(t){
  if(document.hidden||world.width!==1920&&testMode==='fhd'||world.height!==1080&&testMode==='fhd'){
   results.push('측정 중단 · 보이는 창과 동일한 해상도가 필요합니다.');finish();return
  }
  if(waiting)samples.push(t-start)
  if(i===frames){
   samples.sort((a,b)=>a-b)
   const f=v=>v.toFixed(2)
   results.push([labels[n],f(1000/mean(samples)),f(1000/mean(samples.slice(-ceil(frames*.01)))),f(mean(samples)),f(samples[ceil(.95*frames)-1]),f(samples.at(-1)),samples.filter(d=>d>=50).length,f(cpu/frames),gl?f(draws/frames):'-',patches,meshes].join(' | '))
   if(++n===labels.length){finish();return}
   samples=[];i=-6;draws=patches=meshes=cpu=0
  }
  if(i===-6)out.textContent=results.join('\n')+'\n측정 중 · '+labels[n]
  const [x,z,k]=n===6?[-1301,2872,5.2]:n===7?[-756,325,5]:n===8?[-957,3773,3.45]:[-612,170,4.5]
  const r=max(0,i)/frames,a=TAU*(n===1?r*4:n===2?sin(r*8*PI)*.33:n===9?r*3:r)
  const old=patchMap.revision,prior=meshRevision,began=performance.now()
  calls=0
  cam={x:x+(n===5?480*r:0),z:z+(n===5?330*r:0),e:.76,a,k:k*(n===3?.41+1.4*r:n===4?1.81-1.4*r:1),px:0,py:0,lift:17}
  eye=n===9?{x,y:altitude(x,z)+2.3,z,a,e:.04,agl:2.3,zoom:1}:null
  tick(min(.26,max(0,t-previous)*.001));render()
  previous=t;waiting=i>=0;start=t
  if(waiting){cpu+=performance.now()-began;draws+=calls;patches+=patchMap.revision-old;meshes+=meshRevision-prior}
  i++;requestAnimationFrame(measure)
 }
 requestAnimationFrame(measure)
}
