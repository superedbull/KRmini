"""Stage the self-contained map exports next to the portal. Run with the path of the Iksan dist/ and the directory of Gangwon builds."""
from pathlib import Path
from ui_patch import adapt
from detail import stage
import base64, shutil, sys, re, zlib
out=Path(__file__).parent/'dist'/'maps'
iksan, gangwon = map(Path,sys.argv[1:])
out.mkdir(exist_ok=True)
for name in ('ground.webp','iksan-32.png','iksan.svg','iksan-touch.png','favicon.ico'):
    shutil.copy2(iksan/name,out/name)
for name in ('cityhall-front.html','cityhall-council.html'):
    (out/name).write_text((iksan/name).read_text().replace('href="./"','href="iksan.html"'))
regions=('iksan',) if gangwon==Path('--iksan-only') else ('iksan','sokcho','yangyang','hajodae','ganseong','geojin','inje','yongdae')
for name in regions:
    original=(iksan/'index.html' if name=='iksan' else gangwon/(name+'.html')).read_text()
    src,tail=original.split('<script>')
    engine,end=tail.split('</script>')
    assert 'id="status"' in src and "$('status').hidden=true" in engine
    assert not re.search(r'VWORLD_KEY\s*=\s*["\x27][^"\x27]',engine)
    if name!='iksan':
        texture=re.search('id="texture" alt="" src="(data:image/webp;base64,([^"]+))"',src)
        assert texture
        (out/(name+'.webp')).write_bytes(base64.b64decode(texture[2]))
        src=src.replace(texture[1],name+'.webp')
    old='<span class="small desktop">동네 산책</span><div class="grow"></div>'
    assert src.count(old)==1
    src=src.replace(old,'''<div class="grow"></div><button id="mk-switch" aria-haspopup="dialog"><svg aria-hidden="true" viewBox="0 0 24 24"><path d="M3 3h7v7H3ZM14 3h7v7h-7ZM3 14h7v7H3ZM14 14h7v7h-7Z"/></svg>도시 선택</button>''')
    src=src.replace('<h1 class="brand">','<h1 class="brand"><a href="../" title="미니 코리아 첫 화면">').replace('</h1>','</a></h1>',1)
    src=src.replace('</head>', '''<link rel="stylesheet" href="../assets/journey.css">
<link rel="preload" as="font" type="font/woff" href="../assets/serif.woff" crossorigin>
<link rel="preload" as="image" href="../assets/''' + {'ganseong':'goseong','geojin':'goseong','hajodae':'yangyang','yongdae':'inje'}.get(name,name) + '''-sm.webp">
</head>''')
    src=src.replace('<body>', '<body data-place="'+name+'">')
    # Retain legacy status element for the engine and surface failure even on cached image errors.
    engine=engine.replace('else {groundImg.onload=boot;',"""else if(groundImg.complete && !groundImg.naturalWidth){$('loading').textContent='지도 로드 실패'}
else {groundImg.onload=boot;""")
    src,engine=adapt(name,src,engine)
    src,engine=stage.adapt(name,src,engine)
    js = name+'.js'
    (out/js).write_text(engine)
    if name in stage.views:
        js += f'?v={zlib.crc32(engine.encode()):08x}'
    (out/(name+'.html')).write_text(src+'<script src="../assets/journey.js"></script>\n<script src="../assets/city.js"></script>\n<script defer id="mk-engine" src="'+js+'"></script>'+end)
    print(name,len(src),len(engine))
