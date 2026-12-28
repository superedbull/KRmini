"""Iksan pedestrian gait, clothes and activity scenes. Do not patch other cities."""
from pathlib import Path

def transform(engine):
    def replace(a,b):
        nonlocal engine
        assert engine.count(a)==1,a[:60]
        engine=engine.replace(a,b)
    def between(a,b,s):
        i=engine.index(a)
        replace(engine[i:engine.index(b,i)],s+'\n')
    between('function person(x,z,a,phase,col,size=1','function dogAt(',Path(__file__).with_suffix('.js').read_text())
    between('function dogAt(', 'function fieldPt(',Path(__file__).with_name('pet33.js').read_text())
    between('function stroll(w){','function yFor(',Path(__file__).with_name('park33.js').read_text())
    key='function scenery(){\n if(!eye&&scale<1.1)return'
    replace(key,key+'\n commuters33();lawn33()')
    replace('person(x,z,a,simTime*t.speed*4+t.id,col,1,false,1-(t.actual??t.speed)/t.speed);return',
            '''const purpose=street33(t.id),size=height33(t.id,purpose),travel=t.start*t.sign+simTime*t.speed
  const rest=clamp(1-(t.actual??t.speed)/t.speed,0,1)
  person(x,z,a,travel,col,size,false,rest,purpose,t.id,t.y+.013);return''')
    replace('person(x,z,angle+(dir<0?PI:0)+dir*stop*PI/2,progress*span*5.5+phase,col,size,false,stop)',
            """const purpose=street33(index)
  person(x,z,angle+(dir<0?PI:0)+dir*stop*PI/2,progress*span,col,size,false,stop,purpose,index)""")
    replace('person(u,v,angle-PI/2+.11*sin(t),0,peopleColors[(index+4)%12],1.02,false,1)',
            """person(u,v,angle-PI/2+.11*sin(t),0,peopleColors[(index+4)%12],1.02,false,1,index%3?'phone':'suit',index+27)""")
    replace('face+angle,t*(chase>.2?10:6)+i*7,i%11===0?gold:i<11?kitA:kitB,small?.78:1,true,i%11===0?.55:0)',
            "face+angle,t*2.57+i*7,i%11===0?gold:i<11?kitA:kitB,small?.78:1,true,i%11===0?.55:0,'team',i)")
    replace(' if(key.startsWith(\'stop-\')&&openStop29(key.slice(5)))return',
            """ if(key.startsWith('life-')&&visitLife33(key.slice(5)))return
 if(key.startsWith('stop-')&&openStop29(key.slice(5)))return""")
    replace(' if(btn.dataset.mode)enterMode(btn.dataset.mode)',""" if(btn.dataset.life){
   if(visitLife33(btn.dataset.life))try{history.replaceState(null,'','#life-'+btn.dataset.life)}catch{}
  }else if(btn.dataset.mode)enterMode(btn.dataset.mode)""")
    replace(" if(mode==='passage'){followUnderpass(dt);return}",""" if(eye.life33){
  if(!held.size){lifeCamera33(dt);return}
  delete eye.life33
 }
 if(mode==='passage'){followUnderpass(dt);return}""")
    replace("function cityParks(){","function cityParks(){\n clearLane33()")
    replace(" else eye.a-=dx*.0045"," else if(eye.life33)eye.orbit33-=dx*.0045\n else eye.a-=dx*.0045")
    key=' for(let [a,w,c] of accentWalks)if(near(extents(a))){'
    replace(key,''' if(near({x:-97,z:1353,u:-9,v:1369})){
  const avenue=[-93,1363.336,-12,1359.124]
  line(avenue,8.7,'#b4a282');line(avenue,8.25,'#ddc8aa')
 }
'''+key)
    replace(" if(showLand&&(eye||scale>.145)&&mode!=='passage'&&!facingFacade(eye))drawEstateLabels(c,small)",
            " if(showLand&&!eye?.life33&&(eye||scale>.145)&&mode!=='passage'&&!facingFacade(eye))drawEstateLabels(c,small)")
    return contacts(engine)

def contacts(engine):
    # Only the final contiguous range contains the 333 contact mask. Its
    # intensity travels in the per-vertex data.y channel, varying to zero.
    def patch(a,b):
        nonlocal engine
        assert engine.count(a)==1,a[:60]
        engine=engine.replace(a,b)
    key='function moving(){'
    patch(key,Path(__file__).with_name('contact33.js').read_text()+'\n'+key+'\n shadows33.length=0;shadowBase33=0')
    patch(' if(infillWest)tunnelCars(simTime)\n showHint25()', ' if(infillWest)tunnelCars(simTime)\n shadeGround33()\n showHint25()')
    patch(' if(data.z== -1000.)base*=', ' if(data.z==333.)attributeV.y=data.y;\n if(data.z== -1000.)base*=')
    start=engine.index(' const fsDyn=')
    at=engine.index(' void main(){',start)+len(' void main(){')
    engine=engine[:at]+'''
 if(abs(attributeV.x-333.)<.1){
  color=vec4(vec3(1.)-vec3(1.,.94,.84)*attributeV.y,1.);return;
 }'''+engine[at:]
    patch('G.bufferSubData(G.ARRAY_BUFFER,0,buf,0,ptr);G.drawArrays(G.TRIANGLES,0,ptr/9)',
          '''G.bufferSubData(G.ARRAY_BUFFER,0,buf,0,ptr)
   const mask=shadowBase33>0&&shadowBase33<ptr&&buf[shadowBase33+8]===333
   G.drawArrays(G.TRIANGLES,0,(mask?shadowBase33:ptr)/9)
   if(mask){
    G.enable(G.BLEND);G.blendFunc(G.ZERO,G.SRC_COLOR);G.depthMask(false)
    G.drawArrays(G.TRIANGLES,shadowBase33/9,(ptr-shadowBase33)/9)
    G.depthMask(true);G.disable(G.BLEND)
   }''')
    key='       let u1=eye?l*f1/z:l,u2=eye?r*f2/z:r'
    patch(key,key+'''
       if(style===333){
        const dark=data[p+7]*(1-u1-u2)+data[p+shadeB]*u1+data[p+shadeC]*u2
        const old=pixels[q]
        pixels[q]=((old&255)*(1-dark)|0)|(((old>>>8)&255)*(1-.94*dark)<<8)|(((old>>>16)&255)*(1-.84*dark)<<16)|0xff000000
        continue
       }''')
    return engine
