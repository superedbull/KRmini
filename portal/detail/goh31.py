"""Reconcile southern Gohyeon-ro pavement, striping and local traffic."""
from pathlib import Path


def transform(engine):
    def patch(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Check Gohyeon-ro: '+a[:85])
        engine=engine.replace(a,b)
    if 'function gohSouth31(' in engine:
        raise ValueError('Duplicate goh31')
    anchor='const gohAxis82=(()=>{'
    patch(anchor,Path(__file__).with_suffix('.js').read_text(encoding='utf-8')+'\n'+anchor)
    patch(' add(481,src(481).slice(0,2).concat(a.slice(2,a.indexOf(1845.9)+1)))',
          ''' const south31=gohSouth31(a)
 add(481,src(481).slice(0,2).concat(south31.slice(3,-3).filter((_,i)=>i%3!==2),a.slice(12,a.indexOf(1845.9)+1)))''')
    patch(' return {lines,guide}\n }catch{return null}\n})()\nfunction gohRoad82',
          ' return {lines,guide,south31}\n }catch{return null}\n})()\nfunction gohRoad82')
    i=engine.index('  t.w=13.6;t.n=4;t.profile=[];t.goh82=true;')
    j=engine.index('  t.north82=t.profile.slice(15)',i)+len('  t.north82=t.profile.slice(15)')
    patch(engine[i:j],'''  t.w=13.6;t.n=4;t.profile=gohAxis82.south31.slice();t.goh82=true
  for(let i=14;i<a.length;i+=2)t.profile.push(a[i],a[i+1],t.w)''')
    patch("if(b.goh82){avenue82=b;street(b.south82,5.68,null,0,'#979994');continue}",
          "if(b.goh82){avenue82=b;continue}")
    patch('street(avenue82.a,avenue82.w,avenue82.north82,0,','street(avenue82.a,avenue82.w,avenue82.profile,0,')
    patch('function gohPaint82(g,near,line,density){','function gohPaint82(g,near,line,density){\n gohPaint31(g,near,line,density)')
    return engine
