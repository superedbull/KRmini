 // Cache the company artwork separately from the five shared silhouettes.
 // 0 is the city overview. 1 carries the roof symbol. 2–4 also use both
 // door wordmarks and the bonnet symbol on the correct body profile.
 const marks35=[]
 function emblem35(t,level){
  if(!level)return
  const slot=level===3?2:level
  if(!marks35[slot]){
   const M=mesh()
   superBadge34(M,4,false,slot)
   if(slot!==1)superBadge34(M,4,true,slot)
   marks35[slot]=M.finish()
  }
  emit(marks35[slot],t.x,t.y,t.z,t.a,t.col)
 }
// Vehicle orbit
 // Raised camera follows a circular arc. Keep the old horizontal distance
 // at the starting angle and keep the selected car in frame on hills.
 const r=v.pass?rideDist:rideDist*cos(eye.e)/cos(v.train?.33:.224)
 eye.x=v.x-sin(a)*r;eye.z=v.z+cos(a)*r;eye.a=a
 const aim=v.y+(v.train?2.15:.83)
 eye.y=v.pass?crossAt(clamp(v.s-v.pass*rideDist,0,passageEnd)).y+3.7:
  max(altitude(eye.x,eye.z)+(v.train?3.2:1.45),aim+r*Math.tan(eye.e))
 if(!v.pass)eye.chasePitch26=Math.atan2(eye.y-aim,r)
