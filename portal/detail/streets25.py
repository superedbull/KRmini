"""Street-facing details common to both maps. Only surveyed shopfronts get new names."""
from pathlib import Path


def transform(engine):
    def once(a,b):
        nonlocal engine
        if engine.count(a)!=1:
            raise ValueError('Street detail anchor '+a[:85])
        engine=engine.replace(a,b)
    sokcho='const groundsS25=' in engine
    photos=(Path(__file__).with_suffix('.js')).read_text()
    photos=photos.replace('CITY_S25',str(sokcho).lower())
    once('function* frontageDetail(',photos+'\nfunction* frontageDetail(')
    start=engine.index('function city(){')
    anchor='  if(F.shops[i])businessFronts(face,b,i'
    i=engine.index(anchor,start)
    engine=engine[:i]+'''  if(shopModel25.has(i))shopModel25.get(i).draw(face,b,i,y-h)
'''+engine[i:]
    # Hold the custom wall out of the proximity-based renderer.
    once('  const {i,e}=row,b=D.buildings[i]', '''  const {i,e}=row,b=D.buildings[i]
  if(shopModel25.get(i)?.walls.has(row.j))continue''')
    once("  const shops=F.shops[i],commercial=!!shops||b[0]==='retail'||b[0]==='commercial'", """  const shops=F.shops[i],arcade=/상가|근린생활시설/.test(b[1]||'')||/상가/.test(b[15]||'')
  const commercial=arcade||!!shops||b[0]==='retail'||b[0]==='commercial'""")
    once('  const cols=clamp(round(w/(workshop?5:commercial?3.61:3.27)),1,14)',
         '  const cols=clamp(round(w/(workshop?5:arcade?4.42:commercial?3.61:3.27)),1,14)')
    once('   if(shops?.some(s=>s[0]===j&&s[1]===l+1))continue', '''   if(shops?.some(s=>s[0]===j&&s[1]===l+1)){
    // Existing textured signs and tenants stay in the original order.
    if(fine&&l===0&&e.reach>=.19){
     const tenants=shops.filter(s=>s[0]===j&&s[1]===1)
     const slot=w/tenants.length
     if(slot>2.55)for(let n=0;n<tenants.length;n++){
      const u=(n+.5)*slot-w/2,L=min(slot-.18,13),rise=min(step-.1,4.5)
      const high=rise-min(1.28,rise*.326)-.15
      if(high<1.45)continue
      const door=min(1.85,L*.47)
      for(const side of [-1,1]){
       panel(u+side*door*.5,base+.08,.07,high,aluminium,.17)
       panel(u+side*.083,base+high*.36,.042,.41,silverPaint,.183)
      }
      panel(u,base+.085,.046,high,aluminium,.171)
      panel(u,base+high*.82,L,.059,frame,.175)
     }
    }
    continue
   }''')
    once('   panel(0,floorY,w,step,skin,.021)', '''   panel(0,floorY,w,step,skin,.021)
   if(l===0&&commercial&&!workshop&&step>=2.47&&span>1.8){
    // Repeated bays use the measured lot width. No undocumented shop labels.
    const head=clamp(step*.221,.54,1.08),h=step-head-.19
    for(let n=0;n<cols;n++){
     const u=(n+.5)*span-w*.5,L=span-.14,door=min(1.65,L*.48)
     const centre=arcade||n===start,metal=arcade?steel:trim
     panel(u,floorY+.09,L,h,windowShade[(seed+n)%8],.063)
     panel(u,floorY+.1,L,h*.26,windowShade[(seed+5)%8],.079)
     panel(u,floorY+step-head,L,head-.045,arcade?streetStone[(seed+n)%8]:metal,.099)
     panel(u,floorY+h*.78,L,.062,frame,.105)
     panel(u,floorY+.08,L,.098,inkStone,.112)
     const split=centre?door/2:L/6
     for(const side of [-1,1])panel(u+side*split,floorY+.11,.062,h-.03,frame,.109)
     if(centre)panel(u,floorY+.11,.041,h-.03,frame,.113)
     if(!fine)continue
     extrusion(u,floorY+step-head-.115,L,.083,.132,metal,.045)
     extrusion(u-L*.5,floorY,.15,step,.109,frame,.05)
     if(centre){
      for(const side of [-1,1])panel(u+side*.092,floorY+.84,.038,.48,silverPaint,.141)
      panel(u,floorY+.095,door,.072,steel,.126)
     }else{
      for(let j=0;j<2;j++)panel(u+L*.29,floorY+.63+j*.42,L*.33,.051,frame,.091)
     }
    }
    continue
   }''')
    once('    if(fine){\n     extrusion(u,low-.117', '''    if(fine&&!entry&&!workshop){
     // Recess shadow, lintel and occasional partially closed blinds.
     const reveal=clamp(a*.06,.064,.129)
     panel(u-a*.5+reveal*.5,low,reveal,h,inkStone,.09)
     panel(u,low+h-.11,a,.105,inkStone,.091)
     if(close&&(seed+11*n+l*7)%5===0){
      const blind=h*(.18+(seed%4)*.055)
      panel(u,low+h-blind,a*.92,blind,streetStone[(seed+l)%8],.092)
      for(let k=.08;k<blind;k+=.104)panel(u,low+h-k,a*.92,.017,sill,.094)
     }
    }
    if(fine){
     extrusion(u,low-.117''')
    key='function openingView(){\n const key=location.hash.slice(1)'
    scene=("['donghae-front','동해대로 4109',-22,631,3.18,.315,53,85,9,615]" if sokcho else
           "['muwang-front','무왕로 상가',-1987,-48,.21,.389,94,145,4.5,861]")
    once(key,key+"\n const shopStudy25="+scene+"\n if(key===shopStudy25[0]){focusScene(shopStudy25,true);return}")
    if sokcho:
        once(' if(p.siteText){g.clearRect', ''' if(p.index===7654&&p.txt==='속초카츠'){
  // Shop sign, ribbed fascia and black-framed window from maker's photo.
  fill(0,0,1,1,'#282624')
  fill(0,0,1,.38,'#e6ddc2')
  for(let j=0;j<65;j++)fill(j/65,0,.003,.38,'#b4a88d')
  fill(.348,.023,.611,.338,'#573725')
  textFit('✿  속초카츠',.655,.19,.552,.134,'#f2d397')
  fill(.04,.396,.91,.588,'#263438')
  for(let i=0;i<3;i++)fill(.053+i*.306,.418,.278,.53,i===1?'#405355':'#537074')
  for(let k=0;k<14;k++)fill(.936,.396+.043*k,.064,.039,'#dcd8c6')
  fill(.598,.626,.013,.128,'#c6b484')
  return
 }
 if(p.siteText){g.clearRect''')
    else:
        once("""    segmentPanel(e,0,y-h/f,w,h/f,swatch('b7b7b8'),.156)
    for(let l=1;l<5;l++)segmentPanel(e,0,y-l*(h/f)/5,w,.057,veil,.184)""","""    // Light slab edges, charcoal parapet and continuous storefront glass.
    segmentPanel(e,0,y-h/f,w,h/f,sw25[9],.156)
    for(let l=1;l<f;l++)normalStrip(e,0,ground+l*h/f-.22,w,.395,.175,sw25[1],.094)
    for(let r=0;r<w;r+=1.91)segmentPanel(e,r-w*.5,ground+.08,.112,h-h/f-.12,sw25[0],.178)
    segmentPanel(e,0,y-.59,w,.41,sw25[0],.188)
    for(let l=1;l<4;l++)segmentPanel(e,0,y-l*(h/f)/4,w,.027,sw25[3],.184)""")
    start=engine.index("let sideFilter=''\nfunction followStreet(")
    end=engine.index('function changeTrip(key)',start)
    once(engine[start:end],Path(__file__).with_name('browse25.js').read_text())
    once("  sideFilter='';let k=frontageRuns", "  sideFilter='';kindFilter25='';let k=frontageRuns")
    once(" if(key===shopStudy25[0])", " if(key==='arcade'){focusScene("+(
        "[key,'설악현대아파트 상가',-754,-1376,.46,.345,26,42,3.4,608]" if sokcho else
        "[key,'포레나 익산부송 상가',335,241,-.095,.361,76,144,6,835]")+",true);return}\n if(key===shopStudy25[0])")
    once("  focusCar=vehicle", "  $('roadStep').hidden=true;focusCar=vehicle")
    return engine


def markup(src):
    sokcho='data-place="sokcho"' in src
    prefix='sokcho-' if sokcho else ''
    help25="""<h3>차량 따라가기</h3>
<p>지도를 확대하고 주행 중인 차량 위에 마우스를 올리면 따라가기 표시가 나타납니다. 차량을 클릭하거나 터치하세요. 드래그로 시선을 돌리고 휠이나 두 손가락으로 거리를 조절할 수 있습니다. 낮은 시점 버튼을 누르면 카메라를 지면 쪽으로 낮춥니다.</p>
<h3>도로 양쪽 보기</h3>
<p>건축 산책에서 도로를 선택한 뒤 양쪽 버튼으로 방향을 바꾸세요. 전체 목록에서 상가, 단지상가, 일반, 아파트를 골라 건물별로 볼 수 있어요. 단지상가는 건물명으로 구분한 일부만 표시됩니다.</p>
"""
    if sokcho:
        note="""<p><a href="https://bis.sokcho.go.kr/schedule" target="_blank" rel="noopener">속초시 평일 배차표</a>와 <a href="https://sokcho-pti.kr/index.php?mp=m2_4_5" target="_blank" rel="noopener">대중교통정보</a>에서 23개 번호를 대조했습니다. 마을5는 속초고행 주요 경유지만 반영했고, 66-1은 기존 66번 등교 경로로 구성했습니다.</p>"""
    else:
        note="""<p><a href="https://www.iksan.go.kr/town/board/post/view.do?boardUid=ff8080819a57232e019a582b3f2e0482&amp;codeUids=&amp;menuUid=&amp;page=2&amp;postUid=4028a611a27f09a801a29b640ad2338f" target="_blank" rel="noopener">익산시 시간표</a>와 <a href="https://tagobus.com/city/35030" target="_blank" rel="noopener">타고버스</a>에서 213개 번호를 대조했습니다. 이 중 현재 지도 안에 정류장이 있는 158개를 표시합니다. 익산역 1~10번 선로의 열차 배차와 정차 시간은 모의 운행입니다.</p>"""
    sources='<h3>대중교통과 건물 외관</h3>'+note+f"""
<p>버스는 정류장 순서를 지도 도로에 맞춰 약 5분 간격으로 모의 운행합니다. 지도 밖이나 경로가 불확실한 구간은 이어 그리지 않았습니다. 실제 시간표와 차량 위치는 다를 수 있습니다.</p>
<p>건물은 지도에 등록된 도로 양쪽을 따라 배치했습니다. 개별 매장 사진을 대조한 곳 외에는 건물 대장, 점포 정보와 벽면 폭을 바탕으로 만든 외관이 포함됩니다.</p>
<p><a href="../audit/{prefix}bus25.csv" download>버스 경유지 집계</a> · <a href="../audit/{prefix}gaps25.csv" download>미연결 구간</a> · <a href="../audit/{prefix}road-sides25.csv" download>도로 양쪽 검수 대장</a></p>"""
    if not sokcho:
        sources=sources.replace('audit/bus25.csv','audit/bus28.csv').replace('audit/gaps25.csv','audit/gaps28.csv')
        sources+='<p><a href="../audit/passage28.csv" download>중앙지하차도 경유 17개 노선</a></p>'
    style="""<style>
body #roadStep #kind25{flex:0 0 auto;background:#f3edef;color:var(--plum);border:0;font-size:13px;font-weight:650;height:34px;border-radius:10px;padding:0 5px;width:auto}
body #roadStep #streetCounter{min-width:0;text-overflow:ellipsis;overflow:hidden;white-space:nowrap}
@media(max-width:550px){body #roadStep:not([hidden]){display:flex;flex-wrap:wrap;justify-content:center;gap:5px;width:min(332px,calc(100vw - 24px))}body #roadStep #streetCounter{order:-1;flex:1 0 100%;width:100%;text-align:center}}
</style>"""
    return (src.replace('<button id="previousAddress"', '<select id="kind25" aria-label="건물 유형"></select><button id="previousAddress"')
            .replace('<h3>시간과 계절</h3>',help25+'<h3>시간과 계절</h3>')
            .replace('<div id="mapSources" hidden>', '<div id="mapSources" hidden>'+sources)
            .replace('</head>',style+'</head>'))
