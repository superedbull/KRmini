'use strict'
// Offline audit of the serialized Iksan field. Only uses the two tracked inputs.
const fs = require('node:fs')
const path = require('node:path')
const zlib = require('node:zlib')
const read = name => fs.readFileSync(path.resolve(__dirname, '../../../portal', name), 'utf8')
const bytes = zlib.inflateSync(Buffer.from(read('terrain/iksan13.b64'), 'base64'))
const geo = JSON.parse(read('audit/iksan-dongs.geojson'))

function coverage(bytes, geo) {
  // makeRelief and palWing84 in the Iksan input. Use the same local metre axes.
  function axis(breaks) {
    const values = []
    for (let k = 1; k < breaks.length; k++) {
      const lo = breaks[k-1], span = breaks[k] - lo, count = 8*Math.ceil(span/40)
      for (let i = 0; i < count; i++) values.push(lo + span*(i/count))
    }
    return values.concat(breaks.at(-1))
  }
  const x = axis([-5810,-2458.14,-530,2458.14]), z = axis([-2163.69,-1420,2163.69,5440])
  const main = x.length, top = z.findIndex(v => v >= -618), bottom = z.findIndex(v => v >= -104)
  for (let i = 1; i <= 141; i++) x.push(2458.14 + (3160-2458.14)*i/141)
  const n = x.length, m = z.length
  if (main !== 1665 || m !== 1529 || top !== 314 || bottom !== 417) throw Error('Grid axes')
  const A = new Uint8Array(n*m), H = new Int32Array(n*m)
  let p = 0, skip = 0
  function byte() {
    if (p >= bytes.length) throw Error('Truncated field')
    return bytes[p++]
  }
  function word() { return byte() + 256*byte() }
  // Reverse portal/terrain/tools/packgrid.py. A missing sample has no new height.
  for (const [l,t,r,b] of [[0,0,main,m],[main-1,top,n,bottom+1]]) {
    for (let j=t; j<b; j++) for (let i=l; i<r; i++) {
      const k = j*n+i
      let a = 255, code = 0
      if (!skip) {
        code = byte()
        if (code === 254) {
          skip = word()
          if (!skip) throw Error('Empty run')
        } else if (code === 255) {
          code = word()
          a = byte()
          if (!a) throw Error('Zero literal')
        }
      }
      if (skip) { skip--; a = 0 }
      const y = !a ? 0 : ((code>>1)^-(code&1)) + (i>l?H[k-1]:0)
        + (j>t?H[k-n]:0) - (i>l && j>t?H[k-n-1]:0)
      if (l && i === l && (A[k] !== a || H[k] !== y)) throw Error('Wing seam')
      if (y < -200 || y >= 7500) throw Error('Stored elevation')
      A[k] = a
      H[k] = y
    }
  }
  if (p !== bytes.length || skip) throw Error('Unused stream data')
  const rectangles = [
    [-2458.14,2458.14,-2163.69,2163.69], [-2458.14,-530,2163.69,5440],
    [-5810,-2458.14,-1420,5440], [2458.14,3160,z[top],z[bottom]]
  ]
  function visible(i,j) {
    return (x[i]>=-2458.14 || z[j]>=-1420) && (x[i]<=-530 || z[j]<=2163.69)
      && (i<main || (j>=top && j<=bottom))
  }
  const edges = (points, f) => points.forEach((b,i) => f(points.at(i-1), b))
  // Clip rings before integrating area. Rectangles have disjoint interiors.
  function area(points, rect=[]) {
    rect.forEach((boundary, j) => {
      const next = []
      const d = pt => (pt[j>>1]-boundary)*(j%2?-1:1)
      edges(points, (a,b) => {
        const da = d(a), db = d(b)
        if ((da>=0) !== (db>=0)) next.push(a.map((v,k) => v+(b[k]-v)*da/(da-db)))
        if (db >= 0) next.push(b)
      })
      points = next
    })
    let sum = 0
    edges(points, ([u,v],[s,t]) => { sum += u*t - s*v })
    return Math.abs(sum)*0.5
  }
  const districts = [], labels = new Uint8Array(n*m)
  const fresh = () => ({full:0, mixed:0, original:0})
  const add = (o,k) => { o[A[k] === 255 ? 'full' : A[k] ? 'mixed' : 'original']++ }
  const whole = fresh(), outside = fresh()
  for (const f of geo.features) {
    if (f.geometry.type !== 'MultiPolygon') throw Error('District geometry')
    const row = {name:f.properties.adm_nm.split(' ').at(-1), ...fresh(), area:0, covered:0}
    districts.push(row)
    for (const polygon of f.geometry.coordinates) {
      const cuts = z.map(() => [])
      polygon.forEach((ring,h) => {
        const line = ring.map(([lon,lat]) => [(lon-126.98575)*90206.89173438167,(35.962-lat)*110958.27313606197])
        const sign = h ? -1 : 1
        row.area += sign*area(line)
        for (const rect of rectangles) row.covered += sign*area(line, rect)
        edges(line, ([a,b],[u,v]) => {
          for (let j=0;j<m;j++) if ((b>z[j]) !== (v>z[j])) cuts[j].push(a+(u-a)*(z[j]-b)/(v-b))
        })
      })
      cuts.forEach((line,j) => {
        if (line.length%2) throw Error('Open scanline')
        line.sort((a,b) => a-b)
        let i = 0
        for (let q=0; q<line.length; q+=2) {
          while (i<n && x[i]<line[q]) i++
          for (; i<n && x[i]<line[q+1]; i++) if (visible(i,j)) {
            const k = j*n+i
            if (labels[k]) throw Error('Grid point belongs to two districts')
            labels[k] = districts.length
            add(row,k)
          }
        }
      })
    }
  }
  for (let j=0;j<m;j++) for (let i=0;i<n;i++) if (visible(i,j)) {
    const k=j*n+i
    add(whole,k)
    if (!labels[k]) add(outside,k)
  }
  const sum = field => districts.reduce((total,d) => total+d[field],0)
  if (districts.length !== 14 || Object.keys(whole).some(f => sum(f)+outside[f] !== whole[f])) throw Error('Totals')
  const inside = {full:sum('full'),mixed:sum('mixed'),original:sum('original'),area:sum('area'),covered:sum('covered')}
  return {districts, inside, outside, whole, x, z, A, H, labels}
}

const field = coverage(bytes, geo)
const { districts, inside, outside, whole } = field
const canonical = [1947142,22528,95035,860,94175,83735107,48618508]
const values = [whole.full,whole.mixed,whole.original,inside.original,outside.original,
  Math.round(inside.area),Math.round(inside.covered)]
if (values.some((v,i) => v !== canonical[i])) throw Error('Check terrain coverage changes against the v20 inputs')
module.exports = { geo, field }
if (require.main === module) {
  console.table(districts.map(r => ({
    district:r.name, full:r.full, mixed:r.mixed, original:r.original,
    km2:+(r.area/1e6).toFixed(4), shownKm2:+(r.covered/1e6).toFixed(4),
    shownPercent:+(100*r.covered/r.area).toFixed(2)
  })))
  console.log({ inside, outside, whole })
}
