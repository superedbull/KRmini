"""Interpretive summer beach furniture. Rebuilt at a season change, not per frame."""
def transform(engine):
    def swap(old,new):
        nonlocal engine
        if engine.count(old)!=1:raise ValueError('Summer geometry hook '+old)
        engine=engine.replace(old,new)
    swap(" let key=[round(centerX/step),round(centerZ/step),tier,eye?0:floor(pitch*4)", " let key=[season,round(centerX/step),round(centerZ/step),tier,eye?0:floor(pitch*4)")
    swap(' const minK=[1.46,2.36,3,3.5,3.6,4.1,4.8,7,8.75,12,13][tier]', ''' if(season===1&&hypot(centerX-1650,centerZ-525)<462)openSunshades()
 const minK=[1.46,2.36,3,3.5,3.6,4.1,4.8,7,8.75,12,13][tier]''')
    swap('function eyePromenade(m){',SHADE+'function eyePromenade(m){')
    # The plaza's west has a screen of coastal pines. Leave room for the paved path.
    swap(' eyePromenade(m)\n glow=prevGlow',''' eyePromenade(m)
 for(let i=0;i<13;i++){
  const z=497+i*3.93,x=1577.3+(z-497)*.336
  const s=hashUnit(1914+i),r=3.4+1.18*s,y=altitude(x,z)
  const [X,Z]=[x+sin(i)*1.1,z+s]
  join(ring(X,y-.46,Z,.264,.259,6),ring(X+.21,y+1.39*r,Z,.109,.112,6),bark)
  for(let j=0;j<5;j++){
   const a=j*2.39+s,radius=j===4?.13:r*.453
   const U=X+.21+cos(a)*radius,V=Z+sin(a)*radius,H=y+r*(1.25+j*.14)
   spoke([X,y+r*.873,Z],[U,H,V],.078,bark,3)
   crown(U,H,V,r*(.67+s*.14),j%2?pine:darkpine,a,6)
  }
 }
 glow=prevGlow''')
    return engine

SHADE=r"""
// Temporary summer features, stylised in groups, not a surveyed rental layout.
const clothTones='254c9c 3875ad e8bc67 bd4c34 26777e'.split(' ').map(swatch)
const paleLinen=swatch('f2eee2')
function openSunshades(){
 for(let group=0;group<4;group++){
  for(let j=0;j<8;j++)for(let row=0;row<3;row++){
   const n=group*419+j*77+row*128
   const rnd=hashUnit(579+n),z=439+group*51+j*5.34+row*.96
   if(rnd<.108||(row===2&&j%3===1))continue
   const x=1660+.405*(z-400)-19-5.77*row+1.86*rnd
   const y=altitude(x,z),h=y+1.97+.19*rnd,r=1.66+.302*rnd
   const m=clothTones[[0,1,3,4][group]],ang=3.1*rnd
   const lip=ring(x,h,z,r,r,12,ang),tip=[x,h+.62,z]
   for(let i=0;i<12;i++){
    const a=lip[i],b=lip[(i+1)%12]
    const tone=(i%3===0)?paleLinen:m
    tri(a,b,tip,tone)
    quad([a[0],h-.14,a[2]],a,b,[b[0],h-.14,b[2]],tone)
   }
   box(x,y-.32,z,.076,h+.32-y,.078,paleLinen)
   if(rnd>.22){
    const X=x+(row===0?1.06:-.95),Z=z+1.17
    box(X,altitude(X,Z)+.086,Z,1.84,.124,.62,paleLinen,-.391,1.84,.62,rnd>.6?clothTones[2]:paleLinen)
   }
  }
 }
}
"""
