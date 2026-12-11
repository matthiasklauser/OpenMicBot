import json
import pathlib
import struct
import sys
import unittest
ROOT=pathlib.Path(__file__).resolve().parents[1]
sys.path.insert(0,str(ROOT))
from scripts.export_scene_glb_v09 import generate, scene_from_profile, selected_profile

class CableExport(unittest.TestCase):
    def test_optional_cable(self):
        scene=scene_from_profile(selected_profile(name="compact_1x12"),"SM57","right-angle")
        pose=dict(x=0,y=0,z=50,a=0)
        cable=dict(points=[[0,0,20],[0,0,80]],diameter=4,min_bend_radius=20)
        blob,report=generate(scene,pose,cable)
        size,kind=struct.unpack_from("<II",blob,12)
        self.assertEqual(kind,0x4E4F534A)
        doc=json.loads(blob[20:20+size])
        node=next(n for n in doc["nodes"] if n["name"]=="cable_segment_1")
        self.assertEqual(node["scale"],[.004,.004,.064])
        extras=doc["scenes"][0]["extras"]
        self.assertEqual(extras["cable_reference"],report["cable_reference"])
        self.assertFalse(extras["safe_motion_approved"])
        _,plain=generate(scene,pose)
        self.assertNotIn("cable_reference",plain)

if __name__=="__main__":
    unittest.main()
