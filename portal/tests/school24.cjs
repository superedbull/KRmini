// node tests/school24.cjs dist/maps/iksan.js [1|1.5|2]
const assert = require('node:assert/strict')
const fs = require('node:fs')
const engine=fs.readFileSync(process.argv[2]||require('node:path').join(__dirname,'../dist/maps/iksan.js'),'utf8')
const end=engine.lastIndexOf('})();')
assert(end>0)
const noop = ()=>{}
const ctx = new Proxy({
  measureText:t=>({width:String(t).length*12}),
  createLinearGradient:()=>({addColorStop:noop}),
  createRadialGradient:()=>({addColorStop:noop}),
  getImageData:()=>({data:new Uint8Array(64)})
}, {get:(obj,key)=>obj[key] || noop})
function element(){
  return {
    dataset:{},style:{},value:'',hidden:false,firstElementChild:{after:noop},
    classList:{toggle:noop,add:noop,remove:noop},setAttribute(k,v){this[k]=v},
    getContext:k=>k==='2d'?ctx:k==='webgl2'?{}:null,
    remove:noop,after:noop,append:noop,blur:noop,replaceChildren:noop,
    addEventListener:noop,insertAdjacentHTML:noop
  }
}
const nodes={drawer:{...element(),hidden:true}}
const document={querySelectorAll:()=>[],createElement:element,getElementById:id=>nodes[id]??=element(),
  body:element(),addEventListener:noop}
const location={hash:'',search:'?relief='+(process.argv[3]||'1')}
const Option=function(){}, Path2D=function(){}, innerWidth=390, innerHeight=740, devicePixelRatio=2.625
const requestAnimationFrame=noop, matchMedia=()=>({matches:true}), navigator={}
const window={...element(),cityUI:{bind:noop,select:noop},matchMedia}

const plans=[["이리동산초등학교",[-1996.2443,3323.7325,-1986.6207,3404.3602,-2036.4669,3410.3098,-2046.0904,3329.6821],8.7442],["익산지원중학교",[-2205.81,2442.8421,-2201.4232,2514.9087,-2238.5545,2517.169,-2242.9413,2445.1024],9.9769],["이리초등학교",[-2441.5035,2457.8041,-2374.5405,2452.1659,-2370.9999,2494.2171,-2437.9629,2499.8553],15.7556],["이일여자고등학교",[-3332.8216,3012.3071,-3304.5513,2958.2423,-3271.1784,2975.6929,-3299.4487,3029.7577],5.4998],["이리중앙초등학교",[-3132.3587,2879.1274,-3109.5924,2810.6108,-3065.7494,2825.1786,-3088.5156,2893.6953],6.9434],["이리동중학교",[-1512.3538,3171.96,-1431.2076,3223.6294,-1458.7073,3266.8174,-1539.8535,3215.148],16.6767],["이리동남초등학교",[-1376.1874,3400.4829,-1371.1871,3461.4782,-1396.3028,3463.5372,-1401.3032,3402.5418],10.2054],["원광고등학교",[1344.5176,-1202.0898,1337.2516,-1294.0031,1391.4824,-1298.2902,1398.7484,-1206.3769],25.6848],["이리부송초등학교",[709.7672,722.1974,760.9076,665.7075,798.8047,700.0158,747.6644,756.5057],25.9704],["익산부천중학교",[406.8901,994.5015,450.3765,958.9014,471.6099,984.8385,428.1235,1020.4386],22.9164],["이리신동초등학교",[-1669.6136,26.5605,-1612.6528,70.9261,-1642.6395,109.4259,-1699.6003,65.0603],11.867],["익산한벌초등학교",[716.4302,358.8365,797.4579,345.0035,805.4413,391.7669,724.4136,405.6],19.5696],["익산부송중학교",[907.563,692.1859,960.0862,738.7622,934.7678,767.3132,882.2446,720.737],29.9915],["이리북일초등학교",[-2436.0675,-93.0644,-2350.14,-59.6384,-2372.0373,-3.3474,-2457.9648,-36.7735],15.2239],["이리백제초등학교",[-983.702,-65.4964,-981.3915,-4.9405,-1033.4336,-2.9548,-1035.7441,-63.5108],11.9036],["이리동초등학교",[-756.3066,537.2189,-663.667,533.3564,-661.2634,591.0063,-753.9029,594.8688],18.2121],["이리마한초등학교",[-589.7468,-22.1937,-598.2702,-73.3485,-562.5132,-79.3063,-553.9898,-28.1515],10.3297],["익산궁동초등학교",[704.7416,-27.0938,791.8128,-41.1596,800.1184,10.2538,713.0472,24.3196],15.6036],["이리부천초등학교",[-51.6201,638.6122,15.8554,628.6978,21.7401,668.7478,-45.7354,678.6622],17.1866],["이리영등중학교",[-342.9783,-206.937,-411.8447,-196.3863,-418.3217,-238.663,-349.4553,-249.2137],9.4377],["익산어양중학교",[-83.5444,-341.6774,-70.7331,-261.9907,-122.301,-253.7001,-135.1122,-333.3868],11.2095],["원광중학교",[1406.9983,-1507.1614,1406.9017,-1426.9615,1359.4617,-1427.0186,1359.5583,-1507.2185],21.2031],["팔봉초등학교",[2423.1575,-501.331,2382.6692,-560.117,2417.2425,-583.929,2457.7308,-525.143],29.9886],["남성중·고등학교",[-1640.5953,560.1694,-1708.6346,622.3907,-1749.3956,577.8183,-1681.3563,515.597],18.0608],["전북기계공업고등학교",[-2357.5223,1500.6666,-2261.1111,1519.3244,-2271.447,1572.7334,-2367.8582,1554.0756],22.5015],["익산초등학교",[-499.3072,910.1181,-590.4903,896.4619,-582.4328,842.6619,-491.2497,856.3181],20.4422],["익산어양초등학교",[-260.4028,73.3803,-192.7878,64.4669,-187.4972,104.5997,-255.1122,113.5131],15.1191],["이리여자고등학교",[-3091.9699,1811.8485,-3128.7736,1860.7456,-3157.4088,1839.1925,-3120.605,1790.2955],20.9573],["이리고등학교",[-2747.8025,1427.1079,-2657.945,1447.7592,-2671.4736,1506.6246,-2761.3311,1485.9733],23.2082],["이리남창초등학교",[-2844.739,1871.8,-2857.2784,1917.3039,-2882.884,1910.2478,-2870.3446,1864.7439],14.1017],["이리서초등학교",[-3362.1111,1783.2552,-3338.1108,1801.5861,-3348.5994,1815.3188,-3372.5998,1796.9879],14.2204],["원광보건고등학교",[-3719.3394,839.6822,-3810.4669,853.7049,-3819.6531,794.0076,-3728.5257,779.9849],10.7965],["이리중학교",[-3932.6177,2964.1323,-3868.6849,3030.566,-3908.6028,3068.9811,-3972.5356,3002.5474],6.7285],["이리동북초등학교",[-1519.0228,1437.6501,-1589.1509,1413.4077,-1575.1674,1372.9565,-1505.0393,1397.1988],19.2128],["영만초등학교",[-4884.1282,1600.5652,-4895.8906,1637.5393,-4934.3894,1625.2919,-4922.6271,1588.3178],13.1412],["이리영등초등학교",[-1242.3,979.8,-1174.0,979.8,-1166.7,994.0,-1166.7,1026.5,-1172.0,1028.3,-1239.0,1029.5,-1242.3,1018.0],17.5983],["수도산체육공원",[-894.0,3015.0,-816.0,3015.0,-816.0,3125.0,-894.0,3125.0],9.5222],["축구장",[56.7014,1390.0029,132.5655,1385.4608,139.3786,1499.2571,63.5145,1503.7992],19.8622]]
const check=String.raw`
{
 // A change in the underlying rail bed may alter the adaptive terrain.
 // Every replaced triangle must still be an actual leaf in this model.
 const {fields24,split,n,m,X,Z}=relief
 const unseen=new Set(fields24.cuts)
 assert(unseen.size>0)
 function visit(a,b,c,d){
  const p=(a+b)>>1
  if(d&&split[p]){visit(a,c,p,d-1);visit(b,c,p,d-1)}
  else unseen.delete(a+','+b+','+c)
 }
 for(let j=0;j<m-1;j+=8)for(let i=0;i<n-1;i+=8){
   if(!fields24.active[(i+(n-1)*j/8)/8])continue
   if(!inIksan((X[i]+X[i+8])/2,(Z[j]+Z[j+8])/2))continue
   const a=j*n+i,b=a+8+8*n
   visit(a,b,a+8,6);visit(a,b,a+n*8,6)
 }
 assert.equal(unseen.size,0,'Rebuild school mesh, unmatched base triangle '+[...unseen][0])
 let maxError=0,count=0
 function verify(name,x,z,h){
  const delta=abs(altitude(x,z)-(6.77+(h-6.77)*reliefFactor22))
  maxError=max(maxError,delta);count++
  assert(delta<.003,name+' '+x+' '+z+' '+delta)
 }
 assert.equal(campusViews.length,35)
 assert.equal(reliefFactor22,+(process.argv[3]||'1'))
 for(const [j,[name,ring,h]] of plans.entries()){
   if(j<35){
    const [x,z,w,b,a]=campusViews[j].field
    assert.equal(name,campusViews[j].name)
    const edge=j===22?.65:1.1
    for(let i=-10;i<=10;i++)for(let k=-10;k<=10;k++){
      const u=i*(w+2*edge)/20,v=k*(b+2*edge)/20
      verify(name,x+u*Math.cos(a)-v*Math.sin(a),z+u*Math.sin(a)+v*Math.cos(a),h)
    }
   }
   for(let i=0,k=ring.length-2;i<ring.length;k=i,i+=2){
    for(let t=0;t<200;t++)verify(name,mix(ring[i],ring[k],t/200),mix(ring[i+1],ring[k+1],t/200),h)
   }
   const box=extents(ring)
   for(let x=Math.ceil(box.x);x<box.u;x+=2)for(let z=Math.ceil(box.z);z<box.v;z+=2)
     if(withinRing(ring,x,z))verify(name,x,z,h)
 }
 console.log('PASS',reliefFactor22,plans.length,count,maxError)
}
`
const body=engine.slice(0,end).replace('return {sun22,height,draw','return {split,fields24,sun22,height,draw')
try{eval(body+check+'\n})();')}catch(e){console.error(e.stack.slice(0,750));process.exitCode=1}
