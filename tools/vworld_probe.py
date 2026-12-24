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
PROJECT_URL='https://iksan-seasons.nearbyclove128.chatgpt.site/'
LAYERS={
    'roads':'LT_L_N3A0020000', 'addresses':'LT_L_SPRD', 'buildings':'LT_C_SPBD',
    'parcels':'LP_PA_CBND_BUBUN','emd':'LT_C_ADEMD_INFO',
    'rivers':'LT_C_WKMSTRM','park_zoning':'LT_C_UQ162'
}
NAMES=dict(zip(LAYERS,['도로','도로구간','건물','지적도','읍면동','하천','공원구역']))
COMPLETE={'ok','no_features_in_box'}
# Only the documented enumerations are safe to retain. The provider's error
# text can contain the entire submitted value, including an API key.
ERRORS={
    'INVALID_KEY':'등록되지 않은 키입니다. 인증키관리에서 키만 다시 복사하세요.',
    'INCORRECT_KEY':'인증 정보가 맞지 않습니다. 발급 시 등록한 서비스 URL을 확인하세요.',
    'UNAVAILABLE_KEY':'일시적으로 사용할 수 없는 키입니다. 사용 상태를 확인하세요.',
    'OVER_REQUEST_LIMIT':'오늘의 사용량 한도를 넘었습니다. 오늘은 다시 시도하지 마세요.',
    'PARAM_REQUIRED':'요청에 필요한 항목이 빠졌습니다.',
    'INVALID_TYPE':'요청 항목의 형식이 맞지 않습니다.',
    'INVALID_RANGE':'요청 항목이 허용 범위를 벗어났습니다.',
    'SYSTEM_ERROR':'브이월드 서버 오류입니다. 잠시 후 다시 시도하세요.',
    'UNKNOWN_ERROR':'브이월드가 원인을 알 수 없는 오류를 반환했습니다.'
}
PARAM_ERRORS={'PARAM_REQUIRED','INVALID_TYPE','INVALID_RANGE'}
FIELDS=('geomFilter','crs','size','page','data','domain','key','attribute','geometry','version','service','request','format','errorFormat')

def check_domain(domain):
    if not domain or len(domain)>512 or any(c.isspace() or ord(c)<32 for c in domain):
        raise ValueError('domain')
    p=urlsplit(domain)
    if (p.scheme not in ('https','http') or not p.hostname or '@' in p.netloc
            or p.query or p.fragment or '\\' in domain or not (p.port is None or p.port>0)):
        raise ValueError('domain')
    return domain

def failure(resp):
    result={'status':'service_rejected'}
    err=resp.get('error')
    if not isinstance(err,dict):return result
    code=str(err.get('code','')).strip().upper()
    if code in ERRORS:
        result['code']=code
        if code in PARAM_ERRORS:
            # Retain a known parameter name, never its value.
            message=str(err.get('text','')).lower()
            for field in FIELDS:
                if '<'+field.lower()+'>' in message:
                    result['field']=field
                    break
    return result

def explanation(result):
    code=result.get('code')
    if code in ERRORS:
        field=result.get('field')
        return ERRORS[code]+' ('+code+(' · '+field if field in FIELDS else '')+')'
    return {
        'timeout':'서버 응답 시간이 초과됐습니다.',
        'connection_failed':'브이월드 서버에 연결되지 않았습니다. 인터넷 연결을 확인하세요.',
        'invalid_domain':'인증키 발급 시 등록한 서비스 URL을 확인하세요.',
        'tls_failure':'브이월드 서버 보안 연결을 확인하지 못했습니다.',
        'http_failure':'브이월드 HTTP 오류 '+str(result.get('http','')),
        'response_too_large':'응답 용량이 커서 읽기를 중단했습니다.',
        'request_or_schema_error':'브이월드 응답 형식을 확인하지 못했습니다.',
        'missing_key':'인증키를 입력하세요.'
    }.get(result['status'],'브이월드에서 요청을 거절했습니다. 오류 코드는 확인되지 않았습니다.')

# The only default request is a 260 m square centred on the Iksan pilot.
def pilot_bbox():
    x,y=126.98575-357.65/90206.891734,35.962-379.10/110958.273136
    return (x-130/90206.891734,y-130/110958.273136,x+130/90206.891734,y+130/110958.273136)
def parameters(layer,bbox,domain):
    if layer not in LAYERS:raise ValueError('layer')
    a,b,c,d=bbox
    if not (124<=a<c<=132 and 33<=b<d<=39 and c-a<=.025 and d-b<=.025):
        raise ValueError('bounds')
    opts=dict(service='data',version='2.0',request='GetFeature',format='json',errorFormat='json',crs='EPSG:4326',
              data=LAYERS[layer],size=1000,page=1,geometry='true',attribute='true',
              geomFilter='BOX('+','.join(f'{x:.8f}' for x in bbox)+')')
    opts['domain']=check_domain(domain or PROJECT_URL)
    return opts

def number(x):
    try:
        n=float(x)
        if math.isfinite(n) and n>0:return n
    except (TypeError,ValueError):pass
    return None

def spatial_report(layer,features,bbox):
    # The Windows launcher uses Python isolated mode. Load the sibling module
    # explicitly, without enabling untrusted imports from the working directory.
    import importlib.util
    try:
        path=Path(__file__).with_name('vworld_compare.py')
        spec=importlib.util.spec_from_file_location('vworld_compare',path)
        module=importlib.util.module_from_spec(spec)
        spec.loader.exec_module(module)
        return module.compare(layer,features,bbox)
    except ImportError:return {'status':'needs_geo_packages'}
    except Exception:return {'status':'comparison_failed'}

def summarize(layer,payload,bbox=None):
    resp=payload.get('response',{})
    status=resp.get('status')
    if status=='NOT_FOUND':return {'status':'no_features_in_box'}
    if status!='OK':return failure(resp)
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
    if bbox and fs and layer in ('roads','addresses','buildings'):
        out['comparison']=spatial_report(layer,fs,bbox)
    return out

def probe(layer,bbox,domain,connection=http.client.HTTPSConnection):
    key=os.environ.get('VWORLD_API_KEY','').strip()
    if not key:return {'status':'missing_key'}
    conn=None
    try:
        try:check_domain(domain or PROJECT_URL)
        except ValueError:return {'status':'invalid_domain'}
        query=parameters(layer,bbox,domain)
        # Fixed TLS peer, no proxy auto-discovery or redirects. No verbose HTTP mode.
        conn=connection(HOST,timeout=12,context=ssl.create_default_context())
        conn.set_debuglevel(0)
        conn.request('GET',ENDPOINT+'?'+urlencode(dict(query,key=key)),headers={'Accept':'application/json'})
        res=conn.getresponse()
        if res.status!=200:
            error={'status':'http_failure','http':int(res.status)}
            if 400<=res.status<=599:
                try:
                    details=failure(json.loads(res.read(65536))['response'])
                    if 'code' in details:error.update(code=details['code'])
                except Exception:pass
            return error
        raw=res.read(16_777_217)
        if len(raw)>16_777_216:return {'status':'response_too_large'}
        return summarize(layer,json.loads(raw),bbox)
    except TimeoutError:return {'status':'timeout'}
    except ssl.SSLError:return {'status':'tls_failure'}
    except OSError:return {'status':'connection_failed'}
    except Exception:
        # Even a TLS/network exception can contain the full query string.
        return {'status':'request_or_schema_error'}
    finally:
        if conn is not None:
            try:conn.close()
            except Exception:pass

def save_summary(bounds, data, folder=None):
    from datetime import datetime, timezone
    folder=folder or Path(__file__).resolve().parents[1]/'build'
    folder.mkdir(parents=True,exist_ok=True)
    name=datetime.now(timezone.utc).strftime('vworld-%Y%m%dT%H%M%S%fZ.json')
    with (folder/name).open('x',encoding='utf8') as f:
        json.dump(dict(bounds=bounds,layers=data),f,ensure_ascii=False,indent=2)
    return name

def collect(keys,bbox,domain,notify):
    results={}
    for i,k in enumerate(keys,1):
        notify(i,k)
        result=probe(k,bbox,domain)
        results[k]=result
        if result['status'] in COMPLETE:continue
        # A dataset-specific rejection shouldn't hide unrelated layers. Never
        # retry a denied credential, an unknown error, or a rate limit.
        if (result['status']=='service_rejected' and result.get('code') in PARAM_ERRORS
                and result.get('field')=='data'):continue
        break
    return results

def run_once(secret, notify, folder=None, domain=None):
    """One short-lived process. No work is scheduled after this window closes."""
    bbox=pilot_bbox()
    try:
        os.environ['VWORLD_API_KEY']=secret.strip()
        address=domain if domain is not None else os.environ.get('VWORLD_DOMAIN') or PROJECT_URL
        results=collect(LAYERS,bbox,address,notify)
    finally:
        os.environ.pop('VWORLD_API_KEY',None)
    save_summary(bbox,results,folder)
    return results

def window():
    import tkinter as tk
    import threading
    import queue
    q=queue.Queue()
    root=tk.Tk()
    root.title('미니 익산  ·  브이월드 좌표 대조')
    root.resizable(False,False)
    bg='#f5f8f7'
    root.configure(bg=bg,padx=26,pady=22)
    def label(text,size=10,bold=False,color='#27413f'):
        widget=tk.Label(root,text=text,bg=bg,fg=color,justify='left',anchor='w',
                        font=('Malgun Gothic',size,'bold' if bold else 'normal'))
        widget.pack(fill='x',pady=4)
        return widget
    label('무왕로 × 하나로',17,True)
    label('인증키를 아래 칸에 붙여넣으세요.  (Ctrl + V)',11,True)
    field=tk.Entry(root,show='●',exportselection=False,width=43,font=('Malgun Gothic',12),relief='solid',bd=1)
    field.pack(fill='x',ipady=7,pady=8)
    label('발급 시 등록한 서비스 URL  ·  주소가 다를 때만 수정하세요.',9)
    address=tk.Entry(root,exportselection=False,width=52,font=('Malgun Gothic',10),relief='solid',bd=1)
    initial=os.environ.get('VWORLD_DOMAIN') or PROJECT_URL
    try:check_domain(initial)
    except ValueError:initial=PROJECT_URL
    address.insert(0,initial)
    address.pack(fill='x',ipady=5,pady=(1,7))
    label('인증키는 브이월드 공식 서버(api.vworld.kr)에만 보냅니다.\n이 PC에 도로·건물 대조 결과만 남기고 키와 원본 도형은 저장하지 않습니다.',9)
    state=label('입력을 기다리고 있어요.',10,True)
    state.configure(wraplength=435)
    def worker(secret,domain):
        try:
            data=run_once(secret,lambda i,k:q.put(('progress',f'{i} / {len(LAYERS)}   {NAMES[k]} 조회 중…')),domain=domain)
            q.put(('result',data))
        except Exception:
            q.put(('failed','결과 요약을 저장할 수 없습니다.'))
    def poll():
        while not q.empty():
            kind,msg=q.get_nowait()
            if kind=='progress':
                state.configure(text=msg)
                continue
            if kind=='result':
                bad=[k for k in msg if msg[k]['status'] not in COMPLETE]
                if not bad:
                    count=sum(r['status']=='ok' for r in msg.values())
                    state.configure(text=f'조회 완료  ·  자료 있음 {count}종, 검색 범위 내 없음 {len(msg)-count}종\n창을 닫고 채팅에 “조회했어”라고 알려주세요.')
                    button.configure(state='normal',text='닫기',command=root.destroy)
                    return
                k=bad[-1]
                result=msg[k]
                msg=f'{NAMES[k]} 조회 오류\n'+explanation(result)
                if result.get('code')=='OVER_REQUEST_LIMIT' or result.get('http')==429:
                    state.configure(text=msg,fg='#9b3215')
                    button.configure(state='normal',text='닫기',command=root.destroy)
                    return
            state.configure(text=msg+'\n키는 보내지 말고 채팅에 “다시 확인해줘”라고 알려주세요.',fg='#9b3215')
            field.configure(state='normal')
            address.configure(state='normal')
            button.configure(state='normal',text='다시 조회')
            field.focus_set()
            root.bind('<Return>',lambda e:start())
            return
        root.after(120,poll)
    def start():
        try:domain=check_domain(address.get().strip())
        except ValueError:
            state.configure(text='서비스 URL은 https:// 또는 http://로 시작하는 주소를 넣으세요.')
            return
        text=field.get().strip()
        if not text or any(c.isspace() for c in text) or len(text)>256 or '://' in text:
            state.configure(text='인증키만 복사해서 다시 붙여넣으세요.')
            field.delete(0,'end')
            return
        field.delete(0,'end')
        field.configure(state='disabled')
        address.configure(state='disabled')
        state.configure(text='브이월드에 연결하고 있습니다.',fg='#27413f')
        button.configure(state='disabled',text='조회 중')
        root.unbind('<Return>')
        threading.Thread(target=worker,args=(text,domain),daemon=True).start()
        root.after(100,poll)
    button=tk.Button(root,text='조회 시작',command=start,bg='#07685d',fg='white',
                     relief='flat',font=('Malgun Gothic',11,'bold'),pady=8)
    button.pack(fill='x',pady=(8,0))
    root.bind('<Return>',lambda e:start())
    field.focus_set()
    root.mainloop()
    return 0

def main():
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('--window',action='store_true',help='Open the local Korean key entry window')
    cli.add_argument('--layer',choices=[*LAYERS,'all'],default='roads')
    cli.add_argument('--bbox',nargs=4,type=float,default=pilot_bbox(),metavar=('W','S','E','N'))
    cli.add_argument('--save-summary',action='store_true',help='Write a new aggregate report in build/ without raw features')
    args=cli.parse_args()
    if args.window:return window()
    domain=os.environ.get('VWORLD_DOMAIN') or PROJECT_URL
    data=collect(LAYERS if args.layer=='all' else [args.layer],args.bbox,domain,lambda i,k:None)
    report=json.dumps(data,ensure_ascii=False,indent=2)
    print(report)
    if args.save_summary:
        name=save_summary(args.bbox,data)
        print('Saved build/'+name)
    return int(any(r['status'] not in COMPLETE for r in data.values()))

if __name__=='__main__':raise SystemExit(main())
