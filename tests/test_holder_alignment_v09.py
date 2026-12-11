import copy
import json
import math
import unittest
from pathlib import Path
from scripts.holder_alignment_v09 import solve,CALIBRATION,HOLDERS

CAL=json.loads(Path(CALIBRATION).read_text(encoding="utf-8"))
H=json.loads(Path(HOLDERS).read_text(encoding="utf-8"))
def synthetic():
    a,b=copy.deepcopy(CAL),copy.deepcopy(H)
    p=a["microphones"]["SM57"]
    p["measured"]=True
    p["evidence"]="SYNTHETIC TEST ONLY -- not real measurements"
    p["original_clip_model"]="synthetic clip"
    p["original_clip_thread"]="synthetic thread"
    p["capsule_center_relative_to_clip_mm"]={"x":3,"y":12,"z":-4}
    p["clip_attachment_reference_mm"]={"x":2,"y":-2,"z":1}
    b["ranges"]["SM57"]={"x":[-20,20],"y":[-25,25],"z":[-20,20]}
    return a,b

class OriginalHolderAlignmentTests(unittest.TestCase):
    def test_all_default_profiles_blocked(self):
        for mic in ("SM57","MD421","e906"):
            r=solve(CAL,H,mic)
            self.assertEqual(r["status"],"BLOCKED_MISSING_MEASUREMENTS")
            self.assertIsNone(r["required_manual_adjustment_mm"])
            self.assertFalse(r["safe_motion_approved"])
    def test_known_synthetic_offsets(self):
        a,b=synthetic()
        r=solve(a,b,"SM57")
        self.assertEqual(r["required_manual_adjustment_mm"],{"x":-5,"y":-10,"z":3})
        self.assertTrue(r["geometric_adjustment_in_range"])
        self.assertFalse(r["original_holder_fit_verified"])
        self.assertFalse(r["manufacturing_approved"])
    def test_yaw_arc_circular_kinematics(self):
        a,b=synthetic()
        r=solve(a,b,"SM57",-60,60)
        self.assertEqual(r["unadjusted_radial_yaw_offset_mm"],math.sqrt(34).__round__(6))
        self.assertAlmostEqual(r["unadjusted_capsule_arc_endpoint_displacement_mm"],
                               2*math.sqrt(34)*math.sin(math.radians(60)),places=5)
    def test_y_adjustment_outside_range(self):
        a,b=synthetic();b["ranges"]["SM57"]["y"]=[-4,4]
        r=solve(a,b,"SM57")
        self.assertTrue(r["per_axis_out_of_range"]["y"])
        self.assertFalse(r["geometric_adjustment_in_range"])
        self.assertIsNone(r["post_adjustment_radial_offset_mm"])
    def test_flexible_ranges_support_different_mics(self):
        a,b=synthetic()
        for mic in ("MD421","e906"):
            a["microphones"][mic]=copy.deepcopy(a["microphones"]["SM57"])
            b["ranges"][mic]={"x":[-100,100],"y":[-100,100],"z":[-100,100]}
            r=solve(a,b,mic)
            self.assertEqual(r["required_manual_adjustment_mm"]["x"],-5)
    def test_refuse_motion_enabled_calibration(self):
        a,b=synthetic();a["robot_motion_authorized"]=True
        with self.assertRaises(ValueError):
            solve(a,b,"SM57")
    def test_invalid_yaw(self):
        a,b=synthetic()
        with self.assertRaises(ValueError):
            solve(a,b,"SM57",-250,20)

if __name__=="__main__":
    unittest.main()
