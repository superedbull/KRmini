const fs=require('node:fs'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgunbd.ttf','Malgun Gothic')
async function main(){
const w=1880,hw=920,hh=507,c=createCanvas(w,2268),g=c.getContext('2d')
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
g.fillStyle='#f4f2e9';g.fillRect(0,0,w,c.height)
g.fillStyle='#123e3b'; g.font='bold 47px "Malgun Gothic"';g.fillText('미니 익산   /   마동교회와 익산 거리',31,70)
g.fillStyle='#36665e';g.font='bold 24px "Malgun Gothic"';g.textAlign='right';g.fillText('마동    ·    영등동    ·    어양동    ·    부송동',w-26,65)
let j=0
for(let [id,title] of [[31,'마동교회와 서쪽 주차장'],[32,'선화로에서 본 종탑과 원형 창'],[33,'서쪽 아치창과 세로 간판'],[231,'마동교회 야경'],[30,'무왕로 상가와 시내버스'],[26,'무왕로와 하나로 교차로'],[34,'무왕로20길 편의점'],[131,'눈 내리는 마동교회']]){
 const photo=await loadImage('../../fine6-'+id+'.png')
 let x=14+j%2*932,y=101+Math.floor(j/2)*519
 g.save();g.beginPath();g.roundRect(x,y,hw,hh,20);g.clip();g.drawImage(photo,x,y-23,hw,hw*.60)
 let grad=g.createLinearGradient(x,y+hh-109,x,y+hh)
 grad.addColorStop(0,'#0a272100');grad.addColorStop(1,'#092420d0');g.fillStyle=grad;g.fillRect(x,y+hh-109,hw,109)
 g.font='bold 26px "Malgun Gothic"';g.fillStyle='#ffffff';g.textAlign='left';g.fillText(title,x+24,y+hh-26)
 g.restore();j++
}
g.fillStyle='#2e5144';g.font='bold 18px "Malgun Gothic"';g.textAlign='left'
g.fillText('국토교통부 GIS건물통합정보   ·   소상공인시장진흥공단   ·   © OpenStreetMap contributors   ·   Copernicus DEM GLO-30   ·   Contains modified Copernicus Sentinel data 2026',26,2215)
g.fillText('3D 모형 렌더링   /   외벽·간판·도로 세부와 주차 배치는 추정 포함   ·   사람과 차량의 움직임은 시뮬레이션',26,2245)
fs.writeFileSync('../../../outputs/Mini-Iksan-Streets.png',c.toBuffer('image/png'))
let s=createCanvas(827,997);s.getContext('2d').drawImage(c,0,0,827,997);fs.writeFileSync('../../mini6.png',s.toBuffer('image/png'))
}
main()
