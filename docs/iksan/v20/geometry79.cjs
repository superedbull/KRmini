'use strict'
// Offline geometry checks for the 79 open crossing pairs at KRmini Iksan v20.
// Read JSON literals only. Never run scripts from the source HTML.
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const read = name => fs.readFileSync(path.resolve(__dirname, '../../../portal', name))
const html = zlib.gunzipSync(read('inputs/iksan95.html.gz')).toString('utf8')
const ledger = JSON.parse(read('audit/iksan-progress.json').toString('utf8'))
const parse = s=>s.trim().split(/\r?\n/).slice(1).map(l=>l.split(/,(?=(?:(?:[^"]*"){2})*[^"]*$)/).map(x=>x.replace(/^"|"$/g,'').replace(/""/g,'"')))
const rows = parse(read('dist/audit/iksan.csv').toString('utf8'))
const reviewed = new Set(ledger.reviews.flatMap(e => Object.keys(e.observed)))
const key = r => r[1]+':'+r[5]
const open = rows.filter(r => Object.hasOwn(ledger.baseline,key(r)) && !reviewed.has(key(r)))
if (reviewed.size !== 371 || open.length !== 79 || new Set(open.map(key)).size !== 79) throw Error('Use v20 data')

function trace(roof, path) {
  // Local metres. Only strict interior counts. Coincident edges are excluded.
  const tolerance = 1e-8
  function inside(x,y) {
    let odd = false
    for(let i=0,j=roof.length-2;i<roof.length;j=i,i+=2) {
      const ax=roof[j], ay=roof[j+1], dx=roof[i]-ax, dy=roof[i+1]-ay
      const length=Math.hypot(dx,dy)
      if(!length) continue
      const along=((x-ax)*dx+(y-ay)*dy)/length
      if(along >= -tolerance && along <= length+tolerance &&
         Math.abs((x-ax)*dy-(y-ay)*dx) < tolerance*length) return false
      if((ay>y)!==(roof[i+1]>y) && ax+(y-ay)*dx/dy>x) odd = !odd
    }
    return odd
  }
  const parts=[]
  let total=0, runs=0, distance=0, end=-1
  for(let i=2;i<path.length;i+=2) {
    const x=path[i-2], y=path[i-1], dx=path[i]-x, dy=path[i+1]-y
    const length=Math.hypot(dx,dy)
    if(!length) continue
    const cuts=[0,1]
    for(let j=0,k=roof.length-2;j<roof.length;k=j,j+=2) {
      const ax=roof[k]-x, ay=roof[k+1]-y, ex=roof[j]-roof[k], ey=roof[j+1]-roof[k+1]
      const det=dx*ey-dy*ex
      if(Math.abs(det)>1e-10) {
        const t=(ax*ey-ay*ex)/det, u=(ax*dy-ay*dx)/det
        if(t>0 && t<1 && u>=-1e-10 && u<=1+1e-10) cuts.push(t)
      } else if(Math.abs(ax*dy-ay*dx)<=tolerance*length) {
        for(const t of [(ax*dx+ay*dy)/(length*length), ((ax+ex)*dx+(ay+ey)*dy)/(length*length)])
          if(t>0 && t<1) cuts.push(t)
      }
    }
    cuts.sort((a,b)=>a-b)
    for(let j=1;j<cuts.length;j++) {
      const a=cuts[j-1], b=cuts[j], t=(a+b)/2
      if((b-a)*length <= tolerance || !inside(x+t*dx,y+t*dy)) continue
      if(distance+a*length-end>tolerance) runs++
      end=distance+b*length
      total+=(b-a)*length
      parts.push([x+a*dx,y+a*dy,x+b*dx,y+b*dy])
    }
    distance+=length
  }
  return {total,runs,start:inside(path[0],path[1]),finish:inside(path.at(-2),path.at(-1)),parts}
}

// Check strict interior, endpoint, collinear, duplicate and concave cases.
const square = [0,0,4,0,4,4,0,4]
for (const [roof,line,length,runs] of [
  [square,[-2,0,6,0],0,0], [square,[0,0,-1,2],0,0], [square,[1,2,2,2,2,2,5,2],3,1],
  [square,[1,1,3,3],Math.sqrt(8),1], [square,[2,-2,2,6],4,1],
  [[0,0,4,0,4,4,3,4,3,1,1,1,1,4,0,4],[-1,2,5,2],2,2]
]) {
  const hit = trace(roof,line)
  if (Math.abs(hit.total-length)>1e-8 || hit.runs!==runs) throw Error('Intersection self-test')
}

// D, SOUTH and WEST provide the relevant outlines. Additional early infill
// occupies slots before the two extensions. Use no inferred data for these.
const L = html.split('\n')
const json = (s,start,end) => JSON.parse(s.split(start)[1].split(end)[0])
const d = json(L[191], ',D=', ',S=')
const south = json(L[189], ',SOUTH=', ',REVIEWED=')
const west = json(L[190], ',WEST=', ',RAIL=')
const moves = json(L[191], ',SETBACKS=', ',CLEAR=')
const clear = JSON.parse(L[191].split(',CLEAR=')[1].slice(0,-1))
const buildings = d.buildings.slice()
buildings.length = 11658
buildings.push(...south.buildings)
Object.assign(buildings,south.replace)
buildings.length = west.base
buildings.push(...west.buildings)
Object.assign(buildings,west.replace)
const roads = [...d.roads,...south.roads,...west.roads]
let maximum = 0
const ends = []
for (const r of open) {
  const i = +r[1].slice(1), j = +r[5].slice(1), b = buildings[i], road = roads[j]
  if (b[14]!==r[3] || b[1]!==r[2] || b[0]!==r[4] || road[0]!==r[8] || road[1]!==r[6] ||
      clear.roads[j] || clear.widths[j] || ledger.baseline[key(r)]!==+r[12]) throw Error('Input '+key(r))
  const [dx,dz,sx,sz] = moves[i] || [0,0,1,1]
  if (sx!==1 || sz!==1) throw Error('Scale '+key(r))
  const roof = b[8].map((p,k) => p+(k%2?dz:dx)), line = road[2]
  const reverse = Array.from({length:line.length/2},(_,k) => line.slice(2*k,2*k+2)).reverse().flat()
  const fwd = trace(roof,line), rev = trace(roof,reverse)
  const error = Math.abs(fwd.total - Number(r[12]))
  if (!(error<=0.00005001) || Math.abs(fwd.total-rev.total)>1e-7 || fwd.runs!==1 ||
      fwd.start!==rev.finish || fwd.finish!==rev.start) throw Error('Length '+key(r))
  maximum = Math.max(maximum,error)
  if (fwd.start || fwd.finish) ends.push(key(r))
}
if (ends.sort().join()!=='B31081:R2517,B31524:R2743') throw Error('Check endpoints')
console.log({pairs:open.length, roads:new Set(open.map(r=>r[5])).size, maximum, ends})
