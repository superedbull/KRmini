// Estimate the time interval each vehicle occupies the crossing. Test only
// non-parallel approaches and leave separate decks and stopped traffic alone.
function crossing27(t,q){
 const a=cos(t.a),b=sin(t.a),c=cos(q.a),d=sin(q.a),det=a*d-b*c
 if(abs(det)<.56||t.stopped||q.stopped)return 1
 const x=q.x-t.x,z=q.z-t.z
 const u=(x*d-z*c)/det,v=(x*b-z*a)/det
 const s=t.bus?5.4:2.6,h=q.bus?5.4:2.6
 const room=u-s-(q.bus?1.32:1.05)/abs(det)-1.2
 if(u<s||v< -h-1.6||u>24||v>24)return 1
 const self=t.bus?t.speed27:t.actual??t.speed
 const other=q.bus?q.speed27:q.actual??q.speed
 if(!(other>.5&&self>=0))return 1
 const entry=max(0,room)/max(1,self)
 const wait=(v+h+1.6)/other
 if(wait<entry||wait>5||v-h>other*3)return 1
 // Whoever is already in the junction clears it first. In a tie use the
 // vehicle ID so that camera changes cannot reverse the decision.
 if(v>h+1.6&&(u<v-.5||abs(u-v)<=.5&&t.id<q.id))return 1
 return clamp(room/(max(3,self)*wait+.5),0,1)
}
