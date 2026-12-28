"""Spring groups at Baesan, from the v23 road/wood survey and 35604018."""
from json import dumps

# Source, selection margins and limitations in audit/baesan24.md.
_NEW = [[-4013.44, 59.18, 3.33], [-4013.37, 69.18, 2.93], [-4013.47, 78.13, 2.63], [-4013.43, 87.33, 2.7], [-4013.53, 97.13, 2.79], [-4013.41, 106.01, 3.28], [-4013.68, 115.41, 3.35], [-4013.63, 124.35, 2.94], [-4013.65, 134.24, 2.91], [-4013.62, 142.97, 3.19], [-4013.57, 162.17, 2.88], [-4130.09, 31.01, 2.74], [-4146.17, 69.09, 2.59], [-4146.41, 77.78, 2.62], [-4146.51, 87.48, 2.84], [-4146.69, 124.7, 2.91], [-4146.71, 134.36, 2.96], [-4146.87, 143.13, 2.61], [-4147.06, 152.51, 3.2], [-4147.0, 162.26, 2.78], [-4124.29, 183.59, 2.82], [-4068.97, 183.59, 2.89], [-4059.99, 183.44, 2.89], [-3999.85, 172.67, 2.98], [-3993.67, 165.68, 2.66], [-3987.23, 158.77, 2.89], [-3980.77, 152.0, 3.05], [-3973.17, 144.74, 2.93], [-3967.32, 139.55, 3.06], [-3961.88, 132.74, 2.73], [-3956.85, 125.07, 3.12], [-3951.04, 116.88, 3.34], [-3944.85, 109.53, 2.86], [-3936.79, 102.58, 3.35], [-3902.78, 600.84, 3.06], [-3895.67, 594.85, 2.93], [-3889.93, 588.81, 3.28], [-3883.92, 581.81, 3.31], [-3878.28, 574.94, 2.88], [-3872.88, 567.63, 3.29], [-3868.12, 560.74, 2.77], [-3866.09, 554.58, 3.06], [-3863.9, 546.43, 3.02], [-3862.0, 537.16, 2.63], [-3860.65, 528.37, 2.63], [-3858.82, 519.78, 3.03], [-3854.32, 491.36, 2.87], [-3834.62, 445.15, 2.92], [-3831.21, 438.65, 2.67], [-3828.17, 431.13, 3.15], [-3826.15, 422.87, 3.27], [-3819.81, 395.7, 2.83], [-3819.8, 345.17, 2.96], [-3825.1, 334.75, 3.31], [-3867.97, 595.37, 3.2], [-3861.88, 588.22, 3.15], [-3855.68, 579.38, 3.17], [-3850.43, 571.35, 2.62], [-3845.45, 560.31, 2.79], [-3843.2, 551.03, 2.81], [-3841.45, 541.34, 3.21], [-3839.7, 531.75, 3.06], [-3838.22, 522.69, 2.96], [-3836.83, 513.63, 2.57], [-3835.26, 503.91, 2.66], [-3828.64, 479.38, 3.25], [-3825.63, 470.98, 3.32], [-3822.23, 463.83, 3.19], [-3817.84, 457.44, 2.8], [-3811.58, 447.09, 2.65], [-3808.35, 437.89, 2.63], [-3805.82, 428.02, 2.74], [-3803.1, 418.27, 3.36], [-3801.48, 409.53, 2.68], [-3799.67, 400.79, 2.71], [-3798.09, 393.25, 3.07], [-3783.95, 369.63, 3.22]]
_EXISTING = [[-3898.07, 105.5], [-3868.01, 63.25], [-3840.76, 35.32], [-3882.14, 76.06], [-4008.19, 392.9], [-3907.79, 68.8], [-4008.96, 356.68], [-3901.67, 52.46], [-4010.91, 290.76], [-3872.05, 30.34], [-3997.07, 276.75], [-3907.08, 76.71], [-3863.29, 54.3], [-3832.5, 298.91], [-4003.44, 296.75], [-3856.53, 49.76], [-4010.1, 368.1], [-4013.7, 327.34], [-3803.04, 326.12], [-3985.23, 204.19], [-3901.48, 65.92], [-3986.83, 223.15], [-3811.64, 289.37], [-4000.91, 253.88], [-4003.04, 410.55], [-3917.93, 122.16], [-4009.06, 318.22], [-3995.26, 231.11], [-3851.44, 40.55], [-4009.79, 383.73], [-4004.47, 303.0], [-4001.06, 287.72], [-3913.07, 115.64], [-3891.73, 51.04], [-3997.73, 225.96], [-3858.0, 59.95], [-3908.37, 109.97], [-3986.49, 211.39], [-3892.45, 96.33], [-3881.31, 37.76], [-3802.96, 294.13], [-3869.46, 21.7], [-3922.32, 117.13], [-3897.17, 59.99], [-4007.26, 403.85], [-3863.0, 18.49]]
_FOOT = [-4010.98, 254.37, -4007.03, 234.72, -3999.12, 188.19, -3998.7, 186.72, -3996.41, 182.52, -3971.35, 155.44, -3962.7, 148.28, -3955.71, 139.58, -3949.71, 130.91, -3943.32, 122.22, -3937.05, 114.91, -3929.78, 108.56, -3920.65, 101.9, -3911.97, 95.85, -3904.51, 90.33, -3898.26, 83.03, -3888.92, 64.95, -3882.23, 57.47, -3873.92, 52.2, -3866.41, 46.55, -3852.94, 27.22]


def transform(engine):
    def inject(anchor, before='', after=''):
        nonlocal engine
        if engine.count(anchor) != 1:
            raise ValueError('배산 벚꽃 기준 위치 확인 필요 ' + anchor[:60])
        engine = engine.replace(anchor, before + anchor + after)

    # Store project coordinates only, never indexes into the full city tree list.
    # Don't change the existing wood generator's collisions, order, or seed.
    inject('const baesanWood13=infillWest&&', before="""
// Baesan. Measured trail alignments, illustrative planting in checked clear strips.
const baesanCherry24=infillWest&&(()=>{
 const added=NEW24,old=OLD24,foot=FOOT24
 const colors=['e6a9b3 315832 995136 adbec4','f6cbd1 3d6b37 b37031 c2cdca','de9aaa 255536 9b4b31 a9bcbc'].map(paint)
 const key=(x,z)=>round(x*100)*1000000+round(z*100)
 const groups=new Map()
 for(const [x,z] of old)groups.set(key(x,z),1)
 for(const [x,z] of added)groups.set(key(x,z),2)
 return {added,old,foot,colors,at:(x,z)=>groups.get(key(x,z))}
})()
""".replace("NEW24", dumps(_NEW)).replace("OLD24", dumps(_EXISTING)).replace("FOOT24", dumps(_FOOT)))
    inject(' if(baesanWood13)baesanWood13.plant()',
           before=' if(baesanCherry24&&!baesanWood13.grove.length)TREES.push(...baesanCherry24.added)\n')
    # Match CPU, GPU and billboards. Preserve standard forest material IDs.
    inject('  if(emitStatic){\n   let t=ring(x,y-.28,z,.155,.16,3,s)', before="""
  if(baesanCherry24&&x> -4170&&x< -3700&&z>0&&z<650){
   const group=baesanCherry24.at(x,z)
   if(group){
    const seed=hashUnit(floor(x*1417.3+z*112.6)),slot=floor(seed*3)
    s=(slot+.01+.98*((s*8)%1))/8
    m=group===2?baesanCherry24.colors[slot]:leaves[slot]
   }
  }
""")
    inject(' if(baesanWood13)baesanWood13.paint(g,near)', after="""
 if(baesanCherry24&&near({x:-3929,u:-3770,z:292,v:647})){
  // Planting strips along the approach. Ground texture remains under the foliage.
  g.save()
  for(const [x,z,r] of baesanCherry24.added){
   if(z<300)continue
   const radius=r*3.82
   const wash=g.createRadialGradient(x,z,1,x,z,radius)
   wash.addColorStop(0,'#618149cb');wash.addColorStop(.53,'#96b669ac');wash.addColorStop(1,'#91b36b00')
   g.fillStyle=wash;g.fillRect(x-radius,z-radius,2*radius,2*radius)
   for(let j=0;j<11;j++){
    const a=TAU*hashUnit(j*84+floor(x*7)),h=r*(.65+1.26*hashUnit(j*13+floor(z)))
    g.fillStyle=j%2?'#dce5a336':'#527e503e';g.beginPath()
    g.arc(x+cos(a)*h,z+sin(a)*h,.38+.84*hashUnit(j*36+floor(x)),0,TAU);g.fill()
   }
  }
  g.restore()
 }
 if(baesanCherry24&&near({x:-4148,u:-3850,z:22,v:264})){
  // Track apron between surveyed inner and outer edges, and the connecting path.
  line([-4137.5,40,-4022.5,39.5,-4022.5,175.5,-4138.5,175.5,-4137.5,40],4.35,'#d9cbb1')
  line(baesanCherry24.foot,2.45,'#d6c4a7')
 }
""")
    inject('function openingView(){\n const key=location.hash.slice(1)', after="""
 if(key==='baesan-cherry'){
  if(season!==0)$('season-0')?.click()
  focusScene([key,'배산 벚꽃길',-3860,553,.54,.675,148,224,4,864],true);return
 }
""")
    return engine
