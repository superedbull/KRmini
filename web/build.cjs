const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const js=['riverData','survey','estateGeometry','estates','west','landmarkData','baesan','urban','river','relief','engine','cpu','street','identity','frontage','venues','madong','streetFinish','pavement','pilot','junctions','trees6','paint6','residences','life','sidewalk','architecture','medical','retail','districts','roofSurvey','campuses','youngman','schools','railway','underpass','terraces','landmarks','mohyeon','parksCoffee','model','search','overlay','explore','neighborhood','avenues','districtNav','frame','benchmark','controls'].map(f=>read(f+'.js')).join('\n')
// An opt-in site asset. A clean public checkout builds without any personal photo.
const poster='media/billboard.webp'
const image=fs.existsSync(poster)?'data:image/webp;base64,'+fs.readFileSync(poster).toString('base64'):''
const dtm=fs.existsSync('data/local-dtm.json')?JSON.parse(read('data/local-dtm.json')):null
if(dtm&&(!dtm.approved||!dtm.source||!dtm.license||!dtm.vertical))throw Error('Missing signed-off ground source and attribution')
const code="(function(){'use strict';\nconst MART_ART="+JSON.stringify(image)+",DTM5="+JSON.stringify(dtm).replace(/</g,'\\u003c')+",SOUTH="+(fs.existsSync('data/south.json')?read('data/south.json'):'undefined')+",REVIEWED="+read('data/verified-widths.json')+',WEST='+(fs.existsSync('data/west.json')?read('data/west.json'):'undefined')+',RAIL='+read('data/rail.json')+',BAESAN='+read('data/baesan.json')+',D='+read('data/district.json')+',S='+read('data/stores.json')+',TREES='+read('data/trees.json')+',ST='+read('data/streets.json')+',OBS='+read('data/observations.json')+',F='+read('data/fronts.json')+',SETBACKS='+read('data/setbacks.json')+',CLEAR='+read('data/clearance.json')+';\n'+js+'\n})();'
new Function(code)
if(code.includes('</script>'))throw Error('escape')
const page=read('template.html').replace('{{style}}',()=>read('ui.css')).replace('{{tools}}',()=>read('tools.html')).replace('{{code}}',()=>code)
fs.mkdirSync('dist',{recursive:true})
fs.copyFileSync('data/ground.webp','dist/ground.webp')
const offlineIcons=require('./favicon.cjs')()
function icons([png,touch,svg]){return page.replace('{{png}}',png).replace('{{touch}}',touch).replace('{{icon}}',svg)}
fs.writeFileSync('dist/index.html',icons(['iksan-32.png','iksan-touch.png','iksan.svg']).replace('{{src}}','ground.webp'))
if(process.argv[2])fs.writeFileSync(process.argv[2],icons(offlineIcons).replace('{{src}}',()=>'data:image/webp;base64,'+fs.readFileSync('data/ground.webp').toString('base64')))
console.log('page',Buffer.byteLength(page))
