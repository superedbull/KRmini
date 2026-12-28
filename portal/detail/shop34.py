"""Photo matched sections of Iksan-daero, after v33. Keep the original GIS."""
from pathlib import Path


def transform(engine):
    if 'function namjungSign34(' in engine or 'const groundsS25=' in engine:
        return engine
    def edit(marker,addition):
        nonlocal engine
        if engine.count(marker)!=1:
            raise ValueError('Recheck Iksan-daero 34 '+marker[:80])
        engine=engine.replace(marker,addition)
    def before(marker,addition):
        edit(marker,addition+'\n'+marker)
    before('function* frontageDetail(',Path(__file__).with_suffix('.js').read_text())
    before('   if(changinSign33(meta,e,j,base))return','   if(namjungSign34(meta,e,j,base))return')
    before('   if(i===11738||i===12354){rand();continue}',
           '   if(i===24542||i===23647||i===11739){rand();continue}')
    # Keep close-up detail on unobserved upper floors.
    before('  if(i!==11721)\n','  if(i!==23644&&i!==24419&&i!==23647)')
    before('   if(i===11721&&j===0&&l>0)continue','   if(l===0&&((i===23644&&j===2)||(i===24419&&j===5)||(i===23647&&j===4)))continue')
    before('  if(i===12367&&!start&&end===5&&!b[17])shopModel25.get(i).draw(face,b,i,ground)',
           '  if(i===24319&&!start&&end===17&&!b[17])shopModel25.get(i).draw(face,b,i,ground)')
    before('    if(w>5.1&&exposedEnd(e,nextLevel))signs.push({e,y,base,H,full:end===f,numberInk54:style.numberInk54})',
           '    if(i!==24319||j!==3&&j!==4)')
    marker='    modules.push({e,base,y,H,start,end,bays,pitch,i,style,front,code:seq++,phase:round((e.dx+1)*2+e.dz),ground,height:h})'
    edit(marker,marker+'\n    if(i===24319&&(j===3||j===4))splitEwha34(j,modules[modules.length-1])')
    # The original j16 faces the railway. Look up from the south instead.
    a='const f=(i===21045&&+arg===9?[6]:'
    edit(a,'const f=(i===24319&&+arg===322?[3]:i===21045&&+arg===9?[6]:')
    before('  if(f&&+arg===9&&i===21045){span=70;e=.57;a-=.115}',
           '  if(f&&i===24319&&+arg===322){a+=.15;e=.29;span=87;lift=31}')
    return engine
