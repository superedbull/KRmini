"""Ground study at the Songhak campus. Dimensions are model estimates."""

def transform(engine):
    start = 'function* streetPasses81(g,x,z,size,overview,density){'
    anchor = ' if(riverArea)grounds90(near,line,g,density)'
    paint = " if(typeof baesanPaint90==='function')baesanPaint90(g,near,line,density)"
    if engine.count(paint) != 1 or engine.count(start) != 1 or engine.count(anchor) != 1:
        raise ValueError('Recheck Iksan campus ground hook')
    engine = engine.replace(paint, paint + '\n if(!restoreKoat9)koatEntry9(g,near,line,density,true)')
    return engine.replace(start, GROUND + start).replace(
        anchor, anchor + '\n if(!restoreKoat9)koatGround9(g,near,line,density)')


GROUND = r"""
// Keep the reference lot outline, but exclude any stall touched by an aisle.
// Work in the rotated lot frame once, including the diagonal connecting roads.
let koatBays9
function koatStalls9(angle){
 const spans=[],bays=[],c=cos(angle),s=sin(angle)
 const local=(x,z)=>[(x+4765.134)*c+(z-2653.701)*s,(z-2653.701)*c-(x+4765.134)*s]
 for(const r of fineRoads){
  if(r.u< -4790||r.x> -4705||r.v<2640||r.z>2715)continue
  const a=r.a,margin=r.w*.5+(r.w>=5?1.96:1.32)
  for(let j=2;j<a.length;j+=2)
   spans.push([...local(a[j-2],a[j-1]),...local(a[j],a[j+1]),margin])
 }
 for(const z of [.42,5.18,17.4,22.16])for(let i=0;i<14;i++){
  const x=(z<12?12.7:11.6)+2.51*i
  if(!spans.some(([u,v,U,V,m])=>clipSeg(u,v,U,V,x-m,x+2.51+m,z-m,z+4.68+m)))bays.push([x,z])
 }
 return bays
}
// Stable model-space grain. Draw under the road network, including the
// diagonal service link and the connection between the gate and ring.
const koatGardens9=[
 [-4996,2628,-4926,2613,-4914,2649,-4940,2684,-4985,2692],
 [-4995,2692,-4941,2682,-4900,2705,-4885,2728,-4898,2781,-4935,2773,-4996,2748],
 [-4921,2617,-4826,2597,-4784,2606,-4787,2668,-4792,2710,-4888,2685,-4914,2645],
 [-4873,2688,-4730,2726,-4759,2820,-4898,2781],
 [-4919,2780,-4875,2789,-4891,2844,-4931,2831]
].map(extents)
const koatPaving9=fineRoads.filter(r=>[2904,2905,2906,2907,2910,2963,2964].includes(r.id))
function koatEntry9(g,near,line,density,paint){
 const gate=fineRoads.find(r=>r.id===2930)
 if(!gate||!near(gate))return
 const [x,z,u,v]=gate.a,L=hypot(u-x,v-z),w=gate.w
 if(L<42)return
 g.save();g.translate(x,z);g.rotate(Math.atan2(v-z,u-x));g.lineCap='butt'
 if(!paint)line([2,0,L-9,0],w+5.35,'#b4b6b1')
 else{
  const m=L-16
  for(const [a,b] of [[5,m-2.8],[m+2.8,L-11]])line([a,0,b,0],max(.14,min(.33,.52/density)),'#e3b659')
  for(let t=-1;t<=1;t++)line([m-1.85,t*.95,m+1.85,t*.95],.50,'#f6f3e7')
 }
 g.restore()
}
function koatGround9(g,near,line,density){
 if(!near({x:-5020,z:2588,u:-4710,v:2850}))return
 for(const b of koatGardens9)if(near(b)){
  g.save()
  const loop=b.a.concat(b.a.slice(0,2))
  line(loop,5,'#95aa7837');line(loop,2.65,'#8da56f66')
  line(b.a,0,'#a0b282',true);g.clip()
  for(let k=1;k<=145;k++){
   const x=b.x+(b.u-b.x)*hashUnit(k*871),z=b.z+(b.v-b.z)*hashUnit(k*391)
   g.fillStyle=k%2?'#436d3314':'#ecde9917'
   g.beginPath();g.arc(x,z,1+hashUnit(k*521)*6,0,TAU);g.fill()
  }
  if(density>1.1){
   g.fillStyle='#3f62272d'
   for(let k=1;k<=850;k++)g.fillRect(b.x+(b.u-b.x)*hashUnit(k*61),b.z+(b.v-b.z)*hashUnit(k*107),.32,.24)
  }
  for(const r of koatPaving9)if(near(r))line(r.a,r.w+5.3,'#cccabd')
  for(const [key,a] of Object.entries(koatWalls9)){
   if(key.startsWith('link'))continue
   line(a.concat(a.slice(0,2)),3.1,'#c2bfaf')
   line(a.concat(a.slice(0,2)),2.8,'#dcd6c5')
  }
  for(const route of [[-4960,2646,-4953,2685],[-4930,2630,-4898,2624],[-4870,2641,-4887,2658],
      [-4858,2670,-4862,2691],[-4831,2725,-4811,2731],[-4789,2738,-4769,2744],
      [-4841,2714,-4838,2697],[-4798,2726,-4793,2709],[-4756,2738,-4751,2721]])
   line(route,1.4,'#dcd6c5')
  g.restore()
 }
 koatEntry9(g,near,line,density,false)
 const loop=fineRoads.find(r=>r.id===2904)
 if(loop&&near(loop)){
  const radius=(loop.u-loop.x+loop.v-loop.z)/4
  g.save();g.translate((loop.x+loop.u)/2,(loop.z+loop.v)/2)
  function disc(r,color){g.beginPath();g.arc(0,0,r,0,TAU);g.fillStyle=color;g.fill()}
  disc(radius+.3,'#b1b4aa');disc(radius-4.7,'#8ea573')
  disc(23.56,'#b6ad92');disc(23.4,'#dfd7c2')
  if(density>1.1){
   g.lineWidth=.07;g.strokeStyle='#877e695b';g.beginPath()
   for(let j=0;j<4;j++){
    const r=19.4+j
    g.moveTo(r,0);g.arc(0,0,r,0,TAU)
    for(let i=0;i<98;i++){
     const a=TAU*(i+(j%2)*.5)/98,c=cos(a),s=sin(a)
     g.moveTo(r*c,r*s);g.lineTo((r+1)*c,(r+1)*s)
    }
   }
   g.stroke()
  }
  disc(19.4,'#8dab66')
  if(density>.55){
   const shade=g.createRadialGradient(0,0,14,0,0,19.4)
   shade.addColorStop(0,'#33471c00');shade.addColorStop(1,'#30462458')
   disc(19.4,shade)
   g.save();g.clip();g.fillStyle='#2e461f18'
   for(let j=0;j<31;j++){
    const a=TAU*j/31
    g.beginPath();g.arc(20*cos(a),20*sin(a),2.1+.74*sin(7*a),0,TAU);g.fill()
   }
   g.restore()
  }
  g.restore()
 }
 if(near({x:-5014,z:2706,u:-4908,v:2783})){
  g.save();g.beginPath();g.moveTo(-4998.906,2706.831);g.lineTo(-4908.102,2731.464)
  g.lineTo(-4922.592,2782.662);g.lineTo(-5013.396,2759.961);g.closePath();g.clip()
  g.translate(-4998.906,2706.831);g.rotate(Math.atan2(51,188))
  g.fillStyle='#979f62';g.fillRect(-1,-1,97,58)
  g.fillStyle='#d6d79124'
  for(let i=0;i<12;i+=2)g.fillRect(7.86*i,-1,7.86,57)
  if(density>.44){
   g.strokeStyle='#f9f6e19e';g.lineWidth=max(.13,min(.42,.56/density))
   g.strokeRect(2,2,90,49);g.beginPath();g.moveTo(47,2);g.lineTo(47,51)
   g.moveTo(55,26.5);g.arc(47,26.5,8,0,TAU);g.stroke()
   for(const side of [-1,1]){
    g.save();g.translate(47+45*side,26.5);g.scale(-side,1)
    g.strokeRect(0,-17.5,14.5,35);g.strokeRect(0,-8,4.8,16)
    g.beginPath();g.arc(9.8,0,7.7,-.91,.91);g.stroke()
    g.fillStyle='#fbf9dea0';g.fillRect(9.6,-.2,.4,.4);g.restore()
   }
  }
  g.restore()
 }
 if(near({x:-4780,z:2653,u:-4715,v:2704})){
  line([-4765.134,2653.701,-4715.385,2665.776,-4724.562,2703.45,-4779.141,2689.926],0,'#929691',true)
  if(density<.75)return
  const angle=Math.atan2(25,103)
  g.save();g.translate(-4765.134,2653.701);g.rotate(angle)
  g.strokeStyle='#fffbe7d0';g.lineWidth=max(.10,min(.24,.5/density))
  g.beginPath()
  for(const [x,z] of koatBays9??=koatStalls9(angle))g.rect(x,z,2.51,4.68)
  g.stroke();g.restore()
 }
}
"""
