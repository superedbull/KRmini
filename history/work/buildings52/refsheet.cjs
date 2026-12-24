const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
let list=fs.readdirSync('../../photos6').map(f=>f.split('.')[0]).sort((a,b)=>parseInt(a)-parseInt(b)).filter(n=>parseInt(n)>=+process.argv[2]&&parseInt(n)<=+process.argv[3]);
if(process.argv[4])list=process.argv.slice(4)
;(async()=>{let w=list.length>6?249:380,h=list.length>6?170:256,n=Math.min(list.length,4),c=createCanvas(n*w,h*Math.ceil(list.length/n)),g=c.getContext('2d')
g.fillStyle='#eeeeee';g.fillRect(0,0,c.width,c.height)
for(let [j,k] of list.entries()){try{let im=await loadImage('../../photos6/'+k+'.jpg'),x=(j%n)*w,y=h*Math.floor(j/n),s=Math.min(w/im.width,h/im.height);g.drawImage(im,x+(w-s*im.width)/2,y,im.width*s,im.height*s);g.fillStyle='black';g.fillRect(x,y,45,21);g.fillStyle='white';g.font='bold 16px sans-serif';g.fillText(k,x+3,y+16)}catch{}}
fs.writeFileSync('../../refs6.png',c.toBuffer('image/png'))})()
