"""Split an official AL_D010_52 archive into portable shapefile sets, without reprojecting."""
import sys, json, hashlib, zipfile, struct, tempfile
from pathlib import Path


CITIES = {"52111":"전주시 완산구","52113":"전주시 덕진구","52130":"군산시","52140":"익산시","52180":"정읍시","52190":"남원시","52210":"김제시","52710":"완주군","52720":"진안군","52730":"무주군","52740":"장수군","52750":"임실군","52770":"순창군","52790":"고창군","52800":"부안군"}
SOURCE='국토교통부 GIS건물통합정보 (공공누리 제1유형) https://www.data.go.kr/data/15083092/fileData.do'

def sha(path):
    with open(path,'rb') as f:
        return hashlib.file_digest(f,'sha256').hexdigest()

def build(archive,target):
    if (target/'index.json').exists() or any(target.glob('AL_D010_*.zip')):
        raise FileExistsError("Choose a new output directory to protect existing datasets")
    target.mkdir(exist_ok=True,parents=True)
    assert archive.stem.startswith('AL_D010_52_')
    name=archive.stem+'.'
    catalog={'source':SOURCE,'input':archive.name,'sha256':sha(archive),'areas':[]}
    with tempfile.TemporaryDirectory() as tmp, zipfile.ZipFile(archive) as src:
        with src.open(name+'dbf') as db,src.open(name+'shp') as shp:
            prj=src.read(name+'prj')
            assert b'5186' in prj
            head=shp.read(100)
            assert struct.unpack_from('<i',head,32)[0]==5
            dbh=db.read(32)
            count,hlen,width=struct.unpack_from('<IHH',dbh,4)
            dbh+=db.read(hlen-32)
            offset=1+sum(dbh[48:48+32*3:32])
            assert dbh[32+32*3:34+32*3]==b'A3'
            areas={}
            for index in range(count):
                row=db.read(width)
                assert len(row)==width and row[0]!=42
                city=row[offset:offset+5].decode('ascii')
                if city not in CITIES: raise ValueError((index,city))
                _,size=struct.unpack('>II',shp.read(8))
                geom=shp.read(2*size)
                if city in ('52130','52140','52180'):
                    city += '_urban' if row[offset+5:offset+6]==b'1' else '_county'
                if city not in areas:
                    files=[(Path(tmp)/(city+'.'+ext)).open('wb+') for ext in ('shp','shx','dbf')]
                    for f,h in zip(files,[head,head,dbh]):f.write(h)
                    areas[city]=[files,0,[float('inf')]*2+[-float('inf')]*2]
                files,n,box=areas[city]
                if struct.unpack_from('<i',geom)[0]==5:
                    bounds=struct.unpack_from('<4d',geom,4)
                    for j in range(4):box[j]=(min if j<2 else max)(bounds[j],box[j])
                s,x,d=files
                x.write(struct.pack('>II',s.tell()//2,size))
                s.write(struct.pack('>II',n+1,size));s.write(geom);d.write(row)
                areas[city][1]+=1
            assert not shp.read(1)
            catalog['records']=count
        for city,(files,n,box) in sorted(areas.items()):
            base='AL_D010_'+city+'_'+archive.stem.split('_')[-1]
            out=target/(base+'.zip')
            for f in files[:2]:
                size=f.tell()
                f.seek(24);f.write(struct.pack('>i',size//2));f.seek(36);f.write(struct.pack('<4d',*box))
            d=files[2];d.write(b'\x1a');d.seek(4);d.write(struct.pack('<I',n))
            with zipfile.ZipFile(out,'w',zipfile.ZIP_DEFLATED,compresslevel=6) as z:
                for f,ext in zip(files,['shp','shx','dbf']):
                    f.close()
                    z.write(f.name,base+'.'+ext)
                z.writestr(base+'.prj',prj)
                z.writestr(base+'.cpg','CP949')
                z.writestr('SOURCE.txt',SOURCE+'\n'+archive.name+' → '+(CITIES[city[:5]]+('_urban' in city and ' 동 지역' or '_county' in city and ' 읍면 지역' or ''))+' 행정구역 분리, 좌표 및 속성 유지. EPSG:5186\n')
            catalog['areas'].append(dict(code=city,name=(CITIES[city[:5]]+('_urban' in city and ' 동 지역' or '_county' in city and ' 읍면 지역' or '')),file=out.name,count=n,bytes=out.stat().st_size,sha256=sha(out)))
            print(city,n,out.stat().st_size,flush=True)
        assert sum(x['count'] for x in catalog['areas'])==count
        (target/'index.json').write_text(json.dumps(catalog,ensure_ascii=False,indent=2)+'\n',encoding='utf8')

if __name__=='__main__':
    build(Path(sys.argv[1]),Path(sys.argv[2] if len(sys.argv)>2 else 'build/jeonbuk'))
