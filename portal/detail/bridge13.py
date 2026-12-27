"""Seonhwa-ro rail overpass. Keep both existing landing points and the
clearance envelope of the rendered trains. All distances are model metres.
"""
PATCH = """
  // R1816. The six rail axes cross between stations 128.4 and 164.4 m.
  // Soften both approaches around the existing crest. Keep the same
  // abutments, deck width, span rows and V586 height lookup.
  const seonhwa=id===1816
  const entry=seonhwa?clamp((axis(5,0)[1]-start)/5,0,.1):0
  const exit=seonhwa?clamp((axis(length-5,0)[1]-end)/5,0,.1):0
  function approach(t,L,base,v,inLen,outLen){
   if(t>=L)return crest
   const rise=(crest-base-v*inLen*.5)/(L-(inLen+outLen)*.5)
   if(t<inLen)return base+v*t+(rise-v)*t*t/(2*inLen)
   if(t>L-outLen)return crest-rise*(L-t)**2/(2*outLen)
   return base+v*inLen*.5+rise*(t-inLen*.5)
  }
"""

def transform(engine):
    anchor = '  const start=axis(0,0)[1],end=axis(length,0)[1]'
    expr = '   const y=mix(s<left?start:end,crest,slope),edge=clamp(min(s,length-s)/9,0,1)'
    spec = '[1816,[-3485.73,1607.43,-3367.1,1645.06],19.8,1719,44,2120,63,72,132,9.9,2.10,[586]]'
    for s in (anchor,expr,spec):
        if engine.count(s)!=1:
            raise ValueError('Review Seonhwa-ro overpass alignment')
    return engine.replace(anchor,anchor+PATCH).replace(expr,'''   const y=seonhwa
    ?s<left+9?approach(s,left+9,start,entry,16,14):approach(length-s,length-right+33,end,exit,8,24)
    :mix(s<left?start:end,crest,slope)
   const edge=clamp(min(s,length-s)/9,0,1)''')
