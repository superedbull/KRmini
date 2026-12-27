"""Optional western landing, applied after bridge13.transform."""
def transform(engine):
    anchor='   const top=branch?max(h+.045,mix(branch,end+.045,ease(s/length))):max(h+.045,y+.045)'
    if engine.count(anchor)!=1 or engine.count('const seonhwa=id===1816')!=1:
        raise ValueError('Recheck the Seonhwa-ro overpass')
    return engine.replace(anchor,anchor.replace('const top=', 'let top=')+"""
   // Account for the shallow bump between the first left lane and curb.
   if(seonhwa&&s===0){
    for(let d=-half-walk;d<=half+walk;d+=.25)
     top=max(top,altitude(x+d*nx,z+d*nz)-dy*d+.006)
    top=min(top,h+.08)
   }""")
