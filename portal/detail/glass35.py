"""Opt photographed shop windows into the local reflection and depth pass."""
from pathlib import Path

def transform(engine):
    def patch(a,b,n=1):
        nonlocal engine
        if engine.count(a)!=n:raise ValueError(a[:82])
        engine=engine.replace(a,b)
    # Same quad as surface(), but carry UVs and a distinct shop-glass
    # material. Do not change the swatches or write over opaque signage.
    anchor='   const wall=(u,y,w,h,c,d=.074)=>surface(e,u,Y+y,w,h,swatch(c),d)'
    patch(anchor,anchor+"""
   wall.pane=(u,y,w,h,c,d)=>{
    if(w<=0||h<=0)throw Error('Invalid storefront glazing '+i)
    landmarkPane97(e,u,Y+y,w,h,swatch(c),d,false,-792)
   }""")
    patch('function landmarkPane97(e,u,y,w,h,m,d,lit=false){',
          'function landmarkPane97(e,u,y,w,h,m,d,lit=false,style=-800){')
    patch(' glow=lit?-801:-800',' glow=lit?-801:style')
    for start in ['wall(u,y+.074,d,top-y-.142,j%3','wall(u,top-.519,d,.407,',
                  'wall(u,y+.098,d-.065,h-.187,','wall(u,b+.056,step-.063,t-b-.107,',
                  'wall(c,y+.052,w/count-.076,top-y-.129,','wall(c,top-.606,w/count-.076,.502,']:
        patch(start,start.replace('wall(','wall.pane('))
    # Share the same depth model across both shader programs. The district
    # reflection below already samples surrounding roofs and vegetation.
    old='  c*=mix(1.,(.74+.23*backWall+.16*curtain)*(.65+.35*edge),room);'
    patch(old,Path(__file__).with_suffix('.glsl').read_text().rstrip()+'\n  else '+old.strip(),2)
    patch('    clr=t<.44&&style< -800.5?', '''    if(style===-792){
     // The software path samples the same neighbourhood in paintSurface.
     // Use a cooler grazing reflection, keeping the painted frame intact.
     const k=shine*(.24+.76*t),b=min(1,fac)
     const q=.79+.18*b
     return min(255,q*(clr&255)+k)|min(255,q*((clr>>>8)&255)+k*1.24)<<8|min(255,q*((clr>>>16)&255)+k*1.49)<<16|0xff000000
    }
    clr=t<.44&&style< -800.5?''')
    return engine
