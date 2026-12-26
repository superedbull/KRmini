// The northern maps have gaps in imagery and V-World road or coastline coverage.
module.exports=function sources(region,roofs){
 const borrowed=roofs.estimated??0,local=roofs.index.length-borrowed
 const count=n=>n.toLocaleString('ko-KR')
 const roofSources=[
  local?'건물 '+count(local)+'개의 지붕 색은 V-World 항공사진에서 읽어 보정했습니다.':'',
  borrowed?'항공사진이 없는 건물 '+count(borrowed)+'개는 다른 건물의 지붕 색과 형태를 적용했습니다.':''
 ].filter(Boolean).join(' ')
 // Geojin's region notes identify the road and shoreline sources separately.
 let roadSources='도로 중심선과 차로 수, 도로 폭은 V-World 자료입니다.'
 if(region.id==='geojin')roadSources='등록된 차로 수가 없는 구간은 도로 종류에 따라 차로 수를 추정했습니다.'
 else if(region.sea)roadSources+=region.id==='ganseong'?' 해안선은 OpenStreetMap을 참고했습니다.':' 해안선도 V-World 자료입니다.'
 return [['{{roofSources}}',roofSources],['{{roadSources}}',roadSources]]
}
