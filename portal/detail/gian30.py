"""Join the existing Palbong road surface to the 25th edition routes."""
from pathlib import Path

def markup(src):
    css="""#lineRows25 .source30{display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:center;gap:3px 10px;padding:10px 12px;margin:0 0 8px;background:#edf2ee;color:#435e59;border-radius:10px;font-size:12px;line-height:1.55;overflow-wrap:anywhere}#lineRows25 .source30 a{font-weight:650;text-underline-offset:3px}#lineRows25 .source30 a:last-child{grid-column:2;justify-self:end}#lineRows25 .source30 span{justify-self:end}"""
    return (src.replace('#lineRows25 a{',css+'#lineRows25 a{').replace('audit/bus28.csv','audit/bus30.csv')
               .replace('audit/gaps28.csv','audit/gaps30.csv')
               .replace('정류장을 검색하거나 노선에서 정류장 이름을 눌러 탑승하세요.', '번호를 누르면 시간표와 탑승 구간을 볼 수 있어요.')
               .replace('버스 경유지 집계</a>', '버스 경유지 집계</a> · <a href="../audit/roster30.csv" download>노선번호 근거</a> · <a href="../audit/stops30.csv" download>정류장별 탑승 정보</a> · <a href="../audit/gian30.csv" download>기안아파트 구간</a>'))

def transform(engine):
    def patch(before,after):
        nonlocal engine
        if engine.count(before)!=1:raise ValueError(before)
        engine=engine.replace(before,after)
    patch(' ready25=true\n}', ' if(palWing84)connectGian30()\n ready25=true\n}')
    patch('const stopIndex29=new Map(',Path(__file__).with_suffix('.js').read_text()+'\nconst stopIndex29=new Map(')
    patch('function linePoint25(r,s){','''function linePoint25(r,s){
 if(r.pal30){
  const {core,path,start,exit}=r.pal30
  if(exit?s>=start:s<=path.len)return pointAlong28(path,s-start)
  return linePoint25(core,exit?s:s-path.len)
 }''')
    patch('function placeBusFloor26(t,r,s,x,z,id){','''function placeBusFloor26(t,r,s,x,z,id){
 if(r.pal30&&x>2300&&z< -350){
  const ground=([u,v])=>altitude(u,v)+.047*smooth(clamp((u-D.w+4)/4,0,1))
  t.y=ground([x,z])+.034
  t.slope=(ground(linePoint25(r,s+3.2))-ground(linePoint25(r,s-3.2)))/6.4
  return
 }''')
    return engine
