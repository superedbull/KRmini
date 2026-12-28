// Public road keys continue to refer to the original street register.
// Changes to the visible road and route centreline use the same control points.
const survey37=seonQuery35.get('roads37')!=='0'&&seonQuery35.get('footprints')!=='1'
const previous37=new Map()
const jung37=[-2933.45,1791.1,-2938.05,1802.72,-2942,1812.69,-2975.68,1915.83,
 -2978.85,1926.22,-2991.38,1965.79,-2997.33,1983.84,-3015.96,2035.32]
const eastLane37=[-3036.86,1657.08,-3015.88,1674.01,-2997.16,1686.61,-2994.23,1688.96,
 -2973.11,1701.56,-2950.71,1714.63,-2939.1,1721.15,-2920.49,1730.24,-2914.45,1733.19]
const curve37=[...eastLane37.slice(-2),-2929.54,1779.16,...jung37.slice(0,2)]
const paths37={
 1383:[3851653520,5.68,jung37,0,6],
 1441:[1230251732,5.68,[-2991.38,1965.79,-2985.69,1967.76,-2966.74,1974.34,
       -2943.31,1982.05,-2903.77,1995.06,-2899.63,1997.81],0,4],
 1449:[3472297704,3.30,eastLane37,0,8],
 1798:[414728441,5.68,curve37,-4],
 1599:[2939549364,4.50,[-1690.51,2789.24,-1687.49,2788.76,-1667.10,2827.16,-1648.65,2861.72],0,6],
 1564:[1896293061,3.90,[-1620.59,2848.39,-1613.52,2861.03,-1601.32,2883.01,-1586.32,2910.43,-1583.8,2914.02],0,4],
 1575:[3507040273,3.20,[-1570.29,2820.77,-1562.70,2833.03,-1534.70,2883.48,-1533.25,2885.97],0,4]
}
function pave37(id,a,w){
 const [sig,width,points,k,l]=paths37[id],start=k<0?a.length+k:k,end=l??a.length
 if(hashText(JSON.stringify(a))!==sig||CLEAR.widths[id]||CLEAR.roads[id])throw Error('Check road R'+id)
 previous37.set(id,{...extents(a),w})
 erased.push([a.slice(max(0,start-2),end),w])
 return [[...a.slice(0,start),...points,...a.slice(end)],width]
}
function carPath37(id,coords){
 if(!survey37||id!==183&&id!==184&&id!==447)return coords
 const path=id===447?curve37:jung37
 const x=(i,z)=>path[i]+(path[i+2]-path[i])*(z-path[i+1])/(path[i+3]-path[i+1])
 if(id===183)return [x(4,coords[1]),coords[1],...path.slice(6,10),x(8,coords[3]),coords[3]]
 if(id===184)return [x(10,coords[1]),coords[1],...path.slice(12,14),...coords.slice(2)]
 return [...coords.slice(0,-4),...path.slice(0,2),x(0,coords.at(-1)),coords.at(-1)]
}
// Verify register
const inner37={4159:[4158,2854922436],10050:[10049,2907565445],19903:[19902,27181979],
 26540:[26541,3916216183],35878:[35877,479734568]}
for(const [key,[owner,sig]]of Object.entries(inner37)){
 const i=+key,b=D.buildings[i],host=D.buildings[owner]
 if(!survey37){roadReviewHolds.delete(i);continue}
 if(!b||!host||host[14]!==b[14]||host[4]!==b[4]||host[5]!==b[5]||
    retiredParts.has(i)||roadReviewHolds.has(owner)||F.shops[i]?.length||streetFronts.has(i)||
    hashText(JSON.stringify(b))!==sig)throw Error('Check shared roof B'+i)
 roadReviewHolds.add(i)
}
if(survey37)for(const [i,sig]of [[183,3921623489],[184,2139826851],[447,1051540118]]){
 if(hashText(JSON.stringify(ST.routes[i]))!==sig||CLEAR.traffic[i]||guide8[i])throw Error('Check car V'+i)
}
