// Render a compact Korean contact sheet from two matching sets of project frames.
// node audit/compare37.cjs path/to/images output.png
const {createCanvas,loadImage}=require('@napi-rs/canvas')
const fs=require('node:fs'),assert=require('node:assert/strict'),path=require('node:path')
const [dir,dest]=process.argv.slice(2)
const rows=[
 ['corner','중앙로5길 · 선화로 진입부','건물을 가로지르던 차도를 옆 골목으로 옮겼습니다.'],
 ['front-199-133','서동로 121-8 · 창대환경','붉은 세로 타일과 점포별 차양, 간판을 반영했습니다.'],
 ['front-0-328','무왕로 1109 · 라이프워크','흰 외벽과 작은 창, 오른쪽 출입구를 구분했습니다.']
]
const W=1272,H=1588,gap=12,margin=42,w=(W-margin*2-gap)/2,h=w*616/1056
const out=createCanvas(W,H),c=out.getContext('2d')
function rect(x,y,w,h,r,fill){
 c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()
}
function label(text,x,y,size,color,bold=false,align='left'){
 c.font=(bold?'700 ':'400 ')+size+'px "Noto Sans CJK KR"'
 c.fillStyle=color;c.textAlign=align;c.textBaseline='alphabetic';c.fillText(text,x,y)
}
async function draw(){
 rect(0,0,W,H,0,'#F6F5F0');rect(0,0,W,202,0,'#0A3436')
 label('미니 코리아    /    익산     36 → 37판',margin,44,23,'#A2E4D2',true)
 label('2026. 12. 28.',W-margin,44,22,'#A2E4D2',true,'right')
 label('같은 자리에서 본 익산의 변화',margin,116,51,'white',true)
 label('외관 29동 38면 반영       ·       차도와 건물 겹침 20쌍 감소       ·       31번 버스 915m 추가',margin,170,26,'#E2F5F0')
 for(const [i,[key,where,change]] of rows.entries()){
  const y=202+i*438
  label('0'+(i+1),margin,y+52,26,'#06715A',true)
  label(where,margin+52,y+52,31,'#15353A',true)
  label(change,W-margin,y+51,23,'#405C60',false,'right')
  const states=[]
  for(const v of [36,37]){
   const root=path.join(dir,v+'-'+key)
   states.push(JSON.parse(fs.readFileSync(root+'.json')))
   const img=await loadImage(root+'.png')
   assert(img.width===1056&&img.height===616)
   const x=margin+(v-36)*(w+gap),top=y+75
   c.save();c.beginPath();c.roundRect(x,top,w,h,10);c.clip();c.drawImage(img,x,top,w,h);c.restore()
   rect(x+14,top+14,98,43,6,v===36?'#1A3038EB':'#006453F7')
   label(v+'판',x+63,top+44,23,'white',true,'center')
  }
  assert.deepEqual(states[0],states[1])
 }
 label('익산 3D 지도 렌더링   /   봄 오후 1시 10분   ·   지형 2배   ·   같은 위치와 각도',margin,1560,22,'#466165')
 label('3 / 8 장면',W-margin,1560,22,'#09634F',true,'right')
 fs.writeFileSync(dest,out.toBuffer('image/png'))
}
draw().catch(e=>{console.error(e);process.exitCode=1})
