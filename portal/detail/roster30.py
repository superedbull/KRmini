"""Show the matching municipal timetable cell when expanding a bus number."""
import csv,json
from pathlib import Path

def transform(engine):
    with (Path(__file__).parents[1]/'audit/roster30.csv').open(encoding='utf-8-sig') as src:
        checks={r['TAGO ID']:[r['실제 노선 탭'],int(r['A열 행 번호'].split()[0])]
                for r in csv.DictReader(src) if r['익산시 번호']}
    if len(checks)!=213:raise ValueError('Recheck the municipal roster')
    def patch(before,after):
        nonlocal engine
        if engine.count(before)!=1:raise ValueError(before)
        engine=engine.replace(before,after)
    patch('function listLines25(){',
          'const evidence30='+json.dumps(checks,ensure_ascii=False,separators=(',',':'))+'\nfunction listLines25(expand){')
    patch("  add(detail,'b',no+'번')","  add(detail,'b',(ok?no.replace(/D$/,''):no)+'번')")
    patch("  else add(top,'small',ok?'지도 밖':'등록 정보만')","  else add(top,'small',ok?'지도 밖':'시간표 미확인')")
    patch('   if(more.hidden||more.childElementCount)return', '''   if(more.hidden||more.childElementCount)return
   const ref=evidence30[id]
   const source=add(more,'div','','source30')
   if(ref){
    const sheet=add(source,'a','익산시 시간표 ↗')
    sheet.href='https://www.iksan.go.kr/town/board/post/view.do?boardUid=ff8080819a57232e019a582b3f2e0482&codeUids=&menuUid=&page=2&postUid=4028a611a27f09a801a29b640ad2338f'
    sheet.target='_blank';sheet.rel='noopener noreferrer'
    add(source,'span','2026.11.1. 기준')
    add(source,'small','「'+ref[0]+'」 시트 · A'+ref[1])
   }else add(source,'span','공개 노선 목록에는 있지만 익산시 11월 1일 시간표에서 확인되지 않았어요.')
   const info=add(source,'a',no.endsWith('D')?'공개 표기 '+no+' ↗':'노선 정보 ↗')
   info.href='https://tagobus.com/route/35030/'+id
   info.target='_blank';info.rel='noopener noreferrer'
'''.rstrip())
    patch("""   const link=add(more,'a','타고버스 노선 자료 ↗')
   link.href='https://tagobus.com/route/35030/'+id;link.target='_blank';link.rel='noopener noreferrer'
  }""","""  }
  if(expand===no)detail.onclick()""")
    key=" if(key==='buses'){openBus25();return}"
    patch(key,""" if(key.startsWith('route-')){
  const label=key.slice(6).toUpperCase()
  const item=registry25.find(r=>r.no===label)||registry25.find(r=>r.no===label+'D'&&evidence30[r.id])
  if(item){
   openBus25()
   $('lineQ25').value=item.no
   listLines25(item.no)
   return
  }
 }
"""+key)
    return engine
