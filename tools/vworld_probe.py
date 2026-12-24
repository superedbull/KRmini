"""Read-only, server-side VWorld Data 2.0 probe. Never persist URLs, keys or raw features."""
import argparse
import http.client
import json
import math
import os
from pathlib import Path
import ssl
from urllib.parse import urlencode, urlsplit

HOST='api.vworld.kr'
ENDPOINT='/req/data'
LAYERS={
    'roads':'LT_L_N3A0020000', 'addresses':'LT_L_SPRD', 'buildings':'LT_C_SPBD',
    'parcels':'LP_PA_CBND_BUBUN','emd':'LT_C_ADEMD_INFO',
    'rivers':'LT_C_WKMSTRM','park_zoning':'LT_C_UQ162'
}
# The only default request is a 260 m square centred on the Iksan pilot.
def pilot_bbox():
    x,y=126.98575-357.65/90206.891734,35.962-379.10/110958.273136
    return (x-130/90206.891734,y-130/110958.273136,x+130/90206.891734,y+130/110958.273136)
def parameters(layer,bbox,domain):
    if layer not in LAYERS:raise ValueError('layer')
    a,b,c,d=bbox
    if not (124<=a<c<=132 and 33<=b<d<=39 and c-a<=.025 and d-b<=.025):
        raise ValueError('bounds')
    opts=dict(service='data',version='2.0',request='GetFeature',format='json',crs='EPSG:4326',
              data=LAYERS[layer],size=1000,page=1,geometry='true',attribute='true',
              geomFilter='BOX('+','.join(f'{x:.8f}' for x in bbox)+')')
    if domain:
        p=urlsplit(domain)
        if p.scheme not in ('https','http') or not p.hostname or p.password or p.username or p.query or p.fragment:
            raise ValueError('domain')
        opts['domain']=domain
    return opts

def number(x):
    try:
        n=float(x)
        if math.isfinite(n) and n>0:return n
    except (TypeError,ValueError):pass
    return None

def summarize(layer,payload):
    resp=payload.get('response',{})
    status=resp.get('status')
    if status=='NOT_FOUND':return {'status':'no_features_in_box'}
    if status!='OK':return {'status':'service_rejected'}
    fs=resp['result']['featureCollection']['features']
    if not isinstance(fs,list) or len(fs)>1000:raise ValueError('schema')
    total=int(resp.get('record',{}).get('total',len(fs)))
    rows=[{k.lower():v for k,v in (f.get('properties') or {}).items()} for f in fs]
    out={'status':'ok','sample':len(rows),'reported_total':total,'truncated':total>len(rows),
         'geometries':sum(bool(f.get('geometry')) for f in fs)}
    for k in ('rdln','rvwd','gro_flo_co'):
        vals=[n for r in rows if (n:=number(r.get(k))) is not None]
        if vals:out[k]={'count':len(vals),'min':min(vals),'max':max(vals)}
    if layer=='roads':
        # An aggregate value is not proof of which side of a divided road it measures.
        for street in ['무왕로','하나로']:
            match=[r for r in rows if r.get('rdnm')==street]
            out[street]={'hits':len(match),'lane_width_pairs':sorted(set(
                (a,b) for r in match if (a:=number(r.get('rdln'))) and (b:=number(r.get('rvwd')))))}
    return out

def probe(layer,bbox,domain,connection=http.client.HTTPSConnection):
    key=os.environ.get('VWORLD_API_KEY','').strip()
    if not key:return {'status':'missing_key'}
    conn=None
    try:
        query=parameters(layer,bbox,domain)
        # Fixed TLS peer, no proxy auto-discovery or redirects. No verbose HTTP mode.
        conn=connection(HOST,timeout=12,context=ssl.create_default_context())
        conn.set_debuglevel(0)
        conn.request('GET',ENDPOINT+'?'+urlencode(dict(query,key=key)),headers={'Accept':'application/json'})
        res=conn.getresponse()
        if res.status!=200:return {'status':'http_failure','http':int(res.status)}
        raw=res.read(16_777_217)
        if len(raw)>16_777_216:return {'status':'response_too_large'}
        return summarize(layer,json.loads(raw))
    except Exception:
        # Even a TLS/network exception can contain the full query string.
        return {'status':'request_or_schema_error'}
    finally:
        if conn is not None:
            try:conn.close()
            except Exception:pass

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--layer',choices=[*LAYERS,'all'],default='roads')
    cli.add_argument('--bbox',nargs=4,type=float,default=pilot_bbox(),metavar=('W','S','E','N'))
    cli.add_argument('--save-summary',action='store_true',help='Write a new aggregate report in build/ without raw features')
    args=cli.parse_args()
    domain=os.environ.get('VWORLD_DOMAIN','')
    data={}
    for k in (LAYERS if args.layer=='all' else [args.layer]):
        result=probe(k,args.bbox,domain)
        data[k]=result
        if result['status'] not in ('ok','no_features_in_box'):break
    report=json.dumps(data,ensure_ascii=False,indent=2)
    print(report)
    if args.save_summary:
        from datetime import datetime, timezone
        folder=Path(__file__).resolve().parents[1]/'build'
        folder.mkdir(parents=True,exist_ok=True)
        name=datetime.now(timezone.utc).strftime('vworld-%Y%m%dT%H%M%S%fZ.json')
        with (folder/name).open('x',encoding='utf8') as f:
            json.dump(dict(bounds=args.bbox,layers=data),f,ensure_ascii=False,indent=2)
        print('Saved build/'+name)
    return int(any(r['status'] not in ('ok','no_features_in_box') for r in data.values()))

if __name__=='__main__':raise SystemExit(main())
