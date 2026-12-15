import sys
import unittest
from pathlib import Path
sys.path.insert(0,str(Path(__file__).resolve().parents[1]/"hardware/cad/fusion_stop_import"))
from stop_manifest import validate

def fixture():
    return dict(schema="openmicbot.stop-cad.v0.9",units="mm",up_axis="Y",review_only=True,physically_verified=False,safe_motion_approved=False,blocks=[dict(id=id,center=[0,y,50],size_mm=[30,5,10],hole_axis="Y",pattern=dict(width=30,thickness=5,depth=10,diameter=2,edge=1,holes=[[-7.5,-2],[-7.5,2],[7.5,-2],[7.5,2]])) for id,y in [("stop_lower",5),("stop_upper",292.5)]])

class ManifestTest(unittest.TestCase):
    def test_units(self):
        rows=validate(fixture())
        self.assertEqual(rows[0]["size_cm"],[3,.5,1])
        self.assertEqual(rows[1]["center_cm"],[0,29.25,5])
    def test_invalid(self):
        for key,value in [("units","cm"),("safe_motion_approved",True),("up_axis","Z")]:
            d=fixture();d[key]=value
            with self.assertRaises(ValueError):validate(d)
        d=fixture();d["blocks"][0]["pattern"]["holes"][0]=[15,0]
        with self.assertRaises(ValueError):validate(d)
