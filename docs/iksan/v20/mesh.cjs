'use strict'
// Iksan v20. Compile the clipped edge cells without changing the live map.
// Supply the output of extension.cjs --json on stdin. No elevation fallback.
function borderMesh(grid, geo) {
  const { X, Z, base, stats, cut, shared, ox, oz } = grid
  const [lon, lat, dx, dz] = base
  const rings = geo.features.map((f, id) => {
    if (f.properties.adm_nm.split(' ').at(-1) !== stats[id].name) throw Error('District index')
    return f.geometry.coordinates.map(p => {
      if (p.length !== 1) throw Error('A polygon with holes needs constrained triangulation')
      const ring = p[0].map(([u,v]) => [(u-lon)*dx,(lat-v)*dz])
      if (ring[0].join() !== ring.at(-1).join()) throw Error('Open ring')
      return ring.slice(0,-1)
    })
  })
  // Intersect an administrative polygon with each side of one cell. Snap the
  // constrained coordinate to the axis, leaving the other coordinate continuous.
  function clip(poly,axis,limit,sign) {
    const out = []
    let a = poly.at(-1)
    for (const b of poly) {
      const u = sign*(a[axis]-limit), v = sign*(b[axis]-limit)
      if (u*v < 0) {
        const free = 1-axis
        const s = a[free]+(b[free]-a[free])*u/(u-v)
        out.push(axis ? [s,limit] : [limit,s])
      }
      if (v >= 0) out.push(b)
      a=b
    }
    return out
  }
  const pointId = new Map(), points=[], triangles=[], pieces=[]
  const weld = (x,z) => Math.round(x*1e7)+','+Math.round(z*1e7)
  function vertex(point) {
    const k = weld(...point)
    if (!pointId.has(k)) {
      pointId.set(k,points.length)
      points.push(point)
    }
    return pointId.get(k)
  }
  function cross(i,j,k) {
    const a=points[i], b=points[j], c=points[k]
    return (b[0]-a[0])*(c[1]-a[1])-(b[1]-a[1])*(c[0]-a[0])
  }
  // Preserve every nonzero border segment, including points shared by two
  // districts. Reject a failed triangulation rather than filling a concavity.
  function triangulate(ids) {
    const ring = ids.filter((k,i) => k!==ids.at(i-1))
    if (ring.length<3 || new Set(ring).size!==ring.length) throw Error('Invalid clipped boundary')
    let area=0
    for (let i=1;i+1<ring.length;i++) area+=cross(ring[0],ring[i],ring[i+1])
    if (area<0) ring.reverse()
    // There are at most seven vertices here. Choose the diagonal set whose
    // smallest face survives both CPU doubles and the renderer's Float32 input.
    const memo = new Map()
    function choose(lo,hi) {
      if (hi-lo<2) return {score:Infinity,faces:[],area:0}
      const key=lo*ring.length+hi
      if (memo.has(key)) return memo.get(key)
      let best=null
      for (let m=lo+1;m<hi;m++) {
        const a=ring[lo], b=ring[m], c=ring[hi]
        const area=cross(a,b,c)/2
        if (!(area>0)) continue
        const [ax,az]=points[a].map(Math.fround)
        const [bx,bz]=points[b].map(Math.fround)
        const [cx,cz]=points[c].map(Math.fround)
        const gpu=((bx-ax)*(cz-az)-(bz-az)*(cx-ax))/2
        if (!(gpu>0)) continue
        const left=choose(lo,m), right=choose(m,hi)
        if (!left || !right) continue
        const score=Math.min(left.score,right.score,area,gpu)
        if (!best || score>best.score) {
          // X goes east and Z goes south. Negative XZ winding gives a +Y normal.
          best={score,area:area+left.area+right.area,faces:[...left.faces,...right.faces,[a,c,b]]}
        }
      }
      memo.set(key,best)
      return best
    }
    const mesh=choose(0,ring.length-1)
    if (!mesh) throw Error('No stable diagonal for this polygon')
    triangles.push(...mesh.faces)
    return mesh.area
  }
  // A clip through a U shape may leave two disconnected islands in a cell.
  // Split the connector at all vertices, then cancel oppositely traced edges.
  function islands(poly) {
    const nodes=[...new Set(poly)]
    const arcs=new Set()
    for (let q=0;q<poly.length;q++) {
      const a=poly.at(q-1), b=poly[q]
      if (a===b) continue
      const [x,z]=points[a], [u,v]=points[b]
      const projection=k=>(points[k][0]-x)*(u-x)+(points[k][1]-z)*(v-z)
      const inner=nodes.filter(k=>k!==a && k!==b && Math.abs(cross(a,b,k))<1e-10 &&
        projection(k)>0 && projection(k)<projection(b)).sort((i,j)=>projection(i)-projection(j))
      let tail=a
      for (const head of [...inner,b]) {
        if (!arcs.delete(head+','+tail)) {
          const key=tail+','+head
          if (arcs.has(key)) throw Error('Repeated directed edge')
          arcs.add(key)
        }
        tail=head
      }
    }
    const next=new Map()
    for (const arc of arcs) {
      const [a,b]=arc.split(',').map(Number)
      if (next.has(a)) throw Error('Branch in clipped polygon')
      next.set(a,b)
    }
    let area=0
    while (next.size) {
      const start=next.keys().next().value
      const loop=[]
      let k=start
      do {
        if (!next.has(k)) throw Error('Unclosed rim')
        loop.push(k)
        const end=next.get(k)
        next.delete(k)
        k=end
      } while (k!==start)
      area+=triangulate(loop)
    }
    return area
  }
  const cells = new Map(), piecesByDistrict = stats.map(()=>0)
  for (const [j,i,id,part,expected] of cut) {
    let p = rings[id][part]
    p=clip(p,0,X[i],1)
    p=clip(p,0,X[i+1],-1)
    p=clip(p,1,Z[j],1)
    p=clip(p,1,Z[j+1],-1)
    const first=triangles.length
    const area=islands(p.map(vertex))
    if (Math.abs(area-expected)>1e-7) throw Error('Clip area '+[i,j,id,area,expected])
    const key=j*X.length+i
    const tot=(cells.get(key)||0)+area
    if (tot>(X[i+1]-X[i])*(Z[j+1]-Z[j])+1e-7) throw Error('Border overlap')
    cells.set(key,tot)
    piecesByDistrict[id]+=area
    pieces.push({i,j,id,part,first,count:triangles.length-first})
  }
  // Discard any intermediate connector vertices. Existing ground heights
  // take precedence over interpolated extension heights wherever they meet.
  const ids=new Map(), kept=[], anchors=[]
  function onOldEdge(x,z) {
    const north=Z[oz+314], south=Z[oz+417]
    return (x===-5810 && z>=-1420 && z<=5440) ||
      (x===-2458.14 && z>=-2163.69 && z<=-1420) ||
      (x===-530 && z>=2163.69 && z<=5440) ||
      (x===2458.14 && z>=-2163.69 && z<=2163.69 && (z<=north || z>=south)) ||
      (x===3160 && z>=north && z<=south) ||
      (z===-1420 && x>=-5810 && x<=-2458.14) ||
      (z===-2163.69 && x>=-2458.14 && x<=2458.14) ||
      (z===2163.69 && x>=-530 && x<=2458.14) ||
      (z===5440 && x>=-5810 && x<=-530) ||
      ((z===north || z===south) && x>=2458.14 && x<=3160)
  }
  const linked=new Set(shared.map(([i,j])=>weld(X[ox+i],Z[oz+j])))
  for (const face of triangles) for (let q=0;q<3;q++) {
    const old=face[q]
    if (!ids.has(old)) {
      const [x,z]=points[old]
      const id=kept.length
      ids.set(old,id)
      kept.push([x,z])
      if (onOldEdge(x,z)) anchors.push([id,linked.has(weld(x,z))?'node':'interior'])
    }
    face[q]=ids.get(old)
  }
  return {points:kept, triangles, anchors, pieces, piecesByDistrict, cellCount:cells.size}
}

// The final relief can differ from the serialized heights after grading.
// A missing or out-of-domain measurement must never become a zero elevation.
function sampleJoin(grid,mesh,ground) {
  const { X,Z,ox,oz,shared }=grid
  const sample=(x,z)=>{
    const height=ground(x,z)
    if (!Number.isFinite(height)) throw Error('No existing surface at '+[x,z])
    return [x,z,height]
  }
  const nodes=shared.map(([i,j])=>sample(X[ox+i],Z[oz+j]))
  const extra=mesh.anchors.filter(([,kind])=>kind==='interior')
    .map(([id])=>sample(...mesh.points[id]))
  if (nodes.length!==5722 || extra.length!==11) throw Error('Check v20 seam inputs')
  return {nodes,extra}
}

// Return compact, indexed XYZ coordinates for only the clipped fringe.
// Reuse the same altitude callbacks for the uncut cells on either side.
function toBuffers(mesh,ground,extension) {
  const anchors=new Set(mesh.anchors.map(([id])=>id))
  const xyz=new Float32Array(3*mesh.points.length)
  const Index=mesh.points.length<=65536?Uint16Array:Uint32Array
  const indices=new Index(3*mesh.triangles.length)
  mesh.points.forEach(([x,z],id)=>{
    const y=anchors.has(id)?ground(x,z):extension(x,z)
    if (!Number.isFinite(y) || !Number.isFinite(Math.fround(y))) throw Error('Height missing '+[id,x,z])
    xyz.set([x,y,z],id*3)
  })
  mesh.triangles.forEach((face,i)=>indices.set(face,3*i))
  return {xyz,indices}
}

function checkMesh(mesh,grid,geo) {
  const { X,Z,stats,runs,cut }=grid
  const { points,triangles,pieces,piecesByDistrict,anchors,cellCount }=mesh
  const expectedCells=new Set(cut.map(([j,i])=>j*X.length+i))
  if (pieces.length!==cut.length || cellCount!==expectedCells.size || cellCount!==12439 ||
      pieces.length!==13658 || triangles.length!==27612) throw Error('Incomplete border')
  const edges=new Map()
  const total=piecesByDistrict.slice(), targets=new Map()
  for (const [j,i,end,id] of runs) total[id]+=(X[end]-X[i])*(Z[j+1]-Z[j])
  for (let i=0; i<total.length; i++) if (Math.abs(total[i]-stats[i].added)>.01)
    throw Error('District coverage '+stats[i].name)
  for (const [id,kind] of anchors) if (kind==='interior') targets.set(id,new Set())
  let cpu=0, gpu=0, shortest=Infinity, minArea=Infinity
  const f32=points.map(p=>p.map(Math.fround))
  function measure(pts,a,b,c) {
    const [x,z]=pts[a], [u,v]=pts[b], [s,t]=pts[c]
    return ((s-x)*(v-z)-(t-z)*(u-x))/2
  }
  for (const [n,p] of pieces.entries()) {
    const [j,i,id,part,expected]=cut[n]
    if (p.id!==id || p.part!==part || p.i!==i || p.j!==j || !p.count) throw Error('Lost part')
    let area=0
    for (let k=p.first;k<p.first+p.count;k++) {
      const face=triangles[k]
      const a=measure(points,...face), b=measure(f32,...face)
      if (!(a>0 && b>0)) throw Error('Collapsed or reversed face '+k)
      cpu+=a
      gpu+=b
      area+=a
      minArea=Math.min(minArea,b)
      for (let q=0;q<3;q++) {
        const r=face[q], s=face[(q+1)%3], [x,z]=points[r]
        if (x<X[i]-1e-7||x>X[i+1]+1e-7||z<Z[j]-1e-7||z>Z[j+1]+1e-7) throw Error('Point outside cell')
        if (targets.has(r)) targets.get(r).add(id)
        const key=Math.min(r,s)*points.length+Math.max(r,s)
        if (!edges.has(key)) edges.set(key,[r,s])
        else {
          const other=edges.get(key)
          if (!other || other[0]!==s || other[1]!==r) throw Error('Edge incidence')
          edges.set(key,null)
        }
      }
    }
    if (Math.abs(area-expected)>1e-7) throw Error('Recheck area '+n)
  }
  // Every unpaired edge must be on the SGIS outline, along the old scene,
  // or against a full cell. No internal gaps between two clipped cells.
  const [lon,lat,dx,dz]=grid.base
  const exterior=new Map()
  const node=p=>p.join(',')
  for (const f of geo.features) for (const poly of f.geometry.coordinates) for (const ring of poly)
    for (let k=1;k<ring.length;k++) {
      const a=ring[k-1],b=ring[k],key=[node(a),node(b)].sort().join('|')
      if (exterior.has(key)) exterior.delete(key)
      else exterior.set(key,[a,b].map(([u,v])=>[(u-lon)*dx,(lat-v)*dz]))
    }
  const onSGIS=(x,z) => {
    for (const [[a,b],[c,d]] of exterior.values()) {
      if (x<Math.min(a,c)-1e-7 || x>Math.max(a,c)+1e-7 || z<Math.min(b,d)-1e-7 || z>Math.max(b,d)+1e-7) continue
      if (Math.abs((z-b)*(c-a)-(x-a)*(d-b))<1e-7*Math.hypot(c-a,d-b)) return true
    }
    return false
  }
  const rows=new Map()
  for (const [j,a,b] of runs) {
    if (!rows.has(j)) rows.set(j,[])
    rows.get(j).push([a,b])
  }
  const index=(axis,v)=>{
    let a=0,b=axis.length-1
    while (b>a+1) { const c=(a+b)>>1; if (axis[c]>v) b=c; else a=c }
    return a
  }
  const join=new Set(anchors.map(([id])=>id))
  let outerEdges=0, straightEdges=0, joins=0
  for (const pair of edges.values()) if (pair) {
    const [a,b]=pair, [x,z]=points[a], [u,v]=points[b], px=(x+u)/2,pz=(z+v)/2
    const len=Math.hypot(x-u,z-v)
    if (join.has(a)&&join.has(b) && (x===u || z===v)) {
      shortest=Math.min(shortest,len)
      joins++
    } else if (onSGIS(px,pz) && onSGIS(x,z) && onSGIS(u,v)) outerEdges++
    else {
      const i=index(X,px), j=index(Z,pz)
      const full=(i,j)=>(rows.get(j)||[]).some(([l,r])=>l<=i && i<r)
      if (x===u && x===X[i] && (full(i,j) || full(i-1,j)) && Math.abs(len-(Z[j+1]-Z[j]))<1e-7) straightEdges++
      else if (z===v && z===Z[j] && (full(i,j) || full(i,j-1)) && Math.abs(len-(X[i+1]-X[i]))<1e-7) straightEdges++
      else throw Error('Unmatched boundary '+JSON.stringify([[x,z],[u,v]]))
    }
  }
  const counts=[...targets.values()].map(t=>t.size)
  if (counts.filter(v=>v===1).length!==6 || counts.filter(v=>v===2).length!==5) throw Error('Seam intersections')
  return {vertices:points.length,faces:triangles.length,cellCount,fragments:pieces.length,
    cpuArea:cpu,floatArea:gpu,minimumFloatArea:minArea,outerEdges,straightEdges,joins,shortest,
    additionalSeamPoints:counts.length}
}

module.exports={borderMesh,checkMesh,sampleJoin,toBuffers}
if (require.main===module) {
  const fs=require('node:fs')
  const path=require('node:path')
  const geo=JSON.parse(fs.readFileSync(path.join(__dirname,'../../../portal/audit/iksan-dongs.geojson'),'utf8'))
  const grid=JSON.parse(fs.readFileSync(0,'utf8'))
  const mesh=borderMesh(grid,geo)
  const report=checkMesh(mesh,grid,geo)
  if (process.argv.includes('--json')) process.stdout.write(JSON.stringify(mesh)+'\n')
  else console.log(report)
}
