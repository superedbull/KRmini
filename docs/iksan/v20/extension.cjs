'use strict'
// Geometry only. No elevations are fabricated. Run outside the renderer.
const { geo, field } = require('./coverage.cjs')
function extensionGrid(geo, field) {
  const { x, z, districts } = field
  const base = [126.98575,35.962,90206.89173438167,110958.27313606197]
  const polygons = geo.features.map(f => f.geometry.coordinates.map(poly =>
    poly.map(ring => ring.map(([lon,lat]) => [(lon-base[0])*base[2],(base[1]-lat)*base[3]]))))
  const vertices = polygons.flat(3)
  // Keep every existing break, including the nonuniform columns of the east wing.
  function extend(a, dim) {
    const positions = vertices.map(p => p[dim])
    const left = Math.max(0, Math.ceil((a[0]-Math.min(...positions))/5)) + 1
    const right = Math.max(0, Math.ceil((Math.max(...positions)-a.at(-1))/5)) + 1
    return [left, [
      ...Array.from({length:left}, (_,i) => a[0]+5*(i-left)),
      ...a, ...Array.from({length:right}, (_,i) => a.at(-1)+5*(i+1))
    ]]
  }
  const [ox,X]=extend(x,0), [oz,Z]=extend(z,1), w=X.length-1, h=Z.length-1
  const index = (axis,t) => {
    let a=0,b=axis.length-1
    while (a+1<b) {
      const m=(a+b)>>1
      if (axis[m]>t) b=m
      else a=m
    }
    return a
  }
  function previous(i,j) {
    const a=i-ox,b=j-oz
    if (a<0 || b<0 || a>=x.length-1 || b>=z.length-1) return false
    if (a>=1664) return b>=314 && b<417
    return (a>=672 || b>=152) && (a<1064 || b<872)
  }
  if (X[ox+672]!==-2458.14 || X[ox+1064]!==-530 || Z[oz+152]!==-1420 ||
      Z[oz+872]!==2163.69 || x.length!==1806 || z.length!==1529) throw Error('Prior bounds')
  // Clip a closed or open ring against a pair of parallel sides.
  function strip(ring,dim,low,high) {
    for (const sign of [1,-1]) {
      const limit=sign===1 ? low : high
      const out=[]
      let a=ring.at(-1)
      for (const b of ring) {
        const u=sign*(a[dim]-limit),v=sign*(b[dim]-limit)
        if ((u>=0)!==(v>=0)) {
          const t=u/(u-v)
          out.push([a[0]+t*(b[0]-a[0]),a[1]+t*(b[1]-a[1])])
        }
        if (v>=0) out.push(b)
        a=b
      }
      ring=out
    }
    return ring
  }
  function cellArea(rings,i,j) {
    let total=0
    for (let q=0;q<rings.length;q++) {
      const ring=strip(rings[q],0,X[i],X[i+1])
      let sum=0,a=ring.at(-1)
      for (const b of ring) {
        sum+=(a[0]-X[i])*(b[1]-Z[j])-(b[0]-X[i])*(a[1]-Z[j])
        a=b
      }
      total+=(q===0?1:-1)*Math.abs(sum)*.5
    }
    return total
  }
  const cells=new Float64Array(w*h), runs=[], cut=[], stats=[]
  for (const [id,polys] of polygons.entries()) {
    const {name,area,covered}=districts[id]
    const tally={name, fullCells:0, cutFragments:0, added:0}
    stats.push(tally)
    for (const [part,poly] of polys.entries()) {
      const scan=Array.from({length:h},()=>({x:[],rim:new Set()}))
      for (const ring of poly) {
        if (ring[0][0]!==ring.at(-1)[0] || ring[0][1]!==ring.at(-1)[1]) throw Error('Open ring')
        for (let k=1;k<ring.length;k++) {
          const [a,b]=ring[k-1], [u,v]=ring[k]
          const last=index(Z,Math.max(b,v))
          for (let j=index(Z,Math.min(b,v));j<=last;j++) {
            const row=scan[j], center=(Z[j]+Z[j+1])*.5
            if ((b>center)!==(v>center)) row.x.push(a+(center-b)*(u-a)/(v-b))
            const at=y => a+(u-a)*Math.min(1,Math.max(0,(y-b)/(v-b)))
            const l=b===v?a:at(Z[j]),r=b===v?u:at(Z[j+1])
            const end=index(X,Math.max(l,r))
            for (let i=index(X,Math.min(l,r));i<=end;i++) row.rim.add(i)
          }
        }
      }
      for (const [j,{x:cuts,rim}] of scan.entries()) {
        if (cuts.length%2) throw Error('Unpaired boundary')
        if (!cuts.length && !rim.size) continue
        const trimmed=poly.map(r => strip(r,1,Z[j],Z[j+1]))
        function record(i,edge) {
          if (previous(i,j)) return
          const unit=(X[i+1]-X[i])*(Z[j+1]-Z[j])
          const value=edge?cellArea(trimmed,i,j):unit
          if (value< -1e-7 || value>unit+1e-7) throw Error('Invalid cell area')
          if (value<=1e-9) return
          const k=j*w+i
          cells[k]+=value/unit
          if (cells[k]>1+1e-7) throw Error('Duplicate surface')
          tally.added+=value
          if (edge) {
            // A fraction is a check, never an instruction to paint the entire border cell.
            cut.push([j,i,id,part,+value.toFixed(8)])
            tally.cutFragments++
          } else {
            const last=runs.at(-1)
            if (last && last[0]===j && last[2]===i && last[3]===id) last[2]++
            else runs.push([j,i,i+1,id])
            tally.fullCells++
          }
        }
        for (const i of rim) record(i,true)
        cuts.sort((a,b)=>a-b)
        for (let k=0;k<cuts.length;k+=2)
          for (let i=index(X,cuts[k]);i<=index(X,cuts[k+1]);i++) {
            if (!rim.has(i)) record(i,false)
          }
      }
    }
    if (Math.abs(tally.added+covered-area)>.01) throw Error('Area mismatch '+name+' '+(tally.added+covered-area))
  }
  const seam=new Set()
  let occupied=0
  const point=(i,j) => seam.add((j-oz)*x.length+i-ox)
  for (let j=0;j<h;j++) for (let i=0;i<w;i++) if (cells[j*w+i]>0) {
    occupied++
    if (previous(i,j)) throw Error('Would replace existing cell')
    for (const m of [i,i+1]) for (const n of [j,j+1])
      if (previous(m-1,n-1)||previous(m-1,n)||previous(m,n-1)||previous(m,n)) point(m,n)
  }
  const shared=[...seam].sort((a,b)=>a-b).map(k=>[k%x.length,Math.floor(k/x.length)])
  if (shared.some(([i,j])=>i<0 || i>=x.length || j<0 || j>=z.length)) throw Error('Seam outside')
  return {base, X,Z,ox,oz,stats,occupied,shared,runs,cut}
}

const grid = extensionGrid(geo,field)
const { X,Z,ox,oz,stats,occupied,runs,cut,shared } = grid
if (occupied!==1423243 || shared.length!==5722 || cut.length!==13658 ||
    stats.filter(s=>s.added>0).length!==6 || runs.length!==4171) throw Error('Recheck v20 mask')
if (field.x.some((v,i)=>v!==X[i+ox]) || field.z.some((v,j)=>v!==Z[j+oz])) throw Error('Axes changed')
const total = stats.reduce((sum,v)=>sum+v.added,0)
if (Math.abs(field.inside.covered+total-field.inside.area)>.01) throw Error('Area total')
if (process.argv[2] === '--json') {
  process.stdout.write(JSON.stringify(grid)+'\n')
} else {
  console.table(stats.filter(v=>v.added>0))
  console.log({total, occupied, shared:shared.length, runs:runs.length, cut:cut.length})
}
