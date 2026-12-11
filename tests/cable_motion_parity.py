import json
import pathlib
import subprocess
import sys
import unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from scripts.cable_motion_v09 import review

class MotionParity(unittest.TestCase):
    def test_mid_path(self):
        scene={"rig":{"enclosure":{"width":100,"height":100,"depth":100,"margin":0}}}
        start=dict(x=-20,y=0,z=50,a=0)
        end=dict(start,x=20)
        cable=dict(points=[[0,-10,50],[0,10,50]],diameter=2,min_bend_radius=5)
        def geometry(s,c,p):
            return {"aabbs_mm":{"moving":{"min":[p["x"]-1,-1,49],"max":[p["x"]+1,1,51]}}}
        py=review(scene,{},start,end,cable,20,geometry)
        js=subprocess.check_output(["node","-e",
            "const m=require('./software/cable_motion_v09.js'),p=require('./software/cable_proxy_v09.js');const a=JSON.parse(process.argv[1]);const g={sceneCheck:(s,c,p)=>({aabbs_mm:{moving:{min:[p.x-1,-1,49],max:[p.x+1,1,51]}}})};console.log(JSON.stringify(m.review(...a,g,p,20)));",
            json.dumps([scene,{},start,end,cable])],cwd=ROOT,text=True)
        self.assertEqual(py,json.loads(js))
        self.assertEqual(py["overlaps"][0]["sample_count"],3)

if __name__=="__main__":
    unittest.main()
