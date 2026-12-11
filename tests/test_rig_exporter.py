import json
import tempfile
import unittest
from pathlib import Path
from scripts.export_rig_scad import selected_profile, render, validate_profile

ROOT=Path(__file__).resolve().parents[1]
DATA=json.loads((ROOT/"config/rig_profiles_v1.json").read_text())

class RigExporterTests(unittest.TestCase):
    def test_examples_all_export(self):
        for name in DATA["presets"]:
            with self.subTest(name=name):
                out=render(selected_profile(name=name))
                self.assertIn("speaker_layout=",out)
                self.assertIn("NOT VERIFIED BUILD CAD",out)
    def test_1x12_export_contains_one_speaker(self):
        s=render(selected_profile(name="compact_1x12"))
        self.assertIn("speaker_layout=[[0,0,305]];",s)
    def test_custom_3_speaker_layout(self):
        p=json.loads(json.dumps(DATA["presets"]["vertical_2x12"]))
        p["speakers"]=[{"x":0,"y":0,"diameter":250},{"x":-60,"y":-80,"diameter":170},{"x":60,"y":80,"diameter":180}]
        s=render(p)
        self.assertIn("speaker_layout=[[0,0,250],[-60,-80,170],[60,80,180]];",s)
    def test_changes_width_and_depth(self):
        p=json.loads(json.dumps(DATA["presets"]["horizontal_2x12"]))
        p["enclosure"]["width"]=810
        p["enclosure"]["depth"]=290
        s=render(p)
        self.assertIn("cab_width=810;",s)
        self.assertIn("cab_depth=290;",s)
    def test_travel_not_silently_modified(self):
        p=json.loads(json.dumps(DATA["presets"]["vertical_2x12"]))
        before=json.dumps(p)
        render(p)
        self.assertEqual(json.dumps(p),before)
    def test_bad_margin_rejected(self):
        p=json.loads(json.dumps(DATA["presets"]["compact_1x12"]))
        p["enclosure"]["margin"]=900
        with self.assertRaises(ValueError):
            validate_profile(p)
    def test_unverified_export_required(self):
        p=DATA["presets"]["compact_1x12"]
        with tempfile.TemporaryDirectory() as d:
            fp=Path(d)/"profile.json"
            fp.write_text(json.dumps({"schema":"openmicbot.rig_profile.v1",
                "verified":False,"hardware_enabled":False,"profile":p}))
            self.assertEqual(selected_profile(input_path=fp),p)
            fp.write_text(json.dumps({"schema":"openmicbot.rig_profile.v1",
                "verified":False,"hardware_enabled":True,"profile":p}))
            with self.assertRaises(ValueError):
                selected_profile(input_path=fp)

if __name__=="__main__":
    unittest.main()
