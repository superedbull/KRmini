"""Opt-in, local render completion timings for the two city engines."""

_JS=r"""
// Sample completed render() calls, including the normal mobile frame cap.
// Intervals measure frame pacing, not GPU execution time or display scanout.
let benchMeter=null
if(new URLSearchParams(location.search).get('bench')==='1'){
 const panel=document.createElement('div'),readout=document.createElement('span')
 panel.id='city-bench'
 panel.setAttribute('role','group')
 panel.setAttribute('aria-label','렌더링 성능 측정')
 panel.style.cssText='position:fixed;z-index:8;left:var(--edge,12px);top:calc(var(--top,12px) + 2 * var(--unit,46px) + 17px);display:flex;align-items:center;gap:3px;padding:4px 5px 4px 10px;border-radius:14px;background:#242325eb;color:white;font:600 12px/1.38 system-ui,sans-serif;font-variant-numeric:tabular-nums;white-space:nowrap'
 readout.style.cssText='white-space:pre;min-width:114px;pointer-events:none'
 panel.append(readout)
 const button=(text,action)=>{
  const el=document.createElement('button')
  el.type='button'
  el.style.cssText='display:block;touch-action:manipulation;min-width:36px;height:38px;padding:0 6px;border:0;border-radius:10px;color:#fff;background:#ffffff21;font:inherit'
  el.textContent=text;el.onclick=action;panel.append(el)
  return el
 }
 const samples=[]
 let last=null,shown=-Infinity,paused=false,idle=false
 function paint(){
  const line=paused?'측정 일시정지':idle?'화면 정지':samples.length?'':'측정 대기'
  const mode=gl?'WebGL2':'CPU'
  let value='— FPS',p95='—'
  if(samples.length){
   const sorted=samples.map(p=>p.dt).sort((a,b)=>a-b)
   value=(1000*sorted.length/sorted.reduce((a,b)=>a+b,0)).toFixed(1)+' FPS'
   p95=sorted[Math.ceil(sorted.length*.95)-1].toFixed(1)
  }
  readout.textContent=mode+' · '+(line||value)+'\nP95 '+p95+' ms'
 }
 function reset(){
  samples.length=0;last=null;shown=-Infinity;idle=false;paint()
 }
 const toggle=button('정지',()=>{
  paused=!paused;toggle.textContent=paused?'재개':'정지'
  if(paused)paint()
  else reset()
 })
 button('초기화',reset)
 button('닫기',()=>{
  benchMeter=null
  document.removeEventListener('visibilitychange',reset)
  window.removeEventListener('pageshow',reset)
  panel.remove()
 })
 document.addEventListener('visibilitychange',reset)
 window.addEventListener('pageshow',reset)
 document.body.append(panel)
 paint()
 benchMeter={
  frame(){
   if(paused||document.hidden)return
   const now=performance.now()
   if(idle)reset()
   if(last!==null&&now>last){
    samples.push({t:now,dt:now-last})
    while(samples.length>1&&now-samples[0].t>3000)samples.shift()
    if(now-shown>=300){paint();shown=now}
   }
   last=now
  },
  rest(t){
   if(!paused&&!idle&&last!==null&&t-last>350){idle=true;paint()}
  }
 }
}
"""


def transform(engine):
    anchor='let lastTime=0,renderAt=0'
    end='  renderAt=t\n }\n lastTime=t'
    assert engine.count(anchor)==1 and engine.count(end)==1
    return engine.replace(anchor,_JS+anchor).replace(end,
        '  benchMeter?.frame()\n  renderAt=t\n }else benchMeter?.rest(t)\n lastTime=t')
