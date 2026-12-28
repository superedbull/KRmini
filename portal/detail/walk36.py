"""On-demand street-level previews and next/previous navigation for road rows."""
from pathlib import Path

def transform(engine):
    if 'function streetLens36(' in engine or 'const groundsS25=' in engine:return engine
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:raise ValueError(a[:120])
        engine=engine.replace(a,b)
    patch('function followStreet(arg,step,info){',
          Path(__file__).with_suffix('.js').read_text()+'\nfunction followStreet(arg,step,info){')
    patch('function changeTrip(key){','function changeTrip(key,walking=false){')
    patch("  followStreet(+arg,+step,plan[1])",
          "  followStreet(+arg,+step,plan[1])\n  streetLens36(+arg,+step,walking)")
    patch("function goTrip(key){\n if(!changeTrip(key))return\n try{history.replaceState(null,'','#'+mapRoadStep(key,frontageRuns,sourceRuns))}catch{}",
          """function goTrip(key,walking=!!eye?.road36){
 if(!changeTrip(key,walking))return
 const link=mapRoadStep(key,frontageRuns,sourceRuns)
 try{history.replaceState(null,'','#'+(eye?.road36?link.replace('road-','front-'):link))}catch{}""")
    patch(" if(changeTrip(mapRoadStep(key,sourceRuns,frontageRuns)))return",
          """ if(/^front-[0-9]+-[0-9]+$/.test(key)&&changeTrip(mapRoadStep(key.replace('front-','road-'),sourceRuns,frontageRuns),true))return
 if(changeTrip(mapRoadStep(key,sourceRuns,frontageRuns)))return""")
    patch("function exitMode(){","function exitMode(){\n if(eye?.road36)$('roadStep').hidden=true")
    patch('else eye.zoom=clamp(eye.zoom*steps,.7,3.2)','else eye.zoom=clamp(eye.zoom*steps,eye.road36?.43:.7,3.2)')
    patch('  if(btn.dataset.street){',"""  if(btn.dataset.front){
   closeMenu()
   if(location.hash==='#'+btn.dataset.front)openingView()
   else location.hash=btn.dataset.front
   return
  }
  if(btn.dataset.street){""")
    return engine
