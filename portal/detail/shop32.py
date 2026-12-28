"""Station approach, after 31. Preserve unobserved fifth floor and source tenant records."""
from pathlib import Path

def transform(engine):
    if 'function stationSign32(' in engine or 'const groundsS25=' in engine:
        return engine
    # Raise the initial angle above the opposite five-storey block.
    anchor="  if(f){x=f.x;z=f.z;a=Math.atan2(-f.dz,-f.dx)+.24}"
    if engine.count(anchor)!=1:
        raise ValueError('Check Iksan-daero street view')
    engine=engine.replace(anchor,anchor+"""
  if(f&&+arg===322&&[11689,11692,11693,11694,11695,11708].includes(i)){
   e=.873;a-=i===11695?.83:.26;span=36
  }
  if(f&&+arg===322&&(i===11673||i===11674)){a-=.45;e=.674;span=36}""")
    engine=engine.replace('{siteText,index:i,ink,bg,streetShop27:true}',
                          '{...signTag32(i,siteText),siteText,index:i,ink,bg,streetShop27:true}')
    for marker, addition in [
        ('   if(i===21046){rand();continue}','   if(i===11673||i===11692){rand();continue}\n'),
        ('  if(i!==11671&&i!==11670)\n','  if(i!==11694)\n'),
        ('   if(i===12369&&j===0&&l===0)continue',
         '   if(i===11694&&j===1&&l<4)continue\n'),
        ('function* frontageDetail(', Path(__file__).with_suffix('.js').read_text()+'\n'),
        ('   if(tenant31(meta,e,j))return', '   if(stationSign32(i,j,id))return\n'),
    ]:
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero 32 '+marker)
        engine=engine.replace(marker,addition+marker)
    return engine
