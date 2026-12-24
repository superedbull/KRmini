const {createCanvas,loadImage}=require('@napi-rs/canvas'),fs=require('fs');
(async()=>{let r=process.argv.slice(2),w=565,h=340,c=createCanvas(w*2,Math.ceil(r.length/2)*h),g=c.getContext('2d');for(let [i,k] of r.entries()){let im=await loadImage('../../fine6-'+k+'.png');g.drawImage(im,(i%2)*w,Math.floor(i/2)*h,w,h)}fs.writeFileSync('../../proof6.png',c.toBuffer('image/png'))})()
