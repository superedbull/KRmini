const fs=require('node:fs'),{createCanvas,loadImage,GlobalFonts}=require('@napi-rs/canvas')
GlobalFonts.registerFromPath('C:/Windows/Fonts/malgunbd.ttf','Malgun Gothic')
async function main(){
const w=1880,hw=920,hh=507,c=createCanvas(w,1744),g=c.getContext('2d')
g.imageSmoothingEnabled=true;g.imageSmoothingQuality='high'
g.fillStyle='#f4f2e9';g.fillRect(0,0,w,c.height)
g.fillStyle='#123e3b'; g.font='bold 47px "Malgun Gothic"';g.fillText('미니 익산  /  아파트와 골목',31,70)
g.fillStyle='#36665e';g.font='bold 24px "Malgun Gothic"';g.textAlign='right';g.fillText('영등동    ·    어양동    ·    부송동',w-26,65)
let j=0
for(let [id,title] of [[11,'어양동   이편한세상어양'],[19,'어양동   쌍용아파트 108동'],[13,'부송동   포레나 익산부송'],[12,'어양동   쌍용아파트 단지'],[5,'부송동   부영5차 502동'],[0,'영등동   고봉로30길']]){
 const photo=await loadImage('../../hq5-'+id+'.png')
 let x=14+j%2*932,y=101+Math.floor(j/2)*519
 g.save();g.beginPath();g.roundRect(x,y,hw,hh,20);g.clip();g.drawImage(photo,x,y-23,hw,hw*.60)
 let grad=g.createLinearGradient(x,y+hh-109,x,y+hh)
 grad.addColorStop(0,'#0a272100');grad.addColorStop(1,'#092420d0');g.fillStyle=grad;g.fillRect(x,y+hh-109,hw,109)
 g.font='bold 26px "Malgun Gothic"';g.fillStyle='#ffffff';g.textAlign='left';g.fillText(title,x+24,y+hh-26)
 g.restore();j++
}
g.fillStyle='#2e5144';g.font='bold 18px "Malgun Gothic"';g.textAlign='left'
g.fillText('국토교통부 GIS건물통합정보   ·   소상공인시장진흥공단   ·   © OpenStreetMap contributors   ·   Copernicus DEM GLO-30   ·   Contains modified Copernicus Sentinel data 2026',26,1692)
g.fillText('Overture Maps Foundation   ·   Shi et al.   ·   Che et al. 3D-GloBFP      /      3D 모형 렌더링   ·   외벽·간판·도로와 주차 배치에 추정 포함',26,1722)
fs.writeFileSync('../../../outputs/Mini-Iksan-Blocks.png',c.toBuffer('image/png'))
let s=createCanvas(827,767);s.getContext('2d').drawImage(c,0,0,827,767);fs.writeFileSync('../../mini5.png',s.toBuffer('image/png'))
}
main()
