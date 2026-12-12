import json,pathlib,subprocess,sys,unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from scripts.cable_anchor_v09 import evaluate

class AnchorParity(unittest.TestCase):
    def test_poses(self):
        w=[dict(frame="world",point=[0,0,0]),dict(frame="yaw",point=[2,3,10])]
        for a in (-90,0,37,90,180):
            for length in (10,100):
                p=dict(x=20,y=4,z=8,a=a)
                py=evaluate(w,p,length)
                js=json.loads(subprocess.check_output(["node","-e","const m=require('./software/cable_anchor_v09.js');console.log(JSON.stringify(m.evaluate(...JSON.parse(process.argv[1]))));",json.dumps([w,p,length])],cwd=ROOT,text=True))
                for k in ("required_length_mm","remaining_length_mm"):
                    self.assertAlmostEqual(py.pop(k),js.pop(k),places=9)
                for x,y in zip(py.pop("points"),js.pop("points")):
                    for u,v in zip(x,y):self.assertAlmostEqual(u,v,places=9)
                self.assertEqual(py,js)

if __name__=="__main__":unittest.main()
