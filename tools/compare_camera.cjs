// Local-only test pair. Both sources are existing build outputs.
// gitignored v38-stable is a snapshot of the site's previous public engine.
const fs=require('node:fs'),http=require('node:http'),path=require('node:path'),assert=require('node:assert/strict')
const root=path.resolve(__dirname,'..')
const read=f=>fs.readFileSync(path.join(root,f))
const screen=read('web/benchmark.js').toString()
let old=read('build/v38-stable/dist/index.html').toString()
const current=read('web/dist/index.html')
const anchor='let dirty=true,renderer',sizing='for(let el of [back,world,overlay])',ready="$('status').hidden=true"
for(const v of [anchor,sizing,ready])assert(old.includes(v))
old=old.replace(anchor,()=>screen+'\n'+anchor)
 .replace(sizing,()=> 'if(testMode==="fhd"){width=1920;heightPx=1080;dpr=1}\n '+sizing)
 .replace(ready,()=>ready+'\n  if(testing){timeCamera();return}')
new Function(old.split('<script>')[1].split('</script>')[0])
const pages=new Map([['/before',old],['/after',current]])
for(const name of ['ground.webp','iksan-32.png','iksan-touch.png','iksan.svg','favicon.ico']){
 const data=read('web/dist/'+name)
 assert(data.equals(read('build/v38-stable/dist/'+name)))
 pages.set('/'+name,data)
}
const types={'.webp':'image/webp','.png':'image/png','.svg':'image/svg+xml','.ico':'image/x-icon'}
const host='127.0.0.1'
const server=http.createServer((req,res)=>{
 const url=req.url.split('?')[0]
 if(req.method!=='GET'||!pages.has(url)||req.headers.host!==host+':'+server.address().port){res.writeHead(404);res.end();return}
 res.writeHead(200,{'Content-Type':types[path.extname(url)]||'text/html; charset=utf-8','Cache-Control':'no-store','Cross-Origin-Resource-Policy':'same-origin'})
 res.end(pages.get(url))
})
server.listen(0,host,()=>{for(const v of ['before','after'])console.log('http://'+host+':'+server.address().port+'/'+v+'?benchmark=fhd')})
setTimeout(()=>{server.close();server.closeAllConnections()},20*60*1000)
process.stdin.on('data',()=>{server.close();server.closeAllConnections();process.exit()})
