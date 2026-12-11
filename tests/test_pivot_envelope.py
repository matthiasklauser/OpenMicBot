"""Checks for the simplified, *non-safety* engineering sampler."""
import unittest
from scripts.check_pivot_envelope import sample, proxy_parts

BASE={"microphone":"md421","connector":"straight","manual_slide_mm":0,
      "angle_min_deg":0,"angle_max_deg":0,"angle_samples":10,
      "pivot_x_mm":0,"pivot_height_mm":0,"pivot_distance_mm":35,
      "cabinet_width_mm":460,"cabinet_height_mm":720,
      "cabinet_depth_mm":300,"margin_mm":10}

class ClearanceTest(unittest.TestCase):
    def test_long_straight_xlr_hits_rear(self):
        report=sample(BASE)
        self.assertIn("rear wall: xlr_proxy",report["proxy_boundary_warnings"])
    def test_angle_connector_reduces_nominal_depth(self):
        straight=sample(BASE)["enclosure_bounds_mm"]["depth"][1]
        angled=sample({**BASE,"connector":"angle"})["enclosure_bounds_mm"]["depth"][1]
        self.assertLess(angled,straight)
    def test_lateral_yaw_sweep_increases_width(self):
        zero=sample(BASE)["enclosure_bounds_mm"]["x"]
        yaw=sample({**BASE,"angle_min_deg":-60,"angle_max_deg":60})["enclosure_bounds_mm"]["x"]
        self.assertGreater(yaw[1]-yaw[0],zero[1]-zero[0])
    def test_vertical_e906_xlr_clearance(self):
        r=sample({**BASE,"microphone":"e906","pivot_height_mm":280})
        self.assertIn("top/bottom: xlr_proxy",r["proxy_boundary_warnings"])
    def test_manual_slide_changes_depth(self):
        x=sample({**BASE,"manual_slide_mm":25})["enclosure_bounds_mm"]["depth"][1]
        y=sample(BASE)["enclosure_bounds_mm"]["depth"][1]
        self.assertAlmostEqual(x-y,25)
    def test_report_explicitly_uncertified(self):
        self.assertFalse(sample(BASE)["clearance_certified"])
    def test_all_reference_mics_have_boxes(self):
        for mic in ("sm57","md421","e906"):
            self.assertIn("mic_body",proxy_parts(mic,"angle",0))

if __name__=="__main__":
    unittest.main()
