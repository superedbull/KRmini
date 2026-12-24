const fs=require('node:fs')
const read=p=>fs.readFileSync(p,'utf8')
const js=['urban','engine','cpu','model','search','overlay','controls'].map(f=>read(f+'.js')).join('\n')
const code="(function(){'use strict';\nconst D="+read('../work/district.json')+',S='+read('../work/stores.json')+',TREES='+read('../work/trees.json')+';\n'+js+'\n})();'
new Function(code)
if(code.includes('</script>'))throw Error('escape')
const html=read('template.html').replace('{{texture}}',()=>fs.readFileSync('../work/ground.png').toString('base64')).replace('{{code}}',()=>code)
fs.writeFileSync('dist/index.html',html)
console.log('HTML',Buffer.byteLength(html))
