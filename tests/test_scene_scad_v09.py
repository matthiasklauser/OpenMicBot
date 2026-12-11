"""Canonical report --> conceptual OpenSCAD export, same reference coordinates."""
import json
import tempfile
import unittest
from pathlib import Path
from scripts.export_scene_scad_v09 import generate,load_scene
from scripts.geometry_v09 import load_contract,check,scene_from_profile
from scripts.export_rig_scad import selected_profile

class CanonicalSceneCADTests(unittest.TestCase):
    def test_four_cabinet_sizes_and_all_microphones(self):
        for rig_name in ("compact_1x12","vertical_2x12","horizontal_2x12","quad_4x12"):
            for mic in ("SM57","MD421","e906"):
                with self.subTest(rig=rig_name,mic=mic):
                    rig=selected_profile(name=rig_name)
                    scene=scene_from_profile(rig,mic)
                    pose={"x":0,"y":0,"z":50,"a":30}
                    scad,report=generate(scene,pose)
                    self.assertIn("module reference_components()",scad)
                    self.assertIn("reference_box(",scad)
                    self.assertEqual(scad.count("cylinder(d="),len(rig["speakers"]))
                    self.assertFalse(report["safe_motion_approved"])
                    self.assertEqual(report["warnings"],check(scene,load_contract(),pose)["warnings"])
    def test_scene_with_offsets_matches_report_centers(self):
        scene=scene_from_profile(selected_profile(name="vertical_2x12"),"SM57","straight",[3,2,-1])
        pose={"x":25,"y":175,"z":60,"a":90}
        scad,report=generate(scene,pose)
        self.assertIn("alignment:capsule_off_axis",scad)
        self.assertAlmostEqual(report["capsule_world_mm"][2],57.0)
    def test_exact_component_bounds_in_scad(self):
        scene=scene_from_profile(selected_profile(name="compact_1x12"))
        scad,report=generate(scene,{"x":0,"y":0,"z":30,"a":0})
        b=report["aabbs_mm"]["pivot_cassette"]
        self.assertEqual(b["min"][2],-7.5)
        self.assertIn("CANONICAL WARNING: enclosure:pivot_cassette:z_low",scad)
        self.assertIn("[-37.5,-37.5,-7.5]",scad)
    def test_import_only_unverified_v09(self):
        scene=scene_from_profile(selected_profile(name="quad_4x12"))
        scene["pose"]={"x":20,"y":-175,"z":55,"a":5}
        with tempfile.TemporaryDirectory() as dirname:
            file=Path(dirname)/"scene.json"
            file.write_text(json.dumps(scene))
            self.assertEqual(load_scene(file)[1],scene["pose"])
            scene["hardware_enabled"]=True
            file.write_text(json.dumps(scene))
            with self.assertRaises(ValueError):
                load_scene(file)
            scene["hardware_enabled"]=False
            scene["pose"]["z"]=float("nan")
            file.write_text(json.dumps(scene))
            with self.assertRaises(ValueError):
                load_scene(file)

if __name__=="__main__":
    unittest.main()
