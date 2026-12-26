// North approach to Cheongchohoban-ro. See exit7.md for field evidence.
'use strict'
module.exports=(D,ST,widths)=>{
 const R=D.roads,main=R[813],line=main[2],route=ST.routes[56]
 const lots=[[10974,'1021-10',1952],[11025,'1021-5',1962,1963],[11031,'1021-1',1966,1967,1968]]
 if(ST.exit7||main[1]!=='청초호반로'||String(main.slice(3))!=='4,0,19'||widths[813]!=null||
    String(line.slice(0,8))!=='-450.75,-169.78,-455.4,-158.97,-468.82,57.98,-473.98,158.61'||
    String(R[1504][2].slice(-2))!==String(line.slice(0,2))||
    String(R[867][2].slice(-2))!=='-467.05,29.01'||String(R[976][2].slice(0,2))!=='-467.05,29.01'||
    route[0]!==main[1]||String(route[4])!==String([...line.slice(0,8),-468.42,175.01])||
    lots.some(([i,lot,...shops])=>D.buildings[i][14]!=='교동 '+lot||shops.some(j=>D.links[j]!==i)))
  throw Error('청초호반로 교동 1021번지·차선·차량 경로 재확인')
 const joint=[-469.7,29.01]
 // Ease out of the Expo-ro curve, then run parallel to the east sidewalk.
 // Do not move buildings or disconnect the two shorter cross-street ends.
 const north=[...line.slice(0,2),-455.35,-164.8,-458.22,-158.97,-458.97,-152,...joint,-470.32,57.98,...line.slice(6,8)]
 main[2]=[...north,...line.slice(8)]
 R[867][2]=[...R[867][2].slice(0,-2),...joint]
 R[976][2]=[...joint,...R[976][2].slice(2)]
 ST.routes[56]=[...route.slice(0,4),[...north,...route[4].slice(-2)]]
 ST.exit7={joint,reserved:{813:main.slice(3)}}
 widths[813]=14
}
