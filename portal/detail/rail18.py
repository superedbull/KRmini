"""Railway-side lane between Iksan-daero and Hakgon-ro, sheet 35604028."""
from pathlib import Path
import json

def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Recheck rail-side lane anchor '+a)
        engine=engine.replace(a,b)
    payload=Path(__file__).with_suffix('.json').read_text()
    key='const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])'
    once(key,"""const railData18="""+json.dumps(json.loads(payload),separators=(',',':'))+"""
const railQuery18=new URLSearchParams(location.search)
const rail18=railQuery18.get('rail18')!=='0'&&railQuery18.get('footprints')!=='1'
const originalRail18=!rail18
"""+key)
    key='for(const [id,p] of Object.entries(alignment8.paths)){'
    once(key,"""if(rail18){
 if(alignment8.paths[2273])throw Error('Duplicate rail-side correction')
 alignment8.paths[2273]=railData18.path
}
"""+key)
    # Keep the source records intact through terrain generation. All renderers
    # and hit tests subsequently use the same selected closed footprint.
    key='const roofs=D.buildings.map(b=>altitude(b[2],b[3])+b[4])'
    once(key,"""const railSource18={}
if(!originalRail18)for(const [id,[signature,x,z,length,depth,angle,points]] of Object.entries(railData18.lots)){
 const i=+id,raw=D.buildings[i],shop=i===12421
 if(!raw||retiredParts.has(i)||[...JSON.stringify(raw)].reduce((n,c)=>(31*n+c.codePointAt(0))>>>0,7)!==signature||
    (shop?JSON.stringify(F.shops[i])!=='[[2,1,6640]]':F.shops[i]?.length))
  throw Error('Recheck rail-side lot B'+id)
 const row=raw.slice()
 railSource18[i]=raw
 row[2]=x;row[3]=z;row[8]=points;row[9]=[]
 row[10]=length;row[11]=depth;row[12]=angle;row[13]=points.length/2
 for(let j=2;j<row[13];j++)row[9].push(0,j,j-1)
 D.buildings[i]=row
}
"""+key)
    key='const heldOutlines=new Set([...roadReviewHolds].map(i=>D.buildings[i]))'
    once(key,"""for(const [key,signature] of Object.entries(railData18.hold)){
 const id=+key,b=D.buildings[id]
 if(originalRail18){roadReviewHolds.delete(id);continue}
 if(!b||retiredParts.has(id)||F.shops[id]?.length||streetFronts.has(id)||hashText(JSON.stringify(b))!==signature)
  throw Error('Recheck parking corridor B'+id)
 roadReviewHolds.add(id)
}
"""+key)
    key='function sourceInfo(i){'
    once(key,key+"""
 if(railSource18[i])return '<div class="facts"><b>'+D.buildings[i][14]+'</b><p>수치지형도의 지붕과 항공사진을 참고해 건물 외곽을 추정했습니다. 높이와 층수는 기존 모형 기준입니다.</p></div>'
""")
    key=' if(hakgon15)F.parking.push(...hakCars15)'
    once(key,key+'''
 if(rail18)for(const p of railData18.parking)if(!F.parking.includes(p))F.parking.push(p)
''')
    key=" if(typeof haneulAprons86==='function')haneulAprons86(near,line,g)"
    once(key,key+'''
 if(rail18&&near({x:-3701,z:2718,u:-3672,v:2756}))line(railData18.yard,0,'#898b89',true)
''')
    key='  if(b.plain74)continue // No generic symmetric sidewalk'
    once(key,'  if(rail18&&b.id===2273)continue\n'+key)
    key='  if(gyemun17?.paths[id])continue'
    once(key,key+'\n  if(rail18&&id===2273)continue')
    key=' paintJunctions(g,x,z,size,density)'
    once(key,key+"""
 if(rail18&&density>.8&&near({x:-3772,z:2638,u:-3540,v:2994})){
  // West edge facing the railway yard. Break the line at accesses.
  const p=railData18.path.profile
  g.save();g.lineCap='butt'
  for(const [i,j]of [[7,12],[12,16]]){
   for(let k=i;k<j;k++){
    const a=k*3,u=p[a],v=p[a+1],dx=p[a+3]-u,dz=p[a+4]-v,l=hypot(dx,dz)
    const lo=i===k?min(2,l*.4):0,hi=j===k+1?l-min(2,l*.4):l
    const a0=p[a+2]*.5-.19,a1=p[a+5]*.5-.19
    line([u+(lo*dx-a0*dz)/l,v+(lo*dz+a0*dx)/l,u+(hi*dx-a1*dz)/l,v+(hi*dz+a1*dx)/l],.14,'#e2b750')
   }
  }
  // Approximate painted humps, projected onto the street tangent.
  for(const [k,t] of [[7,.45],[12,.38]]){
   const a=3*k,u=p[a],v=p[a+1],dx=p[a+3]-u,dz=p[a+4]-v
   g.save();g.translate(u+dx*t,v+dz*t);g.rotate(Math.atan2(dz,dx))
   g.beginPath();g.rect(-1.25,-2.28,2.5,4.56);g.clip()
   g.fillStyle='#e4bc53';g.fillRect(-1.25,-2.28,2.50,4.56)
   g.rotate(-.69);g.fillStyle='#e8e6d8'
   for(let j=-3;j<3;j+=.76)g.fillRect(j,-3.6,.36,7.2)
   g.restore()
  }
  g.restore()
 }
""")
    return engine
