const sections32={
 poly:['ISB308000767','ISB308000814','선화로 · 폴리텍대학 앞'],
 east:['ISB308001049','ISB308000215','더샵아파트 → 모현오투그란데'],
 west:['ISB308001194','ISB308001052','장신휴먼시아1차 → 더샵아파트']
}
function rideSection32(name,no){
 if(!Object.hasOwn(sections32,name)||!no)return false
 indexStops29()
 const [from,to]=sections32[name]
 const at=stopIndex29.get(from).visits.find(v=>v.no===no&&v.next?.[2]===to)
 if(!at?.leg)return false
 const t=departure29(at)
 if(!t)return false
 // Arrive by the corrected carriageway, rather than starting beyond it.
 if(name==='poly'){
  t.r.phase=max(0,at.leg.depart-22)-simTime
  if(!busPose25(t,simTime))return false
 }
 $('busDialog25')?.close?.()
 enterMode('ride',t)
 return true
}
