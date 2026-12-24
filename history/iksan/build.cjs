const fs=require('node:fs')
let app=['map','mesh','places','renderer','offline','app'].map(name=>fs.readFileSync(name+'.js','utf8')).join('\n')
new Function(app)
fs.writeFileSync('dist/index.html',fs.readFileSync('template.html','utf8').replace('/*APP*/',()=>app))
