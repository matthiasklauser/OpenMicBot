import json,pathlib,subprocess,sys,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from scripts.cable_dynamic_v09 import review

class DynamicParity(unittest.TestCase):
    def test_motion(self):
        scene={"rig":{"enclosure":{"width":200,"height":200,"depth":200,"margin":0}}}
        start=dict(x=10,y=0,z=50,a=0)
        end=dict(start,x=30)
        cable=dict(waypoints=[dict(frame="world",point=[0,0,50]),dict(frame="yaw",point=[0,0,0])],available_length=20,diameter=2,min_bend_radius=5)
        def geometry(s,c,p):
            return {"aabbs_mm":{"obstacle":{"min":[14,-1,49],"max":[16,1,51]}}}
        py=review(scene,{},start,end,cable,10,geometry)
        js=json.loads(subprocess.check_output(["node","-e","const m=require('./software/cable_dynamic_v09.js'),p=require('./software/cable_proxy_v09.js'),a=require('./software/cable_anchor_v09.js');const g={sceneCheck:()=>({aabbs_mm:{obstacle:{min:[14,-1,49],max:[16,1,51]}}})};console.log(JSON.stringify(m.review(...JSON.parse(process.argv[1]),g,p,a,10)));",json.dumps([scene,{},start,end,cable])],cwd=ROOT,text=True))
        self.assertEqual(py,js)
        self.assertEqual(py["min_remaining_length_mm"],-10)
if __name__=="__main__":unittest.main()
