"""Add photographed shop elevations. The second face of 1109 has its own registry."""
from pathlib import Path


def transform(engine):
    if 'const extraWest37=' in engine or 'const groundsS25=' in engine:
        return engine
    def apply(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Review west37 '+a[:66])
        engine=engine.replace(a,b)
    # Keep the original facade renderer and chair/tenant selection untouched.
    a=engine.index('function iksanShop27(')
    b=engine.index('\n}',a)+2
    original=engine[a:b]
    apply(original,original.replace('edges,draw){','edges,draw,registry=shopModel25){')
          .replace('shopModel25.','registry.').replace('streetShop27:true','streetShop27:registry===shopModel25,westAnnex37:registry!==shopModel25'))
    apply('function frontage28(id,lot,edges,draw){','function frontage28(id,lot,edges,draw,registry=shopModel25){')
    apply('  draw({...g,glass,doors,step})\n })','  draw({...g,glass,doors,step})\n },registry)')
    marker='  if(shopModel25.has(i))shopModel25.get(i).draw(face,b,i,y-h)'
    apply(marker,marker+'\n  if(extraWest37.has(i))extraWest37.get(i).draw(face,b,i,y-h)')
    marker='if(shopModel25.get(i)?.walls.has(row.j))continue'
    apply(marker,'if(shopModel25.get(i)?.walls.has(row.j)||extraWest37.get(i)?.walls.has(row.j))continue')
    for marker,insert in [
        ('function* frontageDetail(',Path(__file__).with_suffix('.js').read_text()),
        ('   if(alleyTenant36(meta,e,j,base))return','   if(muwangTenant37(meta,e,j,base))return'),
        ('   if(i===7301){rand();continue}','   if(i===5792){rand();continue}'),
    ]:
        apply(marker,insert+'\n'+marker)
    return engine
