// Pixel-aligned tab icon. Draw the Korean syllable rather than relying on a system font.
const fs=require('node:fs'),{deflateSync}=require('node:zlib')
const teal='09685d',gold='ffb64c',white='ffffff'
const svg='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 32 32"><title>익산</title><rect width="32" height="32" rx="7" fill="#'+teal+'"/><circle cx="11" cy="11" r="5" fill="none" stroke="#fff" stroke-width="4"/><path fill="#fff" d="M22 5h4v13h-4zM7 20h19v8h-4v-4H7z"/><path fill="#'+gold+'" d="m19 5 5-3 5 3-5 3z"/></svg>'
const u32=x=>{let b=Buffer.alloc(4);b.writeUInt32BE(x>>>0);return b}
function chunk(name,data){
 const block=Buffer.concat([Buffer.from(name),data])
 let crc=-1
 for(let x of block){
  crc^=x
  for(let j=0;j<8;j++)crc=(crc>>>1)^((crc&1)?0xedb88320:0)
 }
 return Buffer.concat([u32(data.length),block,u32(~crc)])
}
function render(n){
 const line=1+n*4,raw=Buffer.alloc(line*n)
 for(let v=0;v<n;v++)for(let u=0;u<n;u++){
  const sums=[0,0,0];let count=0
  for(let i=0;i<4;i++)for(let j=0;j<4;j++){
   const x=(u+(i+.5)/4)*32/n,y=(v+(j+.5)/4)*32/n
   if(Math.hypot(Math.max(0,Math.abs(x-16)-9),Math.max(0,Math.abs(y-16)-9))>7)continue
   let ring=Math.hypot(x-11,y-11),c=teal
   if((ring>=3&&ring<=7)||(x>=22&&x<26&&y>=5&&y<18)||(x>=7&&x<26&&y>=20&&y<24)||(x>=22&&x<26&&y>=24&&y<28))c=white
   if(Math.abs(x-24)/5+Math.abs(y-5)/3<=1)c=gold
   for(let k=0;k<3;k++)sums[k]+=parseInt(c.slice(2*k,2*k+2),16)
   count++
  }
  let off=v*line+1+4*u
  for(let k=0;k<3;k++)raw[off+k]=Math.round(sums[k]/(count||1))
  raw[off+3]=Math.round(count*255/16)
 }
 const hdr=Buffer.concat([u32(n),u32(n),Buffer.from([8,6,0,0,0])])
 return Buffer.concat([Buffer.from('89504e470d0a1a0a','hex'),chunk('IHDR',hdr),chunk('IDAT',deflateSync(raw)),chunk('IEND',Buffer.alloc(0))])
}
module.exports=function(){
 const png=render(32),touch=render(180),header=Buffer.alloc(22)
 header[2]=header[4]=header[10]=1;header[6]=header[7]=header[12]=32
 header.writeUInt32LE(png.length,14);header.writeUInt32LE(22,18)
 fs.writeFileSync('dist/favicon.ico',Buffer.concat([header,png]))
 fs.writeFileSync('dist/iksan.svg',svg)
 fs.writeFileSync('dist/iksan-32.png',png)
 fs.writeFileSync('dist/iksan-touch.png',touch)
 return [png,touch,Buffer.from(svg)].map((b,i)=>'data:image/'+(i===2?'svg+xml':'png')+';base64,'+b.toString('base64'))
}
