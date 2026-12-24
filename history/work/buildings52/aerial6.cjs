const fs=require('fs'),{createCanvas,loadImage}=require('@napi-rs/canvas')
const D=require('../ref6/panels.json')
;(async()=>{for(let [k,[x,z,w,h,m,rows]] of Object.entries(D)){
 let s=Math.min(3.5,890/w,745/h),c=createCanvas(Math.ceil(w*s),Math.ceil(h*s)),g=c.getContext('2d')
 g.translate(c.width/2,c.height/2);g.scale(s,s)
 for(let [f,i,j] of rows)try{g.drawImage(await loadImage('../../ref6/'+f),i,j,m+.22,m+.22)}catch{}
 g.lineWidth=.32;g.strokeStyle='#ffe72660';g.fillStyle='#fff580';g.font='bold '+Math.min(8,12/s)+'px sans-serif'
 for(let i=Math.ceil((x-w/2)/50)*50;i<x+w/2;i+=50){g.beginPath();g.moveTo(i-x,-h/2);g.lineTo(i-x,h/2);g.stroke();g.fillText(i,i-x,-h/2+13/s)}
 for(let j=Math.ceil((z-h/2)/50)*50;j<z+h/2;j+=50){g.beginPath();g.moveTo(-w/2,j-z);g.lineTo(w/2,j-z);g.stroke();g.fillText(j,2/s-w/2,j-z)}
 fs.writeFileSync('../../sat6-'+k+'.png',c.toBuffer('image/png'))
}})()
