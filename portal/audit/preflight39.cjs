'use strict'
// From portal/ run node audit/preflight39.cjs. Only reads the 38 baseline and review lists.
const fs = require('node:fs')
const path = require('node:path')
const {gunzipSync} = require('node:zlib')
const root = path.dirname(__dirname)
function read(name) {
  const file = fs.readFileSync(path.join(root, name))
  return (name.endsWith('.gz') ? gunzipSync(file) : file).toString('utf8')
}
const json = file => JSON.parse(read(file))
function csv(name, width) {
  // These particular snapshots have no quoted fields. Fail closed if the format changes.
  const lines = read('dist/audit/' + name + '38.csv').trim().split(/\r?\n/).slice(1)
  return lines.map((line,i) => {
    const row = line.split(',')
    if (row.length !== width || line.includes('"')) throw Error(name + ' line ' + (i+2))
    return row
  })
}
function check(name, actual, expected) {
  if (JSON.stringify(actual) !== JSON.stringify(expected)) throw Error(name + ' got ' + JSON.stringify(actual))
}
function auditFacades(plan) {
  const walls = csv('walls',14)
  const index = new Map(walls.map(r => [r[0] + '-' + r[1], r]))
  const prior = new Set(csv('front',15).map(r => r[7]))
  check('base', [walls.length, index.size, prior.size, walls.filter(r => r[12]).length], [39876,39876,229,229])
  const buildings = new Set(), faces = new Set(), active = [], flagged = []
  let extras = 0, otherStreet = 0
  for (const b of plan.facades) {
    if (buildings.has(b.id) || prior.has(b.id) || plan.holdBuildings.includes(+b.id)) throw Error('building ' + b.id)
    buildings.add(b.id)
    if (!b.faces[0]?.key || !b.lot || !b.url.startsWith('https://') || !b.photo.startsWith('https://')) throw Error('missing evidence ' + b.id)
    if (!b.hold && b.road.split(' ')[0] !== b.faces[0].street) otherStreet++
    for (const f of b.faces) {
      const key = b.id + '-' + f.j
      if (faces.has(key)) throw Error('duplicate wall ' + key)
      faces.add(key)
      const w = index.get(key)
      if (!w) {
        if (f.key) throw Error('unknown key ' + key)
        if (!b.hold) extras++
        continue
      }
      check(key, [w[3], w[8], w[10], w[6], w[7], w[4], w[12]], [f.key, f.street, f.side, f.hits, f.max, '1', ''])
      if (b.hold) continue
      active.push(f)
      if (f.hits !== '3') flagged.push(key)
    }
  }
  check('held', plan.facades.filter(b => b.hold).map(b => b.id), ['19430'])
  const left = active.filter(f => f.side === '왼쪽').length
  const right = active.filter(f => f.side === '오른쪽').length
  check('walls', [buildings.size, faces.size, active.length, left, right, extras, otherStreet, flagged.length],
    [37,71,43,21,22,27,10,8])
  const archived = walls.filter(r => plan.holdBuildings.includes(+r[0]))
  check('archive', [new Set(archived.map(r => r[0])).size, archived.length, archived.every(r => r[5]==='0' && !r[6] && !r[12])], [32,34,true])
  return {left, right, extras, otherStreet, flagged}
}
function auditRoads(plan) {
  const before = csv('pavement',8)
  const key = row => row[0] + '-' + row[2]
  const removed = new Set(plan.removedPairs), moved = new Set(plan.centerToEdge)
  const omit = row => removed.has(key(row))
  const center = row => row[6] === '1'
  const held = row => plan.holdBuildings.includes(+row[2])
  const changed = before.filter(omit)
  check('removed', [removed.size, plan.removedPairs.length, changed.length, changed.filter(center).length,
    changed.filter(held).length, new Set(changed.filter(held).map(r => r[2])).size], [67,67,67,22,29,26])
  const seen = new Set()
  for (const g of plan.roadGroups) {
    const group = before.filter(r => g.ids.includes(+r[0]))
    for (const row of group) {
      if (seen.has(key(row))) throw Error('repeated pair ' + key(row))
      seen.add(key(row))
    }
    const diff = group.filter(omit), hidden = diff.filter(held)
    check(g.name, [group.length, group.length-diff.length, diff.length-hidden.length, hidden.length], g.totals)
  }
  const after = before.filter(row => !omit(row))
  check('rollup', [seen.size, changed.every(row => seen.has(key(row))), before.length, before.filter(center).length,
    after.length, after.filter(held).length, after.filter(r => center(r) && moved.has(key(r))).map(key),
    after.filter(r => center(r) && !moved.has(key(r))).length], [79,true,1345,131,1278,0,['2431-26593'],108])
  return {removed: changed.length, retained: after.length}
}

function connectedLegs(gaps, routes, runs) {
  const available = new Map()
  const byID = new Map(routes.map(r => [r.id, r]))
  const key = (stops, i) => [stops[i-1][0], stops[i][0]].join('>')
  for (const [no, id, sections] of runs) {
    const route = byID.get(id)
    if (!route || route.no !== no) throw Error('route ' + id)
    for (const [start, end] of sections) {
      for (let i = start; i < end; i++) {
        const pair = key(route.stops, i)
        if (!available.has(pair)) available.set(pair, new Set())
        available.get(pair).add(no + '@' + i)
      }
    }
  }
  return gaps.map(([no, id, pos, from, to]) => {
    const route = byID.get(id)
    const i = Number(pos)
    if (route.no !== no || route.stops[i-1][1] !== from || route.stops[i][1] !== to) throw Error(id + '@' + pos)
    const pair = key(route.stops, i)
    const alternatives = [...(available.get(pair) || [])].filter(k => !k.startsWith(no + '@'))
    return [no, i, pair, alternatives]
  })
}

function readRoads(html) {
  const groups = []
  for (const m of html.matchAll(/"roads":\[/g)) {
    const start = m.index + 8
    let end = start + 1, depth = 1
    for (; depth && end < html.length; end++) {
      if (html[end] === '[') depth++
      if (html[end] === ']') depth--
    }
    groups.push(JSON.parse(html.slice(start, end)))
  }
  if (groups.map(g => g.length).join() !== '1222,676,1373,64') throw Error('Unexpected road groups')
  const [a, b, c, d] = groups
  return [...c, ...a, ...b, ...d]
}

// Direct counterpart of audit/transit25/iksan/geo.py, including its two anchor passes.
function makeProjection({anchors, city, rows, shape}) {
  const points = Object.fromEntries(Object.entries(anchors).map(([id, [lat, lon]]) =>
    [id, [(lon - 126.98575) * 90206.89173438167, (35.962 - lat) * 110958.27313606197]]))
  function fit(no) {
    const pairs = rows[no].filter(([id]) => points[id]).map(([id, , x, z]) => [x, z, ...points[id]])
    if (pairs.length < 2) return
    let result
    for (let pass = 0; pass < 3; pass++) {
      const mean = [0, 1, 2, 3].map(i => pairs.reduce((s, p) => s + p[i], 0) / pairs.length)
      const centered = pairs.map(p => p.map((v, i) => v - mean[i]))
      const r = centered.reduce((s, [x, z]) => s + x*x + z*z, 0)
      if (r < 6) return
      const k = centered.reduce((s, [x, z, a, b]) => s + x*a + z*b, 0) / r
      if (k < 1) return
      const errors = centered.map(([x, z, a, b]) => Math.hypot(a - k*x, b - k*z))
      const worst = Math.max(...errors)
      result = { k, size: pairs.length, span: Math.sqrt(r), project: ([x,z]) =>
        [mean[2] + k*(x-mean[0]), mean[3] + k*(z-mean[1])] }
      if (worst < k*1.4 + 2) break
      pairs.splice(errors.indexOf(worst), 1)
    }
    return result
  }
  for (let pass = 0; pass < 2; pass++) {
    const next = new Map()
    for (const [no] of city) {
      if (!rows[no]?.length || !shape[no]?.length) continue
      const f = fit(no)
      if (!f || f.size < 3 || f.span < 55) continue
      for (const [id, , x, z] of rows[no]) {
        if (points[id] || (next.has(id) && next.get(id).k <= f.k)) continue
        next.set(id, {k: f.k, p: f.project([x, z])})
      }
    }
    for (const [id, {p}] of next) points[id] = p
  }
  return no => fit(no).project
}

// Distance from 101 samples of a single public map segment to the original road polyline.
function measure(a, b, line) {
  const distances = []
  for (let i = 0; i <= 100; i++) {
    const x = a[0] + (b[0]-a[0])*i/100, z = a[1] + (b[1]-a[1])*i/100
    let best = Infinity
    for (let j = 2; j < line.length; j += 2) {
      const u = line[j-2], v = line[j-1]
      const dx = line[j]-u, dz = line[j+1]-v
      const t = Math.min(1, Math.max(0, ((x-u)*dx + (z-v)*dz)/(dx*dx + dz*dz || 1)))
      best = Math.min(best, Math.hypot(x-u-t*dx, z-v-t*dz))
    }
    distances.push(best)
  }
  distances.sort((p,q) => p-q)
  return [distances[50], distances[100]].map(d => d.toFixed(2)).join('/')
}
function compareRoads(input, roads) {
  const project = makeProjection(input)
  const results = []
  for (const [ids, series] of [
    [[36, 41, 30], [['58-4',57], ['69-1',57], ['69',54], ['69-2',51]]],
    [[2986, 2754, 2882], [['39-5',3], ['39-7',3], ['39',2], ['39-4',2]]]
  ]) {
    for (const [no, i] of series) {
      const [a, b] = input.shape[no][0].slice(i, i+2).map(project(no))
      results.push([no, i, ...ids.map(id => measure(a, b, roads[id][2]))])
    }
  }
  return results
}

const plan = json('audit/preflight39.json')
const routes = json('detail/transit25/stops25.json')
const runs = json('audit/sequence38.json')
const legs = connectedLegs(csv('gaps',6), routes, runs)
check('routes', [routes.length, runs.length, legs.length], [224,158,19])
check('stop pairs', legs.filter(r => r[3].length), plan.matches)
const samples = compareRoads(json('audit/transit25/iksan/input.json.gz'), readRoads(read('inputs/iksan95.html.gz')))
check('shape samples', samples, plan.samples)
console.log(JSON.stringify({facades:auditFacades(plan), roads:auditRoads(plan), matched:plan.matches.length, samples}))
