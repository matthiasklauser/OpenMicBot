import json
import unittest
from pathlib import Path
from scripts.calibration_validate import verify,DEFAULT

class CalibrationTemplateTests(unittest.TestCase):
    def setUp(self):
        self.data=json.loads(Path(DEFAULT).read_text(encoding="utf-8"))
    def test_initial_template_missing_data(self):
        report=verify(self.data)
        self.assertFalse(report["calibration_fields_complete"])
        self.assertTrue(len(report["missing_or_unverified"])>20)
    def test_no_motion_permission(self):
        self.assertFalse(verify(self.data)["motion_authorized"])
    def test_rejects_motion_authorization_field(self):
        self.data["robot_motion_authorized"]=True
        with self.assertRaises(ValueError):
            verify(self.data)
    def test_rejects_incorrect_units(self):
        self.data["units"]="in"
        with self.assertRaises(ValueError):
            verify(self.data)
    def test_flags_missing_capsule_center(self):
        report=verify(self.data)
        self.assertIn("e906:capsule_center_relative_to_clip_mm.z missing or invalid",
                      report["missing_or_unverified"])
    def test_unmeasured_md421_version_preserved(self):
        self.assertIn("unconfirmed",self.data["microphones"]["MD421"]["variant"])

if __name__=="__main__":
    unittest.main()
