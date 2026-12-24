// Validate the current scene without rewriting any input (no browser needed).
const fs=require('node:fs'),assert=require('node:assert/strict'),read=f=>fs.readFileSync(f+'.js','utf8')
const load=f=>require('./data/'+f+'.json')
const data=Object.fromEntries(Object.entries({D:'district',S:'stores',ST:'streets',F:'fronts',OBS:'observations',TREES:'trees',CLEAR:'clearance',SETBACKS:'setbacks'}).map(([k,f])=>[k,load(f)]))
data.REVIEWED=load('verified-widths')
const {D,CLEAR}=data
const isRoad=k=>!['footway','path','pedestrian','steps','cycleway','stream'].includes(k)
for (const k of [...Object.keys(CLEAR.roads),...Object.keys(CLEAR.widths)])assert(!isRoad(D.roads[k][0]),'Road override '+k)
assert.deepEqual(CLEAR.lanes,[{},{}])
const partial=(name,until)=>read(name).split(until)[0]
const src=[read('survey'),read('urban'),read('relief'),partial('engine','const world='),partial('street','function streets('),read('pilot'),read('streetFinish'),read('identity'),read('frontage'),read('venues'),read('madong'),read('paint6'),read('residences'),read('architecture'),read('medical'),read('retail'),read('districts'),read('roofSurvey'),read('campuses'),read('schools'),partial('model',' courtObjects();schoolObjects()').replace('  let [type,name','  flush(i-1);let [type,name')+'flush(D.buildings.length-1)}'].join('\n')
const points=new Function(...Object.keys(data),'const document={getElementById:()=>null};\n'+src+`
let ids=[]
function flush(i){
 if(i<0){ptr=0;return}
 if(!buf.subarray(0,ptr).every(Number.isFinite))throw Error('Invalid mesh '+i)
 let base=roofs[i]-D.buildings[i][4],seen=new Set
 for(let k=0;k<ptr;k+=9){
  const x=buf[k],z=buf[k+2],y=buf[k+1]-base
  if(y>4.4)continue
  const key=x+'_'+z
  if(!seen.has(key)){seen.add(key);ids.push(i,x,z)}
 }
 ptr=0
}
let locateJunctions=()=>{},clearParking=()=>{},estateYardObjects=()=>{}
city()
for(let i of [2313,2316,2443,2460])if(!panels.some(p=>p.index===i&&p.venue))throw Error('Missing sign at '+i)
return new Float64Array(ids)
`)(...Object.values(data))
require('node:child_process').execFileSync(process.platform==='win32'?'python':'python3',['-X','utf8','-B','-c',`
from align import *
import sys
v=np.frombuffer(sys.stdin.buffer.read(),dtype=float).reshape(-1,3)
rows,j=BT.query(sh.points(v[:,1:]),predicate='within')
assert not len(rows),[(int(v[k,0]),int(r))for k,r in zip(rows,j)][:20]
actual=json.loads(subprocess.check_output(['node','geometry-input.cjs']))
a=np.array([shape(b) for b in actual['buildings']])
pilot=sh.union_all([Polygon(coords).buffer(0) for coords in actual["pilotPavement"]])
assert 1000<pilot.area<10000 and pilot.is_valid
trees=np.array([t[:2] for t in actual['trees']])
assert not sh.contains_xy(pilot,trees[:,0],trees[:,1]).any()
paintconflicts=conflicts(a,sh.STRtree([pilot]))
assert not paintconflicts,paintconflicts[:10]
assert not sh.contains_xy(pilot,v[:,1],v[:,2]).any(),np.unique(v[sh.contains_xy(pilot,v[:,1],v[:,2]),0]).tolist()[:10]
overlaps=conflicts(a,BT)
assert not overlaps,overlaps[:10]
old={(i,j):area for i,j,area in conflicts(polys,T)}
increased=[(i,j) for i,j,area in conflicts(a,sh.STRtree(a)) if i<j and area>old.get((i,j),0)+.0001]
assert not increased,increased[:10]
print('Verified',len(v),'low facade vertices and',len(a),'ground footprints.')
`],{input:Buffer.from(points.buffer),stdio:['pipe','inherit','inherit']})
