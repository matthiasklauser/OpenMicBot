"""Validate OpenMicBot canonical glTF 2.0 binary structure and transformations."""
import json
import struct
import unittest
from scripts.export_scene_glb_v09 import generate,load_contract
from scripts.geometry_v09 import scene_from_profile, check
from scripts.export_rig_scad import selected_profile

def inspect(blob):
    self_len=len(blob)
    magic,version,total=struct.unpack_from("<4sII",blob,0)
    if magic!=b"glTF" or version!=2 or total!=self_len:
        raise AssertionError("Invalid GLB header")
    jlen,jtype=struct.unpack_from("<II",blob,12)
    if jtype!=0x4E4F534A or jlen%4:
        raise AssertionError("Invalid JSON chunk")
    data=json.loads(blob[20:20+jlen].decode("utf-8"))
    offset=20+jlen
    blen,btype=struct.unpack_from("<II",blob,offset)
    if btype!=0x004E4942 or blen%4 or offset+8+blen!=len(blob):
        raise AssertionError("Invalid binary chunk")
    assert data["buffers"][0]["byteLength"]==blen
    return data

class CanonicalGlbTests(unittest.TestCase):
    def test_preset_scenes_all_mics(self):
        for rig_name in ("compact_1x12","vertical_2x12","horizontal_2x12","quad_4x12"):
            for mic in ("SM57","MD421","e906"):
                with self.subTest(rig=rig_name,mic=mic):
                    rig=selected_profile(name=rig_name)
                    scene=scene_from_profile(rig,mic)
                    payload,report=generate(scene,{"x":0,"y":0,"z":50,"a":30})
                    doc=inspect(payload)
                    self.assertFalse(report["safe_motion_approved"])
                    self.assertFalse(doc["asset"]["extras"]["hardware_enabled"])
                    self.assertEqual(doc["scenes"][0]["extras"]["warnings"],report["warnings"])
                    self.assertEqual(len([n for n in doc["nodes"] if n["name"].startswith("speaker_")]),len(rig["speakers"]))
                    self.assertTrue(any(n["name"]=="microphone" for n in doc["nodes"]))
                    self.assertTrue(any(n["name"]=="xlr" for n in doc["nodes"]))
    def test_units_converted_from_mm_to_meters(self):
        scene=scene_from_profile(selected_profile(name="vertical_2x12"))
        pose={"x":120,"y":175,"z":50,"a":0}
        doc=inspect(generate(scene,pose)[0])
        pivot=next(n for n in doc["nodes"] if n["name"]=="pivot_cassette")
        self.assertAlmostEqual(pivot["translation"][0],.120)
        self.assertAlmostEqual(pivot["translation"][1],.175)
        self.assertAlmostEqual(pivot["translation"][2],.050)
        self.assertAlmostEqual(pivot["scale"][2],.075)
        self.assertEqual(doc["asset"]["extras"]["render_units"],"meters")
    def test_offaxis_capsule_marker_and_warning(self):
        scene=scene_from_profile(selected_profile(name="vertical_2x12"),
                                 "SM57","right-angle",[3,2,-1])
        pose={"x":0,"y":175,"z":60,"a":90}
        doc=inspect(generate(scene,pose)[0])
        names={n["name"]:n for n in doc["nodes"]}
        self.assertAlmostEqual(names["capsule_datum"]["translation"][2],.057)
        self.assertAlmostEqual(names["yaw_axis_datum"]["translation"][2],.060)
        self.assertIn("alignment:capsule_off_axis",doc["scenes"][0]["extras"]["warnings"])
    def test_binary_accessors_consistent(self):
        scene=scene_from_profile(selected_profile(name="compact_1x12"))
        doc=inspect(generate(scene,{"x":0,"y":0,"z":50,"a":0})[0])
        self.assertTrue(doc["accessors"])
        for accessor in doc["accessors"]:
            self.assertIn(accessor["bufferView"],range(len(doc["bufferViews"])))
        for view in doc["bufferViews"]:
            self.assertEqual(view["byteOffset"]%4,0)
            self.assertGreater(view["byteLength"],0)

if __name__=="__main__":
    unittest.main()
