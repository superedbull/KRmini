"""Append the shared route after Wooseok Hospital only for verified inbound runs."""
import json
from pathlib import Path

numbers=('10','13','17','20','20-2','77')
here=Path(__file__).parent

def transform(engine):
    token='const lines25='
    assert engine.count(token)==1
    before,rest=engine.split(token)
    body,rest=rest.split('\n',1)
    runs=json.loads(body)
    registry={t['id']:t for t in json.loads((here/'transit25/stops25.json').read_text())}
    donor=next(r for r in runs if r['no']=='2' and r['stops'][-1][2]=='ISB308000893')
    first,end=donor['stops'][-2:]
    assert [first[2],end[2]]==['ISB308001079','ISB308000893']
    fixes=set()
    for r in runs:
        if r['no'] not in numbers or r['stops'][-1][2]!=first[2]:continue
        official=registry[r['id']]
        assert official['no']==r['no'] and official['stops'][-3:]==[[s[2],s[1]]for s in donor['stops'][-3:]]
        assert r['stops'][-1][3]+1==r['total']==len(official['stops'])
        i,=[j for j in range(1,len(donor['roads'])) if donor['a'][2*j-2:2*j+2]==r['a'][-4:]]
        assert r['roads'][-1]==donor['roads'][i-1]==2595
        r['a'].extend(donor['a'][2*i+2:])
        for key in ('roads','width'):r[key].extend(donor[key][i:])
        s=r['stops'][-1][0]
        r['stops'].append([round(s+end[0]-first[0],2),end[1],end[2],r['total']])
        r['terminal27']=s
        assert r['no'] not in fixes
        fixes.add(r['no'])
    assert fixes==set(numbers)
    engine=before+token+json.dumps(runs,ensure_ascii=False,separators=(',',':'))+'\n'+rest
    hook=' ready25=true\n}'
    assert engine.count(hook)==1
    engine=engine.replace('function bindRides25(){', """
function lastStop27(no){
 prepareLines25()
 const r=byNumber25.get(no)?.find(v=>v.terminal27)
 if(!r)return false
 const bus={...r.pool[0],delay26:0,playback25:true,path:{name:no+'번'},r:{...r,phase:r.clock.at(-1).depart-simTime}}
 if(!busPose25(bus,simTime))return false
 $('busDialog25')?.close?.()
 enterMode('ride',bus)
 return true
}
function bindRides25(){""")
    engine=engine.replace(" if(key==='buses'){openBus25();return}", """ if(key.startsWith('terminal-in-')&&lastStop27(key.slice(12)))return
 if(key==='buses'){openBus25();return}""")
    mark="   for(const [i,r] of parts.entries()){"
    assert engine.count(mark)==1
    engine=engine.replace(mark,"""   if(parts.some(r=>r.terminal27)){
    add(more,'button','우석병원 → 터미널 구간 탑승').onclick=()=>lastStop27(no)
    add(more,'button','익산시외고속버스터미널 보기').onclick=()=>{
     $('busDialog25').close()
     goTrip(mapRoadStep('road-322-16',sourceRuns,frontageRuns))
    }
   }
"""+mark)
    return engine.replace(hook,""" const ref27=lines25.find(r=>r.no==='2'&&r.stops.at(-1)[2]==='ISB308000893')
 for(const r of lines25)if(r.terminal27){
  const delta=r.terminal27-ref27.stops.at(-2)[0]
  const a=ref27.inward25
  r.inward25=[...(r.inward25||[]),r.terminal27,0]
  for(let i=0;i<a.length;i+=2)if(a[i]+delta>r.terminal27)r.inward25.push(a[i]+delta,a[i+1])
 }
"""+hook)
