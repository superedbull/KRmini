"""No network or live credentials required."""
import json
import os
import tempfile
from pathlib import Path
from unittest import TestCase,main
from unittest.mock import patch
from urllib.parse import parse_qs,urlsplit
import vworld_probe as v

class Fixture:
    requests=[]
    status=200
    def __init__(self,host,**opts):
        assert host=='api.vworld.kr' and opts['context'].check_hostname
    def set_debuglevel(self,n):assert n==0
    def request(self,method,uri,headers):
        assert method=='GET'
        self.requests.append(uri)
    def getresponse(self):return self
    def read(self,n):
        return json.dumps({'response':{'status':'OK','record':{'total':'2'},'result':{'featureCollection':{'features':[
            {'geometry':{'type':'LineString'},'properties':{'rdnm':'무왕로','rdln':'6','rvwd':'20.7','memo':'never-print-me'}}]}}}}).encode()
    def close(self):pass

@patch.dict(os.environ,{'VWORLD_API_KEY':'never-print-me'})
class TestProbe(TestCase):
    def call(self,kind=Fixture):return v.probe('roads',v.pilot_bbox(),'',kind)
    def test_missing(self):
        del os.environ['VWORLD_API_KEY']
        self.assertEqual(self.call(),{'status':'missing_key'})
    def test_params(self):
        out=self.call();s=parse_qs(urlsplit(Fixture.requests[-1]).query)
        self.assertEqual(s['data'],['LT_L_N3A0020000'])
        self.assertEqual(s['domain'],[v.PROJECT_URL])
        self.assertEqual(s['errorFormat'],['json'])
        self.assertTrue(s['geomFilter'][0].startswith('BOX(126.'))
        self.assertEqual(out['무왕로']['lane_width_pairs'],[(6,20.7)])
        self.assertTrue(out['truncated']);self.assertNotIn('never-print-me',str(out))
    def test_no_redirect(self):
        class Redirect(Fixture):status=307
        self.assertEqual(self.call(Redirect),{'status':'http_failure','http':307})
    def test_redact(self):
        class Failure(Fixture):
            def request(self,method,uri,headers):raise OSError(uri)
        self.assertEqual(self.call(Failure),{'status':'connection_failed'})
        self.assertEqual(v.summarize('roads',{'response':{'status':'ERROR','message':'never-print-me'}}),{'status':'service_rejected'})
    def test_filter(self):
        with self.assertRaises(ValueError):v.parameters('roads',(-1,-1,1,1),'')
        with self.assertRaises(ValueError):v.parameters('roads',v.pilot_bbox(),'https://user:pwd@invalid/')
        for s in ['https://site/?key=never-print-me','https://example.org:wrong','https://a#b','https://a b']:
            with self.assertRaises(ValueError):v.check_domain(s)
        self.assertEqual(v.parameters('roads',v.pilot_bbox(),'http://localhost:8080')['domain'],'http://localhost:8080')
    def test_safe_rejection(self):
        for code in v.ERRORS:
            err={'code':code,'text':'<key> never-print-me','url':'https://never-print-me'}
            data=v.summarize('roads',{'response':{'status':'ERROR','error':err}})
            self.assertEqual(data['code'],code)
            self.assertNotIn('never-print-me',json.dumps(data)+v.explanation(data))
        self.assertEqual(v.failure({'error':{'code':'never-print-me','text':'<key>'}}),{'status':'service_rejected'})
    def test_http_code(self):
        class Bad(Fixture):
            status=403
            def read(self,n):
                return b'{"response":{"status":"ERROR","error":{"code":"INCORRECT_KEY","text":"never-print-me"}}}'
        self.assertEqual(self.call(Bad),{'status':'http_failure','http':403,'code':'INCORRECT_KEY'})
    def test_stops_after_auth_error(self):
        with tempfile.TemporaryDirectory() as tmp:
            error=v.failure({'error':{'code':'INCORRECT_KEY','text':'never-print-me'}})
            with patch.object(v,'probe',return_value=error) as call:
                result=v.run_once('never-print-me',lambda i,k:None,Path(tmp),domain='https://example.org/')
                call.assert_called_once_with('roads',v.pilot_bbox(),'https://example.org/')
                self.assertEqual(list(result),['roads'])
            report=next(Path(tmp).glob('*.json')).read_text('utf8')
            self.assertNotIn('never-print-me',report)
            self.assertNotIn('example.org',report)
            self.assertIn('INCORRECT_KEY',report)
    def test_layer_specific_error(self):
        fail=v.failure({'error':{'code':'INVALID_RANGE','text':'<data> never-print-me'}})
        self.assertEqual(fail['field'],'data')
        with patch.object(v,'probe',side_effect=[fail,{'status':'ok'},{'status':'timeout'}]):
            data=v.collect(v.LAYERS,v.pilot_bbox(),v.PROJECT_URL,lambda i,k:None)
        self.assertEqual(list(data),['roads','addresses','buildings'])
    def test_window_session(self):
        with tempfile.TemporaryDirectory() as tmp:
            folder=Path(tmp)
            with patch.object(v,'probe',return_value={'status':'ok','sample':1}):
                result=v.run_once('never-print-me',lambda i,k:None,folder)
            self.assertEqual(len(result),7)
            self.assertNotIn('VWORLD_API_KEY',os.environ)
            self.assertNotIn('never-print-me',next(folder.glob('*.json')).read_text('utf8'))
            with patch.object(v,'probe',side_effect=OSError()):
                with self.assertRaises(OSError):v.run_once('never-print-me',lambda i,k:None,folder)
            self.assertNotIn('VWORLD_API_KEY',os.environ)
if __name__=='__main__':main()
