"""Stop six Iksan access roads where their free ends enter model walls.

The terminal vertex of each original axis was inside a building. Follow the
existing line back to the first point with room for a round cap plus 5 cm,
including any neighbouring footprint that also blocks that cap. The survey
source, width, through traffic, buildings and opposite endpoint stay intact.
These are cartographic corrections, not measurements of the property line.
"""

_STOPS = """
// All six ends are west of the base raster, so leave the raster eraser
// untouched. Only the display lines change. The source survey stays intact.
const terminalPaint8=new Map()
// Road ID, end (0 = start), extra vertices removed, cap centre, footprints,
// and a guard against a stale source axis, width or polygon.
for(const [id,tail,drop,x,z,lots,guard] of [
 [2304,1,0,-4148.560023411716,-162.596240810471,[28227],630216694],
 [2578,1,0,-4007.361214446509,808.895452612912,[27117],3492950677],
 [2585,1,1,-3123.606525086427,255.921750198516,[26718,26710],3176264258],
 [2628,1,0,-4577.944662100831,4612.097773795797,[33150,33145],517640576],
 [2682,1,0,-4642.702237303931,-1407.219459523574,[34281],3247883859],
 [2909,0,0,-4740.495902647113,2607.177689694193,[32103,32101],3453215724],
]){
 const r=D.roads[id]
 if(!r||r[1]||r[5]||x>=-D.w||CLEAR.roads[id]||CLEAR.widths[id]||
    lots.some(j=>!D.buildings[j]||retiredParts.has(j)))continue
 const info=[r,widthOf(...r),lots.map(j=>{const b=D.buildings[j];return [b[14],b[13],b[8]]})]
 let stamp=7
 for(const c of JSON.stringify(info))stamp=(stamp*31+c.codePointAt(0))>>>0
 if(stamp!==guard)continue
 const a=r[2],cut=2*(drop+1)
 terminalPaint8.set(id,tail?a.slice(0,-cut).concat(x,z):[x,z].concat(a.slice(cut)))
}
"""

def transform(engine):
    anchor = 'const fineRoads=D.roads.map(([k,name,a,n,one],id)=>{'
    assert engine.count(anchor)==1
    line = ' a=CLEAR.roads[id]||a'
    assert engine.count(line)==1
    return engine.replace(anchor,_STOPS+anchor,1).replace(
        line, ' a=terminalPaint8.get(id)||CLEAR.roads[id]||a', 1)
