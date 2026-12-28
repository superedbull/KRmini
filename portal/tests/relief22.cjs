#!/usr/bin/env node
'use strict'
// Run terrain13 independently at real scale. This check exercises presentation
// scales without relaxing any survey-mode threshold in that test.
const assert=require('node:assert/strict')
const path=require('node:path'),fs=require('node:fs')
const run=(mode,factor)=>JSON.parse(require('node:child_process').execFileSync(process.execPath,
 [path.join(__dirname,'terrain13.cjs'),'--'+mode,'--relief='+factor],{encoding:'utf8',timeout:160000}))
const html=fs.readFileSync(path.join(__dirname,'../dist/maps/iksan.html'),'utf8')
const js=fs.readFileSync(path.join(__dirname,'../dist/maps/iksan.js'),'utf8')
assert.deepEqual([...html.matchAll(/data-factor="([^"]+)"/g)].map(m=>+m[1]),[1,1.5,2])
for(const preset of ['baesan-cherry','sudosan-park','cityhall','seodong-rise','dongsan-bank','yucheon-hill','pyeonghwa-bridge']){
 assert(html.includes('data-relief-view="'+preset+'"')&&js.includes("key==='"+preset+"'"))
}
const base=run('gpu','invalid').measured
assert.equal(base.display.factor,1)
for(const factor of [1.5,2]){
 const g=run('gpu',factor),c=run('cpu',factor),m=g.measured
 assert.deepEqual(m,c.measured)
 assert.equal(m.display.factor,factor)
 assert(!g.cost.reallocated&&!c.cost.reallocated)
 assert.equal(m.mesh.area,base.mesh.area)
 assert.equal(m.wing.area,base.wing.area)
 assert.equal(m.mesh.insideRamp,0)
 assert(m.mesh.err<.002&&m.wing.err<.002&&m.pavement.seam<.002&&m.pavement.peak<.002)
 for(const [i,v] of m.display.heights.entries()){
  assert(Math.abs(v-(6.77+factor*(base.display.heights[i]-6.77)))<.001,'scale at '+i)
 }
 assert.equal(m.walls.count,base.walls.count)
 assert.equal(m.walls.air+m.walls.buried,0)
 assert(m.buildings.roofError<.002)
 assert.deepEqual(m.protected,base.protected)
 const s=m.structures
 assert(s.cover>.1&&s.rampSlope<.22&&s.under>3&&s.inhwa>4)
 assert(s.deckCount===base.structures.deckCount&&s.deckAbove>0&&s.deckCentre>0&&s.deckGrade<.27)
 console.log(factor,m.display.heights.map(v=>v.toFixed(3)),m.walls.count,m.walls.air,m.walls.buried,
             'triangles',g.cost.sceneTriangles,c.cost.sceneTriangles)
}
console.log('PASS 1× fallback, 1.5×/2× relief, Palbong, walls, clearances and wetland')
