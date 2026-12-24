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

def save_summary(bounds, data, folder=None):
    from datetime import datetime, timezone
    folder=folder or Path(__file__).resolve().parents[1]/'build'
    folder.mkdir(parents=True,exist_ok=True)
    name=datetime.now(timezone.utc).strftime('vworld-%Y%m%dT%H%M%S%fZ.json')
    with (folder/name).open('x',encoding='utf8') as f:
        json.dump(dict(bounds=bounds,layers=data),f,ensure_ascii=False,indent=2)
    return name

def run_once(secret, notify, folder=None):
    """One short-lived process. No work is scheduled after this window closes."""
    bbox=pilot_bbox()
    results={}
    try:
        os.environ['VWORLD_API_KEY']=secret.strip()
        for i,k in enumerate(LAYERS,1):
            notify(i,k)
            result=probe(k,bbox,os.environ.get('VWORLD_DOMAIN',''))
            results[k]=result
            if result['status'] not in ('ok','no_features_in_box'):
                break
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
    root.title('미니 익산  ·  브이월드 연결')
    root.resizable(False,False)
    bg='#f5f8f7'
    root.configure(bg=bg,padx=26,pady=22)
    def label(text,size=10,bold=False,color='#27413f'):
        widget=tk.Label(root,text=text,bg=bg,fg=color,justify='left',anchor='w',
                        font=('Malgun Gothic',size,'bold' if bold else 'normal'))
        widget.pack(fill='x',pady=4)
        return widget
    label('무왕로 × 하나로',17,True)
    label('브이월드 인증키를 아래 칸에 붙여넣으세요.  (Ctrl + V)')
    field=tk.Entry(root,show='●',exportselection=False,width=43,font=('Malgun Gothic',12),relief='solid',bd=1)
    field.pack(fill='x',ipady=7,pady=8)
    label('인증키는 브이월드 공식 서버(api.vworld.kr)에만 보냅니다.\n이 PC에는 키가 빠진 조회 결과 요약만 남습니다.',9)
    state=label('입력을 기다리고 있어요.',10,True)
    names=dict(zip(LAYERS,['도로','도로구간','건물','지적도','읍면동','하천','공원구역']))
    def worker(secret):
        try:
            data=run_once(secret,lambda i,k:q.put(('progress',f'{i} / {len(LAYERS)}   {names[k]} 조회 중…')))
            done=sum(r['status'] in ('ok','no_features_in_box') for r in data.values())
            if done==len(LAYERS):
                q.put(('end','조회 완료  ·  창을 닫고 채팅에 “조회했어”라고 알려주세요.'))
            else:
                k=next(reversed(data))
                q.put(('end',f'{names[k]} 조회 중단  ·  채팅에 “조회가 멈췄어”라고 알려주세요.'))
        except Exception:
            q.put(('end','저장 실패  ·  채팅에 “저장 실패”라고 알려주세요.'))
    def poll():
        while not q.empty():
            kind,msg=q.get_nowait()
            state.configure(text=msg)
            if kind=='end':
                button.configure(state='normal',text='닫기',command=root.destroy)
                return
        root.after(120,poll)
    def start():
        text=field.get().strip()
        if not text or any(c.isspace() for c in text) or len(text)>256 or '://' in text:
            state.configure(text='인증키만 복사해서 다시 붙여넣으세요.')
            field.delete(0,'end')
            return
        field.delete(0,'end')
        field.configure(state='disabled')
        button.configure(state='disabled',text='조회 중')
        root.unbind('<Return>')
        threading.Thread(target=worker,args=(text,),daemon=True).start()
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
    domain=os.environ.get('VWORLD_DOMAIN','')
    data={}
    for k in (LAYERS if args.layer=='all' else [args.layer]):
        result=probe(k,args.bbox,domain)
        data[k]=result
        if result['status'] not in ('ok','no_features_in_box'):break
    report=json.dumps(data,ensure_ascii=False,indent=2)
    print(report)
    if args.save_summary:
        name=save_summary(args.bbox,data)
        print('Saved build/'+name)
    return int(any(r['status'] not in ('ok','no_features_in_box') for r in data.values()))

if __name__=='__main__':raise SystemExit(main())
