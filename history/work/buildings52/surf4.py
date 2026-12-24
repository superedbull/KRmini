from pathlib import Path
src=Path('../../buildings52/ground3.py').read_text('utf8')
code=src.split('# A lawn tint')[0]
exec(code)
p.end()
s2=np.load('../../eodata4.npz');vi=s2['ndvi'];rgb=s2['tc']
def grids(field):
 field=np.array(field,order='C',dtype=np.float32)
 u=np.interp(np.arange(4096),np.linspace(0,4095,510),np.arange(510));x=u.astype(int);f=(u-x).astype('f')
 row=field[:,x]*(1-f)+field[:,np.minimum(x+1,509)]*f
 v=np.linspace(0,449,4096);y=v.astype(int);g=(v-y).astype('f')[:,None]
 return row[y,:]*(1-g)+row[np.minimum(y+1,449),:]*g
cover=grids(np.clip((vi-.28)*2.15,0,1))
pix=np.frombuffer(im.bits(),np.uint8).reshape(size,size,4)
rng=np.random.default_rng(822)
grain=rng.normal(size=(size,size)).astype('f')*1.65
for j in range(3):
 v=pix[:,:,j].astype('f');v=v*.84+.16*grids(rgb[j]*.68+56)
 pix[:,:,j]=np.clip(v*(1-.64*cover)+np.array([119,170,93])[j]*cover*.64+grain,0,255)
p=QPainter(im);p.setRenderHint(QPainter.Antialiasing);p.translate(size/2,size/2);p.scale(size/(2*d['w']),size/(2*d['h']))
exec(src[src.index('# A lawn tint'):src.index('random.shuffle(trees)')])
random.shuffle(trees)
t2=[]
for _ in range(15000):
 x=random.uniform(-d['w'],d['w']);z=random.uniform(-d['h'],d['h'])
 n=vi[min(449,int((z/d['h']+1)*225)),min(509,int((x/d['w']+1)*255))]
 if n<.52 or abs(z)>1350 or abs(x)>1830:continue
 if len(index.query(Point(x,z),predicate='dwithin',distance=2.7)):continue
 t2.append([round(x,1),round(z,1),round(random.uniform(1.6,3.2),1)])
print('NDVI tree candidates',len(t2))
w.joinpath('trees.json').write_text(json.dumps(trees[:4900]+t2[:1800],separators=(',',':')))
for b in d['buildings']:poly(b[8][:b[13]*2],'989e96','9faea4',1.4)
p.end()
assert im.save(str(w/'ground.webp'),'WEBP',94)
im=QImage(str(w/'ground.webp')).convertToFormat(QImage.Format_RGBA8888)
Path('../../surface4.rgba').write_bytes(im.constBits().tobytes())
print('surface',w.joinpath('ground.webp').stat().st_size)
