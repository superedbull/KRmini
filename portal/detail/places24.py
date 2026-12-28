"""Iksan display default and the southern entrance to Sudosan Park."""
from pathlib import Path
import csv, json

def swap(s,a,b):
    assert s.count(a)==1,a
    return s.replace(a,b)

def markup(src):
    src=swap(src,'기본은 1배입니다. 1.5배와 2배는 높이 차를 강조하는 표시 모드입니다.', '기본 화면은 지형 높이 차를 2배로 강조합니다. 1배는 실제 높이 비율이며 1.5배도 선택할 수 있습니다.')
    src=swap(src,'<h3>지도와 건물</h3>',"""<p>운동장과 역 구내는 수평으로 맞췄고 교량과 터널은 높이 차를 유지했습니다. 표시된 표고는 모형값입니다.</p>
<h3>익산시청과 공원</h3>
<p>수치지도와 공개 사진을 바탕으로 <a href="https://www.newspim.com/news/view/20260403000634" target="_blank" rel="noopener">익산시청</a> 본관과 의회동을 구성했습니다. 후면과 광장 세부는 단순화했습니다. <a href="https://www.pressian.com/pages/articles/2024111411000162455" target="_blank" rel="noopener">수도산공원</a> 남쪽은 위성지도와 지형도를 대조했습니다. 배산 벚꽃의 수량과 위치는 봄 풍경을 표현한 모형입니다.</p>
<h3>지도와 건물</h3>""")
    src=swap(src,'id="relief22" hidden','id="relief22" data-default-factor="2" hidden')
    src=swap(src,'id="reliefValue22">1×','id="reliefValue22">2×')
    src=swap(src,'1배는 실제 높이 비율입니다. 배율을 바꾸면 건물 높이는 유지하고 지형을 다시 불러옵니다.', '기본은 지형 2배입니다. 실제 비율로 보려면 1배를 선택하세요. 건물 높이는 그대로 유지됩니다.')
    anchor='  <button id="reliefRoad22"'
    row=next(s for s in src.splitlines() if s.startswith(anchor))
    buttons=''.join(row.replace('reliefRoad22','visit'+key).replace('seodong-rise',key).replace('동산동 서동로10길',title)+'\n' for key,title in [('sudosan-park','수도산공원'),('cityhall','익산시청'),('baesan-cherry','배산 벚꽃길'),('station-level','익산역 선로'),('dongsan-field','이리동산초 운동장')])
    src=swap(src,'  <p>기본은 지형 2배입니다. 실제 비율로 보려면 1배를 선택하세요. 건물 높이는 그대로 유지됩니다.</p>', '  <p>지형은 기본 2배, 건물은 실제 비율입니다. 표고를 확인할 때는 1배를 선택하세요.</p>\n  <a href="../field.html" style="display:flex;justify-content:space-between;padding:9px 12px 14px;color:var(--plum);font-size:14px;font-weight:700">현장 표고 조사표<span>39곳 ↗</span></a>')
    return swap(src,anchor,buttons+anchor)

def transform(engine):
    # Only the interactive Iksan page opts into 2x. Headless surveys use
    # physical metres unless a scale was explicitly requested.
    a="const requested22=new URLSearchParams(location.search).get('relief')"
    engine=swap(engine,a,a+"??document.getElementById('relief22')?.dataset?.defaultFactor")
    engine=swap(engine,"if(value===1)next.searchParams.delete('relief')","if(value===2)next.searchParams.delete('relief')")
    engine=swap(engine,"visible=shops.filter(({i,search})=>","visible=shops.filter(({i,search})=>i!==5293&&")
    anchor="   // Keep v45 palette choices for subsequent lots when the shed is hidden."
    engine=swap(engine,anchor,"""   if(removed24.has(i)){
    rand();rand()
    if(commercial&&!F.shops[i]&&dep>5)rand()
   }
"""+anchor)
    anchor="function officeSites(){"
    engine=swap(engine,anchor,"const removed24=new Set()\n"+anchor)
    points=json.loads((Path(__file__).resolve().parents[1]/'audit/field24.geojson').read_text())['features']
    coords={f['id']:f['geometry']['coordinates'][:2] for f in points}
    assert len(coords)==39
    anchor="function labels(){"
    engine=swap(engine,anchor,"""const surveyCoordinates24=POINTS
function surveyPin24(c){
 if(!location.hash.startsWith('#field-'))return
 const id=location.hash.slice(7)
 if(!Object.hasOwn(surveyCoordinates24,id))return
 const [x,z]=loc(...surveyCoordinates24[id]),h=altitude(x,z)
 const [u,v]=project(x,h,z)
 if(u<0||v<0||u>width||v>heightPx)return
 c.save();c.translate(u,v);c.strokeStyle='#fff';c.fillStyle='#902c59'
 c.lineWidth=3;c.beginPath();c.arc(0,0,6,0,Math.PI*2);c.fill();c.stroke()
 c.fillRect(-1.5,-29,3,24)
 const msg=id+' · '+(reliefFactor22===1?h.toFixed(2)+' m (모형)':'조사 지점')
 c.font='bold 13px system-ui,sans-serif'
 const w=c.measureText(msg).width+26
 c.beginPath();c.roundRect(-w/2,-53,w,29,13);c.fill()
 c.fillStyle='#fff';c.fillText(msg,0,-38)
 c.restore()
}
""".replace('POINTS',json.dumps(coords,separators=(',',':')))+anchor)
    anchor=" if(eye){eyeLabels(c);return}"
    engine=swap(engine,anchor,anchor+"\n surveyPin24(c)")
    engine=swap(engine,"+'°  ·  모형 표고 '+round(altitude(cam.x,cam.z))+' m'","+'°  ·  '+(reliefFactor22===1?'모형 표고 '+round(altitude(cam.x,cam.z))+' m':'지형 '+reliefFactor22+'배 강조')")
    table=Path(__file__).resolve().parents[1]/'audit/sudosan24.csv'
    with table.open(encoding='utf-8-sig') as f:
        rows=[[int(r['id']),float(r['x']),float(r['z']),r['parcel']] for r in csv.DictReader(f)]
    assert len(rows)==len({r[0] for r in rows})==59
    anchor=' const narrow=[...fieldPaths,...summitTrails,...innerPaths]'
    engine=swap(engine,anchor,""" // Compare the individual former structures with the open space by
 // Dongcheon-ro. Retain the source rows and every subsequent registry ID.
 for(const [id,x,z,parcel] of CANDIDATES){
  const b=D.buildings[id]
  if(!b||b[2]!==x||b[3]!==z||b[14]!==parcel)
   throw Error('수도산 남측 건물 확인 '+id)
  if(F.shops[id]?.length){
   // One historical workshop address remains in S. No storefront at the entry.
   if(id!==30282||F.shops[id].length!==1||F.shops[id][0][2]!==5293||
      D.links[5293]!==id||S[5293][6]!==parcel)throw Error('수도산 점포 대조')
   D.links[5293]=-1
  }
  removed24.add(id);retiredParts.add(id);oldFootprints.add(b)
 }
 // Follow the joined routes through the lawn and the hillside.
 const south24=[
  [-1031,3556,-1017,3515,-992,3481,-958,3454,-927,3448],
  [-927,3448,-917,3422,-895,3407,-867,3396],
  [-867,3396,-831,3373,-804,3356,-764,3329,-725.63,3276.81],
  [-708.48,3268.96,-663,3252],
  [-890,3551,-890,3530,-896,3511,-911,3479,-927,3448],
  [-992,3518,-975,3512,-950,3467,-917,3422],
  [-867,3396,-900,3372,-926,3340],
  [-927,3448,-907,3439,-873,3434,-842,3426,-814,3421,-775,3397,-744,3371,-720.07,3328.37]
 ]
 for(const [j,a] of south24.entries())summitTrails[7+j].splice(0,summitTrails[7+j].length,...a)
""".replace('CANDIDATES',json.dumps(rows,ensure_ascii=False,separators=(',',':')))+anchor)
    engine=swap(engine,"   dot(-865,3540,20,'#cfceb9');dot(-865,3540,13,'#90ab72');dot(-865,3540,8,'#d7d0bb')","""   // South lawn, circular entry, path loop and parking court.
   for(let j=0;j<154;j++){
    const x=-1003+208*hashUnit(j*1721),z=3455+78*hashUnit(j*421)
    if(withinRing(woods,x,z))dot(x,z,3+hashUnit(731*j)*8,'#83aa676e')
   }
   line([-1006,3527,-981,3497,-954,3487,-921,3462,-869,3453,-818,3450,-785,3479,-797,3537,-984,3555],0,'#99b676',true)
   for(let j=0;j<164;j++){
    const x=-979+167*hashUnit(1165*j),z=3478+58*hashUnit(517*j)
    dot(x,z,1+hashUnit(711*j)*10,j%3?'#67925335':'#d9dba752')
   }
   const oval=(x,z,rx,rz)=>Array.from({length:49},(_,i)=>[x+rx*cos(i*TAU/48),z+rz*sin(i*TAU/48)]).flat()
   line(oval(-827,3496,23,27),3,'#e4d4b9')
   line([-896,3511,-876,3509,-850,3496],3.2,'#e5d6bd')
   line([-828,3523,-848,3535,-852,3536],3.4,'#e4d4bf')
   dot(-868,3540,20.7,'#d7c9b3');dot(-868,3540,17.7,'#e4d8c7')
   dot(-868,3540,8.3,'#b5b9a0');dot(-868,3540,7,'#83a767')
   dot(-867,3396,6.2,'#c6b496');dot(-867,3396,4.9,'#e6d6b3')
   line(oval(-974,3510,12,7),0,'#dfbf8e',true)
   const park=(u,v)=>[-982+u+.105*v,3528-.105*u+v]
   line([...park(0,0),...park(65,0),...park(65,26),...park(0,26)],0,'#83888a',true)
   line([...park(7,21),...park(7,30)],6,'#898d8b')
   if(!overview){
    for(let i=0;i<=18;i++)for(const v of [1,16])line([...park(11+2.52*i,v),...park(11+2.52*i,v+4.7)],.16,'#f6f5ee')
    for(const v of [5.7,20.7])line([...park(11,v),...park(56.36,v)],.16,'#f6f5ee')
   }""")
    engine=swap(engine,"   if(a===woods&&z>3440&&x>-1034&&x< -812)continue","   if(a===woods&&z>3440&&x>-1034&&x< -784)continue")
    anchor=' for(let j=0;j<89;j++)tree(-1394'
    engine=swap(engine,anchor,""" for(let i=TREES.length-1;i>=0;i--){
  const [x,z]=TREES[i]
  if(z>3450&&z<3558&&x>-1005&&x< -793)TREES.splice(i,1)
 }
 for(const [x,z,r] of [[-868,3540,3.8],[-827,3496,3],[-935,3514,2.8],[-953,3517,2],[-911,3515,2],[-846,3470,2.1],[-818,3482,2.2],[-862,3478,2.6],[-873,3499,1.8],[-838,3535,2.5],[-983,3485,2.2]])tree(x,z,r)
 for(let i=0;i<8;i++)tree(-979+8*i,3523-.84*i,1.85)
"""+anchor)
    anchor=" if(key==='pyeonghwa-bridge'){"
    return swap(engine,anchor,""" if(key.startsWith('field-')&&Object.hasOwn(surveyCoordinates24,key.slice(6))){
  const [x,z]=loc(...surveyCoordinates24[key.slice(6)])
  focusScene([key,'표고 조사 지점',x,z,0,1.24,148,205,1,820],true);return
 }
 if(key==='station-level'){
  focusScene([key,'익산역 선로',-3625,2549,-.36,.44,259,326,7,887],true);return
 }
 if(key==='dongsan-field'){
  focusScene([key,'이리동산초 운동장',-2016,3360,-.46,.52,198,233,5,849],true);return
 }
 if(key==='sudosan-park'){
  focusScene([key,'수도산공원',-891,3436,-.22,.74,536,624,8,889],true);return
 }
"""+anchor)
