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
class TestComparison(TestCase):
    @classmethod
    def setUpClass(cls):
        import vworld_compare as compare
        cls.city=json.loads(compare.SCENE.read_text('utf8'))
    def ll(self,coords):
        d=self.city
        return [[d['lon']+x/d['dx'],d['lat']-z/d['dy']] for x,z in zip(coords[::2],coords[1::2])]
    def test_unnamed_crossing_and_parallel_lines(self):
        features=[]
        for index in (0,1130,1130):
            _,name,xz,n,*_=self.city['roads'][index]
            pts=self.ll(xz)
            if len(features)==2:pts=[[x,y+.000045] for x,y in pts]
            features.append({'geometry':{'type':'LineString','coordinates':pts},
                             'properties':{'rdnm':'','rdln':n,'rvwd':n*3.2,'memo':'never-print-me'}})
        result=v.spatial_report('roads',features,v.pilot_bbox())
        self.assertEqual(result['status'],'review_only')
        for key,arm in result['arms'].items():
            self.assertEqual(len(arm),6)
            for sample in arm:
                matched=sample['near'][0]
                self.assertFalse(matched['name_match'])
                self.assertEqual(matched['offset_m'],0)
                self.assertEqual(matched['lanes'],6 if key in ('west','east') else 8)
                if key in ('west','east'):self.assertEqual(sample['candidates'],2)
        self.assertNotIn('coordinates',json.dumps(result))
        self.assertNotIn('never-print-me',json.dumps(result))
    def test_ambiguous_road_skipped_and_unique_footprints_counted_once(self):
        import vworld_compare as compare
        one={'candidates':1,'m':60,'near':[{'offset_m':0,'width_m':120}]}
        arms={'west':[one,one,{'candidates':2},{'candidates':0}]}
        first=compare.width_check(self.city,{'west':[one]})
        result=compare.width_check(self.city,arms)
        self.assertEqual(result['tested'],2)
        self.assertGreater(first['scene_center_hits'],0)
        self.assertEqual(first['scene_center_hits'],result['scene_center_hits'])
        self.assertEqual(result['scene_center_hits'],result['source_center_hits'])
    def test_building_pair_and_duplicate(self):
        row=self.city['buildings'][7334]
        ring=self.ll(row[8][:row[13]*2])
        feature={'geometry':{'type':'Polygon','coordinates':[ring+[ring[0]]]},
                 'properties':{'gro_flo_co':row[5]+1,'unrelated':'never-print-me'}}
        result=v.spatial_report('buildings',[feature,feature],v.pilot_bbox())
        self.assertEqual(result['status'],'review_only')
        self.assertEqual(result['matched'],1)
        self.assertEqual(result['matches'][0]['scene_id'],7334)
        self.assertEqual(result['matches'][0]['iou'],1)
        self.assertEqual(result['level_differences'][0]['level_delta'],-1)
        self.assertTrue(result['check_source'][0]['overlaps_existing'])
        self.assertNotIn('coordinates',json.dumps(result))
        self.assertNotIn('never-print-me',json.dumps(result))
    def test_incorrect_crs(self):
        result=v.spatial_report('roads',[{'geometry':{'type':'LineString','coordinates':[[200000,450000],[200001,450001]]},'properties':{}}],v.pilot_bbox())
        self.assertEqual(result['status'],'no_local_geometry')

if __name__=='__main__':main()
