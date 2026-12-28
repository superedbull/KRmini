"""Retain local relief on a hillside lane and above Seonhwa-ro. See audit/north23.md."""

_NORTH = """
 // North23 start. Only the known, fitted 22 grid may use these controls.
 if(!source&&heights13.count&&n===1665&&m===1529){
  const match23=([k,cm])=>abs(Y[k]*100-cm)<.51
  // 35604018 #3A43. Recover part of the rise shared by the surrounding
  // hillside lots. A raised cosine is tangent to the existing ground at 47 m.
  if([[1066052,2860],[1067718,2846],[1067717,2892]].every(match23)){
   for(let j=631;j<=650;j++)for(let i=442;i<=462;i++){
    const r=hypot(X[i]+3554.528,Z[j]-1011.890)
    if(r<47)Y[j*n+i]+=1.36*(1+cos(PI*r/47))
   }
  }
  // 35604020 #39DF above wall #25CD. Subdivide the ten required bintree
  // parents and children on both sides of their shared edges. Interpolate
  // all ten from the old faces before splitting, keeping the road unchanged.
  const cut23=[[1156802,3426],[1158468,3431],[1158469,3419],[1160130,3356],
   [1160133,3413],[1161796,3355],[1161797,3373],[1161799,3466],
   [1163463,3412],[1165128,3400]]
  const rise23=[[1158470,3400,70],[1160134,3440,215],[1160135,3428,142],
   [1161800,3504,106],[1163464,3474,120],[1163465,3522,45],[1156806,3348,26],
   [1163466,3476,22],[1158469,3419,87],[1161799,3466,190],[1163463,3412,78],
   [1165128,3400,23]]
  if(cut23.every(([k,h])=>!split[k]&&match23([k,h]))&&rise23.every(match23)){
   const seat=cut23.map(([k])=>height(X[k%n],Z[floor(k/n)]))
   for(const [j,[k]] of cut23.entries()){Y[k]=seat[j];split[k]=1}
   for(const [k,,cm] of rise23)Y[k]+=cm*.01
  }
 }
 // North23 end.
"""

def transform(engine):
    marker = ' displace22(Y,X,Z)\n for(let j=0;j<rows;j++)for(let i=0;i<cols;i++){'
    if engine.count(marker) != 1 or ' // North23 start.' in engine:
        raise ValueError('Check the Iksan fitted grid before local relief restoration')
    return engine.replace(marker, _NORTH + marker)
