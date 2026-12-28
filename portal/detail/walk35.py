"""Allow direct walking visits to the photographed shop fronts."""
from pathlib import Path

def transform(engine):
    if 'function visitShop35(' in engine or 'const groundsS25=' in engine:
        return engine
    def before(marker, value):
        nonlocal engine
        if engine.count(marker)!=1:raise ValueError(marker)
        engine=engine.replace(marker,value+'\n'+marker)
    before('function boardCar34(key){',Path(__file__).with_suffix('.js').read_text())
    before("  if(btn.dataset.car){","""  if(btn.dataset.street){
   if(visitShop35(btn.dataset.street))try{history.replaceState(null,'','#street-'+btn.dataset.street)}catch{}
  }else""")
    before(" if(key.startsWith('car-')&&boardCar34(key.slice(4)))return",
           " if(key.startsWith('street-')&&visitShop35(key.slice(7)))return")
    return engine
